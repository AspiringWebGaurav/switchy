"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface FeatureErrorBoundaryProps {
  /** Human-readable feature name shown in the fallback UI. */
  featureName: string;
  children: ReactNode;
  /** Optional custom fallback element. */
  fallback?: ReactNode;
  /** Optional callback when an error is caught. */
  onError?: (error: Error, info: ErrorInfo) => void;
  /** Compact inline style for cards/tabs instead of a full panel. */
  compact?: boolean;
}

interface FeatureErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Isolates runtime errors inside an individual feature (tab, modal, section)
 * so one failure never crashes the entire application shell.
 */
export class FeatureErrorBoundary extends Component<
  FeatureErrorBoundaryProps,
  FeatureErrorBoundaryState
> {
  state: FeatureErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): FeatureErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || "Unexpected rendering error",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[ErrorBoundary:${this.props.featureName}]`, error, info.componentStack);
    this.props.onError?.(error, info);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: null });
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback) {
      return this.props.fallback;
    }

    return (
      <div
        role="alert"
        className={`flex w-full flex-col items-center justify-center rounded-2xl border border-stone-200/80 bg-white/90 text-center shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-950/80 ${
          this.props.compact ? "gap-3 p-5" : "gap-4 px-6 py-10 sm:py-12"
        }`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <AlertTriangle size={20} aria-hidden="true" />
        </div>
        <div className="max-w-md space-y-1">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-neutral-100 sm:text-base">
            {this.props.featureName} paused after an error
          </h3>
          <p className="text-xs leading-relaxed text-stone-500 dark:text-neutral-400 sm:text-sm">
            {this.state.errorMessage || "Something interrupted this view. The rest of the app is still running."}
          </p>
        </div>
        <button
          type="button"
          onClick={this.handleReset}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800 sm:text-sm"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Retry {this.props.featureName}
        </button>
      </div>
    );
  }
}
