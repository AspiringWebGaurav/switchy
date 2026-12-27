"use client";

import * as React from "react";
import { SWITCHY_THEME_STORAGE_KEY } from "@/config/constants";

export type SwitchyTheme = "dark" | "light";

const CHANGE_EVENT = "switchy-theme-change";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

function getSnapshot(): SwitchyTheme {
  try {
    const saved = window.localStorage.getItem(SWITCHY_THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
}

function getServerSnapshot(): SwitchyTheme {
  return "dark";
}

export function setSwitchyTheme(next: SwitchyTheme) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = next;
  }
  try {
    window.localStorage.setItem(SWITCHY_THEME_STORAGE_KEY, next);
  } catch {}
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
}

export function useSwitchyTheme() {
  const theme = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = React.useCallback((next: SwitchyTheme) => {
    setSwitchyTheme(next);
  }, []);

  const toggleTheme = React.useCallback(() => {
    setSwitchyTheme(getSnapshot() === "dark" ? "light" : "dark");
  }, []);

  return { theme, setTheme, toggleTheme };
}
