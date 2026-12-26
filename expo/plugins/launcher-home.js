const { AndroidConfig, withAndroidManifest } = require("expo/config-plugins");

const HOME = "android.intent.category.HOME";
const QUERY_ALL = "android.permission.QUERY_ALL_PACKAGES";

/**
 * Declares the main activity as an Android home screen, so the system offers it as the default
 * launcher and the HOME button returns to it, and lets it list every installed app.
 */
module.exports = function withLauncherHome(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    const permissions = (manifest["uses-permission"] ||= []);
    if (!permissions.some((item) => item.$?.["android:name"] === QUERY_ALL)) {
      permissions.push({ $: { "android:name": QUERY_ALL } });
    }

    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults);
    // One instance only: HOME brings the running panel back instead of stacking a new one.
    activity.$["android:launchMode"] = "singleTask";
    const filters = (activity["intent-filter"] ||= []);
    const declared = filters.some((filter) => (filter.category || []).some((category) => category.$?.["android:name"] === HOME));
    if (!declared) {
      filters.push({
        action: [{ $: { "android:name": "android.intent.action.MAIN" } }],
        category: [{ $: { "android:name": HOME } }, { $: { "android:name": "android.intent.category.DEFAULT" } }],
      });
    }
    return config;
  });
};
