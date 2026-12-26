package expo.modules.audioequalizer

import android.media.audiofx.BassBoost
import android.media.audiofx.Equalizer
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class AudioEqualizerModule : Module() {
  private var equalizer: Equalizer? = null
  private var bassBoost: BassBoost? = null

  override fun definition() = ModuleDefinition {
    Name("AudioEqualizer")
    Function("apply") { enabled: Boolean, levels: List<Int>, bass: Int ->
      try {
        val eq = equalizer ?: Equalizer(0, 0).also { equalizer = it }
        val bb = bassBoost ?: BassBoost(0, 0).also { bassBoost = it }
        val count = eq.numberOfBands.toInt()
        val range = eq.bandLevelRange
        val targets = intArrayOf(60, 230, 910, 3600, 14000)
        for (band in 0 until count) {
          val center = eq.getCenterFreq(band.toShort()).toInt()
          val nearest = targets.indices.minByOrNull { kotlin.math.abs(targets[it] - center / 1000) } ?: 0
          val value = ((levels.getOrNull(nearest) ?: 0) * 100).coerceIn(range[0].toInt(), range[1].toInt())
          eq.setBandLevel(band.toShort(), value.toShort())
        }
        bb.setStrength(bass.coerceIn(0, 1000).toShort())
        eq.enabled = enabled
        bb.enabled = enabled && bass > 0
        true
      } catch (_: Throwable) {
        false
      }
    }
    Function("release") {
      try { equalizer?.release() } catch (_: Throwable) {}
      try { bassBoost?.release() } catch (_: Throwable) {}
      equalizer = null
      bassBoost = null
      true
    }
  }
}
