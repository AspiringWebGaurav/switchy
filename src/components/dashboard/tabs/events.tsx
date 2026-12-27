"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Wifi,
  Sliders,
  LogIn,
  LogOut,
  UserPlus,
  Palette,
  Zap,
  Power,
  PowerOff,
  Settings,
  Key,
  Trash2,
  Edit3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Radio,
  RefreshCw,
} from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { resilientFetch } from "@/lib/resilience";
import { CLIENT_FETCH_TIMEOUT_MS } from "@/config/constants";
import type { AuditAction, AuditLog } from "@/lib/services/audit.service";

interface Project {
  id: string;
  name: string;
  publicKey: string;
  mode: string;
  enabled?: boolean;
  detected?: boolean;
}

interface ProjectEventsProps {
  project: Project;
}

interface LiveEvent {
  id: string;
  action: AuditAction;
  message: string;
  userEmail: string;
  timestamp: number;
  version: number;
  isLive?: boolean;
}

const actionConfig: Record<AuditAction, { icon: typeof Activity; color: string; label: string }> = {
  login: { icon: LogIn, color: "sky", label: "Logged in" },
  logout: { icon: LogOut, color: "stone", label: "Logged out" },
  register: { icon: UserPlus, color: "emerald", label: "Registered" },
  mode_change: { icon: Sliders, color: "amber", label: "Changed mode" },
  template_create: { icon: Palette, color: "indigo", label: "Created template" },
  template_update: { icon: Edit3, color: "indigo", label: "Updated template" },
  template_delete: { icon: Trash2, color: "red", label: "Deleted template" },
  template_activate: { icon: Zap, color: "emerald", label: "Activated template" },
  template_deactivate: { icon: PowerOff, color: "stone", label: "Deactivated template" },
  project_create: { icon: Activity, color: "emerald", label: "Created project" },
  project_update: { icon: Settings, color: "violet", label: "Updated project" },
  project_delete: { icon: Trash2, color: "red", label: "Deleted project" },
  project_enable: { icon: Power, color: "emerald", label: "Enabled project" },
  project_disable: { icon: PowerOff, color: "stone", label: "Disabled project" },
  settings_update: { icon: Settings, color: "violet", label: "Updated settings" },
  api_key_regenerate: { icon: Key, color: "amber", label: "Regenerated API key" },
};

const colorClasses: Record<string, { bg: string; text: string }> = {
  sky: { bg: "bg-sky-100", text: "text-sky-600" },
  stone: { bg: "bg-stone-100", text: "text-stone-600" },
  emerald: { bg: "bg-emerald-100", text: "text-emerald-600" },
  amber: { bg: "bg-amber-100", text: "text-amber-600" },
  indigo: { bg: "bg-indigo-100", text: "text-indigo-600" },
  red: { bg: "bg-red-100", text: "text-red-600" },
  violet: { bg: "bg-violet-100", text: "text-violet-600" },
};

function formatRelativeTime(timestamp: number): string {
  const now = new Date();
  const date = new Date(timestamp);
  const diff = now.getTime() - timestamp;
  if (diff < 60000) return "Just now";
  const timeStr = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  if (date.toDateString() === now.toDateString()) return `Today at ${timeStr}`;
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday at ${timeStr}`;
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  if (date > weekAgo) return `${date.toLocaleDateString("en-US", { weekday: "long" })} at ${timeStr}`;
  return `${date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at ${timeStr}`;
}

function getActionLabel(action: AuditAction, metadata?: Record<string, unknown>): string {
  switch (action) {
    case "mode_change": {
      const modeTo = metadata?.to as string;
      return modeTo ? `Switched to ${modeTo.charAt(0).toUpperCase() + modeTo.slice(1)} mode` : "Mode switched";
    }
    case "template_activate":
      return `Activated "${metadata?.templateName || "Untitled"}" template`;
    case "template_create":
      return `Created new template "${metadata?.templateName || "Untitled"}"`;
    case "template_update":
      return `Updated "${metadata?.templateName || "Untitled"}" template`;
    case "template_delete":
      return `Removed "${metadata?.templateName || "Untitled"}" template`;
    case "template_deactivate":
      return `Deactivated "${metadata?.templateName || "Untitled"}" template`;
    case "project_enable":
      return "Project is now live";
    case "project_disable":
      return "Project paused";
    case "project_update":
      return metadata?.name ? `Renamed project to "${metadata.name}"` : "Project settings updated";
    case "login":
      return "Signed in to dashboard";
    case "logout":
      return "Session ended";
    case "register":
      return "Account created";
    case "api_key_regenerate":
      return "API key regenerated for security";
    default:
      return actionConfig[action]?.label || action;
  }
}

export function ProjectEvents({ project }: ProjectEventsProps) {
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Hobby-safe: Live Stream SSE is OFF by default and explicitly toggled by the user
  const [liveEnabled, setLiveEnabled] = useState(false);
  const [sseConnected, setSseConnected] = useState(false);
  const [page, setPage] = useState(0);
  const EVENTS_PER_PAGE = 7;

  const seenIdsRef = useRef<Set<string>>(new Set());

  const connectionState =
    project.enabled === true
      ? "connected"
      : project.enabled === false
      ? "disconnected"
      : project.detected
      ? "detected"
      : "waiting";

  const fetchLogs = useCallback(
    async (before?: number, signal?: AbortSignal) => {
      const url = before
        ? `/api/v1/projects/${project.id}/audit?limit=20&before=${before}`
        : `/api/v1/projects/${project.id}/audit?limit=20`;
      const res = await resilientFetch(url, {
        timeoutMs: CLIENT_FETCH_TIMEOUT_MS,
        circuit: "api:audit",
        retries: 1,
        signal,
      });
      if (!res.ok) throw new Error(`Failed to fetch logs (${res.status})`);
      const { data } = await res.json();
      return data;
    },
    [project.id]
  );

  const loadInitial = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const data = await fetchLogs();
        const logs: AuditLog[] = data.logs || [];
        seenIdsRef.current.clear();
        const initialEvents: LiveEvent[] = logs.map((log) => {
          seenIdsRef.current.add(log.id);
          return {
            id: log.id,
            action: log.action,
            message: getActionLabel(log.action, log.metadata),
            userEmail: log.userEmail,
            timestamp: log.timestamp,
            version: log.timestamp,
            isLive: false,
          };
        });
        setEvents(initialEvents);
        setHasMore(data.hasMore || false);
      } catch {
        setError("Failed to load activity");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchLogs]
  );

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const data = await fetchLogs(undefined, controller.signal);
        if (controller.signal.aborted) return;
        const logs: AuditLog[] = data.logs || [];
        seenIdsRef.current.clear();
        const initialEvents: LiveEvent[] = logs.map((log) => {
          seenIdsRef.current.add(log.id);
          return {
            id: log.id,
            action: log.action,
            message: getActionLabel(log.action, log.metadata),
            userEmail: log.userEmail,
            timestamp: log.timestamp,
            version: log.timestamp,
            isLive: false,
          };
        });
        setEvents(initialEvents);
        setHasMore(data.hasMore || false);
      } catch {
        if (!controller.signal.aborted) setError("Failed to load activity");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => {
      controller.abort();
    };
  }, [fetchLogs]);

  // Opt-in SSE subscription ONLY when user explicitly enables Live Stream
  useEffect(() => {
    if (!liveEnabled || !project.publicKey || connectionState === "waiting") {
      return;
    }

    const eventsUrl = `/api/v1/events/${project.id}?key=${encodeURIComponent(project.publicKey)}`;
    const source = new EventSource(eventsUrl);

    source.onopen = () => setSseConnected(true);
    source.onerror = () => {
      source.close();
      setSseConnected(false);
      setLiveEnabled(false);
    };

    source.addEventListener("end", () => {
      source.close();
      setSseConnected(false);
      setLiveEnabled(false);
    });

    source.addEventListener("audit", (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data) as LiveEvent;
        if (seenIdsRef.current.has(data.id)) return;
        seenIdsRef.current.add(data.id);
        setEvents((prev) => [{ ...data, isLive: true }, ...prev]);
      } catch {}
    });

    const onVisibility = () => {
      if (document.hidden) {
        source.close();
        setSseConnected(false);
        setLiveEnabled(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      source.close();
      setSseConnected(false);
    };
  }, [liveEnabled, project.id, project.publicKey, connectionState]);

  async function loadMore() {
    if (loadingMore || !hasMore || events.length === 0) return;
    setLoadingMore(true);
    try {
      const lastEvent = events[events.length - 1];
      const data = await fetchLogs(lastEvent.timestamp);
      const logs: AuditLog[] = data.logs || [];
      const moreEvents: LiveEvent[] = logs
        .filter((log) => !seenIdsRef.current.has(log.id))
        .map((log) => {
          seenIdsRef.current.add(log.id);
          return {
            id: log.id,
            action: log.action,
            message: getActionLabel(log.action, log.metadata),
            userEmail: log.userEmail,
            timestamp: log.timestamp,
            version: log.timestamp,
            isLive: false,
          };
        });
      setEvents((prev) => [...prev, ...moreEvents]);
      setHasMore(data.hasMore || false);
    } catch {
      /* silent */
    } finally {
      setLoadingMore(false);
    }
  }

  if (connectionState === "waiting") {
    return (
      <EmptyState
        icon={Activity}
        title="No activity yet"
        description="Activity will appear here once your site is connected and you start switching modes."
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(events.length / EVENTS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleEvents = events.slice(
    safePage * EVENTS_PER_PAGE,
    safePage * EVENTS_PER_PAGE + EVENTS_PER_PAGE,
  );

  return (
    <div className="space-y-3">
      {/* Compact Single-Line Status Bar */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-2.5 rounded-[14px] border border-stone-200 bg-white px-4 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-stone-900">
            <Wifi
              size={13}
              className={connectionState === "connected" ? "text-emerald-600" : "text-stone-400"}
            />
            {connectionState === "connected"
              ? "Connected"
              : connectionState === "disconnected"
              ? "Disconnected"
              : "Detected"}
          </span>
          <span className="h-3.5 w-px bg-stone-200 hidden sm:inline-block" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5 text-xs text-stone-600">
            <Sliders size={12} className="text-violet-600" />
            Mode: <strong className="font-semibold text-stone-900">{project.mode.charAt(0).toUpperCase() + project.mode.slice(1)}</strong>
          </span>
          <span className="hidden text-[11.5px] text-stone-400 md:inline">
            {sseConnected ? "Live stream active" : "On-demand mode"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => loadInitial(true)}
            disabled={refreshing}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setLiveEnabled((v) => !v)}
            aria-pressed={liveEnabled}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
              liveEnabled
                ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            <Radio size={12} className={sseConnected ? "animate-pulse" : ""} />
            <span>{liveEnabled ? "Live: On" : "Live: Off"}</span>
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04 }}
        className="rounded-[14px] border border-stone-200 bg-white overflow-hidden"
      >
        <div className="px-4 py-2.5 border-b border-stone-100 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h3 className="text-sm font-semibold text-stone-900">Activity Feed</h3>
            <span className="font-mono text-[11px] text-stone-400 tabular-nums">{events.length}</span>
          </div>
          {events.length > 0 && (
            <div className="flex items-center gap-1 text-[11.5px] text-stone-500">
              <button
                type="button"
                aria-label="Previous events page"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-md border border-stone-200 hover:bg-stone-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="min-w-[4ch] text-center font-mono tabular-nums">
                {safePage + 1}/{totalPages}
              </span>
              <button
                type="button"
                aria-label="Next events page"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-md border border-stone-200 hover:bg-stone-50 disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        {loading && events.length === 0 ? (
          <div className="p-6 text-center">
            <div className="w-5 h-5 mx-auto border-2 border-stone-200 border-t-stone-600 rounded-full animate-spin" />
            <p className="text-xs text-stone-500 mt-2">Loading activity...</p>
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : events.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-sm text-stone-600">No activity recorded yet</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-stone-100">
              <AnimatePresence mode="popLayout">
                {visibleEvents.map((event) => {
                  const config = actionConfig[event.action] || actionConfig.project_update;
                  const colors = colorClasses[config.color] || colorClasses.stone;
                  const Icon = config.icon;
                  return (
                    <motion.div
                      key={event.id}
                      initial={event.isLive ? { opacity: 0, y: -8 } : { opacity: 0 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`flex items-center gap-3 px-4 py-2 hover:bg-stone-50/60 transition-colors ${
                        event.isLive ? "bg-emerald-50/40" : ""
                      }`}
                    >
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${colors.bg}`}
                      >
                        <Icon size={13} className={colors.text} />
                      </div>
                      <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-stone-900">
                        {event.message}
                      </p>
                      <p className="hidden max-w-[200px] truncate text-[11.5px] text-stone-400 sm:block">
                        {event.userEmail || "System"}
                      </p>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {event.isLive ? (
                          <span className="text-[10px] font-medium text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                            NEW
                          </span>
                        ) : null}
                        <p className="text-[11px] font-mono text-stone-400 whitespace-nowrap tabular-nums">
                          {formatRelativeTime(event.timestamp)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {hasMore ? (
              <div className="px-4 py-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="w-full flex cursor-pointer items-center justify-center gap-1.5 py-1 text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors disabled:opacity-50"
                >
                  {loadingMore ? "Loading..." : <><ChevronDown size={14} /><span>Load older events</span></>}
                </button>
              </div>
            ) : null}
          </>
        )}
      </motion.div>
    </div>
  );
}
