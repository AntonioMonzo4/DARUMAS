# DARUMA 目標記録

App de metas y objetivos inspirada en el **daruma** japonés: fija una meta, píntale un ojo al daruma y, cuando la cumplas, píntale el otro. *Cae siete veces, levántate ocho* (七転八起).

![DARUMA — pantalla principal](docs/screenshot.png)

## Características

- **Metas con daruma**: cada objetivo es un muñeco daruma con su color y su kanji. Al crearlo se pinta el primer ojo; al cumplirlo, el segundo (con animación de pincel).
- **Daruma SVG vectorial**: ilustración dibujada a mano en SVG puro, estilo *mingei* plano con cara tradicional de daruma (ojos con anillo amarillo, cejas emplumadas, nariz y boca rojas, mentón festoneado). Nítida a cualquier tamaño y con las 6 paletas de color.
- **Colores con significado**: bermellón, oro, índigo, verde pino, púrpura y caqui — cada uno con su tradición japonesa explicada.
- **Pasos por meta**, fechas límite, rachas de días y progreso global.
- **Tradición**: pantalla con la historia del daruma y el significado de cada color.
- **Sin emojis**: interfase limpia con iconos SVG.
- **Multiplataforma**: escritorio (Windows, con bandeja del sistema) y **Android nativo**.

## Tecnología

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + TypeScript + Vite |
| Animaciones | Framer Motion |
| Rutas | React Router (HashRouter) |
| App nativa | Tauri v2 (Rust) |
| Android | NDK r27 + Gradle |

## Desarrollo

```bash
npm install
npm run dev          # web en http://localhost:5173
npm run tauri:dev    # app de escritorio
npm run build        # build web de producción
npm run lint         # oxlint
```

## Android

El APK se genera con Tauri + Gradle (hace falta el Android SDK y el NDK r27):

```bash
npx tauri android init     # solo la primera vez
npx tauri android build
```

> En Windows, Tauri necesita poder crear symlinks (Modo Desarrollador). El proyecto compila también sin él: véase `src-tauri/gen/android`.

El APK resultante (arm64) se firma con `apksigner` y se instala directamente en el móvil.

## Estructura

```
src/
├── components/     # Daruma SVG, tarjetas, navegación, formularios
├── screens/        # Metas, Tradición, Ajustes
├── state/          # AppContext (metas, sonido, toasts)
├── lib/            # almacenamiento, sonido, compartir
└── types.ts        # modelos y paletas de color
src-tauri/          # backend Rust (Tauri v2)
public/             # iconos e imágenes
```

## Datos

Las metas se guardan localmente en un archivo JSON junto al ejecutable (o en el directorio de datos de la app en Android). Sin cuentas, sin nube, sin conexión.
