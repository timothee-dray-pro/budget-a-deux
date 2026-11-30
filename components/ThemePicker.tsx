"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { THEMES, type Theme } from "@/lib/theme";
import { rememberTheme } from "./theme-cookies";

const labels: Record<Theme, string> = { auto: "Auto", light: "Clair", dark: "Sombre" };

export function ThemePicker({ theme }: { theme: Theme }) {
  const router = useRouter();
  const [selected, select] = useOptimistic(theme);

  function choose(next: Theme) {
    rememberTheme(next);
    document.documentElement.dataset.theme = next;
    startTransition(() => {
      select(next);
      router.refresh();
    });
  }

  return (
    <fieldset className="segmented">
      <legend className="sr-only">Thème</legend>
      {THEMES.map((value) => (
        <label key={value}>
          <input
            type="radio"
            name="theme"
            checked={selected === value}
            onChange={() => choose(value)}
          />
          {labels[value]}
        </label>
      ))}
    </fieldset>
  );
}
