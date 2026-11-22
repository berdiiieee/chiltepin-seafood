# Chiltepin Seafood: sitio web

Sitio del restaurante **Chiltepin Seafood**, mariscos del Pacífico en Durango, con dos sucursales: Plaza Real y Plaza 450.
Es una SPA en React. El menú, las imágenes administrables y todos los formularios están conectados al backend del
proyecto (`https://backend-chiltepin.onrender.com`).

- **Idiomas:** español (predeterminado) e inglés.
- **Temas:** oscuro (predeterminado) y claro "crema".
- **Versión:** 5.6. Escritorio y celular terminados; falta la aprobación del dueño en algunas páginas y los datos del negocio (ver *Pendientes*).

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | React 19, JavaScript (sin TypeScript) |
| Bundler | Vite |
| Rutas | `react-router-dom` v7 (`BrowserRouter`) |
| Estilos | CSS plano con variables (`src/css/styles.css` + `src/css/components.css`) |
| Tipografías | Anton (títulos), Oswald (navegación), Lora (texto), servidas desde el propio sitio con Fontsource |
| Animaciones | CSS + View Transitions API (cambio de página, tema e idioma) |
| Backend | API externa en Render (ver [`docs/BACKEND.md`](docs/BACKEND.md)) |
| Calidad | ESLint 9 · Vitest · GitHub Actions (lint + pruebas + build en cada PR) |
| Hosting | Vercel (`vercel.json`) |

## Arranque rápido

```bash
npm install
npm run dev        # http://localhost:5173 (en desarrollo /api se reenvía al backend, sin CORS)
npm run build      # compila a dist/
npm run preview    # sirve dist/ para probar la versión de producción
npm run dev:pedidos # igual que dev, con los pedidos a domicilio en modo DEMO (ver docs/PEDIDOS.md)
npm run lint       # ESLint
npm test           # Vitest: horarios de Durango, fechas de reservas y eventos, teléfonos, menú, pedidos, diccionarios, imágenes
npm run check      # lint + pruebas + build (lo mismo que corre el CI)
npm run imagenes   # genera los WebP de cada foto de public/img (ver «Imágenes»)
```

**Variables de entorno** (copiar `.env.example` a `.env`):

| Variable | Para qué |
|---|---|
| `VITE_API_URL` | URL del backend, sin `/` al final. Por defecto `https://backend-chiltepin.onrender.com` |
| `VITE_HERO_DESDE_PANEL` | `true` para que el carrusel del Inicio use las fotos del panel (sección `carrusel`). Por defecto usa las fotos locales |
| `VITE_PEDIDOS` | Pedidos a domicilio propios: `off` (por defecto), `demo` (simulado) u `on` (backend real). **En producción se queda en `off`** hasta que el servicio esté listo |
| `VITE_GOOGLE_MAPS_KEY` · `VITE_TURNSTILE_SITE_KEY` | Llaves públicas para los pedidos (mapa de la dirección y antibots). Opcionales en la demo |
| `VITE_SITE_URL` | Dominio final, con `https` y sin `/` al final (`https://chiltepin.com`). Con él: canonical por página, `og:image` absoluta, `sitemap.xml`, `robots.txt` con el sitemap y los datos del restaurante para Google. Vacío = nada de eso |

## Despliegue (Vercel)

- **Build:** `npm run build`. **Salida:** `dist/`.
- `vercel.json` manda todas las rutas a `index.html` (SPA) y define caché larga para `/assets` e imágenes.
- **Variables en Vercel:** `VITE_API_URL` y, en cuanto exista el dominio, `VITE_SITE_URL` (en Production). **No** pongas `VITE_PEDIDOS` en producción hasta que los pedidos estén listos.
- `vercel.json` también manda cabeceras de seguridad; la Content-Security-Policy está en modo *Report-Only* (ver `docs/BACKEND.md` §7.10).
- **CORS:** el backend debe permitir el dominio del sitio, porque en producción el navegador lo llama directo.

---

## Páginas

| Ruta | Página |
|---|---|
| `/` | Inicio: hero con carrusel, sucursales, banda de foto, "Del mar a tu mesa", Instagram |
| `/menu` | Carta completa (viene del panel) con categorías fijas y promociones de la semana |
| `/horarios` | Sucursales (resumen) |
| `/horarios/plaza-real`, `/horarios/plaza-450` | Detalle: datos, fotos, mapa y promociones de la sucursal |
| `/delivery` | A domicilio (Rappi / DiDi Food por sucursal). Con `VITE_PEDIDOS` encendido: pedidos propios, más `/delivery/pedido`, `/delivery/seguimiento/:token` y `/terminos-de-venta` |
| `/eventos?tipo=privados` · `/eventos?tipo=catering` | Eventos privados y catering, con formulario de cotización |
| `/acerca` | Nuestra historia |
| `/contacto` | Contacto, con formulario |
| `/boletin` | Suscripción al boletín |
| `/aviso-de-privacidad` | Aviso de privacidad (LFPDPPP) |
| `*` | 404 |

La reservación de mesa es un panel lateral que se abre desde cualquier página.

## Estructura

```
├── index.html               Punto de entrada (aplica el tema guardado antes de pintar)
├── vercel.json · vite.config.js · .env.example
├── CHANGELOG.md             Qué cambió en cada versión (visible · correcciones · interno)
├── docs/BACKEND.md          Contrato con el backend: endpoints, validaciones, campos opcionales
├── docs/PENDIENTES_BACKEND.md  Lo que falta del lado del backend, por prioridad (CORS, validaciones, antibots…)
├── public/img/ · public/video/   Fotos y videos (rutas absolutas /img/..., /video/...)
├── scripts/video.swift      Prepara los videos del sitio en una Mac (H.264, recortes, versión en alta)
├── scripts/imagenes.mjs     Genera los WebP (varios anchos) de cada foto y el manifiesto src/data/imagenes.json
├── eslint.config.js · .github/workflows/ci.yml
├── src/
│   ├── main.jsx · App.jsx   Montaje, rutas, transición entre páginas, panel de reservas
│   ├── routes.js            Claves antiguas de página → URLs reales
│   ├── api/                 client.js (get/post, 60 s, errores tipados) · errores.js (mensajes)
│   ├── config/              negocio.js (datos del negocio) · api.js (qué se manda al backend)
│   ├── context/             Preferencias.jsx (tema e idioma + traducción t())
│   ├── i18n/                es.js · en.js (textos del sitio) · menu-en.js · menu.js (contenido del panel en inglés)
│   ├── data/                menuRespaldo.js · menuNormalizar.js · bebidasSubgrupos.js · promos.js · instagram.js
│   ├── hooks/               useMenu · useImagenes · useAntibot · useTituloPagina · useIntersectionObserver · …
│   ├── utils/               horario.js (abierto/cerrado, horas) · imagen.js (srcset WebP) · transicion.js (View Transitions)
│   ├── __tests__/           Pruebas de Vitest
│   ├── components/          Header, Footer, ReservationSidebar, Carousel, Galeria, CabeceraPagina, Campo, …
│   ├── pages/               Una por ruta
│   └── css/                 styles.css (base) · components.css (todo lo nuevo, al final)
└── docs/PEDIDOS.md          Pedidos a domicilio propios: estado del front y pendientes
```

---

## Cómo funciona

### Datos del negocio
Todo lo que se repite en varias páginas vive en **`src/config/negocio.js`**: horario, sucursales (dirección,
teléfono, mapa, apps de delivery, fotos), reglas de reservación, correo, redes y datos del aviso de privacidad.
`WHATSAPP` está vacío: el botón de WhatsApp aparece solo cuando tiene un número.

### Menú (desde el panel)
`src/hooks/useMenu.js` pide `GET /api/menu` una vez por visita. La primera vez se pide al abrir el sitio, lo que
además "despierta" al backend de Render. Con esa respuesta se pintan secciones, platillos, precios y
promociones; no hay platillos fijos en la página.

- Si el backend no responde, se muestra la copia guardada (`src/data/menuRespaldo.js`) con el aviso
  *"Precios y platillos sujetos a cambios; confírmalos en tu sucursal."*
- Si responde, el aviso dice *"Precios actualizados al …"*.
- Las secciones nuevas del panel aparecen solas, con un icono genérico.
- Los subgrupos de Bebidas salen de `src/data/bebidasSubgrupos.js` o del campo `subcategoria`, si el panel lo manda.

### Formularios
Reservaciones, contacto, eventos/catering y boletín envían a `POST /api/reservas | contacto | catering | boletin`.

- Cada campo tiene los mismos límites que el backend.
- Los errores se muestran según su tipo: datos, duplicado, límite de intentos, servidor o red.
- Si un envío tarda más de 5 s, aparece un aviso de que el servidor está despertando.
- Formatos exactos y reglas: [`docs/BACKEND.md`](docs/BACKEND.md).

### Idioma y tema
Los controles están en la línea legal del pie: **ES · EN** y el sol/luna. Se guardan en el navegador
(`localStorage`).

- **Textos:** todo el texto visible sale de `src/i18n/es.js` y `src/i18n/en.js`, con las mismas claves.
  En los componentes se usan con `const { t } = useT(); t('menu.titulo')`.
  **Para agregar o cambiar un texto, edítalo en los dos archivos.** Las partes entre `**` salen en negritas.
- **Contenido del panel en inglés:** se toma el campo `*_en` del panel si existe; si no, `src/i18n/menu-en.js`; si no, se queda en español.
  Los nombres de los platillos no se traducen.
- **Valores fijos en español:** los que valida el backend se envían siempre en español
  (`tipoMensaje`, `tipoEvento`, nombre de la sucursal).
- **Aviso de privacidad:** el texto legal se queda en español. En inglés solo se muestra una nota.
- **Modo claro:** los grises son variables con nombre de su valor oscuro (`--g-333`, `--g-cfcfcf`…), definidas en
  `styles.css` y redefinidas en `:root[data-tema="claro"]` al final de `components.css`. En estilos nuevos usa esas
  variables en lugar de colores fijos. El blanco fijo (`#fff`) solo va sobre rojo o sobre fotos.

### Imágenes
Cada foto local de `public/img` (`.jpg`) tiene versiones WebP de varios anchos (`foto-480.webp`, `-800`, `-1200`…
hasta el ancho original) que se generan con `npm run imagenes` y se suben al repo junto con `src/data/imagenes.json`.
Las `<img>` usan `fotoProps(src, sizes)` (`src/utils/imagen.js`): el JPG queda como respaldo y el navegador elige el
WebP según el ancho de pantalla y de la foto (`sizes`). Las fotos originales no se modifican. Para agregar una foto:
ponla en `public/img`, corre `npm run imagenes` y sube los archivos nuevos (una prueba avisa si falta alguno). Los
carruseles piden solo la foto actual y sus vecinas. Las fotos que sube el panel se muestran tal cual llegan.

### Imágenes administrables
`useImagenes(seccion, respaldo)` combina las fotos subidas al panel (`GET /api/imagenes?seccion=`) con las fotos
locales. Lo usan las fotos de cada sucursal.

### Movimiento
Hay una sola curva de animación para todo el sitio (`--curva`). Animaciones que existen hoy:

- **Splash de bienvenida** (`src/components/Splash.jsx`): solo la primera vez que se abre el sitio en la pestaña, en cualquier página. El logo se escribe a mano, aparece el chiltepín y, al terminar, viaja hasta su lugar en la barra mientras el fondo se desvanece. Se salta con un clic o una tecla.
- **Cambio de página:** View Transition, en `App.jsx#irA`.
- **Cambio de tema:** un círculo que crece desde el botón del pie.
- **Cambio de idioma:** fundido cruzado.
- **Barra de arriba:** se esconde al bajar y vuelve al subir.
- **Menú:** la línea de las categorías se desliza de una a otra.
- **Carruseles:** responden a teclado, swipe, trackpad horizontal y arrastre con mouse.

Todo respeta *"reducir movimiento"* del sistema.

---

## Pendientes conocidos

- **Datos del dueño:** número de WhatsApp, responsable legal y fecha final del aviso de privacidad, fotos en alta
  resolución (las actuales son de baja resolución) y confirmar cifras ("200+ clientes por día").
- **Dominio final:** el SEO ya está listo; al tener el dominio solo hay que poner `VITE_SITE_URL` en Vercel (Production)
  y volver a desplegar. Después, dar de alta el sitemap en Google Search Console.
- **Backend:** CORS para el dominio final, validar en el servidor las reglas de reservación (lunes a viernes,
  horario) y aceptar `idioma` en los formularios (ver `docs/BACKEND.md`).

- **Pedidos a domicilio propios:** en desarrollo, solo en modo demo. Front: diseño fino y pendientes en
  [`docs/PEDIDOS.md`](docs/PEDIDOS.md). Backend: contrato completo en [`docs/BACKEND.md`](docs/BACKEND.md) §7.

## Historial

El detalle de cada versión (qué ve el visitante, qué se corrigió y qué es interno) está en **[`CHANGELOG.md`](CHANGELOG.md)**.
Resumen:

| Versión | De qué trató |
|---|---|
| **v5.8** | Cualquier tamaño de ventana y tablets: menú hamburguesa en Chrome, barra a 1101–1279 px, celular en horizontal, Fold y ultra anchos |
| **v5.7.1** | Pedidos a domicilio (apagados): mapa, Turnstile del checkout, seguimiento, hora vencida, cancelar y resumen |
| **v5.7** | Tipografías desde el propio sitio y SEO listo para el dominio (`VITE_SITE_URL`: canonical, sitemap, datos del restaurante) |
| **v5.6.1** | Correcciones de la auditoría de la v5.6: puntos del carrusel del Inicio, campo trampa y orden para encender Turnstile |
| **v5.6** | Limpieza, calidad y rendimiento: fotos en WebP, ESLint + Vitest + CI, react-router 7, arreglo de 360 px |
| **v5.5** | Revisión técnica, fase 3: Instagram al acercarse, splash con el logo a la barra, antibots, SEO por página |
| **v5.4** | Revisión técnica, fase 2: pantalla de error, candado de doble envío, límites de fecha de reservas y eventos |
| **v5.3** | Revisión técnica, fase 1: menú móvil, teléfonos de 10 dígitos, mensajes de error claros |
| **v5.2** | Pantallas grandes, videos en alta calidad y limpieza del sitio y la API anteriores |
| **v5.1** | Ajustes móviles y pedidos a domicilio propios en modo demo |
| **v5.0** | Rediseño completo, rutas reales, menú desde el panel, inglés y modo claro |
| **v4.0 y anteriores** | React + Vite (v4); sitio estático y panel Express (v1–v3) |
