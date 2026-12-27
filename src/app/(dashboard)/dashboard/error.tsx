"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, ArrowLeft } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[DashboardError]", error);
  }, [error]);

  return (
    <div className="flex min-h-[65svh] w-full flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <AlertTriangle size={22} aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-stone-900">
          Dashboard temporarily interrupted
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">
          A service request timed out or threw an unexpected error. You can retry safely without losing your configuration.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[11px] text-stone-400">
            ref: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 sm:min-h-[40px]"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Reload dashboard
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 sm:min-h-[40px]"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Exit to site
          </Link>
        </div>
      </div>
    </div>
  );
}
