# Clickbait Blocker

![Clickbait Blocker](icon-128.png)

Extensión para Chrome y Brave que resalta, tacha u oculta textos clickbait en las páginas web. Incluye un listado de frases habituales y permite añadir frases personalizadas.

---

## Instalación desde el ZIP

### 1. Descarga la extensión

Descarga el archivo **ZIP** del proyecto (por ejemplo `clickbait-blocker.zip`).

### 2. Descomprime el archivo

- **Windows:** clic derecho sobre el ZIP → *Extraer todo* y elige una carpeta.
- **Mac:** doble clic en el ZIP para descomprimirlo.
- **Linux:** `unzip clickbait-blocker.zip -d clickbait-blocker`

Asegúrate de tener una **carpeta** con estos archivos dentro: `manifest.json`, `content.js`, `phrases.js`, `popup.html`, `popup.js`, `icon-128.png`.

### 3. Abre la página de extensiones

- **Chrome:** escribe en la barra de direcciones `chrome://extensions` y pulsa Intro.
- **Brave:** escribe `brave://extensions` y pulsa Intro.

### 4. Activa el modo desarrollador

En la esquina **superior derecha** de la página de extensiones, activa el interruptor **"Modo desarrollador"** (o *Developer mode*).

### 5. Carga la extensión

1. Pulsa el botón **"Cargar descomprimida"** (o *Load unpacked*).
2. En el cuadro de diálogo, **selecciona la carpeta** donde descomprimiste el ZIP (la que contiene `manifest.json`).
3. Pulsa **Seleccionar** (o *Abrir*).

La extensión aparecerá en la lista y su icono se añadirá a la barra de extensiones del navegador.

### 6. Uso

- Haz clic en el icono de la extensión para elegir cómo ver los textos clickbait: **tachar**, **ocultar** o **resaltar**.
- Puedes añadir **frases personalizadas** en el popup; se guardan y se aplican al instante en las páginas abiertas.

---

## Actualizar la extensión

Si te envían una nueva versión en ZIP:

1. Descomprime el nuevo ZIP en una carpeta (puedes sobrescribir la anterior).
2. Ve a `chrome://extensions` o `brave://extensions`.
3. Pulsa el botón **recargar** (icono circular) en la tarjeta de Clickbait Blocker.

No hace falta volver a hacer "Cargar descomprimida"; la extensión ya está cargada y solo se actualiza al recargar.
