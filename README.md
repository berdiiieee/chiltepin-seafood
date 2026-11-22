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
| Tipografías | Google Fonts: Anton (títulos), Oswald (navegación), Lora (texto) |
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

## Despliegue (Vercel)

- **Build:** `npm run build`. **Salida:** `dist/`.
- `vercel.json` manda todas las rutas a `index.html` (SPA) y define caché larga para `/assets` e imágenes.
- **Variable en Vercel:** `VITE_API_URL`. **No** pongas `VITE_PEDIDOS` en producción hasta que los pedidos estén listos.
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
- **Dominio final:** con él se cierra el SEO (`og:image` absoluta, canonical, sitemap, datos del restaurante para Google).
- **Backend:** CORS para el dominio final, validar en el servidor las reglas de reservación (lunes a viernes,
  horario) y aceptar `idioma` en los formularios (ver `docs/BACKEND.md`).

- **Pedidos a domicilio propios:** en desarrollo, solo en modo demo. Front: diseño fino y pendientes en
  [`docs/PEDIDOS.md`](docs/PEDIDOS.md). Backend: contrato completo en [`docs/BACKEND.md`](docs/BACKEND.md) §7.

## Historial

| Versión | Cambios |
|---|---|
| **v5.6** | Limpieza, calidad y rendimiento. **Rendimiento:** las fotos ahora salen en WebP con varios tamaños (el navegador elige según la pantalla) y los carruseles piden solo la foto actual y sus vecinas: el Inicio baja de ~5.0 MB a ~2.1 MB de imágenes en escritorio y de ~4.4 MB a ~2.2 MB en un celular de pantalla 3x. **Celular:** en pantallas de 360 px la columna de "Del mar a tu mesa" se salía y cortaba el título y el texto a la derecha; corregido (probado en WebKit y Chromium de 360 a 1180 px, en los dos temas, sin desbordes). **Formularios:** con Turnstile encendido, el botón de enviar espera el token ("Verificando…") para que el primer envío no salga sin cabecera; si Turnstile no carga o tarda más de 10 s, se libera y la petición sale sin la cabecera (el backend decide; ver `docs/PENDIENTES_BACKEND.md` §1). **Dependencias:** `react-router-dom` 7 (cierra los 2 avisos de `npm audit`; el JS crece ~8 KB comprimido), React 19.3 y Vite plugin 6.3. **Calidad:** ESLint, 49 pruebas con Vitest (horarios de Durango, último día reservable, fechas de eventos, teléfonos, rutas, menú, reglas de pedidos, diccionarios es/en, mensajes de error, imágenes) y un GitHub Action que corre lint, pruebas y build en cada PR. **Limpieza:** fuera unas 200 reglas de CSS de clases que ya no existen (`styles.css` baja de 34 a 18 KB), un hook y dos fotos duplicadas o sin uso, y las variables y animaciones sin referencia; comprobado con capturas antes/después de 13 rutas × 3 tamaños × 2 temas, sin diferencias (salvo animaciones, que también varían entre dos capturas de lo mismo). |
| **v5.5** | Correcciones de la revisión técnica (fase 3). Instagram ya no se descarga al abrir el sitio: empieza a cargar cuando la sección está a una pantalla de distancia, sin botón. La pantalla de bienvenida termina con el logo viajando a la barra en lugar de subir como cortina (también si se salta a media escritura). Reservaciones, contacto, eventos y boletín llevan defensas contra bots: un campo oculto que, si viene lleno, finge éxito sin enviar nada, y Cloudflare Turnstile listo pero apagado hasta que haya llave y el backend lo valide (cabecera `CF-Turnstile-Token`, un token nuevo por intento). Las páginas de pedidos se descargan solo al entrar a ellas, no al abrir el sitio (ahorro pequeño, unos 15 KB, porque su código es chico: al abrir se descargan ~423 KB de JS, 131 KB comprimidos). Los precios y títulos rojos del Menú se aclaran un poco en modo oscuro (de 3.5:1 a 4.56:1 de contraste; botones y marca sin cambio). SEO: cada página tiene su título y descripción (en español e inglés) y la 404, los pedidos y el seguimiento llevan `noindex`; canonical, sitemap, `og:image` absoluta y datos del restaurante para Google esperan al dominio final. |
| **v5.4** | Correcciones de la revisión técnica (fase 2). Si una página falla al dibujarse, ya no queda en blanco: aparece "Algo salió mal" con los teléfonos de las dos sucursales, "Recargar la página" e "Ir al inicio" (la barra y el pie siguen funcionando). Dos clics rápidos ya no mandan dos veces un formulario. Las reservaciones se pueden hacer con hasta una semana de anticipación (5 días hábiles; todos los días posibles aparecen como botones y se quitó "Otra fecha") y las cotizaciones de eventos y catering con hasta un mes (`RESERVACIONES.maxDiasHabilesAdelante` y `EVENTOS_MAX_MESES` en `negocio.js`). Eventos usa la fecha de Durango, no la del visitante. Lista de pendientes del backend en `docs/PENDIENTES_BACKEND.md`. |
| **v5.3** | Correcciones de la revisión técnica (fase 1). En celular, abrir y cerrar el menú sin elegir nada ya no regresa la página al inicio. Contacto, boletín y eventos piden un teléfono de 10 dígitos y lo mandan solo con números (antes aceptaban `+++++++`). El menú solo dice "Precios actualizados al …" si el panel manda la fecha; si no, "Precios sujetos a cambio; confírmalos en tu sucursal". Los mensajes técnicos del servidor ("property … should not exist") se cambian por uno claro para el cliente. "Bolsa de trabajo" es un botón y su aviso se cierra con Esc y no deja salir el foco. Sin el punto doble en "11:30 a. m..". Dependencias de compilación actualizadas (`npm audit fix`: vite, postcss, nanoid, source-map-js) y fuera 8 fotos que no se usaban (~1.4 MB). |
| **v5.2** | Pantallas grandes: desde 2000 px todo escala hasta 125 % (monitores de 32") en lugar de dejar una columna angosta, y el hero llena la primera pantalla. Videos en alta calidad desde 1600 px (los teléfonos y laptops siguen con los ligeros); herramienta `scripts/video.swift` para prepararlos. Aviso de envío propio "próximamente" en A domicilio. **Correcciones:** el checkout ya no se queda en "Calculando tu total…" si la cotización falla y no deja confirmar con un total viejo; la propina solo se cobra a domicilio; la calle y el pin del mapa siempre son la misma dirección; las reservaciones no aceptan fechas ni horas que ya pasaron. **Limpieza:** se quitaron el sitio HTML anterior (`legacy/`) y la API Express con su panel (`server.js`, `panel/`, `data/`), que el sitio ya no usaba; siguen en el historial de git (v3.x). |
| **v5.1** | Ajustes de la versión móvil. Pedidos a domicilio propios en **modo demo** (apagados en producción): Menú en modo pedido, checkout, seguimiento, términos de venta y contrato para el backend. Cabeceras de seguridad en `vercel.json`. |
| **v5.0** | Rediseño completo de escritorio. Rutas reales (`react-router-dom`). Menú 100 % desde el panel, con respaldo y aviso de precios. Formularios conectados al backend con validaciones iguales a las del servidor. Inglés y modo claro. Transiciones entre páginas, tema e idioma. Barra que se esconde al bajar. Carruseles con trackpad y arrastre. |
| **v4.0** | Migración a React SPA (Vite). Componentes y hooks; sin manipulación directa del DOM. |
| **v3.1** | Menú hamburguesa, responsive móvil, swipe en carruseles, `prefers-reduced-motion`. |
| **v3.0** | Panel admin (`/panel`), API REST Express, `data/menu.json` editable, SEO. |
| **v2.0** | Sitio completo: 7 páginas estáticas. |
| **v1.0** | Commit inicial: Chiltepin Plaza Real. |
