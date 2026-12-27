import { z } from "zod";
import { buscarAerolinea } from "./aerolineas.ts";
import type { Aerolinea } from "./contratos.ts";
import type { Caso, Resultado } from "./reglas.ts";

export const AVISO = "Información orientativa, no es asesoramiento jurídico.";

const iata = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Usa el código IATA de tres letras, por ejemplo MAD.");
const minutos = z.number().int().min(0);

export const casoSchema = z.object({
  tipo: z
    .enum(["retraso", "cancelacion", "denegacion"])
    .describe("retraso, cancelacion o denegacion (de embarque, por ejemplo por overbooking)."),
  origen: iata.describe("Código IATA del primer aeropuerto de la reserva."),
  destino: iata.describe("Código IATA del destino final de la reserva, no de una escala."),
  fecha: z.iso.date("Usa una fecha válida con el formato AAAA-MM-DD.").describe("Fecha del vuelo, AAAA-MM-DD."),
  aerolineaUE: z
    .boolean()
    .optional()
    .describe(
      "Si la aerolínea que operó el vuelo tiene licencia de la UE, Islandia, Noruega o Suiza. Solo importa si el vuelo sale de fuera de ese territorio. Omítelo si no lo sabes.",
    ),
  retrasoMin: minutos
    .optional()
    .describe("Minutos de retraso en la LLEGADA al destino final, no en la salida. Necesario si tipo es retraso."),
  avisoDias: minutos
    .optional()
    .describe("Días de antelación con que avisaron de la cancelación; 0 si fue el mismo día. Necesario si tipo es cancelacion."),
  alternativa: z
    .object({
      salidaAntesMin: minutos.describe("Minutos que el vuelo alternativo sale antes que el original; 0 si sale después."),
      llegadaDespuesMin: minutos.describe("Minutos de retraso al llegar al destino final con el alternativo; 0 si llega antes."),
    })
    .optional()
    .describe("Vuelo alternativo ofrecido tras una cancelación o denegación. Omítelo si no hubo. Puede reducir o quitar la compensación."),
  causa: z
    .enum(["desconocida", "tecnica", "huelga_propia", "huelga_ajena", "meteorologia", "control_aereo", "seguridad"])
    .optional()
    .describe("Causa que alegó la aerolínea. huelga_propia es la de su propio personal. Omítela si no se sabe."),
  voluntario: z
    .boolean()
    .optional()
    .describe("Solo en denegacion: true si el pasajero cedió su plaza voluntariamente."),
}) satisfies z.ZodType<Caso>;

/** El directorio manda sobre lo que diga quien llama, salvo que la licencia dependa de la filial. */
export function aplicarAerolinea<T extends Partial<Caso>>(
  caso: T,
  nombre: string | undefined,
): { caso: T; aerolinea?: Aerolinea } {
  const aerolinea = nombre ? buscarAerolinea(nombre) : undefined;
  if (!aerolinea || aerolinea.ue === null) return { caso, aerolinea };
  return { caso: { ...caso, aerolineaUE: aerolinea.ue }, aerolinea };
}

/** Datos opcionales que nadie ha dado y que podrían cambiar un resultado con importe. */
export function porConfirmar(caso: Caso, resultado: Resultado): string[] {
  if (!("importe" in resultado)) return [];
  const faltan: string[] = [];
  if (caso.tipo !== "retraso" && !caso.alternativa)
    faltan.push("Si ofrecieron un vuelo alternativo y a qué hora salía y llegaba.");
  if (caso.tipo === "denegacion") {
    if (caso.voluntario === undefined) faltan.push("Si el pasajero cedió su plaza voluntariamente.");
  } else if (!caso.causa) faltan.push("Qué causa alegó la aerolínea.");
  return faltan;
}

/** Fecha de hoy en España, AAAA-MM-DD. */
export function hoyEnEspana(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date());
}
