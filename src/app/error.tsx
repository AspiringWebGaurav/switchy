"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[RouteError]", error);
  }, [error]);

  return (
    <main className="flex min-h-[70svh] w-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white/95 p-6 text-center shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-950/85 sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <AlertTriangle size={22} aria-hidden="true" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-stone-900 dark:text-neutral-100 sm:text-xl">
          This view failed to load
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-500 dark:text-neutral-400">
          A temporary issue interrupted rendering. Your projects and data are safe.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[11px] text-stone-400 dark:text-neutral-500">
            ref: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 sm:min-h-[40px]"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Retry
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-white/5 sm:min-h-[40px]"
          >
            <Home size={15} aria-hidden="true" />
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
