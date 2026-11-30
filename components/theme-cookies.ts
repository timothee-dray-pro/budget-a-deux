import { manifestUrl, SCHEME_COOKIE, THEME_COOKIE, type Theme } from "@/lib/theme";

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
  // Android freezes the system bar colour when the app is installed. A new
  // address makes the browser read the manifest again, so an installation
  // started right after a theme change gets the right colour.
  const link = document.querySelector('link[rel="manifest"]');
  if (link && link.getAttribute("href") !== manifestUrl(scheme)) {
    link.setAttribute("href", manifestUrl(scheme));
  }
}
