import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { redactarCarta, siguientesPasos } from "./carta.ts";
import type { Paso } from "./contratos.ts";
import { aplicarAerolinea, AVISO, casoSchema, hoyEnEspana, porConfirmar } from "./esquema.ts";
import { evaluar, type Resultado } from "./reglas.ts";

// Herramientas MCP compartidas por src/app/api/mcp/route.ts (HTTP) y `reclamatupasta mcp` (stdio).

const REGLAS_AGENTE =
  "Si falta un dato, pregúntaselo al usuario; no lo supongas ni lo inventes. " +
  "El retraso que cuenta es el de llegada al destino final, no el de salida. " +
  "El resultado es orientativo y no es asesoramiento jurídico: díselo al usuario.";

const conAerolinea = casoSchema.extend({
  aerolinea: z
    .string()
    .trim()
    .max(100)
    .optional()
    .describe("Nombre o código IATA de la aerolínea que operó el vuelo, que puede no ser la que vendió el billete."),
});

const dato = z.string().trim().max(200).optional();
const conDatosPersonales = conAerolinea.extend({
  aerolinea: z.string().trim().min(1).max(100).describe("Nombre o código IATA de la aerolínea que operó el vuelo."),
  vuelo: dato.describe("Número de vuelo, por ejemplo FR1234."),
  localizador: dato.describe("Localizador de la reserva."),
  nombre: dato.describe("Nombre y apellidos del pasajero."),
  documento: dato.describe("DNI, NIE o pasaporte."),
  email: dato.describe("Correo para recibir la respuesta."),
  iban: dato.describe("Cuenta donde cobrar."),
});

const respuesta = (datos: object, isError = false) => ({
  content: [{ type: "text" as const, text: JSON.stringify({ ...datos, aviso: AVISO }, null, 2) }],
  isError,
});

function pasosSinImporte(r: Exclude<Resultado, { importe: number }>): Paso[] {
  if (r.estado === "faltan_datos")
    return [{ titulo: "Pregunta al usuario", detalle: `${r.motivo} Vuelve a llamar con el campo ${r.campo}.` }];
  if (r.estado === "error")
    return [{ titulo: "Revisa los datos con el usuario", detalle: r.motivo }];
  return [
    {
      titulo: "No reclames esta compensación",
      detalle: "Con estos datos no corresponde. Si alguno no es exacto, corrígelo con el usuario y vuelve a calcular.",
    },
  ];
}

export const SERVIDOR = { name: "reclamatupasta", title: "Reclama tu pasta", version: "0.1.0" };
export const INSTRUCCIONES = `Reclama tu pasta calcula compensaciones por vuelos y redacta la reclamación. ${REGLAS_AGENTE}`;

export function registrarHerramientas(server: McpServer): void {
  server.registerTool(
    "calcular_compensacion",
    {
      title: "Calcular compensación por un vuelo",
      description:
        "Calcula la compensación por retraso, cancelación o denegación de embarque según el Reglamento (CE) 261/2004. " +
        "Devuelve estado (con_derecho, dudoso, sin_derecho, faltan_datos o error), importe en euros por pasajero, motivo y siguientes pasos. " +
        "Si la respuesta trae porConfirmar, pregunta eso antes de dar el importe por bueno. " +
        REGLAS_AGENTE,
      inputSchema: conAerolinea,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ aerolinea: nombre, ...datos }) => {
      const { caso, aerolinea } = aplicarAerolinea(datos, nombre);
      const resultado = evaluar(caso, hoyEnEspana());
      const conImporte = "importe" in resultado;
      return respuesta({
        ...resultado,
        importe: conImporte ? resultado.importe : null,
        porConfirmar: porConfirmar(caso, resultado),
        siguientesPasos: conImporte ? siguientesPasos(caso, resultado, aerolinea) : pasosSinImporte(resultado),
      });
    },
  );

  server.registerTool(
    "generar_reclamacion",
    {
      title: "Generar la reclamación a la aerolínea",
      description:
        "Redacta el asunto y el cuerpo de la reclamación a la aerolínea. No la envía. " +
        "Úsala después de calcular_compensacion; si no hay derecho a compensación, se niega y explica el motivo. " +
        "Los datos personales son opcionales: los que falten quedan como huecos entre corchetes para que el usuario los rellene. " +
        "No se guardan. " +
        REGLAS_AGENTE,
      inputSchema: conDatosPersonales,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ aerolinea: nombre, vuelo, localizador, nombre: pasajero, documento, email, iban, ...datos }) => {
      const { caso, aerolinea } = aplicarAerolinea(datos, nombre);
      const hoy = hoyEnEspana();
      const resultado = evaluar(caso, hoy);
      if (!("importe" in resultado))
        return respuesta({ ...resultado, siguientesPasos: pasosSinImporte(resultado) }, true);
      const carta = redactarCarta(
        {
          caso,
          resultado,
          aerolinea: aerolinea?.nombre ?? nombre,
          vuelo: vuelo || undefined,
          localizador: localizador || undefined,
          nombre: pasajero || undefined,
          documento: documento || undefined,
          email: email || undefined,
          iban: iban || undefined,
        },
        hoy,
      );
      return respuesta({ ...carta, porConfirmar: porConfirmar(caso, resultado) });
    },
  );
}
