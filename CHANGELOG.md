# Historial de cambios

Qué cambió en cada versión del sitio, de la más nueva a la más vieja. Cada versión agrupa lo que ve el visitante, lo que
se corrigió y lo que solo toca a quien desarrolla. Se actualiza con cada PR a `main` (una entrada nueva arriba) y el
README enlaza aquí. El detalle de cada cambio está en los commits, que describen el problema que resolvían.

**Cómo leerlo:** 🟢 lo nota el visitante · 🔧 corrección de un error · ⚙️ interno (código, herramientas, dependencias).

---

## v5.8: cualquier tamaño de ventana y tablets (22 nov 2026)

Lo aprobado se ve igual: celular en vertical y escritorio desde 1280 px. Se comparó píxel a píxel contra la v5.6.1 en
13 páginas a 360, 390, 430, 1280, 1440, 1512, 1920 y 2560 px.

**🟢 Visible**
- **Celular en horizontal y ventanas bajas (≤560 px de alto):** la portada cabe en la pantalla con el título, el texto y
  "Reservar mesa" a la vista. Antes medía 560 px fijos y el botón quedaba fuera. Las categorías del Menú van sin iconos
  para no tapar un tercio de la pantalla, y el menú a pantalla completa tiene renglones más bajos.
- **Tablet (701–1100 px):** Instagram en dos columnas, con la altura real de cada publicación. Las tres columnas quedaban
  más angostas que el embed (~326 px).
- **Pantallas táctiles de cualquier tamaño (iPad):** los enlaces chicos tienen el área para el dedo que ya tenían en
  celular, y el nombre de la otra sucursal junto a la flecha se ve sin pasar el mouse.
- **Monitores de más de 2560 px (ultra anchos, 4K al 100 %):** el texto y las columnas siguen creciendo un poco, hasta 24 px
  de base. Hasta 2560 px nada cambia.

**🔧 Corregido**
- **Menú hamburguesa en Chrome y Android (≤1100 px):** en la versión publicada se abría en una franja de 34 px en vez de a
  pantalla completa. Al minificar el CSS se perdía `backdrop-filter: none` porque iba junto a su copia con prefijo
  `-webkit-`, y el desenfoque de la barra encerraba al menú. En Safari y en `npm run dev` no se notaba.
- **Barra de escritorio entre 1101 y 1279 px (ventana angosta, iPad horizontal):** "Reservar mesa" y las flechas de los
  submenús se partían en dos renglones. El espacio entre enlaces ahora crece poco a poco hasta el de siempre en 1280 px.
- **Galerías del Inicio ("Del mar a tu mesa") y de Sucursales ("Ven a vernos"):**
  - **Tablet (701–1100 px):** en el Inicio las columnas terminaban a distinta altura, con la orilla de abajo dispareja y
    un hueco. Ahora el mosaico tiene proporción 5:4 y cierra parejo abajo, como en escritorio. En Sucursales las tres
    fotos salían unas apaisadas y otras verticales; ahora son tres verticales iguales con la del centro más baja.
  - **1101–1279 px:** estiradas a la altura del texto quedaban como tiras angostas (proporción de 0.35 a 0.57). Ahora son
    dos columnas, con la proporción de una laptop de 1440 px, y las fotos que no caben siguen en el visor (decisión del dueño).
- **Pantallas de 280–340 px (Galaxy Fold, ventana mínima):** "Encuéntranos" y las apps de A domicilio se salían de la pantalla.
- **Fotos borrosas en tablet:** Nuestra historia, A domicilio y Sucursales declaraban un ancho de foto (`sizes`) distinto al
  real, y el navegador bajaba una versión a la mitad del tamaño necesario.

**⚙️ Interno**
- `src/utils/cortes.js`: los cortes de 700 y 1100 px en un solo lugar para el JS. `Header.jsx` y `EventsPage.jsx` ya no
  repiten `window.innerWidth <= …`. Hook `useConsulta(consulta)` y `useEsTablet()` en `hooks/useEsMovil.js`.
- Prueba nueva `cortes.test.js`: los cortes del JS existen en el CSS, y no vuelve el par `backdrop-filter: none` +
  `-webkit-backdrop-filter: none` que rompía el menú.
- Revisión con un barrido automático en Chromium y WebKit: 280–3840 px, 17 dispositivos (celulares y tablets en vertical
  y horizontal), 13 páginas, inglés, modo claro, pedidos en demo, menú abierto y panel de reservas. Sin desbordes, recortes
  ni encimados.

---

## v5.7.1: pedidos a domicilio, correcciones del front (22 nov 2026)

Los pedidos siguen apagados en producción (`VITE_PEDIDOS=off`): el visitante no nota nada. Son las fallas de pedidos
de la auditoría del 20 nov que solo dependían del sitio; las que dependen del backend siguen en
`docs/PENDIENTES_BACKEND.md` §3.

**🔧 Corregido**
- **Mapa en blanco (P-02):** al pasar de "A domicilio" a "Paso a recoger" y regresar, el mapa quedaba ligado a un
  contenedor que ya no existía. Ahora se suelta al salir y se crea uno nuevo al volver.
- **Turnstile en el checkout (P-03):** usa el mismo `useAntibot` que los formularios. El botón espera el token
  ("Verificando…") y, si el pedido falla, se pide un token nuevo para el reintento (cada token sirve una sola vez).
- **Seguimiento sin reintento (P-07):** si la primera consulta fallaba (servidor dormido), la página se quedaba en
  error. Ahora vuelve a consultar cada 15 s, tiene "Intentar de nuevo" y no encima consultas.
- **Hora programada vencida (P-08):** si la hora elegida sale de la ventana con el reloj, se quita y se avisa "Esa
  hora ya no está disponible", en lugar de mandarla y que el servidor la rechace.
- **Cancelar y resumen (P-10):** si cancelar responde 409 (el pedido ya entró a cocina), se trae el estado real, se
  quita el botón y el aviso se queda a la vista. El resumen del checkout muestra los importes que cobra el servidor y
  avisa si cambiaron respecto a la vista previa.

**⚙️ Interno**
- `importesDelServidor` en `src/data/pedido.js`, con 4 pruebas nuevas.

---

## v5.7: tipografías propias y SEO listo para el dominio (22 nov 2026)

Sin cambios de diseño: las letras se ven igual.

**🟢 Lo que se nota**
- Las tipografías (Anton, Oswald y Lora) se sirven desde el propio sitio en vez de Google Fonts: abrir la página ya
  no conecta al visitante con Google. Mismos pesos que antes. El aviso de privacidad se actualizó.

**🔧 SEO (se enciende con el dominio)**
- Nueva variable `VITE_SITE_URL`. Con el dominio final, el sitio agrega canonical por página y el build agrega
  `og:image` con dirección completa (la que usan WhatsApp y Facebook), `sitemap.xml`, `robots.txt` con el sitemap y
  los datos de las dos sucursales para Google (schema.org/Restaurant: dirección, coordenadas, teléfono, horario,
  menú y redes). Sin la variable, todo queda como antes.

**⚙️ Interno**
- `@fontsource/anton`, `@fontsource/oswald` y `@fontsource/lora`.
- `src/utils/seoEstatico.js` con las funciones del SEO (las usan `vite.config.js` y `useTituloPagina`) y 9 pruebas nuevas.
- La CSP conserva `fonts.googleapis.com` y `fonts.gstatic.com`: los usa Google Maps cuando se encienden los pedidos.

---

## v5.6.1: correcciones de la auditoría de la v5.6 (22 nov 2026)

**🔧 Corregido**
- **Carrusel del Inicio:** los puntos ya se pueden tocar en celular. Su área táctil más grande (20 × 24 px) quedaba
  recortada por un `overflow: hidden`, así que en la práctica medían 14 × 4 px. Los otros carruseles ya estaban bien.
- **Campo trampa de los formularios:** nombre sin significado para el navegador y marcas para que los gestores de
  contraseñas no lo llenen. Si el autocompletado lo llenaba, el formulario fingía éxito y el envío real se perdía.

**⚙️ Interno**
- `docs/PENDIENTES_BACKEND.md`: el orden para encender Turnstile **no** se puede invertir. Si el backend no permite la
  cabecera `CF-Turnstile-Token` en CORS, el navegador bloquea todos los formularios. Se agregó cómo comprobar con `curl`
  la petición previa (OPTIONS) que hace el navegador.

---

## v5.6: limpieza, calidad y rendimiento (21 nov 2026)

Sin cambios de diseño: el sitio se ve igual, pesa menos y está mejor protegido contra errores.

**🟢 Más rápido**
- Las fotos se sirven en WebP con varios tamaños: el navegador baja la que le conviene según la pantalla.
- Los carruseles piden solo la foto que se ve y sus vecinas, no todas a la vez (el de Plaza Real tiene 8).
- Peso de las imágenes del Inicio: de ~5.0 MB a ~2.1 MB en una computadora, y de ~4.4 MB a ~2.2 MB en un celular de pantalla 3x.

**🔧 Corregido**
- **Celular de 360 px:** el bloque "Del mar a tu mesa" se salía de la pantalla y cortaba el título y el texto por la derecha.
  Probado de 360 a 1180 px, en los dos temas, con Chromium y WebKit (Safari): sin desbordes.
- **Formularios con Turnstile encendido:** el botón de enviar espera el token ("Verificando…") para que el primer envío no
  salga sin la cabecera. Si Turnstile no carga, falla o tarda más de 10 s, el botón se libera y la petición sale sin cabecera
  (el backend decide; ver `docs/PENDIENTES_BACKEND.md` §1).

**⚙️ Interno**
- `react-router-dom` 7 (cierra los 2 avisos de `npm audit`; el JS comprimido crece ~8 KB), React 19.3 y plugin de Vite 6.3.
- ESLint, 49 pruebas con Vitest y un GitHub Action que corre lint, pruebas y build en cada PR (`npm run check` hace lo mismo en local).
  Las pruebas cubren horarios de Durango, último día reservable, fechas de eventos, teléfonos, rutas, menú, reglas de pedidos,
  diccionarios es/en, SEO por ruta, mensajes de error e imágenes.
- `npm run imagenes` genera los WebP y `src/data/imagenes.json`; las fotos originales no se tocan.
- Limpieza: unas 200 reglas de CSS de clases que ya no existen (`styles.css` baja de 34 a 18 KB), un hook sin uso y dos fotos
  duplicadas o sin uso. Comprobado con capturas antes y después de 13 rutas × 3 tamaños × 2 temas, sin diferencias.
- Docs: la lista del backend aclara cómo se comporta Turnstile.

---

## v5.5: revisión técnica, fase 3 (21 nov 2026)

**🟢 Lo que se nota**
- Instagram ya no se descarga al abrir el sitio: empieza a cargar cuando la sección está a una pantalla de distancia (sin botón).
- La pantalla de bienvenida termina con el logo viajando a su lugar en la barra, en vez de subir como cortina; también si se salta a media escritura.
- Los precios y títulos rojos del Menú se aclaran un poco en modo oscuro (de 3.5:1 a 4.56:1 de contraste, para leerse mejor). Botones y marca, igual.

**🔧 Seguridad y SEO**
- Reservaciones, contacto, eventos y boletín llevan defensas contra bots: un campo oculto que, si viene lleno, finge éxito sin enviar nada,
  y Cloudflare Turnstile listo pero **apagado** hasta que haya llave y el backend lo valide (cabecera `CF-Turnstile-Token`, un token nuevo por intento).
- Cada página tiene su título y descripción (en español e inglés). La 404, los pedidos y el seguimiento llevan `noindex`.
- Pendiente del dominio final: canonical, sitemap, `og:image` absoluta y datos del restaurante para Google.

**⚙️ Interno**
- Las páginas de pedidos se descargan solo al entrar a ellas (ahorro pequeño, ~15 KB: al abrir se descargan ~423 KB de JS, 131 KB comprimidos).

---

## v5.4: revisión técnica, fase 2 (21 nov 2026)

**🟢 Lo que se nota**
- Si una página falla al dibujarse ya no queda en blanco: aparece "Algo salió mal" con los teléfonos de las dos sucursales, "Recargar la página" e "Ir al inicio".
- **Reservaciones con hasta una semana de anticipación** (5 días hábiles). Todos los días posibles son botones; se quitó "Otra fecha".
- **Eventos y catering con hasta un mes de anticipación.** Para fechas más lejanas se pide llamar.

**🔧 Corregido**
- Dos clics rápidos ya no mandan dos veces un formulario.
- Eventos usa la fecha de Durango, no la del visitante.

**⚙️ Interno**
- Los límites viven en `negocio.js` (`RESERVACIONES.maxDiasHabilesAdelante`, `EVENTOS_MAX_MESES`).
- Nueva lista de pendientes del backend: `docs/PENDIENTES_BACKEND.md`.

---

## v5.3: revisión técnica, fase 1 (21 nov 2026)

**🔧 Corregido**
- En celular, abrir y cerrar el menú sin elegir nada ya no regresa la página al inicio.
- Contacto, boletín y eventos piden un teléfono de 10 dígitos y lo mandan solo con números (antes aceptaban `+++++++`).
- El Menú solo dice "Precios actualizados al …" si el panel manda la fecha; si no, "Precios sujetos a cambio; confírmalos en tu sucursal".
- Los mensajes técnicos del servidor ("property … should not exist") se cambian por uno claro para el cliente.
- "Bolsa de trabajo" es un botón y su aviso se cierra con Esc y no deja salir el foco.
- Sin el punto doble en "11:30 a. m..".

**⚙️ Interno**
- Dependencias de compilación actualizadas (`npm audit fix`: vite, postcss, nanoid, source-map-js).
- Fuera 8 fotos que no se usaban (~1.4 MB).

---

## v5.2: pantallas grandes y limpieza

**🟢 Lo que se nota**
- **Monitores grandes:** desde 2000 px todo escala hasta 125 % (monitores de 32") en vez de dejar una columna angosta, y el hero llena la primera pantalla.
- **Videos en alta calidad** desde 1600 px; teléfonos y laptops siguen con los ligeros. Herramienta: `scripts/video.swift`.
- Aviso "Muy pronto, nuestro propio envío a domicilio" en A domicilio.

**🔧 Corregido (pedidos propios, aún apagados)**
- El checkout ya no se queda en "Calculando tu total…" si la cotización falla, y no deja confirmar con un total viejo.
- La propina solo se cobra a domicilio.
- La calle y el pin del mapa siempre son la misma dirección.
- Las reservaciones no aceptan fechas ni horas que ya pasaron.

**⚙️ Interno**
- Se quitaron el sitio HTML anterior (`legacy/`) y la API Express con su panel (`server.js`, `panel/`, `data/`), que el sitio ya no usaba. Siguen en el historial de git (v3.x).

---

## v5.1: ajustes móviles y pedidos propios en demo

- Ajustes de la versión móvil.
- **Pedidos a domicilio propios en modo demo** (apagados en producción): Menú en modo pedido, checkout, seguimiento, términos de venta y el contrato para el backend (`docs/BACKEND.md` §7).
- Cabeceras de seguridad en `vercel.json`.

## v5.0: rediseño completo

- Rediseño completo de escritorio.
- Rutas reales (`react-router-dom`).
- Menú 100 % desde el panel, con respaldo y aviso de precios.
- Formularios conectados al backend, con las mismas validaciones del servidor.
- Inglés y modo claro.
- Transiciones entre páginas, tema e idioma; barra que se esconde al bajar; carruseles con trackpad y arrastre.

---

## Versiones anteriores

| Versión | Cambios |
|---|---|
| **v4.0** | Migración a React SPA (Vite). Componentes y hooks; sin manipulación directa del DOM. |
| **v3.1** | Menú hamburguesa, responsive móvil, swipe en carruseles, `prefers-reduced-motion`. |
| **v3.0** | Panel admin (`/panel`), API REST Express, `data/menu.json` editable, SEO. |
| **v2.0** | Sitio completo: 7 páginas estáticas. |
| **v1.0** | Commit inicial: Chiltepin Plaza Real. |
