import { build } from "vite";
import path from "node:path";

for (const project of ["atelier", "f1"]) {
  await build({
    configFile: path.resolve(
      import.meta.dirname,
      "..",
      "demo-source",
      project,
      "vite.config.mjs",
    ),
  });
}
