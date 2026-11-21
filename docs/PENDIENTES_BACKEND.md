# Pendientes del backend

Lo que salió de la revisión técnica del sitio (noviembre 2026) y le toca al backend o al panel. El contrato
completo de cada endpoint está en [`BACKEND.md`](BACKEND.md); aquí solo va lo que falta, por prioridad, con cómo
comprobarlo. Cuando algo quede listo, márcalo con `[x]` y la fecha.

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
  - Seguir rechazando orígenes desconocidos (hoy lo hace bien).
  - Cómo probar:
    ```sh
    curl -s -D - -o /dev/null -H "Origin: https://chiltepin.com" https://backend-chiltepin.onrender.com/api/menu | grep -i access-control
    # Debe salir: access-control-allow-origin: https://chiltepin.com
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

- [ ] **Antibots en los formularios públicos.** El sitio va a agregar (siguiente fase) un campo trampa, que no
  necesita nada del backend, y Cloudflare Turnstile en reservas, contacto, eventos y boletín. Turnstile solo sirve
  si el backend revisa el token:
  - Leer la cabecera `CF-Turnstile-Token` y verificarla con
    `POST https://challenges.cloudflare.com/turnstile/v0/siteverify` (`secret` + `response` + `remoteip`).
  - Si no es válido, `400` con "No pudimos comprobar que no eres un robot. Intenta de nuevo."
  - Cada token sirve una sola vez; el sitio pide uno nuevo en cada intento.
  - Avisar cuándo esté listo para encender la llave pública (`VITE_TURNSTILE_SITE_KEY`) en Vercel.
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
