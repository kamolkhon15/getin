import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Embedded Postgres for local dev ships a WASM file: load it from node_modules instead of bundling it.
  serverExternalPackages: ["harper.js", "@electric-sql/pglite", "postgres", "onnxruntime-web"],
  // Read from disk at run time, so the build has to be told to ship them.
  outputFileTracingIncludes: { "/api/essay": ["./src/server/essay-ai/*", "./node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm", "./node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs"] },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
