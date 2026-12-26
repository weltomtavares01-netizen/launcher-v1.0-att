package expo.modules.audioequalizer

import android.media.audiofx.BassBoost
import android.media.audiofx.Equalizer
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.math.ln
import kotlin.math.roundToInt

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
        val targets = intArrayOf(32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)
        for (band in 0 until count) {
          val centerHz = eq.getCenterFreq(band.toShort()).toDouble() / 1000.0
          val position = targets.indices.minByOrNull { kotlin.math.abs(ln(targets[it].toDouble() / centerHz)) } ?: 0
          val levelDb = (levels.getOrNull(position) ?: 0) * 100
          val millibels = levelDb.coerceIn(range[0].toInt(), range[1].toInt())
          eq.setBandLevel(band.toShort(), millibels.toShort())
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
      try { equalizer?.enabled = false } catch (_: Throwable) {}
      try { bassBoost?.enabled = false } catch (_: Throwable) {}
      try { equalizer?.release() } catch (_: Throwable) {}
      try { bassBoost?.release() } catch (_: Throwable) {}
      equalizer = null
      bassBoost = null
      true
    }
  }
}
