import type { ConfigContext, ExpoConfig } from "expo/config";

// Extend app.json so the tablet settings can carry explanatory comments without invalid JSON.
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  // Expo types allow an incomplete input; retain the existing app identity in every build.
  name: config.name ?? "VYBE",
  slug: config.slug ?? "VYBE",
  // Let the responsive screens follow iPad rotation instead of locking them to portrait.
  orientation: "default",
  ios: {
    ...config.ios,
    // Build a universal iPhone/iPad app rather than displaying an enlarged phone layout on iPad.
    supportsTablet: true,
  },
});
