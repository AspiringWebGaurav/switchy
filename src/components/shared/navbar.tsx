"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { notifyAuthChanged, useAuth } from "@/hooks/use-auth";
import { Logo } from "@/components/shared/logo";
import { LogOut, BookOpen } from "lucide-react";
import { useLoginModal } from "@/hooks/use-login-modal";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, setUser } = useAuth();
  const { openLogin } = useLoginModal();
  const isDocsPage = pathname === "/docs";

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  async function handleLogout() {
    setDropdownOpen(false);
    try {
      const { signOut } = await import("firebase/auth");
      const { getClientAuth } = await import("@/lib/firebase/client");
      const clientAuth = getClientAuth();
      if (clientAuth) await signOut(clientAuth);
    } catch {}
    await fetch("/api/v1/auth/session", { method: "DELETE" });
    setUser(null);
    notifyAuthChanged(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-6 lg:px-10">
        {/* Left — Logo (always goes to homepage) */}
        <button
          onClick={() => router.push("/")}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center"
        >
          <Logo size="md" tone="dark" />
        </button>

        {/* Right — Docs + Auth */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => router.push("/docs")}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors sm:min-h-[36px] sm:min-w-0 ${
              isDocsPage
                ? "font-medium text-indigo-600"
                : "text-stone-500 hover:text-stone-700"
            }`}
          >
            <BookOpen size={15} />
            <span className="hidden sm:inline">Docs</span>
          </button>

          <div className="h-5 w-px bg-stone-200" />

          {user ? (
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="relative h-9 w-9 rounded-full overflow-hidden ring-2 ring-stone-200 transition-all hover:ring-indigo-300 focus:outline-none focus:ring-indigo-400"
              >
                {user.avatar ? (
                  <Image
                    src={user.avatar}
                    alt={user.name}
                    width={36}
                    height={36}
                    unoptimized
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-indigo-100 text-sm font-semibold text-indigo-600">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-stone-200 bg-white py-2 shadow-lg shadow-stone-200/50">
                  {/* User info */}
                  <div className="px-4 py-2.5 border-b border-stone-100">
                    <p className="text-sm font-medium text-stone-900 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-stone-400 truncate">
                      {user.email}
                    </p>
                  </div>

                  {/* Logout */}
                  <div className="px-2 pt-1.5">
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-500 transition-colors hover:bg-red-50"
                    >
                      <LogOut size={14} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={openLogin}
              className="glow-border rounded-full px-5 py-1.5 text-sm font-medium text-stone-700 transition-all hover:text-stone-900 hover:bg-stone-100 hover:shadow-sm active:scale-95"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
