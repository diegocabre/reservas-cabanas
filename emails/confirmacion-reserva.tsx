import { Body, Button, Container, Head, Heading, Hr, Html, Img, Link, Preview, Section, Text } from "@react-email/components";
import { colores as c } from "./colores";

export interface DatosEmailConfirmacion {
  codigo: string;
  nombreHuesped: string;
  propiedad: string;
  ubicacion: string | null;
  cabana: string;
  foto: string | null;
  llegada: string; // "20 de octubre de 2026"
  salida: string;
  noches: number;
  personas: number;
  total: string; // "$225.000"
  abono: string;
  /** Lo pagado según los pagos registrados; null si no hay ninguno (reserva confirmada a mano). */
  pagado: string | null;
  saldo: string; // total menos lo pagado
  /** La estadía ya está pagada completa. */
  saldoCero: boolean;
  instruccionesLlegada: string | null;
  politicaCancelacion: string | null;
  urlReserva: string;
  urlWhatsapp: string | null;
  urlMapa: string | null;
  prueba: boolean;
}

export function ConfirmacionReserva(d: DatosEmailConfirmacion) {
  return (
    <Html lang="es-CL">
      <Head />
      <Preview>
        {`Reserva ${d.codigo} confirmada: ${d.cabana}, ${d.llegada} al ${d.salida}`}
      </Preview>
      <Body style={{ backgroundColor: c.papel, color: c.tinta, fontFamily: "Helvetica, Arial, sans-serif", margin: 0, padding: "24px 0" }}>
        <Container style={{ maxWidth: 560, margin: "0 auto", padding: "0 16px" }}>
          {d.prueba && (
            <Text style={{ backgroundColor: "#e3eaec", color: c.lago, borderRadius: 12, padding: "10px 14px", fontSize: 13, margin: "0 0 16px" }}>
              <strong>Reserva de prueba.</strong> Estamos probando el sistema: esta reserva no es real y no se cobró dinero.
            </Text>
          )}

          <Text style={{ color: c.madera, fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", margin: 0 }}>
            {d.propiedad} · Reserva {d.codigo}
          </Text>
          <Heading as="h1" style={{ fontFamily: "Georgia, serif", fontSize: 28, lineHeight: "34px", margin: "6px 0 8px" }}>
            ¡Tu reserva está confirmada, {d.nombreHuesped}!
          </Heading>
          <Text style={{ color: c.tintaSuave, fontSize: 15, margin: "0 0 20px" }}>
            {d.pagado
              ? `Recibimos el abono de ${d.pagado}.`
              : `Aún no registramos el pago del abono de ${d.abono}. Coordínalo con la cabaña; si ya lo pagaste, avísale.`}{" "}
            Te esperamos en {d.cabana}.
          </Text>

          <Section style={{ backgroundColor: c.nieve, borderRadius: 20, overflow: "hidden", border: `1px solid ${c.papelHondo}` }}>
            {d.foto && <Img src={d.foto} alt={d.cabana} width="560" style={{ width: "100%", height: "auto", display: "block" }} />}
            <Section style={{ padding: "18px 20px" }}>
              <Heading as="h2" style={{ fontFamily: "Georgia, serif", fontSize: 22, margin: 0 }}>
                {d.cabana}
              </Heading>
              {d.ubicacion && <Text style={{ color: c.tintaSuave, fontSize: 14, margin: "2px 0 0" }}>{d.ubicacion}</Text>}

              <Text style={{ fontSize: 15, margin: "16px 0 0" }}>
                <strong>Llegada:</strong> {d.llegada}
                <br />
                <strong>Salida:</strong> {d.salida}
                <br />
                {d.noches} {d.noches === 1 ? "noche" : "noches"} · {d.personas} {d.personas === 1 ? "persona" : "personas"}
              </Text>

              <Hr style={{ borderColor: c.papelHondo, margin: "16px 0" }} />
              <Text style={{ fontSize: 15, margin: 0 }}>
                Total: <strong>{d.total}</strong>
                <br />
                {d.pagado ? (
                  <span style={{ color: c.musgo }}>Abono pagado: {d.pagado}</span>
                ) : (
                  <span style={{ color: c.madera }}>Abono pendiente: {d.abono}</span>
                )}
                <br />
                <span style={{ color: c.tintaSuave }}>
                  {d.saldoCero ? "Estadía pagada completa." : `Saldo pendiente: ${d.saldo} (${d.pagado ? "" : "incluye el abono; "}se paga directo a la cabaña)`}
                </span>
              </Text>
            </Section>
          </Section>

          {d.instruccionesLlegada && (
            <Section style={{ marginTop: 20 }}>
              <Heading as="h3" style={{ fontSize: 16, margin: "0 0 4px" }}>
                Instrucciones de llegada
              </Heading>
              <Text style={{ color: c.tintaSuave, fontSize: 14, whiteSpace: "pre-line", margin: 0 }}>{d.instruccionesLlegada}</Text>
              {d.urlMapa && (
                <Link href={d.urlMapa} style={{ color: c.lago, fontSize: 14, fontWeight: 700 }}>
                  Ver la ubicación en el mapa
                </Link>
              )}
            </Section>
          )}

          <Section style={{ marginTop: 24, textAlign: "center" }}>
            <Button
              href={d.urlReserva}
              style={{ backgroundColor: c.fuego, color: c.nieve, borderRadius: 999, padding: "14px 26px", fontWeight: 700, fontSize: 15 }}
            >
              Ver mi reserva
            </Button>
            {d.urlWhatsapp && (
              <Text style={{ margin: "14px 0 0", fontSize: 14 }}>
                ¿Dudas?{" "}
                <Link href={d.urlWhatsapp} style={{ color: c.musgo, fontWeight: 700 }}>
                  Escríbele a la cabaña por WhatsApp
                </Link>
              </Text>
            )}
          </Section>

          {d.politicaCancelacion && (
            <Text style={{ color: c.tintaSuave, fontSize: 12, marginTop: 28 }}>
              <strong>Política de cancelación:</strong> {d.politicaCancelacion}
            </Text>
          )}
          <Text style={{ color: c.tintaSuave, fontSize: 12, marginTop: 8 }}>
            Guarda el código {d.codigo} para cualquier consulta con la cabaña.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default ConfirmacionReserva;
