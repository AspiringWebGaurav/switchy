"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  PanelLeft,
  ListTree,
  X,
  Check,
  ChevronRight,
} from "lucide-react";
import {
  DOCS_SIDEBAR_GROUPS,
  type TocItem,
} from "@/features/docs/data/docs-data";
import { DocsSearchModal } from "@/features/docs/components/docs-search-modal";
import { cn } from "@/lib/utils";

export function DocsShell({
  toc,
  children,
  copyToastId,
}: {
  toc: TocItem[];
  children: React.ReactNode;
  copyToastId?: string | null;
}) {
  const pathname = usePathname();
  const [activeId, setActiveId] = React.useState(toc[0]?.id ?? "");
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [tocMenuOpen, setTocMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);

  // Cmd/Ctrl+K search shortcut + Escape to close drawer/toc popover
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setDrawerOpen(false);
        setTocMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Scrollspy for TOC
  React.useEffect(() => {
    if (toc.length === 0) return;
    const elements = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc, pathname]);

  // Smooth scroll on initial URL hash load
  React.useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const el = document.getElementById(hash);
    if (el) {
      window.setTimeout(() => {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveId(hash);
      }, 60);
    }
  }, [pathname]);

  function handleAnchorJump(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
      setActiveId(id);
    }
    setDrawerOpen(false);
    setTocMenuOpen(false);
  }

  function renderSidebarNav(onItemClick?: () => void) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => {
            onItemClick?.();
            setSearchOpen(true);
          }}
          className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-900/12 dark:border-white/12 bg-white dark:bg-white/[0.04] px-3 text-sm text-slate-500 dark:text-[#8e9099] transition-colors hover:border-slate-900/25 dark:hover:border-white/25 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span>Search docs...</span>
          </span>
          <kbd className="hidden sm:inline-flex shrink-0 items-center rounded border border-slate-900/10 dark:border-white/12 bg-slate-100 dark:bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:text-[#a3a3ab]">
            ⌘K
          </kbd>
        </button>

        {DOCS_SIDEBAR_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-2.5 pb-1 text-xs font-semibold text-slate-900 dark:text-[#f5f5f6]">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isHomeAnchor = Boolean(item.anchorId) && pathname === "/docs";
                const isActive = isHomeAnchor
                  ? activeId === item.anchorId
                  : pathname === item.href;

                if (isHomeAnchor && item.anchorId) {
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleAnchorJump(item.anchorId!)}
                        className={cn(
                          "flex min-h-[38px] lg:min-h-[34px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors cursor-pointer",
                          isActive
                            ? "bg-slate-900/[0.07] dark:bg-[#b8d0e8]/14 text-slate-900 dark:text-[#e8f1fa] font-medium"
                            : "text-slate-600 dark:text-[#a3a3ab] hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white"
                        )}
                      >
                        <span className="truncate">{item.label}</span>
                        {item.badge ? (
                          <span className="shrink-0 rounded-full bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:text-[#c9cad1]">
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                }

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => onItemClick?.()}
                      className={cn(
                        "flex min-h-[38px] lg:min-h-[34px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                        isActive
                          ? "bg-slate-900/[0.07] dark:bg-[#b8d0e8]/14 text-slate-900 dark:text-[#e8f1fa] font-medium"
                          : "text-slate-600 dark:text-[#a3a3ab] hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white"
                      )}
                    >
                      <span className="truncate">{item.label}</span>
                      {item.badge ? (
                        <span className="shrink-0 rounded-full bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:text-[#c9cad1]">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col bg-[#f4f6f9] dark:bg-[#111216] text-slate-900 dark:text-[#f5f5f6] overflow-x-clip">
      {/* Mobile / Tablet sticky sub-bar */}
      <div className="sticky top-16 z-30 flex items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/10 bg-[#f4f6f9]/95 dark:bg-[#111216]/95 px-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] py-2 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open documentation menu"
          className="inline-flex h-11 min-w-[44px] items-center gap-2 rounded-lg border border-slate-900/12 dark:border-white/12 bg-white dark:bg-[#161820] px-3 text-sm font-medium text-slate-800 dark:text-[#f5f5f6] cursor-pointer"
        >
          <PanelLeft className="h-4 w-4 shrink-0" />
          <span>Docs</span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          {toc.length > 0 ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setTocMenuOpen((v) => !v)}
                aria-expanded={tocMenuOpen}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-slate-900/12 dark:border-white/12 bg-white dark:bg-[#161820] px-3 text-xs font-medium text-slate-700 dark:text-[#c9cad1] cursor-pointer"
              >
                <ListTree className="h-4 w-4 shrink-0" />
                <span className="truncate">On this page</span>
              </button>
              <AnimatePresence>
                {tocMenuOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-[min(calc(100vw-1.5rem),16rem)] max-h-[60dvh] overflow-y-auto overscroll-contain rounded-xl border border-slate-900/12 dark:border-white/12 bg-white dark:bg-[#161820] p-1.5 shadow-xl z-40 [-webkit-overflow-scrolling:touch]"
                  >
                    {toc.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleAnchorJump(item.id)}
                        className={cn(
                          "flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs transition-colors cursor-pointer",
                          activeId === item.id
                            ? "bg-slate-900/[0.07] dark:bg-[#b8d0e8]/14 font-medium text-slate-900 dark:text-[#e8f1fa]"
                            : "text-slate-600 dark:text-[#a3a3ab] hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]"
                        )}
                      >
                        <ChevronRight className="h-3 w-3 shrink-0 opacity-60" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    ))}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search documentation"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-slate-900/12 dark:border-white/12 bg-white dark:bg-[#161820] text-slate-700 dark:text-[#c9cad1] cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 3-Column Desktop Grid */}
      <div className="mx-auto flex w-full max-w-[1480px] flex-1">
        {/* Left Sidebar */}
        <aside className="sticky top-16 hidden lg:block h-[calc(100svh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-slate-900/10 dark:border-white/10 px-4 py-8">
          {renderSidebarNav()}
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1 px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
          <div className="mx-auto w-full max-w-3xl">{children}</div>
        </div>

        {/* Right Sticky Table of Contents */}
        {toc.length > 0 ? (
          <aside className="sticky top-16 hidden xl:block h-[calc(100svh-4rem)] w-60 shrink-0 overflow-y-auto px-5 py-10">
            <p className="text-xs font-semibold text-slate-900 dark:text-[#f5f5f6] mb-3">
              On this page
            </p>
            <ul className="space-y-1 border-l border-slate-900/10 dark:border-white/10">
              {toc.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleAnchorJump(item.id)}
                      className={cn(
                        "-ml-px flex w-full items-center border-l-2 py-1.5 text-left text-[13px] leading-5 transition-colors cursor-pointer",
                        item.level === 3 ? "pl-6" : "pl-3.5",
                        isActive
                          ? "border-slate-900 dark:border-[#b8d0e8] font-medium text-slate-900 dark:text-[#e8f1fa]"
                          : "border-transparent text-slate-500 dark:text-[#8e9099] hover:text-slate-900 dark:hover:text-white"
                      )}
                    >
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        ) : null}
      </div>

      {/* Mobile Docs Drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="flex h-[100dvh] w-[min(86vw,320px)] flex-col bg-[#f4f6f9] dark:bg-[#111216] border-r border-slate-900/10 dark:border-white/10 shadow-2xl pb-[env(safe-area-inset-bottom)]"
              aria-label="Documentation navigation"
            >
              <div className="flex h-14 items-center justify-between border-b border-slate-900/10 dark:border-white/10 px-4">
                <span className="text-sm font-semibold text-slate-900 dark:text-[#f5f5f6]">
                  Documentation
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close documentation menu"
                  className="grid h-10 w-10 place-items-center rounded-lg text-slate-600 dark:text-[#a3a3ab] hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain p-4">
                {renderSidebarNav(() => setDrawerOpen(false))}
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Instant Search Modal */}
      <DocsSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Copy Link Toast */}
      <AnimatePresence>
        {copyToastId ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full border border-slate-900/12 dark:border-white/15 bg-slate-900 dark:bg-[#b8d0e8] px-4 py-2 text-xs font-medium text-white dark:text-[#0c0f16] shadow-lg"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Link copied for #{copyToastId}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
