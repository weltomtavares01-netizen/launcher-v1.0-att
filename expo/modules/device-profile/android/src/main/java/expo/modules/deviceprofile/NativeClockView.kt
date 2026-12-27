package expo.modules.deviceprofile

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

/**
 * Draws the Classic home clock and date in one Android View.
 * Dimensions received from React Native are density-independent points.
 */
class NativeClockView(
  context: Context,
  appContext: AppContext
) : ExpoView(context, appContext) {
  private val clockPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    typeface = Typeface.create("sans-serif-thin", Typeface.NORMAL)
    textAlign = Paint.Align.LEFT
    letterSpacing = -0.02f
  }
  private val datePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    typeface = Typeface.create("sans-serif", Typeface.NORMAL)
    textAlign = Paint.Align.LEFT
  }

  private var time = ""
  private var date = ""
  private var clockSize = 128f
  private var dateSize = 30f
  private var alignment = Paint.Align.LEFT
  private var orientation = "vertical"
  private var horizontalGap = 0f

  init {
    setWillNotDraw(false)
    setBackgroundColor(Color.TRANSPARENT)
    importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_YES
    contentDescription = "Relógio e data"
  }

  fun setTime(value: String) {
    if (time != value) {
      time = value
      invalidate()
    }
  }

  fun setDate(value: String) {
    if (date != value) {
      date = value
      invalidate()
    }
  }

  fun setClockSize(value: Float) {
    if (clockSize != value) {
      clockSize = value
      invalidate()
    }
  }

  fun setDateSize(value: Float) {
    if (dateSize != value) {
      dateSize = value
      invalidate()
    }
  }

  fun setClockColor(value: String) {
    val color = runCatching { Color.parseColor(value) }.getOrDefault(Color.WHITE)
    if (clockPaint.color != color) {
      clockPaint.color = color
      invalidate()
    }
  }

  fun setClockWeight(value: String) {
    val style = when (value) {
      "normal" -> Typeface.NORMAL
      "medium" -> Typeface.create("sans-serif-medium", Typeface.NORMAL).style
      "semibold" -> Typeface.create("sans-serif", Typeface.BOLD).style
      else -> Typeface.NORMAL
    }
    val family = if (value == "thin") "sans-serif-thin" else "sans-serif"
    val typeface = Typeface.create(family, style)
    if (clockPaint.typeface != typeface) {
      clockPaint.typeface = typeface
      invalidate()
    }
  }

  fun setAlignment(value: String) {
    val next = when (value) {
      "center" -> Paint.Align.CENTER
      "right" -> Paint.Align.RIGHT
      else -> Paint.Align.LEFT
    }
    if (alignment != next) {
      alignment = next
      clockPaint.textAlign = next
      datePaint.textAlign = next
      invalidate()
    }
  }

  fun setOrientation(value: String) {
    if (orientation != value) {
      orientation = value
      invalidate()
    }
  }

  fun setHorizontalGap(value: Float) {
    if (horizontalGap != value) {
      horizontalGap = value
      invalidate()
    }
  }

  fun setDateColor(value: String) {
    val color = runCatching { Color.parseColor(value) }.getOrDefault(Color.LTGRAY)
    if (datePaint.color != color) {
      datePaint.color = color
      invalidate()
    }
  }

  override fun onDraw(canvas: Canvas) {
    super.onDraw(canvas)
    val density = resources.displayMetrics.density
    clockPaint.textSize = clockSize * density
    datePaint.textSize = dateSize * density

    val clockBaseline = clockSize * 1.13f * density
    val dateBaseline = if (orientation == "horizontal") clockBaseline else (clockSize * 1.13f + dateSize * 1.25f) * density
    val x = when (alignment) {
      Paint.Align.CENTER -> width / 2f
      Paint.Align.RIGHT -> width.toFloat()
      else -> 0f
    }

    canvas.drawText(time, x, clockBaseline, clockPaint)
    if (date.isNotEmpty()) {
      val dateX = if (orientation == "horizontal") clockPaint.measureText(time) + horizontalGap * density else x
      canvas.drawText(date, dateX, dateBaseline, datePaint)
    }
  }
}
