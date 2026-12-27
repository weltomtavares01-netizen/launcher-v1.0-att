package expo.modules.deviceprofile

import android.app.ActivityManager
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DeviceProfileModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("NexorDeviceProfile")

    Function("getProfile") {
      val context = appContext.reactContext
        ?: throw IllegalStateException("Android context is unavailable")
      val manager = context.getSystemService(ActivityManager::class.java)
      val memoryInfo = ActivityManager.MemoryInfo()
      manager?.getMemoryInfo(memoryInfo)

      val totalRamMb = (memoryInfo.totalMem / (1024L * 1024L)).toInt()
      val metrics = context.resources.displayMetrics
      val lowRam = (manager?.isLowRamDevice == true) || totalRamMb in 1..3072

      mapOf(
        "manufacturer" to Build.MANUFACTURER,
        "model" to Build.MODEL,
        "device" to Build.DEVICE,
        "hardware" to Build.HARDWARE,
        "supportedAbis" to Build.SUPPORTED_ABIS.toList(),
        "androidSdk" to Build.VERSION.SDK_INT,
        "totalRamMb" to totalRamMb,
        "availableRamMb" to (memoryInfo.availMem / (1024L * 1024L)).toInt(),
        "memoryClassMb" to (manager?.memoryClass ?: 0),
        "largeMemoryClassMb" to (manager?.largeMemoryClass ?: 0),
        "systemLowRamDevice" to (manager?.isLowRamDevice == true),
        "lowRamProfile" to lowRam,
        "screenWidthPx" to metrics.widthPixels,
        "screenHeightPx" to metrics.heightPixels,
        "density" to metrics.density.toDouble()
      )
    }
  }
}
