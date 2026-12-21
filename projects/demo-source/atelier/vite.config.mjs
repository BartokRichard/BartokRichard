import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
const root = import.meta.dirname;
export default defineConfig({
  root,
  base: "./",
  plugins: [react()],
  build: {
    outDir: path.resolve(root, "../../site/demos/atelier"),
    emptyOutDir: true,
  },
});
