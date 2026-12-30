package com.amona.daruma

import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.activity.enableEdgeToEdge
import com.amona.daruma.widget.DarumaWidgetProvider

class MainActivity : TauriActivity() {
  private val widgetRefreshHandler = Handler(Looper.getMainLooper())
  private val refreshWidgets = Runnable {
    DarumaWidgetProvider.refreshAll(applicationContext)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
  }

  override fun onResume() {
    super.onResume()
    DarumaWidgetProvider.refreshAll(this)
    // La web guarda con un pequeño debounce: refrescamos también tras la hidratación.
    widgetRefreshHandler.removeCallbacks(refreshWidgets)
    widgetRefreshHandler.postDelayed(refreshWidgets, 750L)
  }

  override fun onPause() {
    // Recogemos el guardado pendiente al salir, sin ningún puente con JavaScript.
    widgetRefreshHandler.removeCallbacks(refreshWidgets)
    widgetRefreshHandler.postDelayed(refreshWidgets, 500L)
    super.onPause()
  }
}
