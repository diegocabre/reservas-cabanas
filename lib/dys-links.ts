// Enlaces de Soluciones DyS (no de las propiedades).

// WhatsApp de Soluciones DyS, formato internacional sin "+" ni espacios.
export const WHATSAPP_NUMBER = "56947637541";

/** WhatsApp de Soluciones DyS con el mensaje ya escrito. */
export function whatsappLink(mensaje: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
}
