"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronDown } from "lucide-react";
import { useSwitchyTheme } from "@/hooks/use-switchy-theme";

export interface LegalPageItem {
  href: string;
  label: string;
  short: string;
}

export const LEGAL_PAGES: readonly LegalPageItem[] = [
  { href: "/privacy", label: "Privacy Policy", short: "Privacy" },
  { href: "/terms", label: "Terms of Service", short: "Terms" },
  { href: "/license", label: "License & EULA", short: "License" },
  { href: "/how-it-works", label: "How It Works", short: "How It Works" },
];

export function LegalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useSwitchyTheme();
  const isLight = theme === "light";

  const [menuOpen, setMenuOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const activeItem =
    LEGAL_PAGES.find((item) => pathname === item.href) || LEGAL_PAGES[0];

  React.useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleSelect = (href: string) => {
    setMenuOpen(false);
    if (href === pathname) return;
    router.push(href);
  };

  return (
    <div
      className={`flex-1 w-full transition-colors duration-300 ${
        isLight ? "bg-[#f4f6f9] text-[#0f172a]" : "bg-[#111216] text-[#f5f5f6]"
      }`}
    >
      <div className="mx-auto w-full max-w-[720px] px-4 sm:px-6 pt-8 pb-20 sm:pt-12 sm:pb-28">
        {/* Top utility row: Back link + document count (matching XURL PoliciesView) */}
        <div className="flex flex-col gap-4 sm:gap-5 mb-12 sm:mb-16">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors ${
                isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-[#a3a3ab] hover:text-white"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>

            <span
              className={`text-[12px] font-mono ${
                isLight ? "text-slate-500" : "text-[#8e8e98]"
              }`}
            >
              {LEGAL_PAGES.length} documents
            </span>
          </div>

          {/* OpenAI / XURL-style full-width clean dropdown selector */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              className={`w-full h-12 px-4 rounded-xl border text-left flex items-center justify-between gap-3 text-[14.5px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
                isLight
                  ? "bg-white border-slate-900/12 text-slate-900 hover:border-slate-900/25 shadow-sm"
                  : "bg-[#17181f] border-white/12 text-[#f5f5f6] hover:border-white/25"
              }`}
            >
              <span className="truncate">{activeItem.label}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  menuOpen ? "rotate-180" : ""
                } ${isLight ? "text-slate-500" : "text-[#a3a3ab]"}`}
              />
            </button>

            {menuOpen ? (
              <ul
                role="listbox"
                aria-label="Select legal document"
                className={`absolute left-0 right-0 top-[calc(100%+6px)] z-40 rounded-2xl border p-1.5 shadow-2xl max-h-[340px] overflow-y-auto ${
                  isLight
                    ? "bg-white border-slate-900/12 shadow-slate-900/10"
                    : "bg-[#17181f] border-white/12 shadow-black/50"
                }`}
              >
                {LEGAL_PAGES.map((item) => {
                  const selected = item.href === pathname;
                  return (
                    <li key={item.href}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => handleSelect(item.href)}
                        className={`w-full text-left flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-[14px] transition-colors cursor-pointer ${
                          selected
                            ? isLight
                              ? "bg-slate-900/[0.06] text-slate-900 font-semibold"
                              : "bg-white/10 text-white font-semibold"
                            : isLight
                              ? "text-slate-600 hover:text-slate-900 hover:bg-slate-900/[0.04]"
                              : "text-[#a3a3ab] hover:text-white hover:bg-white/[0.05]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {selected ? (
                          <Check className="w-4 h-4 shrink-0 text-sky-400" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          {/* Horizontal quick-jump pills */}
          <nav
            aria-label="Legal document navigation"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
          >
            {LEGAL_PAGES.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 h-8 inline-flex items-center px-3 rounded-full text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? isLight
                        ? "bg-slate-900 text-white"
                        : "bg-[#f5f5f6] text-[#0b0b0d]"
                      : isLight
                        ? "text-slate-600 hover:text-slate-900 hover:bg-slate-900/[0.06]"
                        : "text-[#a3a3ab] hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {item.short}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Centered XURL-style editorial content slot */}
        <article
          className={`[&_.legal-divider]:border-t ${
            isLight
              ? "[&_.legal-muted]:text-slate-600 [&_.legal-heading]:text-slate-900 [&_.legal-divider]:border-slate-900/10 [&_.legal-code]:bg-slate-900/[0.05] [&_.legal-code]:border-slate-900/10 [&_.legal-code]:text-slate-800 [&_.legal-btn-primary]:bg-slate-900 [&_.legal-btn-primary]:text-white [&_.legal-btn-primary:hover]:bg-slate-800 [&_.legal-btn-secondary]:bg-white [&_.legal-btn-secondary]:border-slate-900/15 [&_.legal-btn-secondary]:text-slate-900 [&_.legal-btn-secondary:hover]:bg-slate-50"
              : "[&_.legal-muted]:text-[#a3a3ab] [&_.legal-heading]:text-[#f5f5f6] [&_.legal-divider]:border-white/10 [&_.legal-code]:bg-white/[0.05] [&_.legal-code]:border-white/10 [&_.legal-code]:text-[#e5e7eb] [&_.legal-btn-primary]:bg-[#f5f5f6] [&_.legal-btn-primary]:text-[#0b0b0d] [&_.legal-btn-primary:hover]:bg-white [&_.legal-btn-secondary]:bg-transparent [&_.legal-btn-secondary]:border-white/15 [&_.legal-btn-secondary]:text-[#f5f5f6] [&_.legal-btn-secondary:hover]:bg-white/[0.06]"
          }`}
        >
          {children}
        </article>
      </div>
    </div>
  );
}
