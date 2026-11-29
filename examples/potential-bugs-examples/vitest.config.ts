import * as path from "node:path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    tsconfigPaths: true
  },
  test: {
    root: import.meta.dirname,
    setupFiles: [path.join(import.meta.dirname, "../../vitest.setup.ts")],
    include: ["**/repro.test.ts"]
  }
})
