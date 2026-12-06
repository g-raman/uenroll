import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/schema.ts", "src/queries.ts", "src/types.ts"],
  outDir: "dist",
  // Both ESM & CJS for Next.js compatibility
  format: ["esm", "cjs"],
  // Bundle the ESM-only driver for CommonJS. Let Worker bundlers resolve its workerd export.
  noExternal: [/^postgres$/],
  esbuildOptions(options, { format }) {
    if (format === "esm") {
      options.external = [...(options.external ?? []), "postgres"];
    }
  },
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  target: "es2020",
});
