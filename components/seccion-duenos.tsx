import { OFERTAS, whatsappLink } from "@/lib/dys-links";

// Sección para dueños de cabañas: va al final de la portada, bajo el contenido para el huésped.
const beneficios = [
  {
    titulo: "Sin comisión de plataforma",
    texto: "El huésped reserva directo contigo: calendario, precio según noches y huéspedes, y confirmación en un solo lugar.",
  },
  {
    titulo: "El abono llega a tu cuenta",
    texto: "Conectas tu cuenta de Mercado Pago y el abono va directo a ti, sin transferencias perdidas.",
  },
  {
    titulo: "Apruebas desde el celular",
    texto: "Recibes la solicitud, la apruebas y listo. Sin planillas ni dobles reservas.",
  },
  {
    titulo: "Panel para el dueño",
    texto:
      "Llegadas, salidas, quién está alojado, saldos por cobrar y fechas bloqueadas. Si también vendes en Airbnb o Booking, bloqueas esas fechas desde el panel.",
  },
];

export function SeccionDuenos() {
  return (
    <section aria-labelledby="duenos-titulo" className="mt-16 border-t border-linea bg-papel-hondo">
      <div className="mx-auto max-w-5xl px-5 py-14 md:px-6 md:py-16">
        <p className="text-sm font-semibold tracking-wide text-tinta-suave uppercase">Para dueños de cabañas</p>
        <h2 id="duenos-titulo" className="mt-2 font-display text-3xl leading-tight font-semibold text-balance text-tinta md:text-4xl">
          ¿Tienes cabañas? Recibe reservas directas
        </h2>
        <p className="mt-3 max-w-2xl text-pretty text-tinta-suave">
          Esta página es un ejemplo real del sistema, tal como la ve tu huésped. Si quieres uno igual para tus cabañas, lo armamos contigo.
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:gap-6">
          {beneficios.map((b) => (
            <li key={b.titulo} className="rounded-2xl border border-linea bg-nieve p-5 md:p-6">
              <h3 className="font-semibold text-tinta">{b.titulo}</h3>
              <p className="mt-2 text-pretty text-tinta-suave">{b.texto}</p>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <a
            href={whatsappLink("Hola, quiero reservas directas para mis cabañas")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-fuego px-6 py-3 font-semibold text-nieve transition-colors hover:bg-fuego-hondo focus-visible:ring-2 focus-visible:ring-fuego focus-visible:ring-offset-2 focus-visible:ring-offset-papel-hondo focus-visible:outline-none"
          >
            Quiero reservas directas<span className="sr-only"> (abre WhatsApp en otra pestaña)</span>
          </a>
          <p className="text-sm text-tinta-suave">{OFERTAS.cabanas}</p>
        </div>
      </div>
    </section>
  );
}
