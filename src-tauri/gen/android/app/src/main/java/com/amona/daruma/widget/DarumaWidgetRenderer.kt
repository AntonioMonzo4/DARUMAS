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

/** Lectura local y renderizado compartidos por todos los tamaños del widget. */
internal object DarumaWidgetRenderer {
  private const val TAG = "DarumaWidget"
  private const val GOALS_FILE_NAME = "daruma-goals.json"
  private const val MAX_GOALS_FILE_BYTES = 2L * 1024 * 1024
  private const val OPEN_FROM_WIDGET_ACTION = "com.amona.daruma.OPEN_FROM_WIDGET"
  private const val MEDIUM_MIN_WIDTH_DP = 220
  private const val MEDIUM_MIN_HEIGHT_DP = 110
  private const val SMALL_MIN_WIDTH_DP = 110
  private const val COMPACT_SMALL_HEIGHT_DP = 132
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

    // Broadcast explícito a nuestros proveedores, sin puentes con JavaScript.
    broadcastWidgetUpdate(
      context,
      DarumaWidgetProvider::class.java,
      smallIds,
      manager,
      R.layout.widget_daruma_small,
    )
    broadcastWidgetUpdate(
      context,
      DarumaMediumWidgetProvider::class.java,
      mediumIds,
      manager,
      R.layout.widget_daruma_medium,
    )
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
      // En circunstancias excepcionales, el refresco directo evita quedarse sin actualizar.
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
    val layoutId = layoutForSize(manager, appWidgetId, defaultLayoutId)
    val views = RemoteViews(context.packageName, layoutId)
    val presentation = presentationFor(
      context,
      snapshot,
      layoutId == R.layout.widget_daruma_medium,
    )

    views.setTextViewText(R.id.widget_heading, presentation.heading)
    views.setTextViewText(R.id.goal_title, presentation.title)
    views.setTextViewText(R.id.progress_text, presentation.progress)
    views.setContentDescription(
      R.id.widget_root,
      context.getString(R.string.daruma_widget_accessibility, presentation.title, presentation.progress),
    )
    views.setOnClickPendingIntent(R.id.widget_root, launchIntent(context, appWidgetId))

    if (layoutId == R.layout.widget_daruma_medium) {
      views.setTextViewText(R.id.daruma_kanji, presentation.kanji)
      views.setTextViewText(R.id.goal_counts, countsText(context, snapshot))
      views.setViewVisibility(
        R.id.widget_progress_bar,
        if (presentation.showProgress) View.VISIBLE else View.GONE,
      )
      views.setProgressBar(R.id.widget_progress_bar, 100, presentation.progressPercent, false)
    }

    try {
      manager.updateAppWidget(appWidgetId, views)
    } catch (error: IllegalArgumentException) {
      // El launcher puede haber retirado el widget entre la lectura y esta actualización.
      Log.w(TAG, "El widget ya no está disponible", error)
    }
  }

  private fun layoutForSize(manager: AppWidgetManager, appWidgetId: Int, defaultLayoutId: Int): Int {
    val options = manager.getAppWidgetOptions(appWidgetId)
    val isMedium = defaultLayoutId == R.layout.widget_daruma_medium
    val width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
      .takeIf { it > 0 } ?: if (isMedium) 240 else SMALL_MIN_WIDTH_DP
    val height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
      .takeIf { it > 0 } ?: if (isMedium) MEDIUM_MIN_HEIGHT_DP else COMPACT_SMALL_HEIGHT_DP + 8

    // Los dos proveedores admiten redimensionado y nunca obligan a cortar el texto
    // por debajo de sus dimensiones mínimas. El pequeño tiene una variante compacta.
    return when {
      width >= MEDIUM_MIN_WIDTH_DP && height >= MEDIUM_MIN_HEIGHT_DP -> R.layout.widget_daruma_medium
      height < COMPACT_SMALL_HEIGHT_DP -> R.layout.widget_daruma_small_compact
      else -> R.layout.widget_daruma_small
    }
  }

  private fun presentationFor(
    context: Context,
    snapshot: GoalsSnapshot,
    isMedium: Boolean,
  ): WidgetPresentation {
    if (snapshot.hasError) {
      return WidgetPresentation(
        title = context.getString(R.string.daruma_invalid_title),
        progress = context.getString(R.string.daruma_invalid_progress),
        heading = context.getString(R.string.daruma_widget_heading),
        kanji = DEFAULT_KANJI,
        showProgress = false,
        progressPercent = 0,
      )
    }

    val goal = snapshot.goal
      ?: return WidgetPresentation(
        title = context.getString(R.string.daruma_empty_title),
        progress = context.getString(R.string.daruma_empty_progress),
        heading = context.getString(R.string.daruma_widget_heading),
        kanji = DEFAULT_KANJI,
        showProgress = false,
        progressPercent = 0,
      )

    val progress = when {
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
      else -> 50 // Un ojo pintado al empezar un deseo; dos al cumplirlo.
    }.coerceIn(0, 100)

    return WidgetPresentation(
      title = goal.title,
      progress = progress,
      heading = context.getString(
        if (goal.completed && isMedium) R.string.daruma_completed_heading else R.string.daruma_widget_heading,
      ),
      kanji = goal.kanji,
      showProgress = true,
      progressPercent = percent,
    )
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

  private fun readGoals(context: Context): GoalsSnapshot {
    val file = File(context.filesDir, GOALS_FILE_NAME)
    if (!file.isFile) return GoalsSnapshot.empty()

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
      // org.json también puede rechazar valores de tipos inesperados.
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
      val title = goal.stringOrNull("title")?.trim()?.replace(whitespace, " ")?.limitCodePoints(160)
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

      goals.add(
        GoalSummary(
          title = title,
          kanji = kanji,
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
    val activeGoal = activeGoals.maxByOrNull { it.createdAt ?: Long.MIN_VALUE }
    val latestCompletedGoal = completedGoals.maxByOrNull { it.createdAt ?: Long.MIN_VALUE }

    // Se prioriza la meta activa más reciente. Si todas están cumplidas, se muestra
    // el último deseo cumplido en lugar de invitar erróneamente a crear la primera meta.
    return GoalsSnapshot(
      goal = activeGoal ?: latestCompletedGoal,
      activeCount = activeGoals.size,
      completedCount = completedGoals.size,
      hasError = false,
    )
  }

  private fun JSONObject.stringOrNull(key: String): String? = opt(key) as? String

  private fun String.limitCodePoints(maxCount: Int): String {
    if (codePointCount(0, length) <= maxCount) return this
    return substring(0, offsetByCodePoints(0, maxCount))
  }

  private data class GoalSummary(
    val title: String,
    val kanji: String,
    val completed: Boolean,
    val createdAt: Long?,
    val subtasksDone: Int,
    val subtasksTotal: Int,
  )

  private data class GoalsSnapshot(
    val goal: GoalSummary?,
    val activeCount: Int,
    val completedCount: Int,
    val hasError: Boolean,
  ) {
    companion object {
      fun empty() = GoalsSnapshot(null, 0, 0, false)
      fun invalid() = GoalsSnapshot(null, 0, 0, true)
    }
  }

  private data class WidgetPresentation(
    val title: String,
    val progress: String,
    val heading: String,
    val kanji: String,
    val showProgress: Boolean,
    val progressPercent: Int,
  )
}
