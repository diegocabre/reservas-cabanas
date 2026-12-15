import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ buscar: vi.fn(), enviar: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: { reserva: { findUnique: m.buscar } } }));
vi.mock("resend", () => ({ Resend: class { emails = { send: m.enviar }; } }));

const { enviarEmailsReservaConfirmada } = await import("./emails");

async function correos(pagos: { estado: string; monto: number }[]) {
  m.buscar.mockResolvedValue({
    codigo: "MA-TEST2345", checkIn: new Date("2027-02-14"), checkOut: new Date("2027-02-18"),
    adultos: 2, ninos: 2, total: 240_000, abono: 120_000, esPrueba: false, pagos,
    huespedNombre: "Ana Soto", huespedEmail: "ana@correo.cl", huespedTelefono: "+56911111111",
    cabana: {
      nombre: "Cabaña", fotos: [],
      propiedad: { nombre: "Propiedad", ubicacion: null, urlMapa: null, email: "dueno@correo.cl", whatsapp: "", instruccionesLlegada: null, politicaCancelacion: null },
    },
  });
  await enviarEmailsReservaConfirmada("MA-TEST2345");
  expect(m.enviar).toHaveBeenCalledTimes(2);
  const [huesped, dueno] = m.enviar.mock.calls.map(([c]) => c);
  return { huesped: renderToStaticMarkup(huesped.react as ReactElement), dueno: dueno.text as string };
}

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "re_test");
  m.enviar.mockReset().mockResolvedValue({ error: null });
});

it("con el abono aprobado, los dos correos dicen que está pagado", async () => {
  const c = await correos([{ estado: "aprobado", monto: 120_000 }]);
  expect(c.dueno).toContain("abono pagado $120.000 · saldo por cobrar $120.000");
  expect(c.huesped).toContain("Recibimos el abono de $120.000");
});

it.each([
  ["sin pagos", []],
  ["con un pago rechazado y otro pendiente", [{ estado: "rechazado", monto: 120_000 }, { estado: "pendiente", monto: 120_000 }]],
])("confirmada a mano %s: abono pendiente y saldo por el total", async (_caso, pagos) => {
  const c = await correos(pagos);
  expect(c.dueno).toContain("abono pendiente $120.000 (sin pago registrado) · saldo por cobrar $240.000");
  expect(c.dueno).not.toContain("abono pagado");
  expect(c.huesped).not.toMatch(/Recibimos el abono|Abono pagado/);
  expect(c.huesped).toContain("Saldo pendiente: $240.000 (incluye el abono;");
});
