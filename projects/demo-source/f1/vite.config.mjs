import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import path from "node:path";
const root = import.meta.dirname;
export default defineConfig({
  root,
  base: "./",
  plugins: [react(), tailwind()],
  build: {
    outDir: path.resolve(root, "../../site/demos/f1"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
  },
});
