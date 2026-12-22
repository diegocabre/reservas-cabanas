# Modelo de datos y estructura de carpetas

## Modelo de datos

Propiedad, Admin, Cabana, Tarifa, Temporada (sin uso), Reserva, Pago, Auditoria, Bloqueo, CalendarioExterno.

- **Propiedad**: nombre, slug único, tema (JSON, opcional), ubicacion, prefijo_codigo (único), ultimo_correlativo, whatsapp, email, abono_pct (default 50), abono_noches (opcional; si está, manda sobre abono_pct), politica_cancelacion, instrucciones_llegada
- **Admin**: usuario_id (= id de usuario de Supabase Auth), propiedad_id, email, rol (`dueno` | `staff`). Única por usuario + propiedad.
- **Cabana**: propiedad_id, nombre, slug (único por propiedad), capacidad, dormitorios, descripcion, servicios (text[]), fotos (text[]), min_noches, activa, demo (cabaña de demostración)
- **Tarifa**: cabana_id, personas_desde, personas_hasta (inclusivos), noches_desde, precio_noche (int). Única por cabaña + personas_desde + noches_desde.
- **Temporada** (sin uso desde el piloto, queda para la etapa 2): cabana_id, nombre, desde, hasta (date), precio_noche (int), min_noches (opcional)
- **Reserva**: codigo legible único (ej. `PV-0142`), cabana_id, check_in, check_out, adultos, ninos, huesped_nombre, huesped_email, huesped_telefono, huesped_rut (opcional), total, abono (int), estado, origen, expira_en (opcional), notas, timestamps
- **Pago**: reserva_id, proveedor (`mercadopago` | `flow` | `transferencia` | `efectivo`), monto, estado (`pendiente` | `aprobado` | `rechazado`), ref_externa, pagado_en
- **Auditoria**: reserva_id o cabana_id (+ bloqueo_id sin FK), usuario_id, email, accion (`confirmar` | `cancelar` | `registrar_pago` | `marcar_revisado` | `crear_bloqueo` | `eliminar_bloqueo`), estado_antes, estado_despues, detalle, created_at. Solo se agrega (RLS: `panel_admin` inserta a su propio nombre y lee; no edita ni borra).
- **Bloqueo**: cabana_id, desde, hasta, motivo, origen (`manual` | `ical`), uid_externo (opcional)
- **CalendarioExterno** (etapa 2, sin usar en el MVP): cabana_id, plataforma (`airbnb` | `booking`), url_ical, ultimo_sync

### Restricción anti doble reserva (obligatoria)

Prisma no la soporta en el schema, así que va en una migración creada con `prisma migrate dev --create-only` y editada a mano:

```sql
create extension if not exists btree_gist;

alter table "Reserva" add constraint reserva_sin_traslape
  exclude using gist (
    cabana_id with =,
    daterange(check_in, check_out, '[)') with &&
  )
  where (estado in ('pendiente_pago', 'confirmada'));
```

Ajusta los nombres de tabla y columna a como Prisma los genere (usa `@@map` y `@map` para dejar tablas y columnas en snake_case). Antes de insertar una reserva, revisa también los `Bloqueo` en la Server Action.

## Estructura

```
app/
  page.tsx                                 portada: directorio de propiedades (una cabaña: va directo a ella; varias: a su lista)
  (public)/[propiedad]/page.tsx            página de la propiedad: lista de sus cabañas activas
  (public)/[propiedad]/[cabana]/page.tsx   página pública de la cabaña
  reservar/[propiedad]/[cabana]/           fechas + datos del huésped (el slug de cabaña solo es único dentro de su propiedad)
  reserva/[codigo]/page.tsx                confirmación
  admin/login, admin/confirmar, admin/salir   login con link mágico, callback y salida
  admin/(panel)/                           panel del dueño (protegido por proxy.ts y requerirAdmin): resumen del día
  admin/(panel)/reservas/[codigo]/         lista con filtros y detalle con acciones
  admin/(panel)/bloqueos/                  bloquear y liberar fechas
  api/                                     webhooks (pagos) y cron; iCal en la etapa 2
lib/
  db.ts            cliente Prisma
  precios.ts       cálculo de precio por tarifa y del abono (funciones puras con tests)
  disponibilidad.ts
  formato.ts       moneda CLP y fechas en es-CL
prisma/
  schema.prisma
  seed.ts
```
