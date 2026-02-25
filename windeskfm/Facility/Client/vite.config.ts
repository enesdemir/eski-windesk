import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv, transformWithEsbuild } from "vite";
import svgrPlugin from "vite-plugin-svgr";
import viteTsconfigPaths from "vite-tsconfig-paths";
import EnvironmentPlugin from "vite-plugin-environment";
import { visualizer } from "rollup-plugin-visualizer";

// see more athttps://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // process.env = { ...process.env, ...loadEnv(mode, process.cwd()) };

  return {
    optimizeDeps: {
      force: true,
      esbuildOptions: {
        loader: {
          ".js": "jsx",
        },
      },
    },
    plugins: [
      EnvironmentPlugin("all"),
      {
        name: "treat-js-files-as-jsx",
        async transform(code, id) {
          if (!id.match(/src\/.*\.js$/)) return null;

          // Use the exposed transform from vite, instead of directly
          // transforming with esbuild
          return transformWithEsbuild(code, id, {
            loader: "jsx",
            jsx: "automatic",
          });
        },
      },
      react(),
      viteTsconfigPaths(),
      svgrPlugin(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        "@hooks": path.resolve(__dirname, "./src/hooks"),
        "@components": path.resolve(__dirname, "./src/components"),
        "@graphql": path.resolve(__dirname, "./src/graphql"),
        "@pages": path.resolve(__dirname, "./src/pages"),
        "@services": path.resolve(__dirname, "./src/services"),
        "@env": path.resolve(__dirname, "./src/config"),
      },
    },
    build: {
      sourcemap: false,
      cssMinify: true,
      minify: "esbuild",
      cssCodeSplit: true,
      assetsInlineLimit: 0,
      modulePreload: { polyfill: false },
      rollupOptions: {
        output: {
          // Standard chunk file naming with hash for cache busting
          chunkFileNames: 'assets/[name]-[hash].js',
          // Standard entry file naming with hash for cache busting
          entryFileNames: 'assets/[name]-[hash].js',
          // Standard asset file naming with hash for cache busting
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
        plugins: [
          visualizer({
            open: true,
            filename: "stats.html",
            gzipSize: true,
            brotliSize: true,
            template: "treemap", // "sunburst" / "network"
          }),
        ],
      },
      esbuild: {
        drop: ["console", "debugger"],
        legalComments: "none",
      },
    },
  };
});
