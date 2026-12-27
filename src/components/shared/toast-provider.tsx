"use client";

import { useCallback, useMemo, type ReactNode } from "react";
import { Toaster, toast as sonnerToast } from "sonner";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string | number;
  dismiss: (id: string | number) => void;
}

/**
 * Bridge hook backed by `sonner` with Switchy's xurl-style top-right frosted
 * glass toast theme (countdown progress bar, hover pause, Undo action support).
 */
export function useToast(): ToastContextValue {
  const toast = useCallback((options: ToastOptions) => {
    const duration = options.durationMs ?? (options.onAction ? 6000 : 3600);
    const payload = {
      description: options.description,
      duration,
      action:
        options.actionLabel && options.onAction
          ? {
              label: options.actionLabel,
              onClick: options.onAction,
            }
          : undefined,
    };

    switch (options.variant) {
      case "success":
        return sonnerToast.success(options.title, payload);
      case "error":
        return sonnerToast.error(options.title, payload);
      case "warning":
        return sonnerToast.warning(options.title, payload);
      default:
        return sonnerToast.info(options.title, payload);
    }
  }, []);

  const dismiss = useCallback((id: string | number) => {
    sonnerToast.dismiss(id);
  }, []);

  return useMemo(() => ({ toast, dismiss }), [toast, dismiss]);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="top-right"
        offset={{ top: 68, right: 20 }}
        mobileOffset={{ top: 64, right: 12, left: 12 }}
        duration={3600}
        gap={10}
        visibleToasts={1}
        closeButton
        toastOptions={{
          className: "switchy-toast",
          classNames: {
            toast: "switchy-toast",
            title: "switchy-toast-title",
            description: "switchy-toast-desc",
            error: "switchy-toast-error",
            success: "switchy-toast-success",
            warning: "switchy-toast-warning",
            info: "switchy-toast-info",
            closeButton: "switchy-toast-close",
            actionButton: "switchy-toast-action",
          },
        }}
      />
    </>
  );
}
