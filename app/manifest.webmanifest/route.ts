import type { NextRequest } from "next/server";
import { GROUND, parseScheme } from "@/lib/theme";

// Android paints the system bars of an installed app from the manifest, so it is
// served in the colours of the theme used on this phone.
export function GET(request: NextRequest) {
  const ground = GROUND[parseScheme(request.nextUrl.searchParams.get("scheme"))];
  return Response.json(
    {
      id: "/",
      name: "Budget à deux",
      short_name: "Budget",
      lang: "fr",
      start_url: "/",
      display: "standalone",
      background_color: ground,
      theme_color: ground,
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "no-store" } },
  );
}
