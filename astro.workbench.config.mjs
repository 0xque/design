import { defineConfig } from "astro/config";
import base from "./astro.config.mjs";

export default defineConfig({
  ...base,
  outDir: "./.astro/workbench-dist",
  server: { host: "127.0.0.1" },
  integrations: [...base.integrations, {
    name: "querencia-local-workbench",
    hooks: {
      "astro:config:setup": ({ injectRoute }) => {
        injectRoute({ pattern: "/workbench", entrypoint: "./src/workbench/Workbench.astro", prerender: true });
      },
    },
  }],
  vite: { ...base.vite, server: { open: false } },
});
