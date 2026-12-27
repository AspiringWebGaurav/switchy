"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import type { ModeValue, ModeConfig, ModePolicy } from "@/types/policy";
import type { Project } from "@/types/project";
import { resilientFetch, type LifecycleState } from "@/lib/resilience";
import { CLIENT_FETCH_TIMEOUT_MS } from "@/config/constants";

export type ConnectionState = "waiting" | "detected" | "connected" | "disconnected";

export interface ProjectData extends Project {
  policy: ModePolicy | null;
}

interface ProjectContextValue {
  project: ProjectData | null;
  loading: boolean;
  error: Error | null;
  lifecycleState: LifecycleState;

  connectionState: ConnectionState;
  mode: ModeValue;
  config: ModeConfig;

  saving: boolean;
  saveStatus: "idle" | "applying" | "saved" | "error";

  setMode: (mode: ModeValue) => Promise<boolean>;
  saveConfig: (config: ModeConfig) => Promise<boolean>;
  setConfig: (config: ModeConfig) => void;
  toggleConnection: (enabled: boolean) => Promise<boolean>;
  refetch: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProject must be used within a ProjectProvider");
  }
  return context;
}

export function useProjectSafe() {
  return useContext(ProjectContext);
}

interface ProjectProviderProps {
  projectId: string;
  children: ReactNode;
}

/**
 * Hobby-safe ProjectProvider:
 * - Zero auto-connecting EventSource streams or background polling storms.
 * - Uses on-demand fetch (`refetch`) + BroadcastChannel for instant multi-tab sync.
 * - Users can opt in to live SSE streaming explicitly inside the Events tab.
 */
export function ProjectProvider({ projectId, children }: ProjectProviderProps) {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lifecycleState, setLifecycleState] = useState<LifecycleState>("initializing");

  const [connectionState, setConnectionState] = useState<ConnectionState>("waiting");
  const [mode, setModeState] = useState<ModeValue>("live");
  const [config, setConfig] = useState<ModeConfig>({
    message: null,
    buttonText: null,
    redirectUrl: null,
  });

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "applying" | "saved" | "error">("idle");

  const versionRef = useRef<number>(0);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const tabIdRef = useRef<string>("");

  useEffect(() => {
    tabIdRef.current = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }, []);

  const fetchProject = useCallback(async () => {
    try {
      setError(null);
      setLifecycleState("initializing");
      const res = await resilientFetch(`/api/v1/projects/${projectId}`, {
        timeoutMs: CLIENT_FETCH_TIMEOUT_MS,
        circuit: "api:projects",
        retries: 1,
      });
      if (!res.ok) {
        throw new Error(`Failed to fetch project (${res.status})`);
      }
      const json = await res.json();
      const data = json.data as ProjectData;
      setProject(data);

      if (data.enabled === true) setConnectionState("connected");
      else if (data.enabled === false) setConnectionState("disconnected");
      else if (data.detected === true) setConnectionState("detected");
      else setConnectionState("waiting");

      if (data.policy) {
        setModeState(data.policy.value);
        setConfig(data.policy.config);
        versionRef.current = data.policy.updatedAt;
      }
      setLifecycleState("ready");
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch project"));
      setLifecycleState("degraded");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await resilientFetch(`/api/v1/projects/${projectId}`, {
          timeoutMs: CLIENT_FETCH_TIMEOUT_MS,
          circuit: "api:projects",
          retries: 1,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (!res.ok) throw new Error(`Failed to fetch project (${res.status})`);
        const json = await res.json();
        const data = json.data as ProjectData;
        setProject(data);
        if (data.enabled === true) setConnectionState("connected");
        else if (data.enabled === false) setConnectionState("disconnected");
        else if (data.detected === true) setConnectionState("detected");
        else setConnectionState("waiting");
        if (data.policy) {
          setModeState(data.policy.value);
          setConfig(data.policy.config);
          versionRef.current = data.policy.updatedAt;
        }
        setLifecycleState("ready");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err : new Error("Failed to fetch project"));
          setLifecycleState("degraded");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => {
      controller.abort();
    };
  }, [projectId]);

  // Local multi-tab sync via BroadcastChannel (zero server cost)
  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
      return;
    }

    const channel = new BroadcastChannel("switchy-mode-sync");
    broadcastChannelRef.current = channel;

    channel.onmessage = (event: MessageEvent) => {
      const msg = event.data;
      if (!msg || msg.source === tabIdRef.current || msg.projectId !== projectId) {
        return;
      }
      if (msg.version > versionRef.current) {
        versionRef.current = msg.version;
        setModeState(msg.mode);
        if (msg.config) setConfig(msg.config);
      }
    };

    return () => {
      channel.close();
      broadcastChannelRef.current = null;
    };
  }, [projectId]);

  const setMode = useCallback(
    async (newMode: ModeValue): Promise<boolean> => {
      const prevMode = mode;
      setModeState(newMode);
      setSaving(true);
      setSaveStatus("applying");

      try {
        const res = await resilientFetch(`/api/v1/projects/${projectId}/policy`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: newMode }),
          timeoutMs: CLIENT_FETCH_TIMEOUT_MS,
          circuit: "api:policy",
        });

        if (res.ok) {
          const json = await res.json();
          const updatedPolicy = json.data;
          const nextVersion = updatedPolicy?.updatedAt || Date.now();
          versionRef.current = nextVersion;
          if (broadcastChannelRef.current && updatedPolicy) {
            broadcastChannelRef.current.postMessage({
              type: "mode_change",
              projectId,
              mode: newMode,
              config: updatedPolicy.config || config,
              version: nextVersion,
              source: tabIdRef.current,
            });
          }
          setSaveStatus("saved");
          setTimeout(() => setSaveStatus("idle"), 2000);
          return true;
        }
        setModeState(prevMode);
        setSaveStatus("error");
        return false;
      } catch {
        setModeState(prevMode);
        setSaveStatus("error");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [mode, projectId, config]
  );

  const saveConfigFn = useCallback(
    async (newConfig: ModeConfig): Promise<boolean> => {
      setSaving(true);
      setSaveStatus("applying");

      try {
        const res = await fetch(`/api/v1/projects/${projectId}/policy`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: mode, config: newConfig }),
        });

        if (res.ok) {
          setConfig(newConfig);
          setSaveStatus("saved");
          setTimeout(() => setSaveStatus("idle"), 2000);
          return true;
        }
        setSaveStatus("error");
        return false;
      } catch {
        setSaveStatus("error");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [mode, projectId]
  );

  const toggleConnection = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      const prevState = connectionState;
      setConnectionState(enabled ? "connected" : "disconnected");

      try {
        const res = await fetch(`/api/v1/projects/${projectId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ enabled }),
        });

        if (res.ok) {
          setProject((prev) => (prev ? { ...prev, enabled } : prev));
          return true;
        }
        setConnectionState(prevState);
        return false;
      } catch {
        setConnectionState(prevState);
        return false;
      }
    },
    [connectionState, projectId]
  );

  const value: ProjectContextValue = {
    project,
    loading,
    error,
    lifecycleState,
    connectionState,
    mode,
    config,
    saving,
    saveStatus,
    setMode,
    saveConfig: saveConfigFn,
    setConfig,
    toggleConnection,
    refetch: fetchProject,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}
