// Enlaces y condiciones comerciales de Soluciones DyS (no de las propiedades).

// WhatsApp de Soluciones DyS, formato internacional sin "+" ni espacios.
export const WHATSAPP_NUMBER = "56947637541";

// Condiciones que aparecen en los reels. Confírmalas y cámbialas aquí si cambian.
export const OFERTAS = {
  cabanas: "Piloto sin costo hasta el 31 de diciembre para 3 cabañas del sur.",
} as const;

/** WhatsApp de Soluciones DyS con el mensaje ya escrito. */
export function whatsappLink(mensaje: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
}
