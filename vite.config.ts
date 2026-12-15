import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    assetsInlineLimit: 32000,
    modulePreload: false,
    cssCodeSplit: false,
  },
});
