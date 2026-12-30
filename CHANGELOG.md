# Cambios · DARUMA

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
versionado según [SemVer](https://semver.org/lang/es/).

## [0.3.0] — 2026-12-30

### Corregido
- **El widget no leía las metas**: la app guarda el archivo de datos en `dataDir` (getDataDir de Android) pero el widget buscaba en `filesDir`, por lo que nunca encontraba las metas. Ahora se leen de la ruta correcta, con rutas alternativas de seguridad.

### Cambiado
- **Widget con carrusel de darumas**: ahora los darumas de todas tus metas van pasando uno a uno cada 5 segundos ( ViewFlipper con fundido), cada uno con su color, sus ojos pintados, el título y el progreso de su meta. El pequeño 2×2 y el mediano 4×2 muestran el carrusel completo, y el mediano añade el kanji y la barra de progreso.
- Se genera un drawable por cada daruma (6 colores × 3 estados de ojos) a partir de la imagen original del usuario.
- Versión 0.3.0 en todos los archivos y en la APK (versionCode 3000).

## [0.2.0] — 2026-12-30

### Añadido
- **Daruma nuevo basado en el arte del usuario**: la imagen original se usa tal cual en toda la app; los 6 colores (朱 bermellón, 金 oro, 藍 índigo, 松 verde pino, 紫 púrpura, 柿 caqui) se generan desde esa misma imagen, y los ojos sin pintar se tapan al estilo tradicional.
- **Efecto de pintura de ojos**: el pincel barre en círculo y la tinta aparece con salpicaduras (antes parecía un tachón).
- **Significado de los kanji** aparte: en el selector al crear/editar metas, bajo el daruma de cada tarjeta y en un glosario 「漢字」 en Tradición (16 kanji con lectura y significado).
- **Rediseño estilo templo japonés**: papel washi, torii bermellón y faroles en la cabecera, pétalos de sakura animados, frases en placa ema, olas seigaiha, tipografías Shippori Mincho y Yuji Syuku.
- **Pantalla de Logros**: las metas cumplidas se guardan por año y se pueden compartir como imagen (resumen del año con el daruma y la lista de objetivos conseguidos).
- **Modo oscuro** en Ajustes («templo de noche»).
- **Widgets nativos de Android** para la pantalla de inicio: pequeño 2×2 y mediano 4×2, con la meta activa y su progreso, actualizados al usar la app y periódicamente.
- **Iconos nuevos** generados desde la imagen del usuario (Android, escritorio y favicon).
- Compartir metas y logros genera imágenes con el arte nuevo (Web Share API o descarga).

### Cambiado
- La app de escritorio y el móvil comparten el mismo código; ambos incluyen todas las novedades.
- El proyecto Android (`src-tauri/gen/android`) ahora se versiona en el repositorio (solo fuentes, no artefactos de build).

## [0.1.0] — 2026-12-29

### Añadido
- Primera versión: app de metas con daruma.
- Metas con título, nota, fecha límite, kanji, color y subtareas.
- Mecánica tradicional: un ojo se pinta al fijar la meta y el segundo al cumplirla (ログro completado, sello 達成).
- Seis colores de daruma con su significado tradicional.
- Pantalla de Tradición con la historia del daruma y el significado de cada color.
- Estadísticas, racha de días y gráfico mensual.
- Sonidos (pincel, taiko) y notificaciones de vencimiento.
- App de escritorio (Windows) con bandeja del sistema y APK de Android.
