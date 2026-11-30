/** What the person picked: "auto" follows the phone. */
export const THEMES = ["auto", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** What is really on screen. */
export type Scheme = "light" | "dark";

// Readable by scripts on purpose: they hold a preference, nothing sensitive.
export const THEME_COOKIE = "theme";
export const SCHEME_COOKIE = "scheme";

/** Page background in each theme. Must match --ground in globals.css. */
export const GROUND: Record<Scheme, string> = { light: "#eef1f6", dark: "#12131d" };

export const manifestUrl = (scheme: Scheme) => `/manifest.webmanifest?scheme=${scheme}`;

export const parseTheme = (value: string | undefined): Theme =>
  THEMES.find((theme) => theme === value) ?? "auto";

export const parseScheme = (value: string | null | undefined): Scheme =>
  value === "dark" ? "dark" : "light";
