import type { ConfigContext, ExpoConfig } from "expo/config";

// Expo config runs in Node, which needs the explicit TypeScript extension for this shared palette.
const { musicTheme } = require("./src/constants/theme.ts") as typeof import("./src/constants/theme");

// Extend app.json so the tablet settings can carry explanatory comments without invalid JSON.
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  // Expo types allow an incomplete input; retain the existing app identity in every build.
  name: config.name ?? "VYBE",
  slug: config.slug ?? "VYBE",
  // Let the responsive screens follow iPad rotation instead of locking them to portrait.
  orientation: "default",
  // Keep startup and system canvas colors tied to the same palette as the screens.
  backgroundColor: musicTheme.background,
  android: {
    ...config.android,
    adaptiveIcon: {
      ...config.android?.adaptiveIcon,
      backgroundColor: musicTheme.background,
    },
  },
  plugins: config.plugins?.map((plugin) => {
    // Retain the splash artwork and all other plugin options; only share the background color.
    if (Array.isArray(plugin) && plugin[0] === "expo-splash-screen") {
      return [plugin[0], { ...plugin[1], backgroundColor: musicTheme.background }];
    }
    return plugin;
  }),
  ios: {
    ...config.ios,
    // Build a universal iPhone/iPad app rather than displaying an enlarged phone layout on iPad.
    supportsTablet: true,
  },
});
