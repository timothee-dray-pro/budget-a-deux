import { SCHEME_COOKIE, THEME_COOKIE, type Theme } from "@/lib/theme";

function write(name: string, value: string) {
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax${secure}`;
}

/** Remembers the choice, and the colours it leads to on this phone right now. */
export function rememberTheme(theme: Theme) {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const scheme = theme === "auto" ? (systemDark ? "dark" : "light") : theme;
  write(THEME_COOKIE, theme);
  write(SCHEME_COOKIE, scheme);
}
