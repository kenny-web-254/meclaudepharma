import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/pharmaos-icon.svg"],
      manifest: {
        name: "PharmaOS",
        short_name: "PharmaOS",
        description: "AI-powered pharmacy operating system",
        theme_color: "#0f766e",
        background_color: "#ffffff",
        display: "standalone",
        display_override: ["window-controls-overlay", "standalone", "browser"],
        orientation: "portrait-primary",
        scope: "/",
        start_url: "/",
        categories: ["health", "medical", "business", "productivity"],
        icons: [
          {
            src: "/icons/pharmaos-icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable"
          }
        ],
        shortcuts: [
          {
            name: "Open POS",
            short_name: "POS",
            description: "Start a pharmacy sale",
            url: "/pos",
            icons: [{ src: "/icons/pharmaos-icon.svg", sizes: "any", type: "image/svg+xml" }]
          },
          {
            name: "Scan Prescription",
            short_name: "Scan",
            description: "Launch OCR scanner",
            url: "/scan",
            icons: [{ src: "/icons/pharmaos-icon.svg", sizes: "any", type: "image/svg+xml" }]
          }
        ]
      },
      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: "/index.html",
        globPatterns: ["**/*.{js,css,html,svg,png,ico,json,woff2}"],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/api/"),
            handler: "NetworkFirst",
            options: {
              cacheName: "pharmaos-api",
              expiration: {
                maxEntries: 120,
                maxAgeSeconds: 60 * 60 * 24
              },
              networkTimeoutSeconds: 4
            }
          },
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "pharmaos-images",
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          }
        ]
      },
      devOptions: {
        enabled: true
      }
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          const moduleId = id.replaceAll("\\", "/");
          if (moduleId.includes("lucide-react")) return "icons";
          if (moduleId.includes("recharts") || moduleId.includes("d3-") || moduleId.includes("victory-vendor")) return "charts";
          if (moduleId.includes("@tanstack")) return "tables";
          if (moduleId.includes("tesseract.js")) return "ocr";
          if (moduleId.includes("@radix-ui") || moduleId.includes("cmdk")) return "radix-ui";
          if (moduleId.includes("framer-motion")) return "motion";
          if (moduleId.includes("react-hook-form") || moduleId.includes("@hookform") || moduleId.includes("/zod/")) return "forms";
          if (moduleId.includes("axios") || moduleId.includes("zustand") || moduleId.includes("date-fns") || moduleId.includes("sonner")) return "app-vendor";
          return undefined;
        }
      }
    }
  },
  server: {
    port: 5173,
    strictPort: false
  }
});
