package com.amona.daruma.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.util.Log
import android.view.View
import android.widget.RemoteViews
import com.amona.daruma.MainActivity
import com.amona.daruma.R
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.util.Locale

/**
 * Lectura local y renderizado compartidos por todos los tamaños del widget.
 *
 * El widget muestra los darumas de la persona (uno por meta) pasando uno a uno
 * en un ViewFlipper. Los datos se leen del archivo que guarda la app:
 * en Android, Tauri resuelve app_data_dir() a context.dataDir (getDataDir),
 * así que el archivo está en <dataDir>/daruma-goals.json. Se comprueban varias
 * rutas candidatas por si acaso.
 */
internal object DarumaWidgetRenderer {
  private const val TAG = "DarumaWidget"
  private const val GOALS_FILE_NAME = "daruma-goals.json"
  private const val MAX_GOALS_FILE_BYTES = 2L * 1024 * 1024
  private const val OPEN_FROM_WIDGET_ACTION = "com.amona.daruma.OPEN_FROM_WIDGET"
  private const val MAX_SLIDES = 8
  private const val DEFAULT_KANJI = "福"
  private val whitespace = Regex("\\s+")

  fun updateWidgets(
    context: Context,
    manager: AppWidgetManager,
    appWidgetIds: IntArray,
    defaultLayoutId: Int,
  ) {
    if (appWidgetIds.isEmpty()) return
    val snapshot = readGoals(context)
    appWidgetIds.forEach { appWidgetId ->
      renderWidget(context, manager, appWidgetId, defaultLayoutId, snapshot)
    }
  }

  fun updateWidget(
    context: Context,
    manager: AppWidgetManager,
    appWidgetId: Int,
    defaultLayoutId: Int,
  ) {
    renderWidget(context, manager, appWidgetId, defaultLayoutId, readGoals(context))
  }

  fun refreshAll(context: Context) {
    val manager = AppWidgetManager.getInstance(context)
    val smallIds = manager.getAppWidgetIds(ComponentName(context, DarumaWidgetProvider::class.java))
    val mediumIds = manager.getAppWidgetIds(ComponentName(context, DarumaMediumWidgetProvider::class.java))
    if (smallIds.isEmpty() && mediumIds.isEmpty()) return

    broadcastWidgetUpdate(context, DarumaWidgetProvider::class.java, smallIds, manager, R.layout.widget_daruma_small)
    broadcastWidgetUpdate(context, DarumaMediumWidgetProvider::class.java, mediumIds, manager, R.layout.widget_daruma_medium)
  }

  private fun broadcastWidgetUpdate(
    context: Context,
    receiver: Class<out AppWidgetProvider>,
    appWidgetIds: IntArray,
    manager: AppWidgetManager,
    defaultLayoutId: Int,
  ) {
    if (appWidgetIds.isEmpty()) return
    val intent = Intent(context, receiver).apply {
      action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
      putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, appWidgetIds)
    }
    try {
      context.sendBroadcast(intent)
    } catch (error: RuntimeException) {
      Log.w(TAG, "No se pudo emitir el broadcast; se actualizará el widget directamente", error)
      updateWidgets(context, manager, appWidgetIds, defaultLayoutId)
    }
  }

  private fun renderWidget(
    context: Context,
    manager: AppWidgetManager,
    appWidgetId: Int,
    defaultLayoutId: Int,
    snapshot: GoalsSnapshot,
  ) {
    val isMedium = defaultLayoutId == R.layout.widget_daruma_medium
    val views = RemoteViews(context.packageName, defaultLayoutId)
    val itemLayout = if (isMedium) R.layout.widget_daruma_medium_item else R.layout.widget_daruma_small_item

    views.removeAllViews(R.id.daruma_flipper)

    val slides = slidesFor(context, snapshot)
    slides.forEach { slide ->
      views.addView(R.id.daruma_flipper, buildSlide(context, itemLayout, slide, isMedium))
    }

    views.setTextViewText(R.id.widget_heading, context.getString(R.string.daruma_widget_heading))
    if (isMedium) {
      views.setTextViewText(R.id.goal_counts, countsText(context, snapshot))
    }
    views.setOnClickPendingIntent(R.id.widget_root, launchIntent(context, appWidgetId))

    try {
      manager.updateAppWidget(appWidgetId, views)
    } catch (error: IllegalArgumentException) {
      Log.w(TAG, "El widget ya no está disponible", error)
    }
  }

  /** Una diapositiva por daruma (meta), en orden: activas primero, luego cumplidas. */
  private fun slidesFor(context: Context, snapshot: GoalsSnapshot): List<Slide> {
    if (snapshot.hasError) {
      return listOf(
        Slide(
          title = context.getString(R.string.daruma_invalid_title),
          detail = context.getString(R.string.daruma_invalid_progress),
          kanji = DEFAULT_KANJI,
          colorKey = "shu",
          eyes = 2,
          progressPercent = -1,
        ),
      )
    }

    if (snapshot.goals.isEmpty()) {
      return listOf(
        Slide(
          title = context.getString(R.string.daruma_empty_title),
          detail = context.getString(R.string.daruma_empty_progress),
          kanji = DEFAULT_KANJI,
          colorKey = "shu",
          eyes = 2,
          progressPercent = -1,
        ),
      )
    }

    return snapshot.goals.take(MAX_SLIDES).map { goal ->
      val detail = when {
        goal.subtasksTotal > 0 -> context.resources.getQuantityString(
          R.plurals.daruma_subtask_progress,
          goal.subtasksTotal,
          goal.subtasksDone,
          goal.subtasksTotal,
        )
        goal.completed -> context.getString(R.string.daruma_eyes_completed)
        else -> context.getString(R.string.daruma_eyes_active)
      }
      val percent = when {
        goal.subtasksTotal > 0 -> goal.subtasksDone * 100 / goal.subtasksTotal
        goal.completed -> 100
        else -> 50
      }.coerceIn(0, 100)
      Slide(
        title = goal.title,
        detail = detail,
        kanji = goal.kanji,
        colorKey = goal.colorKey,
        eyes = if (goal.completed) 2 else 1,
        progressPercent = percent,
      )
    }
  }

  private fun buildSlide(
    context: Context,
    itemLayout: Int,
    slide: Slide,
    isMedium: Boolean,
  ): RemoteViews {
    val item = RemoteViews(context.packageName, itemLayout)
    item.setImageViewResource(R.id.daruma_image, darumaRes(slide.colorKey, slide.eyes))
    item.setTextViewText(R.id.goal_title, slide.title)
    item.setTextViewText(R.id.progress_text, slide.detail)
    if (isMedium) {
      item.setTextViewText(R.id.kanji_text, context.getString(R.string.daruma_kanji_label, slide.kanji))
      if (slide.progressPercent >= 0) {
        item.setViewVisibility(R.id.widget_progress_bar, View.VISIBLE)
        item.setProgressBar(R.id.widget_progress_bar, 100, slide.progressPercent, false)
      } else {
        item.setViewVisibility(R.id.widget_progress_bar, View.GONE)
      }
    }
    return item
  }

  /** Imagen del daruma según su color y sus ojos pintados. */
  private fun darumaRes(colorKey: String, eyes: Int): Int {
    val e = eyes.coerceIn(0, 2)
    return when (colorKey) {
      "kin" -> when (e) { 0 -> R.drawable.daruma_kin_0; 1 -> R.drawable.daruma_kin_1; else -> R.drawable.daruma_kin_2 }
      "ai" -> when (e) { 0 -> R.drawable.daruma_ai_0; 1 -> R.drawable.daruma_ai_1; else -> R.drawable.daruma_ai_2 }
      "matsu" -> when (e) { 0 -> R.drawable.daruma_matsu_0; 1 -> R.drawable.daruma_matsu_1; else -> R.drawable.daruma_matsu_2 }
      "murasaki" -> when (e) { 0 -> R.drawable.daruma_murasaki_0; 1 -> R.drawable.daruma_murasaki_1; else -> R.drawable.daruma_murasaki_2 }
      "kaki" -> when (e) { 0 -> R.drawable.daruma_kaki_0; 1 -> R.drawable.daruma_kaki_1; else -> R.drawable.daruma_kaki_2 }
      else -> when (e) { 0 -> R.drawable.daruma_shu_0; 1 -> R.drawable.daruma_shu_1; else -> R.drawable.daruma_shu_2 }
    }
  }

  private fun countsText(context: Context, snapshot: GoalsSnapshot): String {
    val active = context.resources.getQuantityString(
      R.plurals.daruma_active_goals,
      snapshot.activeCount,
      snapshot.activeCount,
    )
    val completed = context.resources.getQuantityString(
      R.plurals.daruma_completed_goals,
      snapshot.completedCount,
      snapshot.completedCount,
    )
    return context.getString(R.string.daruma_goal_counts, active, completed)
  }

  private fun launchIntent(context: Context, appWidgetId: Int): PendingIntent {
    val intent = Intent(context, MainActivity::class.java).apply {
      action = OPEN_FROM_WIDGET_ACTION
      putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
      flags = Intent.FLAG_ACTIVITY_NEW_TASK or
        Intent.FLAG_ACTIVITY_CLEAR_TOP or
        Intent.FLAG_ACTIVITY_SINGLE_TOP
    }
    return PendingIntent.getActivity(
      context,
      appWidgetId,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }

  /** El archivo lo guarda Tauri en context.dataDir (getDataDir): probamos varias rutas. */
  private fun goalsFileCandidates(context: Context): List<File> {
    return listOf(
      File(context.dataDir, GOALS_FILE_NAME),
      File(context.filesDir, GOALS_FILE_NAME),
      File(File(context.dataDir, context.packageName), GOALS_FILE_NAME),
    )
  }

  private fun readGoals(context: Context): GoalsSnapshot {
    val file = goalsFileCandidates(context).firstOrNull { it.isFile }
      ?: return GoalsSnapshot.empty()

    return try {
      if (file.length() > MAX_GOALS_FILE_BYTES) {
        Log.w(TAG, "El archivo de metas es demasiado grande para el widget")
        GoalsSnapshot.invalid()
      } else {
        parseGoals(file.readText(Charsets.UTF_8))
      }
    } catch (error: IOException) {
      Log.w(TAG, "No se pudo abrir el archivo local de metas", error)
      GoalsSnapshot.invalid()
    } catch (error: JSONException) {
      Log.w(TAG, "El archivo de metas no contiene JSON válido", error)
      GoalsSnapshot.invalid()
    } catch (error: SecurityException) {
      Log.w(TAG, "No hay acceso al archivo local de metas", error)
      GoalsSnapshot.invalid()
    } catch (error: RuntimeException) {
      Log.w(TAG, "No se pudieron interpretar las metas locales", error)
      GoalsSnapshot.invalid()
    }
  }

  private fun parseGoals(raw: String): GoalsSnapshot {
    val json = raw.removePrefix("\uFEFF").trim()
    val array = if (json.startsWith("[")) {
      JSONArray(json)
    } else {
      // El formato real de DARUMA es un array; también se admite { "goals": [...] }.
      JSONObject(json).optJSONArray("goals")
        ?: throw JSONException("Se esperaba un array de metas")
    }

    val goals = mutableListOf<GoalSummary>()
    for (index in 0 until array.length()) {
      val goal = array.optJSONObject(index) ?: continue
      val title = goal.stringOrNull("title")?.trim()?.replace(whitespace, " ")?.limitCodePoints(80)
      if (title.isNullOrBlank()) continue

      val status = goal.stringOrNull("status")?.trim()?.lowercase(Locale.ROOT) ?: continue
      if (status != "active" && status != "completed") continue

      var subtasksDone = 0
      var subtasksTotal = 0
      goal.optJSONArray("subtasks")?.let { subtasks ->
        for (subtaskIndex in 0 until subtasks.length()) {
          val subtask = subtasks.optJSONObject(subtaskIndex) ?: continue
          subtasksTotal += 1
          if (subtask.opt("done") as? Boolean == true) subtasksDone += 1
        }
      }

      val createdAt = when (val value = goal.opt("createdAt")) {
        is Number -> value.toLong()
        is String -> value.toLongOrNull()
        else -> null
      }
      val kanji = goal.stringOrNull("kanji")?.trim()?.takeIf { it.isNotEmpty() }
        ?.limitCodePoints(2) ?: DEFAULT_KANJI
      val colorKey = colorKeyOf(goal.stringOrNull("color"))

      goals.add(
        GoalSummary(
          title = title,
          kanji = kanji,
          colorKey = colorKey,
          completed = status == "completed",
          createdAt = createdAt,
          subtasksDone = subtasksDone,
          subtasksTotal = subtasksTotal,
        ),
      )
    }

    if (goals.isEmpty() && array.length() > 0) return GoalsSnapshot.invalid()

    val activeGoals = goals.filter { !it.completed }
    val completedGoals = goals.filter { it.completed }

    // Orden del carrusel: activas primero (más recientes antes), luego cumplidas.
    val ordered = activeGoals.sortedByDescending { it.createdAt ?: 0L } +
      completedGoals.sortedByDescending { it.createdAt ?: 0L }

    return GoalsSnapshot(
      goals = ordered,
      activeCount = activeGoals.size,
      completedCount = completedGoals.size,
      hasError = false,
    )
  }

  private fun colorKeyOf(color: String?): String {
    return when (color?.trim()?.lowercase(Locale.ROOT)) {
      "shu", "red" -> "shu"
      "kin", "gold" -> "kin"
      "ai", "blue" -> "ai"
      "matsu", "green" -> "matsu"
      "murasaki", "purple" -> "murasaki"
      "kaki", "pink" -> "kaki"
      else -> "shu"
    }
  }

  private fun JSONObject.stringOrNull(key: String): String? = opt(key) as? String

  private fun String.limitCodePoints(maxCount: Int): String {
    if (codePointCount(0, length) <= maxCount) return this
    return substring(0, offsetByCodePoints(0, maxCount))
  }

  private data class GoalSummary(
    val title: String,
    val kanji: String,
    val colorKey: String,
    val completed: Boolean,
    val createdAt: Long?,
    val subtasksDone: Int,
    val subtasksTotal: Int,
  )

  private data class GoalsSnapshot(
    val goals: List<GoalSummary>,
    val activeCount: Int,
    val completedCount: Int,
    val hasError: Boolean,
  ) {
    companion object {
      fun empty() = GoalsSnapshot(emptyList(), 0, 0, false)
      fun invalid() = GoalsSnapshot(emptyList(), 0, 0, true)
    }
  }

  private data class Slide(
    val title: String,
    val detail: String,
    val kanji: String,
    val colorKey: String,
    val eyes: Int,
    val progressPercent: Int,
  )
}
