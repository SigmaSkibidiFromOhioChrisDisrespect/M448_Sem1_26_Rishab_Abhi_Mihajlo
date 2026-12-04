// Metro configuration for VYBE.
// Only needed for the WEB build of expo-sqlite; iOS/Android use native SQLite and ignore these settings.
// Reference: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/#web-setup
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// expo-sqlite on web runs SQLite compiled to WebAssembly (wa-sqlite.wasm).
// Without this, Metro cannot resolve "./wa-sqlite/wa-sqlite.wasm" and the web app fails to load.
config.resolver.assetExts.push("wasm");

// The web SQLite worker needs SharedArrayBuffer, which browsers only allow on
// cross-origin isolated pages. These headers turn that on for the dev server.
config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    middleware(req, res, next);
  };
};

module.exports = config;
