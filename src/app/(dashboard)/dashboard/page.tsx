"use client";

import { Suspense, useState, useEffect, useCallback, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderOpen,
  LayoutDashboard,
  Key,
  Sliders,
  Activity,
  Copy,
  Check,
  Palette,
  Settings,
  Menu,
  RefreshCw,
  Search,
  Sun,
  Moon,
} from "lucide-react";
import { CreateProjectModal } from "@/components/dashboard/create-project-modal";
import { FullPageLoader } from "@/components/shared/logo-loader";
import { useLoading } from "@/components/shared/loading-provider";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { ProjectOverview } from "@/components/dashboard/tabs/overview";
import { ProjectKeys } from "@/components/dashboard/tabs/keys";
import { ProjectModesWithContext } from "@/components/dashboard/tabs/modes-with-context";
import { EmptyProjectsOnboarding } from "@/components/dashboard/empty-projects-onboarding";

const ProjectEvents = dynamic(
  () => import("@/components/dashboard/tabs/events").then((m) => m.ProjectEvents),
  { ssr: false }
);
const ProjectTemplates = dynamic(
  () => import("@/components/dashboard/tabs/templates").then((m) => m.ProjectTemplates),
  { ssr: false }
);
const SettingsContent = dynamic(
  () => import("@/components/dashboard/settings-content").then((m) => m.SettingsContent),
  { ssr: false }
);
const BackupRestorePanel = dynamic(
  () => import("@/components/dashboard/backup-restore-panel").then((m) => m.BackupRestorePanel),
  { ssr: false }
);
import { MaskedKey } from "@/components/ui/masked-key";
import { siteConfig } from "@/config/site";
import { SWITCHY_THEME_STORAGE_KEY } from "@/config/constants";
import { BlockButton, IconButton, Kbd, focusRing } from "@/components/ui/app-dashboard-shell-utils/app-block-kit";
import { cn } from "@/lib/utils";

interface ProjectWithMode {
  id: string;
  name: string;
  publicKey: string;
  mode: string;
  createdAt: number;
  updatedAt: number;
  enabled?: boolean;
  detected?: boolean;
  settings?: {
    devOverlayEnabled?: boolean | null;
    domainAllowlist?: string[] | null;
    domainBlocklist?: string[] | null;
  };
}

type TabId = "overview" | "keys" | "modes" | "templates" | "events" | "settings";

const tabs: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "keys", label: "Keys", icon: Key },
  { id: "modes", label: "Modes", icon: Sliders },
  { id: "templates", label: "Templates", icon: Palette },
  { id: "events", label: "Events", icon: Activity },
  { id: "settings", label: "Settings", icon: Settings },
];

const VALID_TABS: TabId[] = ["overview", "keys", "modes", "templates", "events", "settings"];

function DashboardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoading: globalLoading, unlockLoading } = useLoading();

  const [projects, setProjects] = useState<ProjectWithMode[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => {
      const current = document.documentElement.dataset.theme;
      setTheme(current === "dark" ? "dark" : "light");
    };
    sync();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(SWITCHY_THEME_STORAGE_KEY, next);
      } catch {}
      return next;
    });
  }, []);

  const urlProjectId = searchParams.get("project");
  const urlTab = searchParams.get("tab") as TabId | null;

  const selectedProjectId = useMemo(() => {
    if (urlProjectId && projects.some((p) => p.id === urlProjectId)) {
      return urlProjectId;
    }
    return projects.length > 0 ? projects[0].id : null;
  }, [urlProjectId, projects]);

  const activeTab = useMemo(() => {
    return urlTab && VALID_TABS.includes(urlTab) ? urlTab : "overview";
  }, [urlTab]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || null;
  const activeTabLabel = tabs.find((t) => t.id === activeTab)?.label ?? "Overview";

  const updateUrl = useCallback(
    (projectId: string | null, tab: TabId) => {
      const params = new URLSearchParams();
      if (projectId) params.set("project", projectId);
      if (tab !== "overview") params.set("tab", tab);
      const queryString = params.toString();
      router.replace(`/dashboard${queryString ? `?${queryString}` : ""}`, { scroll: false });
    },
    [router],
  );

  useEffect(() => {
    if (selectedProjectId && !loading) {
      const currentUrlProject = searchParams.get("project");
      const currentUrlTab = searchParams.get("tab") as TabId | null;
      const effectiveTab =
        currentUrlTab && VALID_TABS.includes(currentUrlTab) ? currentUrlTab : "overview";

      if (currentUrlProject !== selectedProjectId) {
        updateUrl(selectedProjectId, effectiveTab);
      }
    }
  }, [selectedProjectId, loading, searchParams, updateUrl]);

  // "/" focuses the project search input from anywhere in the dashboard.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable=true]")) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleCopy = (value: string, field: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const fetchProjects = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      setError(null);
      const res = await fetch("/api/v1/projects");
      if (res.ok) {
        const json = await res.json();
        setProjects(json.data || []);
      } else {
        setError("Failed to load projects");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/v1/projects");
        if (cancelled) return;
        if (res.ok) {
          const json = await res.json();
          setProjects(json.data || []);
        } else {
          setError("Failed to load projects");
        }
      } catch {
        if (!cancelled) setError("Connection error. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      unlockLoading();
    }
  }, [loading, unlockLoading]);

  const handleSelectProject = (id: string) => updateUrl(id, "overview");
  const handleTabChange = (tab: TabId) => updateUrl(selectedProjectId, tab);
  const handleProjectCreated = (projectId?: string) => {
    setModalOpen(false);
    fetchProjects(true);
    if (projectId) {
      updateUrl(projectId, "overview");
    }
  };

  return (
    <>
      <DashboardSidebar
        projects={projects}
        selectedProjectId={selectedProjectId}
        onSelectProject={handleSelectProject}
        onCreateProject={() => setModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        searchQuery={searchQuery}
      />

      <main className="flex min-h-svh min-w-0 flex-1 flex-col bg-[var(--bjork-bg)] text-[color:var(--bjork-text)]">
        {/* Top Breadcrumb Header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-[color:var(--bjork-border)] bg-[var(--bjork-surface-muted)] px-3 backdrop-blur-md sm:px-5 lg:px-7">
          <IconButton
            label="Open projects menu"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden"
            aria-expanded={mobileMenuOpen}
          >
            <Menu />
          </IconButton>

          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
              <li className="hidden truncate text-[color:var(--bjork-text-muted)] sm:block">
                {siteConfig.name}
              </li>
              <li
                aria-hidden="true"
                className="hidden text-[color:var(--bjork-text-faint)] sm:block"
              >
                /
              </li>
              <li className="truncate font-medium text-[color:var(--bjork-text)]">
                {selectedProject?.name || activeTabLabel}
              </li>
              {selectedProject && (
                <>
                  <li
                    aria-hidden="true"
                    className="hidden text-[color:var(--bjork-text-faint)] md:block"
                  >
                    /
                  </li>
                  <li
                    aria-current="page"
                    className="hidden truncate text-[color:var(--bjork-text-muted)] md:block"
                  >
                    {activeTabLabel}
                  </li>
                </>
              )}
            </ol>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <label className="group relative hidden items-center md:flex">
              <span className="sr-only">Filter projects</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 size-[14px] text-[color:var(--bjork-text-soft)]"
              />
              <input
                ref={searchRef}
                id="dashboard-project-filter"
                name="projectFilter"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && searchQuery) {
                    e.stopPropagation();
                    setSearchQuery("");
                  }
                }}
                placeholder="Filter projects"
                className="h-8 w-[190px] rounded-[9px] border border-[color:var(--bjork-border)] bg-[var(--bjork-field)] pl-8 pr-8 text-[12.5px] text-[color:var(--bjork-text)] shadow-[var(--bjork-shadow-soft)] outline-none transition-[border-color,box-shadow,width] duration-200 ease-out placeholder:text-[color:var(--bjork-text-soft)] focus:w-[230px] focus-visible:border-[color:var(--bjork-accent)] focus-visible:ring-[3px] focus-visible:ring-[color:var(--bjork-accent-soft)] [&::-webkit-search-cancel-button]:hidden"
              />
              <Kbd className="pointer-events-none absolute right-2 transition-opacity group-focus-within:opacity-0">
                /
              </Kbd>
            </label>

            <IconButton
              label={theme === "dark" ? "Switch to warm light theme" : "Switch to dark theme"}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun /> : <Moon />}
            </IconButton>

            <BlockButton
              variant="secondary"
              size="sm"
              onClick={() => fetchProjects(true)}
              disabled={refreshing}
              className="h-8 px-2.5 sm:px-3"
              aria-label="Refresh projects"
            >
              <RefreshCw
                size={13}
                className={cn(refreshing && "animate-spin")}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </BlockButton>
          </div>
        </header>

        {loading ? (
          globalLoading ? null : <FullPageLoader text="Loading projects..." />
        ) : error ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-20">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[color:var(--blk-error-soft)] bg-[var(--blk-error-soft)]">
              <FolderOpen size={28} className="text-[color:var(--blk-error)]" />
            </div>
            <h3 className="mb-1 text-lg font-semibold text-[color:var(--bjork-text)]">
              Unable to load projects
            </h3>
            <p className="mb-6 max-w-xs text-center text-sm text-[color:var(--bjork-text-muted)]">
              {error}
            </p>
            <BlockButton
              variant="secondary"
              onClick={() => {
                setLoading(true);
                fetchProjects(true);
              }}
            >
              Try Again
            </BlockButton>
          </div>
        ) : projects.length === 0 ? (
          <EmptyProjectsOnboarding onCreateProject={() => setModalOpen(true)} />
        ) : selectedProject ? (
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
            <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-3.5 px-4 pb-5 pt-3.5 sm:px-6 lg:px-7 lg:pt-4">
              {/* Compact Single-Row Project Heading + Metadata + Segmented Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b border-[color:var(--bjork-border)] pb-3">
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
                  <h1 className="text-[24px] font-bold leading-none tracking-[-0.03em] text-[color:var(--bjork-text)] sm:text-[26px]">
                    {selectedProject.name}
                  </h1>
                  <span className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] px-2 text-[11px] shadow-[var(--bjork-shadow-soft)]">
                    <span className="text-[color:var(--bjork-text-soft)]">ID</span>
                    <code className="max-w-[96px] truncate font-mono text-[11px] text-[color:var(--bjork-text)] xl:max-w-[140px]">
                      {selectedProject.id}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedProject.id, "id")}
                      aria-label="Copy project ID"
                      className={cn(
                        "rounded p-0.5 text-[color:var(--bjork-text-soft)] transition-colors hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]",
                        focusRing,
                      )}
                    >
                      {copiedField === "id" ? (
                        <Check size={12} className="text-[color:var(--blk-success)]" />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </span>

                  <span className="hidden h-7 items-center gap-1 rounded-[7px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] px-2 text-[11px] shadow-[var(--bjork-shadow-soft)] xl:inline-flex">
                    <span className="text-[color:var(--bjork-text-soft)]">Key</span>
                    <MaskedKey value={selectedProject.publicKey} variant="inline" />
                  </span>
                </div>

                {/* Segmented Pill Tabs */}
                <div className="hide-scrollbar -mx-1 max-w-full overflow-x-auto px-1">
                  <div
                    role="tablist"
                    aria-label="Project sections"
                    className="relative inline-flex min-w-max items-center rounded-[10px] border border-[color:var(--bjork-border)] bg-[var(--bjork-field-inset)] p-[2px] shadow-[var(--bjork-shadow-inset)]"
                  >
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => handleTabChange(tab.id)}
                          className={cn(
                            "relative z-10 flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[8px] px-2.5 text-[12.5px] font-medium transition-colors duration-150 sm:px-3",
                            isActive
                              ? "text-[color:var(--bjork-text)]"
                              : "text-[color:var(--bjork-text-muted)] hover:text-[color:var(--bjork-text)]",
                            focusRing,
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="active-tab-pill"
                              className="absolute inset-0 -z-10 rounded-[8px] bg-[var(--bjork-surface)] shadow-[var(--bjork-shadow-soft),0_0_0_1px_var(--bjork-border)]"
                              transition={{ type: "spring", stiffness: 460, damping: 34 }}
                            />
                          )}
                          <Icon
                            size={13}
                            strokeWidth={isActive ? 2 : 1.7}
                            className={cn(
                              isActive
                                ? "text-[color:var(--blk-accent-ink)]"
                                : "text-[color:var(--bjork-text-soft)]",
                            )}
                          />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Active Tab Panel */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${selectedProjectId}-${activeTab}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="bjork-tab-surface"
                >
                  {activeTab === "overview" && (
                    <ProjectOverview
                      project={selectedProject}
                      onRefresh={() => fetchProjects(true)}
                      onNavigateToModes={() => handleTabChange("modes")}
                    />
                  )}
                  {activeTab === "keys" && <ProjectKeys project={selectedProject} />}
                  {activeTab === "modes" && (
                    <ProjectModesWithContext
                      projectId={selectedProject.id}
                      onRefresh={() => fetchProjects(true)}
                    />
                  )}
                  {activeTab === "templates" && (
                    <ProjectTemplates
                      project={selectedProject}
                      onRefresh={() => fetchProjects(true)}
                    />
                  )}
                  {activeTab === "events" && <ProjectEvents project={selectedProject} />}
                  {activeTab === "settings" && (
                    <div className="pt-1">
                      <SettingsContent
                        type="project"
                        projectId={selectedProject.id}
                        projectName={selectedProject.name}
                        initialSettings={selectedProject.settings}
                        onSave={() => fetchProjects(true)}
                      />
                      <BackupRestorePanel
                        projectId={selectedProject.id}
                        projectName={selectedProject.name}
                        onRestored={() => fetchProjects(true)}
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        ) : null}
      </main>

      <CreateProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleProjectCreated}
      />
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<FullPageLoader text="Loading dashboard..." />}>
      <DashboardInner />
    </Suspense>
  );
}
