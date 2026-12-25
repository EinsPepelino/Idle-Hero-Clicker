import { defineConfig } from "vite";

export default defineConfig({
  // Relative Pfade, damit der Build auch in Unterordnern/statischem Hosting laufen kann.
  base: "./",
  server: {
    port: 5173,
  },
});
