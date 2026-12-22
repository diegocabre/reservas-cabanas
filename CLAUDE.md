@AGENTS.md

# Reservas Cabañas Sur

Sistema de reservas para cabañas y hoteles boutique del sur de Chile (Puerto Varas, Frutillar, Ensenada). Proyecto de Soluciones DyS SpA, construido en público para Instagram entre el 28 de septiembre y el 26 de octubre de 2026.

Objetivo del MVP: que un huésped vea la disponibilidad, reserve, pague el abono online y reciba su confirmación, y que el dueño gestione todo desde un panel simple.

## Stack

- Next.js (App Router) + TypeScript estricto + Tailwind CSS
- Supabase: Postgres + Auth (link mágico por email)
- Prisma como ORM (conexión a Supabase con `DATABASE_URL` por pooler y `DIRECT_URL` para migraciones)
- Zod para validar formularios en cliente y servidor
- react-day-picker + date-fns (locale `es`) para el calendario
- Más adelante: Mercado Pago Checkout Pro, Resend + React Email, Vercel Cron (solo para expirar reservas no pagadas)
- Etapa 2, después del piloto (no instalar en el MVP): node-ical / ical-generator
- Deploy en Vercel

Usa las versiones estables actuales de cada librería y sigue su documentación oficial. No agregues dependencias fuera de esta lista sin preguntar.

## Reglas del dominio

El detalle completo está en `docs/reglas/`. **Antes de cambiar código de un tema, lee su archivo** (solo ese):

| Si tocas… | Lee |
|---|---|
| Fechas, disponibilidad, tarifas, abono, códigos, creación de reservas | `docs/reglas/reservas-y-precios.md` |
| Mercado Pago, webhook, cuentas conectadas, modo prueba, cabañas demo, publicación | `docs/reglas/pagos.md` |
| `/admin`, acciones del dueño, bloqueos, login, RLS, auditoría | `docs/reglas/panel-y-accesos.md` |
| Galerías, temas de color, reseñas, plataforma y moderación | `docs/reglas/sitio-y-resenas.md` |
| Esquema de la base, migraciones, dónde va cada archivo | `docs/reglas/modelo-y-estructura.md` |

Lo que vale siempre:

- Interfaz en español de Chile. Formato de moneda `$120.000` (CLP, sin decimales). Zona horaria `America/Santiago`.
- Montos siempre como enteros en CLP. Nunca `float` ni `Decimal` para dinero.
- Fechas de estadía como `date` y rangos semiabiertos `[desde, hasta)`: el último día es EXCLUSIVO.
- Los precios viven en la tabla `Tarifa`, nunca en el código. Sin tarifa, el cálculo falla con un error claro: nunca cobrar 0. El servidor siempre recalcula el total.
- Doble reserva: la impide la restricción `reserva_sin_traslape` de Postgres (no quitarla). Todo código que revise disponibilidad y luego escriba toma antes `cerrojoCabana`.
- Un pago se aplica SOLO después de consultarlo a la API de Mercado Pago, y debe haberlo cobrado la cuenta de esa propiedad. El dinero del huésped nunca pasa por Soluciones DyS. Las cabañas demo nunca cobran.
- Las páginas públicas no exponen email, teléfono ni RUT del huésped.
- Multi-propiedad: un admin solo ve lo de sus propiedades. Cada página y Server Action del panel llama a `requerirAdmin()` y consulta por `lib/panel-datos.ts`, dentro de `comoAdmin()`.
- Toda tabla nueva activa RLS en su migración; si la usa el panel, también necesita `grant`, política para `panel_admin` y un caso en `tests/db/`.
- Las acciones del dueño escriben `Auditoria` (solo inserción). El panel no borra reservas ni pagos.
- Ningún color fijo en los componentes públicos: siempre los tokens del tema.

## Convenciones

- Server Components por defecto; `"use client"` solo donde haya interacción.
- Mutaciones con Server Actions validadas con Zod.
- La lógica de negocio (precios, disponibilidad) va en `lib/` como funciones puras y con tests (Vitest).
- Componentes pequeños, sin librerías de UI pesadas. Tailwind directo.
- Mobile first: la mayoría de los huéspedes llega desde Instagram o WhatsApp en el celular.
- Commits pequeños y descriptivos en español, uno por paso terminado.
- Nunca muestres en la terminal el contenido de .env ni URLs de conexión con contraseña. Si necesitas verificarlo, di solo si las variables existen.

## Fuera de alcance (no construir aunque parezca útil)

Chatbot o IA, WhatsApp Business API, boleta electrónica SII, multi-idioma, cupones, channel manager por API, registro automático de nuevas propiedades.

Sincronización iCal e integración con Airbnb y Booking: etapa 2, después del piloto (plan actualizado el 4 de octubre de 2026). La tabla `CalendarioExterno` y el origen `ical` de `Bloqueo` ya existen, pero quedan sin usar. Mientras tanto, si la cabaña piloto también publica en esas plataformas, el dueño bloquea esas fechas a mano en el panel. El panel sí incluye reservas manuales (WhatsApp, teléfono) con origen `manual`.

## Comandos

- `npm run dev`: servidor local
- `npx prisma migrate dev`: aplicar migraciones. En Prisma 7 no regenera el cliente: después corre `npx prisma generate` y reinicia `npm run dev`.
- `npx prisma db seed`: cargar datos de ejemplo
- `npm test`: tests (funciones puras)
- `npm run test:db`: tests contra la base de .env (RLS y acceso entre propiedades); crean y borran sus datos
- `npm run admin:registrar -- <email> <slug-propiedad> [dueno|staff]`: da acceso al panel (necesita `SUPABASE_SERVICE_ROLE_KEY` en .env, solo local)
