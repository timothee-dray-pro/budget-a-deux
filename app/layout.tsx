import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { ServiceWorker } from "@/components/ServiceWorker";
import { ThemeSync } from "@/components/ThemeSync";
import {
  GROUND,
  manifestUrl,
  parseScheme,
  parseTheme,
  SCHEME_COOKIE,
  THEME_COOKIE,
} from "@/lib/theme";
import "./globals.css";

const font = Schibsted_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font" });

export const metadata: Metadata = {
  title: "Budget à deux",
  description: "Le budget de la semaine, à deux.",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Budget", statusBarStyle: "default" },
};

// Known before the first paint, so the page never flashes in the wrong theme.
const getTheme = async () => parseTheme((await cookies()).get(THEME_COOKIE)?.value);

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    interactiveWidget: "resizes-content",
    colorScheme: theme === "auto" ? "light dark" : theme,
    themeColor:
      theme === "auto"
        ? [
            { media: "(prefers-color-scheme: light)", color: GROUND.light },
            { media: "(prefers-color-scheme: dark)", color: GROUND.dark },
          ]
        : GROUND[theme],
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const theme = await getTheme();
  const scheme = parseScheme((await cookies()).get(SCHEME_COOKIE)?.value);
  return (
    <html lang="fr" className={font.variable} data-theme={theme}>
      <head>
        <link rel="manifest" href={manifestUrl(scheme)} />
      </head>
      <body>
        {children}
        <ThemeSync theme={theme} />
        <ServiceWorker />
      </body>
    </html>
  );
}
