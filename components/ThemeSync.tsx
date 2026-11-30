"use client";

import { useEffect } from "react";
import type { Theme } from "@/lib/theme";
import { rememberTheme } from "./theme-cookies";

/** Keeps the manifest colours right when the phone itself changes theme. */
export function ThemeSync({ theme }: { theme: Theme }) {
  useEffect(() => {
    const sync = () => rememberTheme(theme);
    sync();
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, [theme]);
  return null;
}
