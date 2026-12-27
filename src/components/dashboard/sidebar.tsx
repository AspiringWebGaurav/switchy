"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  ChevronDown,
  LogOut,
  Settings,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { notifyAuthChanged, useAuth } from "@/hooks/use-auth";
import { getClientAuth } from "@/lib/firebase/client";
import { siteConfig } from "@/config/site";
import { LogoMark } from "@/components/shared/logo";
import { focusRing, IconButton, InitialsAvatar } from "@/components/ui/app-dashboard-shell-utils/app-block-kit";
import { cn } from "@/lib/utils";

interface Project {
  id: string;
  name: string;
  mode: string;
}

interface DashboardSidebarProps {
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  searchQuery?: string;
}

const modeDotStyles: Record<string, string> = {
  live: "bg-[var(--blk-success)]",
  maintenance: "bg-[var(--blk-warning)]",
  custom: "bg-[var(--blk-info)]",
};

export function DashboardSidebar({
  projects,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
  mobileOpen = false,
  onCloseMobile,
  searchQuery = "",
}: DashboardSidebarProps) {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [projectsExpanded, setProjectsExpanded] = useState(true);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = normalizedQuery
    ? projects.filter((p) => p.name.toLowerCase().includes(normalizedQuery))
    : projects;

  async function handleLogout() {
    try {
      const clientAuth = getClientAuth();
      if (clientAuth) {
        const { signOut } = await import("firebase/auth");
        await signOut(clientAuth);
      }
    } catch {}
    await fetch("/api/v1/auth/session", { method: "DELETE" });
    setUser(null);
    notifyAuthChanged(false);
    onCloseMobile?.();
    router.push("/");
    router.refresh();
  }

  function handleSelect(id: string) {
    onSelectProject(id);
    onCloseMobile?.();
  }

  function handleCreate() {
    onCreateProject();
    onCloseMobile?.();
  }

  const sidebarBody = (isMobile: boolean) => {
    const isRailCollapsed = !isMobile && collapsed;

    return (
      <>
        {/* Workspace Header */}
        <div
          className={cn(
            "flex h-14 shrink-0 items-center gap-2 border-b border-[color:var(--bjork-border)]",
            isRailCollapsed ? "justify-center px-2" : "justify-between px-3",
          )}
        >
          <Link
            href="/"
            title={isRailCollapsed ? siteConfig.name : undefined}
            className={cn(
              "flex min-w-0 items-center gap-2.5 rounded-[10px] p-1.5 text-left transition-colors duration-150 hover:bg-[var(--bjork-surface-hover)]",
              isRailCollapsed ? "flex-none" : "flex-1",
              focusRing,
            )}
          >
            <span className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-[9px] bg-[var(--blk-accent-fill)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.2)]">
              <LogoMark tone="light" className="h-[18px] w-[18px] text-[var(--blk-accent-fill-ink)]" />
            </span>
            {!isRailCollapsed && (
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-semibold leading-tight text-[color:var(--bjork-text)]">
                  {siteConfig.name}
                </span>
                <span className="block truncate text-[11px] leading-tight text-[color:var(--bjork-text-muted)]">
                  {projects.length} {projects.length === 1 ? "project" : "projects"}
                </span>
              </span>
            )}
          </Link>

          {isMobile && (
            <IconButton label="Close navigation menu" size="sm" onClick={onCloseMobile}>
              <X />
            </IconButton>
          )}
        </div>

        {/* Projects Navigation */}
        <nav
          aria-label="Projects"
          className={cn(
            "hide-scrollbar flex-1 overflow-y-auto py-3",
            isRailCollapsed ? "px-2" : "px-2.5",
          )}
        >
          {isRailCollapsed ? (
            <div
              aria-hidden="true"
              className="mx-auto mb-2 h-px w-6 bg-[var(--bjork-border)]"
            />
          ) : (
            <button
              type="button"
              onClick={() => setProjectsExpanded(!projectsExpanded)}
              className={cn(
                "mb-1.5 flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[color:var(--bjork-text-soft)] transition-colors hover:text-[color:var(--bjork-text-medium)]",
                focusRing,
              )}
            >
              <span>Projects</span>
              <ChevronDown
                size={13}
                className={cn(
                  "transition-transform duration-150",
                  !projectsExpanded && "-rotate-90",
                )}
              />
            </button>
          )}

          <AnimatePresence initial={false}>
            {(projectsExpanded || isRailCollapsed) && (
              <motion.ul
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex flex-col gap-0.5 overflow-hidden"
              >
                {filteredProjects.map((project) => {
                  const isSelected = project.id === selectedProjectId;
                  const dotColor = modeDotStyles[project.mode] || modeDotStyles.live;

                  return (
                    <li key={project.id} className="relative">
                      <button
                        type="button"
                        onClick={() => handleSelect(project.id)}
                        aria-current={isSelected ? "page" : undefined}
                        title={isRailCollapsed ? project.name : undefined}
                        className={cn(
                          "group relative flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[9px] text-[13.5px] transition-all duration-150",
                          isRailCollapsed ? "justify-center px-0" : "px-2.5",
                          isSelected
                            ? "bg-[var(--bjork-surface)] font-semibold text-[color:var(--bjork-text)] shadow-[var(--bjork-shadow-soft),0_0_0_1px_var(--bjork-border)]"
                            : "text-[color:var(--bjork-text-medium)] hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]",
                          focusRing,
                        )}
                      >
                        {isSelected && !isRailCollapsed && (
                          <span
                            aria-hidden="true"
                            className="absolute -left-2.5 top-2 h-5 w-[3px] rounded-r-full bg-[var(--bjork-accent)]"
                          />
                        )}
                        <span
                          className={cn(
                            "h-2 w-2 shrink-0 rounded-full",
                            dotColor,
                            isSelected && "ring-2 ring-[color:var(--bjork-surface)]",
                          )}
                        />
                        {!isRailCollapsed && (
                          <span className="min-w-0 flex-1 truncate text-left">
                            {project.name}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}

                {filteredProjects.length === 0 && !isRailCollapsed && (
                  <li className="px-2.5 py-2 text-[12px] text-[color:var(--bjork-text-soft)]">
                    {normalizedQuery ? "No matching projects" : "No projects yet"}
                  </li>
                )}

                <li className="mt-1 pt-1 border-t border-[color:var(--bjork-border-muted)]">
                  <button
                    type="button"
                    onClick={handleCreate}
                    title={isRailCollapsed ? "New Project" : undefined}
                    className={cn(
                      "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[9px] text-[13px] font-medium text-[color:var(--bjork-text-muted)] transition-colors duration-150 hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]",
                      isRailCollapsed ? "justify-center px-0" : "px-2.5",
                      focusRing,
                    )}
                  >
                    <Plus size={15} className="shrink-0" />
                    {!isRailCollapsed && <span>New Project</span>}
                  </button>
                </li>
              </motion.ul>
            )}
          </AnimatePresence>
        </nav>

        {/* Footer */}
        <div
          className={cn(
            "shrink-0 border-t border-[color:var(--bjork-border)] p-2.5",
            isRailCollapsed && "px-2",
          )}
        >
          {user && !isRailCollapsed && (
            <div className="mb-2 px-1 py-1">
              <div className="flex items-center gap-2.5">
                {user.avatar ? (
                  <Image
                    src={user.avatar}
                    alt={user.name}
                    width={28}
                    height={28}
                    unoptimized
                    className="h-7 w-7 shrink-0 rounded-full border border-[color:var(--bjork-border-strong)] object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <InitialsAvatar name={user.name || "User"} size={28} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium leading-tight text-[color:var(--bjork-text)]">
                    {user.name}
                  </p>
                  <p className="truncate text-[11px] leading-tight text-[color:var(--bjork-text-muted)]">
                    {user.email}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1 border-t border-[color:var(--bjork-border)] pt-2">
                <Link
                  href="/dashboard/settings"
                  onClick={() => onCloseMobile?.()}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-[8px] py-1.5 text-[11.5px] font-medium text-[color:var(--bjork-text-medium)] transition-colors hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]",
                    focusRing,
                  )}
                >
                  <Settings size={13} />
                  <span>Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={cn(
                    "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] py-1.5 text-[11.5px] font-medium text-[color:var(--bjork-text-medium)] transition-colors hover:bg-[var(--blk-error-soft)] hover:text-[color:var(--blk-error)]",
                    focusRing,
                  )}
                >
                  <LogOut size={13} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}

          {user && isRailCollapsed && (
            <div className="mb-1.5 flex flex-col items-center gap-1">
              <Link
                href="/dashboard/settings"
                title="Settings"
                aria-label="Settings"
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-[9px] text-[color:var(--bjork-text-muted)] transition-colors hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]",
                  focusRing,
                )}
              >
                <Settings size={16} />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                aria-label="Logout"
                className={cn(
                  "inline-flex size-8 cursor-pointer items-center justify-center rounded-[9px] text-[color:var(--bjork-text-muted)] transition-colors hover:bg-[var(--blk-error-soft)] hover:text-[color:var(--blk-error)]",
                  focusRing,
                )}
              >
                <LogOut size={16} />
              </button>
            </div>
          )}

          <div
            className={cn(
              "flex items-center",
              isRailCollapsed ? "flex-col gap-1" : "justify-between px-1",
            )}
          >
            <span className="font-mono text-[10.5px] tabular-nums text-[color:var(--bjork-text-soft)]">
              {isRailCollapsed ? `v${siteConfig.version}` : `${siteConfig.name} v${siteConfig.version}`}
            </span>
            {!isMobile && (
              <IconButton
                label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                size="sm"
                onClick={() => setCollapsed((v) => !v)}
                aria-expanded={!collapsed}
              >
                {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
              </IconButton>
            )}
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      {/* Desktop Rail Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 64 : 244 }}
        transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
        aria-label="Primary"
        className="sticky top-0 z-20 hidden h-svh shrink-0 flex-col border-r border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] shadow-[var(--bjork-shadow-panel)] md:flex"
      >
        {sidebarBody(false)}
      </motion.aside>

      {/* Mobile Drawer Sheet */}
      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col border-r border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] shadow-2xl md:hidden"
              aria-label="Dashboard navigation"
            >
              {sidebarBody(true)}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
