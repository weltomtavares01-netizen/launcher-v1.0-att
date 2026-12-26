const { withGradleProperties } = require("@expo/config-plugins");

/**
 * Keep production Android builds lean for ARM-based car head units.
 * R8/resource shrinking reduce unused native code and resources.
 * Both 32-bit and 64-bit ARM are retained for broad head-unit compatibility.
 */
module.exports = function withAndroidReleaseOptimization(config) {
  return withGradleProperties(config, (config) => {
    const properties = config.modResults;

    const setProperty = (key, value) => {
      const existing = properties.find(
        (item) => item.type === "property" && item.key === key
      );

      if (existing) {
        existing.value = value;
      } else {
        properties.push({ type: "property", key, value });
      }
    };

    setProperty("android.enableMinifyInReleaseBuilds", "true");
    setProperty("android.enableShrinkResourcesInReleaseBuilds", "true");
    setProperty("reactNativeArchitectures", "armeabi-v7a,arm64-v8a");

    return config;
  });
};
