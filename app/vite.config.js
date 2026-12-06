import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "Фахм — понимать Коран", short_name: "Фахм", lang: "ru", start_url: "./", display: "standalone",
        background_color: "#F6F1E7", theme_color: "#0F5E55",
        icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,woff2,svg,png}", "data/lemmas.json", "data/examples.json", "data/surahs.json", "data/surah_stats.json"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          { urlPattern: /\/data\/quran\/\d+\.json$/, handler: "StaleWhileRevalidate", options: { cacheName: "quran-text", expiration: { maxEntries: 120 } } },
          { urlPattern: /^https:\/\/(audio\.qurancdn\.com|everyayah\.com)\//, handler: "CacheFirst",
            options: { cacheName: "quran-audio", expiration: { maxEntries: 3000, maxAgeSeconds: 60 * 60 * 24 * 365 }, cacheableResponse: { statuses: [0, 200] }, rangeRequests: true } },
        ],
      },
    }),
  ],
});
