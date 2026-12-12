
import react from "@vitejs/plugin-react";
import { mkdir, writeFile } from "fs/promises";
import { dirname, extname, join } from "path";
import { fileURLToPath } from "url";
import { promisify } from "util";
import { brotliCompress, constants as zlibConstants, gzip } from "zlib";
import { defineConfig, loadEnv } from "vite";
import packageJson from "./package.json";

// Get the directory of the current file (frontend directory)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const brotliCompressAsync = promisify(brotliCompress);
const gzipAsync = promisify(gzip);

// Keep in step with PRECOMPRESSED_ASSET_EXTENSIONS in
// backend/src/server/staticRoutes.ts, which serves these copies.
const PRECOMPRESSED_ASSET_EXTENSIONS = new Set([".css", ".js", ".svg"]);

// Writes a .br and a .gz copy next to every text asset. The backend serves
// the bundle itself in single-container deployments and has no compression
// middleware, so it picks these up instead of sending the files as-is.
// Compressing once here at the highest level beats doing it per request.
const precompressAssets = () => ({
  name: "mytube:precompress-assets",
  apply: "build",
  async writeBundle(outputOptions, bundle) {
    const outDir = outputOptions.dir;
    if (!outDir) return;

    await Promise.all(
      Object.values(bundle)
        .filter(
          (file) =>
            file.fileName.startsWith("assets/") &&
            PRECOMPRESSED_ASSET_EXTENSIONS.has(extname(file.fileName))
        )
        .map(async (file) => {
          const content = Buffer.from(
            file.type === "chunk" ? file.code : file.source
          );
          // Both parts come from the build itself, not from a request.
          // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal
          const target = join(outDir, file.fileName);
          const [brotli, gzipped] = await Promise.all([
            brotliCompressAsync(content, {
              params: {
                [zlibConstants.BROTLI_PARAM_QUALITY]:
                  zlibConstants.BROTLI_MAX_QUALITY,
                [zlibConstants.BROTLI_PARAM_SIZE_HINT]: content.length,
              },
            }),
            gzipAsync(content, { level: zlibConstants.Z_BEST_COMPRESSION }),
          ]);
          await mkdir(dirname(target), { recursive: true });
          await Promise.all([
            writeFile(`${target}.br`, brotli),
            writeFile(`${target}.gz`, gzipped),
          ]);
        })
    );
  },
});

// Puts the entry stylesheet, under 1 kB, into index.html. As a file it is one
// more round trip the browser must finish before it paints anything.
//
// The file itself stays in the build. Lazy chunks that import from the entry
// list it among their dependencies, and Vite's preload helper fails the
// import when a listed stylesheet cannot be loaded.
const inlineEntryCss = () => ({
  name: "mytube:inline-entry-css",
  apply: "build",
  enforce: "post",
  generateBundle(_outputOptions, bundle) {
    const html = bundle["index.html"];
    if (!html || html.type !== "asset") return;

    html.source = String(html.source).replace(
      /<link rel="stylesheet"[^>]*href="\/(assets\/css\/[^"]+\.css)"[^>]*>/g,
      (linkTag, fileName) => {
        const css = bundle[fileName];
        if (!css || css.type !== "asset") return linkTag;
        return `<style>${String(css.source).trim()}</style>`;
      }
    );
  },
});

const MUI_MODULE_PATTERN = /node_modules[\\/](@mui|@emotion)[\\/]/;

// The app icons the backend can replace: APP_ICON_NAMES in
// backend/src/server/staticRoutes.ts.
const APP_ICON_NAMES = [
  "apple-touch-icon.png",
  "favicon-16.png",
  "favicon-32.png",
  "favicon-48.png",
  "favicon.ico",
  "favicon.png",
  "favicon.svg",
  "icon-192.png",
  "icon-maskable-192.png",
  "icon-maskable-512.png",
];

// The dev server would answer the app icon paths from public/, so an icon
// uploaded in Settings never showed. Asks the backend first, which sends the
// uploaded icon, and falls back to public/ when it has none to send: a backend
// run from source often has no frontend build with the built-in icons.
const devAppIcons = (backendUrl) => ({
  name: "mytube:dev-app-icons",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const pathname = (req.url ?? "").split("?")[0];
      // The backend is asked only for a name from the list, never for the
      // path the browser sent.
      const iconName = APP_ICON_NAMES.find((name) => pathname === `/${name}`);
      if (req.method !== "GET" || !iconName) {
        next();
        return;
      }
      try {
        // Relative to the backend URL, so a path in it (/mytube) is kept.
        const upstream = await fetch(
          new URL(iconName, `${backendUrl.replace(/\/+$/, "")}/`)
        );
        if (!upstream.ok) {
          next();
          return;
        }
        res.setHeader(
          "Content-Type",
          upstream.headers.get("content-type") ?? "application/octet-stream"
        );
        res.setHeader("Cache-Control", "no-cache");
        res.end(Buffer.from(await upstream.arrayBuffer()));
      } catch {
        next();
      }
    });
  },
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the frontend directory.
  // Only load environment variables prefixed with VITE_
  const env = loadEnv(mode, __dirname, "VITE_");

  // Get API URL from environment variable or use default
  // In dev mode, use relative path to leverage Vite proxy
  // In production, use environment variable or default to localhost
  // Note: In Vite, mode is 'development' by default, 'production' when building
  // const isDev = mode === "development";

  return {
    plugins: [
      react(),
      inlineEntryCss(),
      precompressAssets(),
      devAppIcons(env.VITE_BACKEND_URL || "http://127.0.0.1:5551"),
    ],
    build: {
      // Enable CSS code splitting for better performance
      cssCodeSplit: true,
      // Use esbuild for faster CSS minification
      cssMinify: "esbuild",
      // Enable minification for better performance
      minify: "esbuild",
      // Optimize chunk size for better loading
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          // The first screen loads over the backend's HTTP/1.1 server, where
          // every file costs a round trip and only six download at once. So
          // what it needs ships as three files, not the thirty that one per
          // package and per shared module came to.
          codeSplitting: {
            groups: [
              // Changes only when these packages are upgraded.
              {
                name: "vendor",
                test: /node_modules[\\/](react|react-dom|scheduler|react-router|@tanstack|axios)[\\/]/,
                priority: 30,
              },
              // The MUI modules the header and home page use. "$initial"
              // keeps out the ones that only lazy routes import.
              {
                name: "vendor-mui",
                test: MUI_MODULE_PATTERN,
                tags: ["$initial"],
                priority: 20,
              },
              // The rest of MUI, fetched by the first lazy route that uses it.
              {
                name: "vendor-mui-routes",
                test: MUI_MODULE_PATTERN,
                priority: 10,
              },
              // App code the first screen imports statically stays in the
              // entry chunk. Left alone, each module that a lazy route also
              // imports becomes a small file of its own on the first load.
              // A "$initial" module only ever imports other "$initial"
              // modules, so this cannot put the entry in an import cycle
              // with a lazy chunk.
              {
                name: "index",
                tags: ["$initial"],
                priority: 0,
              },
            ],
          },
          // Optimize chunk names for better caching
          chunkFileNames: "assets/js/[name]-[hash].js",
          entryFileNames: "assets/js/[name]-[hash].js",
          assetFileNames: "assets/[ext]/[name]-[hash].[ext]",
        },
      },
    },
    server: {
      host: "0.0.0.0", // Listen on all network interfaces to allow LAN access
      port: 5556,
      allowedHosts: env.VITE_ALLOWED_HOSTS
        ? env.VITE_ALLOWED_HOSTS.split(",")
            .map((host) => host.trim())
            .filter(Boolean)
        : [],
      watch: {
        usePolling: true,
        interval: 2000,
        ignored: ["/node_modules/"],
      },
      // Use environment variable for backend URL, fallback to localhost
      // In dev mode, proxy runs on server side, so localhost works even when accessed via LAN IP
      proxy: {
        "/api": {
          target: env.VITE_BACKEND_URL || "http://127.0.0.1:5551",
          changeOrigin: true,
          secure: false,
          // Forward WebSocket upgrades (live audio translation) to the backend.
          ws: true,
        },
        "/cloud": {
          target: env.VITE_BACKEND_URL || "http://127.0.0.1:5551",
          changeOrigin: true,
          secure: false,
        },
        "/images": {
          target: env.VITE_BACKEND_URL || "http://127.0.0.1:5551",
          changeOrigin: true,
          secure: false,
        },
        "/videos": {
          target: env.VITE_BACKEND_URL || "http://127.0.0.1:5551",
          changeOrigin: true,
          secure: false,
        },
        "/subtitles": {
          target: env.VITE_BACKEND_URL || "http://127.0.0.1:5551",
          changeOrigin: true,
          secure: false,
        },
        "/avatars": {
          target: env.VITE_BACKEND_URL || "http://127.0.0.1:5551",
          changeOrigin: true,
          secure: false,
        },
      },
    },
    define: {
      "import.meta.env.VITE_APP_VERSION": JSON.stringify(packageJson.version),
      // Only define VITE_API_URL if explicitly set, otherwise let runtime code handle it
      // This allows getApiUrl() to work correctly in both dev and production
      ...(env.VITE_API_URL
        ? { "import.meta.env.VITE_API_URL": JSON.stringify(env.VITE_API_URL) }
        : {}),
      "import.meta.env.VITE_BUILD_DATE": JSON.stringify(
        new Date().toISOString()
      ),
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./src/setupTests.ts",
      env: {
        VITE_API_URL: "http://localhost:5551/api",
      },
      coverage: {
        provider: "v8",
        exclude: [
          "node_modules/**",
          "dist/**",
          "**/*.config.js",
          "**/*.config.ts",
          "**/__tests__/**",
          "src/vite-env.d.ts", // Types
          "src/types.ts", // Types
          "src/theme.ts", // Theme config
          "src/setupTests.ts", // Test setup
          "src/version.ts", // Version constant
        ],
      },
    },
  };
});
