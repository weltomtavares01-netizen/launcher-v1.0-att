package expo.modules.nexorapps

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.util.Base64
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream

class NexorAppsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("NexorInstalledApps")

    AsyncFunction("getApps") {
      val context = appContext.reactContext ?: throw IllegalStateException("Android context unavailable")
      val pm = context.packageManager
      val intents = listOf(
        Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER),
        Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER)
      )
      val found = linkedMapOf<String, Map<String, String>>()
      intents.forEach { intent ->
        @Suppress("DEPRECATION")
        val activities = pm.queryIntentActivities(intent, 0)
        activities.forEach activityLoop@ { info ->
          val packageName = info.activityInfo?.packageName ?: return@activityLoop
          if (packageName == context.packageName || found.containsKey(packageName)) return@activityLoop
          val label = info.loadLabel(pm)?.toString()?.trim().takeUnless { it.isNullOrBlank() } ?: packageName
          val icon = try {
            drawableToDataUri(info.loadIcon(pm))
          } catch (_: Exception) { "" }
          found[packageName] = mapOf("packageName" to packageName, "label" to label, "icon" to icon)
        }
      }
      found.values.sortedBy { it["label"]?.lowercase() }
    }
  }

  private fun drawableToDataUri(drawable: Drawable): String {
    val width = 96
    val height = 96
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    drawable.setBounds(0, 0, width, height)
    drawable.draw(canvas)
    val output = ByteArrayOutputStream()
    bitmap.compress(Bitmap.CompressFormat.PNG, 90, output)
    bitmap.recycle()
    return "data:image/png;base64," + Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP)
  }
}
