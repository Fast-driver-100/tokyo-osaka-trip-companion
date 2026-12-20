// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// STATIC_BUILD=1 produces a plain static site (one page per screen, no server) for GitHub Pages.
// BASE_PATH is the sub-path the site is served under, e.g. "/tokyo-osaka-trip-companion/".
const isStatic = process.env["STATIC_BUILD"] === "1";
const base = process.env["BASE_PATH"] ?? "/";

export default defineConfig(
  isStatic
    ? {
        nitro: false,
        vite: { base },
        tanstackStart: {
          // One HTML file per screen, so every address answers 200. Links are followed from these pages.
          prerender: { enabled: true, crawlLinks: true, autoSubfolderIndex: false, failOnError: true },
          pages: ["/", "/stay", "/stay/areas", "/destinations", "/city/osaka", "/city/tokyo", "/briefing/osaka", "/briefing/tokyo", "/saved", "/itinerary", "/shopping/list", "/shopping/must-know"].map((path) => ({ path })),
          // The app shell becomes 404.html, which GitHub Pages serves for unknown addresses.
          spa: { enabled: true, maskPath: "/?shell", prerender: { outputPath: "/404", crawlLinks: false } },
        },
      }
    : {
        tanstackStart: {
          // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
          // nitro/vite builds from this
          server: { entry: "server" },
        },
      },
);
