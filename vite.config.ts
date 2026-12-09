import { defineConfig } from "vitest/config";

export default defineConfig({
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 2000,
  },
  server: {
    port: 5180,
    strictPort: true,
  },
  preview: {
    port: 4180,
    strictPort: true,
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
