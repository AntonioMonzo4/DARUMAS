package com.amona.daruma.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.os.Bundle
import com.amona.daruma.R

/** Widget compacto: también sirve como base del widget mediano. */
open class DarumaWidgetProvider : AppWidgetProvider() {
  protected open val layoutId: Int
    get() = R.layout.widget_daruma_small

  override fun onUpdate(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetIds: IntArray,
  ) {
    DarumaWidgetRenderer.updateWidgets(context, appWidgetManager, appWidgetIds, layoutId)
  }

  override fun onAppWidgetOptionsChanged(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: Int,
    newOptions: Bundle,
  ) {
    DarumaWidgetRenderer.updateWidget(context, appWidgetManager, appWidgetId, layoutId)
  }

  companion object {
    fun refreshAll(context: Context) {
      DarumaWidgetRenderer.refreshAll(context)
    }
  }
}

/** Widget 4 × 2, con el mismo lector de metas y el mismo enlace a la app. */
class DarumaMediumWidgetProvider : DarumaWidgetProvider() {
  override val layoutId: Int
    get() = R.layout.widget_daruma_medium
}
