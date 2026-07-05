import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { environment: "node" },
  resolve: {
    alias: {
      "@": "/",
    },
  },
  // Tell vite to preserve TypeScript syntax
  define: {
    __DEV__: JSON.stringify(true),
  },
});
