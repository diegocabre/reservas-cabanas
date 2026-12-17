import { beforeEach, describe, expect, it, vi } from "vitest";

// Un pago registrado a mano en el panel no puede dejar que el cron expire la reserva (caso MA-NVMFY94Z).
const m = vi.hoisted(() => ({
  reservaFila: { id: "r1", estado: "aprobada_pendiente_pago", total: 300_000, revisar_pago: false, cabana_id: "c1", check_in: new Date(), check_out: new Date() },
  actualizaciones: [] as unknown[],
  pagos: [] as unknown[],
}));

vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/panel-acceso", () => ({
  idsPropiedades: () => ["p1"],
  comoAdmin: async (_admin: unknown, fn: (tx: unknown) => Promise<unknown>) =>
    fn({
      $queryRaw: async () => [m.reservaFila],
      pago: { aggregate: async () => ({ _sum: { monto: 0 } }), create: async (a: unknown) => m.pagos.push(a) },
      reserva: { update: async (a: unknown) => m.actualizaciones.push(a) },
      auditoria: { create: async () => ({}) },
    }),
}));

import { registrarPago } from "./panel-acciones";
import { expirarReservasVencidas } from "./reservas";

const admin = { usuarioId: "u1", email: "a@b.cl" } as never;
const pago = { monto: 100_000, medio: "transferencia" as const, fecha: "2026-12-16" };

beforeEach(() => {
  m.actualizaciones.length = 0;
  m.pagos.length = 0;
  m.reservaFila.estado = "aprobada_pendiente_pago";
});

describe("registrarPago y el plazo de la reserva", () => {
  it.each(["aprobada_pendiente_pago", "pendiente_pago"])("en %s quita el plazo para que el cron no la expire", async (estado) => {
    m.reservaFila.estado = estado;
    const res = await registrarPago(admin, "MA-X", pago, "2026-12-17");
    expect(res.ok).toBe(true);
    expect(m.pagos).toHaveLength(1);
    expect(m.actualizaciones).toEqual([{ where: { id: "r1" }, data: { expiraEn: null } }]);
  });

  it("en una reserva confirmada no toca el estado ni el plazo", async () => {
    m.reservaFila.estado = "confirmada";
    await registrarPago(admin, "MA-X", pago, "2026-12-17");
    expect(m.pagos).toHaveLength(1);
    expect(m.actualizaciones).toHaveLength(0);
  });

  it("si el pago no es válido, no registra nada ni quita el plazo", async () => {
    const res = await registrarPago(admin, "MA-X", { ...pago, monto: 999_999 }, "2026-12-17");
    expect(res.ok).toBe(false);
    expect(m.pagos).toHaveLength(0);
    expect(m.actualizaciones).toHaveLength(0);
  });
});

describe("expirarReservasVencidas", () => {
  it("nunca expira ni cancela reservas con un pago aprobado", async () => {
    const consultas: { where: Record<string, unknown> }[] = [];
    const cliente = { reserva: { updateMany: async (a: { where: Record<string, unknown> }) => (consultas.push(a), { count: 0 }) } };
    await expirarReservasVencidas(cliente as never, new Date("2026-12-17T12:00:00Z"));
    expect(consultas).toHaveLength(2);
    for (const c of consultas) expect(c.where.pagos).toEqual({ none: { estado: "aprobado" } });
  });
});
