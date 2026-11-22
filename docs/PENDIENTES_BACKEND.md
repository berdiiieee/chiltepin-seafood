# Pendientes del backend

Lo que salió de la revisión técnica del sitio (noviembre 2026) y le toca al backend o al panel. El contrato
completo de cada endpoint está en [`BACKEND.md`](BACKEND.md); aquí solo va lo que falta, por prioridad, con cómo
comprobarlo.

**Cómo usar esta lista:**
- Al resolver un punto, márcalo con `[x]` y la fecha (en un PR, como todo lo demás) y avísale al equipo: varios
  puntos destraban algo del sitio (p. ej. encender Turnstile o publicar con el dominio real).
- Si cambia algo del contrato (campos, mensajes, códigos de respuesta), actualiza también `BACKEND.md`.
- Cada punto dice qué hace ya el sitio, para que sepas qué te va a llegar.

La zona horaria del negocio es la de Durango: `America/Monterrey` (sin horario de verano). Todas las reglas de
"hoy" y "ya pasó" deben usar esa zona, no la del servidor (Render corre en UTC).

---

## 1. Antes de publicar el sitio

- [ ] **CORS para el dominio real.** Probado el 21 nov 2026: `GET /api/menu` responde `200` pero **sin**
  `Access-Control-Allow-Origin` para `https://chiltepin.com`, `https://www.chiltepin.com` ni
  `https://*.vercel.app`. Sin esa cabecera el navegador bloquea la respuesta: el menú se queda en la copia de
  respaldo y **todas** las reservaciones y formularios fallan con "No pudimos conectar". En desarrollo no se nota
  porque Vite hace de proxy.
  - Permitir el dominio final exacto, con y sin `www`, y los de vista previa de Vercel si se van a usar.
  - Métodos `GET, POST, OPTIONS`; cabeceras `Content-Type`, `Idempotency-Key`, `CF-Turnstile-Token`.
    Al 22 nov 2026 el backend solo permite `Content-Type,Authorization`: falta agregar las otras dos.
  - Seguir rechazando orígenes desconocidos (hoy lo hace bien).
  - Cómo probar:
    ```sh
    curl -s -D - -o /dev/null -H "Origin: https://chiltepin.com" https://backend-chiltepin.onrender.com/api/menu | grep -i access-control
    # Debe salir: access-control-allow-origin: https://chiltepin.com

    # La petición previa (OPTIONS) que hace el navegador antes de cada envío con cabeceras propias:
    curl -s -D - -o /dev/null -X OPTIONS https://backend-chiltepin.onrender.com/api/reservas \
      -H "Origin: https://chiltepin.com" -H "Access-Control-Request-Method: POST" \
      -H "Access-Control-Request-Headers: content-type,cf-turnstile-token,idempotency-key" | grep -i access-control
    # Debe salir access-control-allow-origin: https://chiltepin.com
    # y access-control-allow-headers con CF-Turnstile-Token e Idempotency-Key
    ```

- [ ] **Reservaciones: validar fecha y hora en el servidor** (`POST /api/reservas`). Hoy el backend solo revisa el
  formato, así que una petición hecha a mano puede guardar una reservación imposible. El sitio ya lo valida, pero
  el servidor es la única defensa real. Rechazar con `400` y un mensaje en español:
  | Regla | Mensaje sugerido |
  |---|---|
  | `fecha` anterior a hoy (Durango) | "Esa fecha ya pasó. Elige otro día." |
  | `fecha` hoy y `hora` ya pasada | "Esa hora ya pasó. Elige otra." |
  | `fecha` en sábado o domingo | "Reservamos de lunes a viernes." |
  | `hora` fuera de 11:30–18:30 o no múltiplo de 30 min | "Elige una hora entre 11:30 a. m. y 6:30 p. m." |
  | `fecha` después del 5.º día hábil a partir de hoy (una semana; sábados y domingos no cuentan) | "Reservamos con hasta una semana de anticipación." |

- [ ] **Eventos y catering: validar `fechaEvento`** (`POST /api/catering`): no anterior a hoy (Durango) y no más de
  un mes adelante (mismo día del mes siguiente; si no existe, el último día de ese mes). Hoy se aceptó una
  cotización para el 1 de enero de 2040.

- [ ] **Mensajes de error escritos para el cliente.** En español, el sitio muestra el `message` del backend tal
  cual. Mensajes como `"property idioma should not exist"` o `"personas must not be greater than 500"` el sitio ya
  los cambia por "Revisa los datos del formulario." (ver `src/api/errores.js`), pero así el cliente no sabe qué
  corregir. Lo ideal es que cada validación tenga su texto en español, dirigido al visitante, sin nombres de
  campos ("El nombre es obligatorio", "Revisa tu correo").

## 2. Pronto

- [ ] **Fecha de los precios en `GET /api/menu`.** Agregar en la raíz `actualizado`: la fecha del último cambio de
  precios en el panel (`"2026-11-15"` o ISO con hora). Sin ella, el sitio ya no inventa fecha: muestra
  "Precios sujetos a cambio; confírmalos en tu sucursal".

- [ ] **Teléfonos de 10 dígitos.** El sitio ahora manda solo dígitos (`"6182003865"`) en reservaciones, contacto,
  eventos y boletín. Conviene validar `^\d{10}$` en los cuatro (obligatorio en reservas y catering, opcional en
  contacto y boletín). El boletín hoy acepta cualquier texto.

- [ ] **`tipoMensaje` de contacto** limitado a `Comentario`, `Pregunta`, `Sugerencia`, `Queja`, `Otro`.
  Hoy acepta cualquier texto.

- [ ] **Boletín: correo ya suscrito** → `409` con "Este correo ya está suscrito" (o `200` sin duplicar).

- [ ] **Antibots (Cloudflare Turnstile) en los formularios públicos.** El sitio ya lo tiene listo,
  pero **apagado**: mientras no esté la llave pública `VITE_TURNSTILE_SITE_KEY` en Vercel, no se muestra nada ni se
  manda ninguna cabecera y todo sigue como hoy. Se enciende cuando el backend ya valide el token.
  - **Endpoints:** `POST /api/reservas`, `/api/contacto`, `/api/catering` y `/api/boletin` (y `/api/pedidos`
    cuando se enciendan los pedidos).
  - **Lo que llega:** la cabecera `CF-Turnstile-Token: <token>`, junto al mismo JSON de siempre (el cuerpo no
    cambia). Tiene que estar permitida en el CORS (ver §1).
  - **Qué hacer:** verificar el token en `POST https://challenges.cloudflare.com/turnstile/v0/siteverify` con
    `secret` (llave secreta en una variable de entorno de Render, p. ej. `TURNSTILE_SECRET_KEY`; nunca en el
    código), `response` (el token) y `remoteip` (opcional). Si `success` no es `true`, o falta la cabecera una vez
    encendido, responder `400` con `"No pudimos comprobar que no eres un robot. Intenta de nuevo."` sin guardar
    nada.
  - Cada token sirve **una sola vez**; el sitio pide uno nuevo en cada intento.
  - **Con llave, el botón de enviar espera el token** ("Verificando…"). Si Turnstile no carga (bloqueador de anuncios,
    sin red), da error o no entrega token en 10 s, el botón se libera y la petición **sale sin la cabecera**: el sitio
    no depende de Turnstile. Si el backend la exige, esas personas recibirán el `400` de arriba; es la decisión
    correcta de seguridad, solo hay que saber que puede pasar.
  - **Llaves de prueba de Cloudflare** (no necesitan cuenta): llave pública que siempre pasa
    `1x00000000000000000000AA`; secreta que siempre pasa `1x0000000000000000000000000000000AA`; secreta que siempre
    falla `2x0000000000000000000000000000000AA`. Con la secreta de prueba, cualquier token es válido:
    ```sh
    curl -s https://challenges.cloudflare.com/turnstile/v0/siteverify \
      -d secret=1x0000000000000000000000000000000AA -d response=XXXX.DUMMY.TOKEN.XXXX
    # {"success":true,...}
    ```
  - **Orden para encenderlo:** (1) el backend permite la cabecera `CF-Turnstile-Token` en CORS (§1), valida el
    token y se despliega en Render; (2) se comprueba la petición previa con el `curl` de §1; (3) avisas; (4) el front
    pone la llave pública en Vercel. **No se puede invertir:** con la llave puesta, el sitio manda
    `CF-Turnstile-Token` en cada envío, y si esa cabecera no está en `Access-Control-Allow-Headers` el navegador
    bloquea la petición antes de mandarla. Reservaciones, contacto, eventos y boletín fallarían todos con
    "No pudimos conectar". En desarrollo no se nota porque Vite hace de proxy.
  - **Campo trampa:** el sitio también tendrá un campo oculto que solo llenan los bots; se revisa en el navegador y
    **nunca se manda** (el backend rechaza campos desconocidos), así que no hay que hacer nada.
  - Mientras tanto, mantener el límite de intentos por IP (`429`), que hoy funciona.

- [ ] **Panel de administración: revisar que no inserte HTML sin escapar.** El panel viejo del repo armaba HTML con
  `innerHTML` usando nombres de secciones y rutas de imágenes (riesgo de XSS en la sesión del administrador). Ya se
  borró del repo; confirmar que el panel actual no repite el patrón (usar `textContent` o escapar).

## 3. Antes de encender pedidos a domicilio

El contrato está en `BACKEND.md` §7. De la revisión quedaron estos puntos que dependen del backend:

- [ ] **`id` de los platillos:** el carrito manda `"id": "2"` (texto) y el menú usa números. Acordar uno: que el
  backend acepte ambos o que el sitio mande números (se cambia en `src/context/Carrito.jsx` al conectar).
- [ ] **`Idempotency-Key`:** guardar la respuesta solo de los pedidos creados (2xx). Si se guarda también un `400`,
  el cliente que corrige su nombre o dirección recibiría el mismo error al reintentar.
- [ ] **Turnstile en `POST /api/pedidos`:** verificar cada token (son de un solo uso).
- [ ] **Pedidos cerca del cierre:** decidir con el negocio si se acepta "lo antes posible" cuando la entrega
  estimada pasa de la hora de cierre (a las 7:00 p. m. con 45 min de espera llegaría 7:45; se cierra 7:30), y
  rechazarlo en el servidor si no.
- [ ] **Pago con tarjeta (fase 2):** el estado del pedido debe distinguir pagado / pendiente / rechazado para que el
  seguimiento no diga "Pagado en línea" sin confirmación de Mercado Pago.

## 4. Mejoras sugeridas (sin fecha)

- Pasar Render a un plan de pago: quita los ~50 s de arranque en frío que hacen pensar que el formulario falló.
- Reservaciones con cupo por horario (el sitio mostraría solo horas con lugar) y confirmación por correo con
  enlace para cancelar.
- Un monitor de disponibilidad del backend (avisa si se cae).
- [ ] **Reportes de la política de seguridad (CSP), prioridad baja.** El sitio tiene una CSP en modo de prueba
  (`Content-Security-Policy-Report-Only` en `vercel.json`) que todavía no manda los reportes a ningún lado. Para
  revisarla antes de activarla hace falta un lugar que los reciba:
  - `POST /api/csp-report` que acepte `application/csp-report` y `application/reports+json`, solo registre lo que
    llega (log), responda `204` y tenga límite de intentos. No guarda datos personales.
  - O un servicio externo; en ese caso, avisar la URL para ponerla en `vercel.json`.

---

## Lo que NO necesita del backend

Para que no tengas que esperar nada de esto: la carga de Instagram al bajar, la nueva salida de la pantalla de
bienvenida, la carga por partes de las páginas de pedidos, el contraste de colores y el SEO (títulos y
descripciones por página, imagen para compartir, sitemap, datos del restaurante para Google) son solo del sitio.
