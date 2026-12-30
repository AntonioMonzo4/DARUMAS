package com.amona.daruma.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.os.Bundle
import com.amona.daruma.R

/**
 * Widget pequeño 2×2: carrusel con los darumas de la persona, pasando uno a uno.
 */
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

/** Widget mediano 4×2: mismo carrusel, con más información de cada meta. */
class DarumaMediumWidgetProvider : DarumaWidgetProvider() {
  override val layoutId: Int
    get() = R.layout.widget_daruma_medium
}
