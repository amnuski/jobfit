// Settings for Vitest (`npm test`). Before this file existed, Vitest used its
// defaults, which was enough for code that imports nothing of ours. Database
// and route code needs two extra rules.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // 1. Understand the "@/..." import paths from tsconfig.json, the same way
    //    Next.js does ("@/lib/db" = "src/lib/db").
    tsconfigPaths: true,
    alias: {
      // 2. "server-only" throws an error when loaded outside a server
      //    environment, which is how it stops server code reaching browsers.
      //    Tests are not a browser, so use its harmless empty version (the
      //    same file servers get). new URL(..., import.meta.url) builds a path
      //    relative to this config file.
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
});
