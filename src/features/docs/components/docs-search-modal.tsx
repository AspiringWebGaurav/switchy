"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, ArrowRight, CornerDownLeft } from "lucide-react";
import { SEARCH_INDEX, type SearchEntry } from "@/features/docs/data/docs-data";
import { cn } from "@/lib/utils";

const CATEGORY_BADGE: Record<SearchEntry["category"], string> = {
  Section: "bg-slate-500/12 text-slate-700 dark:text-slate-300",
  Guide: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  Mode: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  API: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  Limit: "bg-amber-500/12 text-amber-800 dark:text-amber-300",
};

export function DocsSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX.slice(0, 12);
    return SEARCH_INDEX.filter((item) => {
      const hay = `${item.title} ${item.description} ${item.category} ${item.keywords ?? ""}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 18);
  }, [query]);

  React.useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, results.length - 1));

  const navigate = React.useCallback(
    (entry: SearchEntry) => {
      onClose();
      setQuery("");
      if (entry.href.includes("#")) {
        const [pathPart, hash] = entry.href.split("#");
        const targetPath = pathPart || window.location.pathname;
        if (window.location.pathname === targetPath && hash) {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
            window.history.replaceState(null, "", `#${hash}`);
            return;
          }
        }
      }
      router.push(entry.href);
    },
    [onClose, router]
  );

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && results[safeActiveIndex]) {
        e.preventDefault();
        navigate(results[safeActiveIndex]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, results, safeActiveIndex, navigate]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-3 pt-[max(1.5rem,env(safe-area-inset-top))] sm:pt-[12svh] pb-4 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Search documentation"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-900/12 bg-white/95 shadow-[0_28px_70px_-18px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-white/12 dark:bg-[#14161c]/95 dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.72)]"
          >
            <div className="flex items-center gap-3 border-b border-slate-900/10 dark:border-white/10 px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-slate-400 dark:text-[#8e9099]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search sections, 22 modes, API endpoints, limits..."
                className="h-8 flex-1 min-w-0 bg-transparent text-base sm:text-sm text-slate-900 dark:text-[#f5f5f6] placeholder:text-slate-400 dark:placeholder:text-[#8e9099] focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="grid h-10 w-10 sm:h-8 sm:w-8 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] sm:min-h-[28px] shrink-0 rounded-md border border-slate-900/10 dark:border-white/12 px-2.5 sm:px-2 py-1 font-mono text-[11px] text-slate-500 dark:text-[#a3a3ab] cursor-pointer"
              >
                Esc
              </button>
            </div>

            <div className="max-h-[58dvh] overflow-y-auto overscroll-contain p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-[#8e9099]">
                  No documentation matches <span className="font-medium text-slate-900 dark:text-white">&ldquo;{query}&rdquo;</span>.
                </div>
              ) : (
                <ul className="space-y-1">
                  {results.map((item, idx) => {
                    const isSelected = idx === safeActiveIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigate(item)}
                          className={cn(
                            "flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer",
                            isSelected
                              ? "bg-[#7aa7d6]/12 dark:bg-[#b8d0e8]/12"
                              : "hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]"
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium",
                                  CATEGORY_BADGE[item.category]
                                )}
                              >
                                {item.category}
                              </span>
                              <span className="truncate text-sm font-medium text-slate-900 dark:text-[#f5f5f6]">
                                {item.title}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#8e9099]">
                              {item.description}
                            </p>
                          </div>
                          {isSelected ? (
                            <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-[#b8d0e8]" />
                          ) : (
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-white/20" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="hidden sm:flex items-center justify-between border-t border-slate-900/10 dark:border-white/10 px-4 py-2 text-[11px] text-slate-500 dark:text-[#8e9099]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
              </div>
              <span>{results.length} results</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
