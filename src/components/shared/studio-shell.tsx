"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useSwitchyTheme } from "@/hooks/use-switchy-theme";
import { LogoMark } from "@/components/shared/logo";

const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
];

const FOOTER_LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/license", label: "License" },
];

export function StudioShell({
  children,
  fitViewport = false,
}: {
  children: React.ReactNode;
  fitViewport?: boolean;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useSwitchyTheme();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const isLight = theme === "light";

  return (
    <div
      data-theme={theme}
      className={`flex flex-col transition-colors duration-300 ${
        fitViewport ? "min-h-svh md:h-svh" : "min-h-svh"
      } ${
        isLight ? "bg-[#f4f6f9] text-[#0f172a]" : "bg-[#111216] text-[#f5f5f6]"
      }`}
    >
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
          isLight
            ? "bg-[#f4f6f9]/80 border-slate-900/10"
            : "bg-[#111216]/75 border-white/10"
        }`}
      >
        <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight"
          >
            <LogoMark
              tone={isLight ? "dark" : "light"}
              className="h-8 w-8 shrink-0"
            />
            <span>{siteConfig.name}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  {...(link.href === "/docs"
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? isLight
                        ? "bg-slate-900/8 text-slate-900"
                        : "bg-white/10 text-white"
                      : isLight
                      ? "text-slate-600 hover:text-slate-900"
                      : "text-[#a3a3ab] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
              className={`grid h-9 w-9 place-items-center rounded-lg border transition-colors cursor-pointer ${
                isLight
                  ? "border-slate-900/12 text-slate-700 hover:bg-slate-900/5"
                  : "border-white/12 text-[#f5f5f6] hover:bg-white/8"
              }`}
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <Link
              href="/login"
              className={`inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition-colors ${
                isLight
                  ? "bg-slate-900 text-white hover:bg-slate-800"
                  : "bg-[#b8d0e8] text-[#0c0f16] hover:brightness-105"
              }`}
            >
              Sign in
            </Link>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
              className={`grid h-10 w-10 place-items-center rounded-lg border cursor-pointer ${
                isLight ? "border-slate-900/12" : "border-white/12"
              }`}
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className={`grid h-10 w-10 place-items-center rounded-lg border cursor-pointer ${
                isLight ? "border-slate-900/12" : "border-white/12"
              }`}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div
            className={`md:hidden border-t px-4 py-3 space-y-1 ${
              isLight ? "bg-white border-slate-200" : "bg-[#161820] border-white/10"
            }`}
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                {...(link.href === "/docs"
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isLight ? "text-slate-700 hover:bg-slate-100" : "text-[#c9cad1] hover:bg-white/8"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className={`mt-2 block rounded-lg px-3 py-2.5 text-center text-sm font-medium ${
                isLight ? "bg-slate-900 text-white" : "bg-[#b8d0e8] text-[#0c0f16]"
              }`}
            >
              Sign in
            </Link>
          </div>
        ) : null}
      </header>

      <main className={fitViewport ? "flex flex-1 min-h-0 flex-col" : "flex-1"}>
        {children}
      </main>

      <footer
        className={`border-t ${fitViewport ? "py-3.5" : "py-8"} ${
          isLight ? "border-slate-900/10 text-slate-600" : "border-white/10 text-[#a3a3ab]"
        }`}
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-sm">
          <span>
            {siteConfig.name} v{siteConfig.version}
          </span>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`transition-colors ${
                  isLight ? "hover:text-slate-900" : "hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
