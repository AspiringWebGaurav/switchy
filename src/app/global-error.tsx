"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-svh items-center justify-center bg-[#09090b] px-4 py-12 text-neutral-100 antialiased">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-neutral-950/90 p-6 text-center shadow-2xl backdrop-blur-md sm:p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-300">
            <AlertTriangle size={22} aria-hidden="true" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
            Something interrupted this page
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">
            Switchy caught an unexpected error before it could spread. Retry the view or return home.
          </p>
          {error.digest && (
            <p className="mt-3 font-mono text-[11px] text-neutral-500">
              ref: {error.digest}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:min-h-[40px]"
            >
              <RotateCcw size={15} aria-hidden="true" />
              Try again
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-transparent px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:min-h-[40px]"
            >
              <Home size={15} aria-hidden="true" />
              Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
