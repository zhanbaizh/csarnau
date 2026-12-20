import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Backend routes this dev server proxies through to http://localhost:3000 —
// same list as backend/src/app.ts's top-level mounts. Keeping the frontend
// and backend on one origin means no CORS config to get right, and means
// testing on a phone only requires exposing this one server, not two.
const BACKEND_URL = "http://localhost:3000";
const PROXIED_PATHS = ["/auth", "/customers", "/stamps", "/redemptions", "/stores", "/admin"];

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["apple-touch-icon.png"],
      manifest: {
        name: "Coffee Loyalty Card",
        short_name: "Loyalty",
        description: "Digital stamp card — buy 9, get the 10th coffee free.",
        theme_color: "#5d4037",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/card",
        icons: [
          { src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
          { src: "/pwa-512.png", sizes: "512x512", type: "image/png" },
          { src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
  server: {
    // Listen on the LAN, not just localhost, so a phone on the same wifi
    // can reach this dev server directly.
    host: true,
    proxy: Object.fromEntries(PROXIED_PATHS.map((path) => [path, BACKEND_URL])),
  },
});
