const { withMainActivity } = require("@expo/config-plugins");

/**
 * Give Android head units the whole display: hide status/navigation bars and
 * reapply immersive mode whenever the launcher regains window focus.
 */
module.exports = function withNexorImmersiveMode(config) {
  return withMainActivity(config, (config) => {
    let contents = config.modResults.contents;
    const imports = [
      "import android.os.Build",
      "import android.view.View",
      "import android.view.WindowInsets",
      "import android.view.WindowInsetsController",
    ];

    const packageLine = contents.match(/^package .*$/m);
    if (!packageLine) {
      throw new Error("Could not find the package declaration in MainActivity");
    }

    const missingImports = imports.filter((line) => !contents.includes(line));
    if (missingImports.length > 0) {
      const insertAt = packageLine.index + packageLine[0].length;
      contents =
        contents.slice(0, insertAt) +
        "\n\n" +
        missingImports.join("\n") +
        contents.slice(insertAt);
    }

    if (!contents.includes("private fun applyNexorImmersiveMode()")) {
      const classStart = contents.indexOf("class MainActivity");
      const classOpen = classStart >= 0 ? contents.indexOf("{", classStart) : -1;
      if (classOpen < 0) {
        throw new Error("Could not find MainActivity class in generated Android source");
      }

      const focusMethod = contents.includes("override fun onWindowFocusChanged(")
        ? ""
        : `
  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) applyNexorImmersiveMode()
  }
`;

      const immersiveMethods = `
${focusMethod}
  private fun applyNexorImmersiveMode() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      window.setDecorFitsSystemWindows(false)
      window.insetsController?.let { controller ->
        controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
        controller.systemBarsBehavior =
          WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
      }
    } else {
      @Suppress("DEPRECATION")
      window.decorView.systemUiVisibility = (
        View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or
          View.SYSTEM_UI_FLAG_FULLSCREEN or
          View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or
          View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or
          View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or
          View.SYSTEM_UI_FLAG_LAYOUT_STABLE
      )
    }
  }
`;

      contents =
        contents.slice(0, classOpen + 1) +
        immersiveMethods +
        contents.slice(classOpen + 1);
    }

    config.modResults.contents = contents;
    return config;
  });
};
