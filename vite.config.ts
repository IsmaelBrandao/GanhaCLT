import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiPort = env.PORT ?? "48787";
  const devPort = Number(env.VITE_DEV_PORT ?? 48673);
  const previewPort = Number(env.VITE_PREVIEW_PORT ?? 48674);

  return {
    plugins: [react()],
    server: {
      port: devPort,
      proxy: {
        "/api": `http://127.0.0.1:${apiPort}`,
      },
    },
    preview: {
      port: previewPort,
    },
    test: {
      environment: "jsdom",
      globals: true,
      include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
      setupFiles: ["./src/test/setup.ts"],
    },
  };
});
