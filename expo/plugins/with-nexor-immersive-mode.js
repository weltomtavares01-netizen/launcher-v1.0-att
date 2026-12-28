const { withMainActivity } = require("@expo/config-plugins");

/**
 * Keep the car launcher edge-to-edge on Android head units.
 * Immersive sticky hides both status and navigation bars and reapplies the
 * setting whenever the activity regains window focus.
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
    const importBlock = imports.filter((line) => !contents.includes(line)).join("\n");
    if (importBlock) {
      const insertAt = packageLine.index + packageLine[0].length;
      contents = contents.slice(0, insertAt) + "\n\n" + importBlock + contents.slice(insertAt);
    }

    const helper = `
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

    if (!contents.includes("private fun applyNexorImmersiveMode()")) {
      const focusMethod = `
  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) applyNexorImmersiveMode()
  }
`;
      const classMatch = contents.match(/class MainActivity\\b[^\\{]*\\{/);
      if (!classMatch || classMatch.index === undefined) {
        throw new Error("Could not find MainActivity class in generated Android source");
      }
      const classOpen = classMatch.index + classMatch[0].length;

      if (contents.includes("override fun onWindowFocusChanged(")) {
        const methodMatch = contents.match(/override fun onWindowFocusChanged\\([^)]*\\)\\s*\\{[\\s\\S]*?\\n  \\}/);
        if (!methodMatch || methodMatch.index === undefined) {
          throw new Error("Could not safely update onWindowFocusChanged in MainActivity");
        }
        if (!methodMatch[0].includes("applyNexorImmersiveMode()")) {
          contents = contents.slice(0, methodMatch.index) +
            methodMatch[0].replace(/\\n  \\}$/, "\\n    if (hasFocus) applyNexorImmersiveMode()\\n  }") +
            contents.slice(methodMatch.index + methodMatch[0].length);
        }
        const helperInsert = contents.lastIndexOf("}");
        contents = contents.slice(0, helperInsert) + helper + contents.slice(helperInsert);
      } else {
        const methods = focusMethod + helper;
        contents = contents.slice(0, classOpen) + methods + contents.slice(classOpen);
      }
    }

    config.modResults.contents = contents;
    return config;
  });
};
