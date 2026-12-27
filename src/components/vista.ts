import type { Aerolinea, Interpretar, RedactarCarta } from "@/core/contratos";
import type { Aeropuerto } from "@/core/aeropuertos";
import type { evaluar as Evaluar } from "@/core/reglas";
import { ciudadDe } from "./aeropuertosEs";
import { fechaLarga } from "./formato";

/** Lo que se puede enseñar de un texto antes de pasar por el formulario. */
export type Vista = {
  estado: "incompleto" | "condicional" | "con_derecho" | "dudoso" | "sin_derecho";
  origen?: { iata: string; ciudad: string };
  destino?: { iata: string; ciudad: string };
  aerolinea?: string;
  /** Qué pasó, para el panel: "RETRASO 4 H". Vacío si no se sabe. */
  suceso: string;
  importe?: number;
  /** Una frase: el motivo, o lo que falta para saberlo. */
  nota: string;
  /** Texto de la carta. Lo que va entre corchetes es un hueco. */
  asunto: string;
  parrafos: string[];
};

type Core = {
  interpretar: Interpretar;
  evaluar: typeof Evaluar;
  redactarCarta: RedactarCarta;
  buscarAeropuerto: (iata: string) => Aeropuerto | undefined;
};

const TIPO = {
  retraso: "Llegó con retraso",
  cancelacion: "Cancelado",
  denegacion: "No me dejaron embarcar",
};

function suceso({ tipo, retrasoMin }: ReturnType<Interpretar>["caso"]): string {
  if (tipo === "cancelacion") return "CANCELADO";
  if (tipo === "denegacion") return "SIN EMBARCAR";
  if (tipo !== "retraso") return "";
  if (retrasoMin === undefined) return "RETRASO";
  const h = Math.floor(retrasoMin / 60);
  const m = retrasoMin % 60;
  if (!h) return `RETRASO ${m} M`;
  return m ? `${h > 9 ? "RETR." : "RETRASO"} ${h}H${String(m).padStart(2, "0")}` : `RETRASO ${h} H`;
}

const lista = new Intl.ListFormat("es", { type: "conjunction" });

export function previsualizar(texto: string, hoy: string, core: Core): Vista {
  const { caso, aerolinea, vuelo } = core.interpretar(texto, hoy);
  const lugar = (iata?: string) => {
    const a = iata && core.buscarAeropuerto(iata);
    return a ? { iata: a.iata, ciudad: ciudadDe(a) } : undefined;
  };
  const origen = lugar(caso.origen);
  const destino = lugar(caso.destino);
  const comun = { origen, destino, aerolinea: aerolinea?.nombre, suceso: suceso(caso) };
  const base = { ...comun, ...borrador(caso, origen, destino, aerolinea) };

  const { tipo } = caso;
  const faltan = [
    !tipo && "qué pasó",
    !origen && "desde dónde salía",
    !destino && "a dónde iba",
    !caso.fecha && "la fecha",
    !aerolinea && "la aerolínea",
    tipo === "retraso" && caso.retrasoMin === undefined && "cuánto retraso hubo al llegar",
    tipo === "cancelacion" && caso.avisoDias === undefined && "con cuántos días te avisaron",
  ].filter((x) => typeof x === "string");
  if (faltan.length || !tipo || !caso.origen || !caso.destino || !caso.fecha || !aerolinea)
    return { ...base, estado: "incompleto", nota: `Falta saber ${lista.format(faltan)}.` };

  const completo = { ...caso, tipo, origen: caso.origen, destino: caso.destino, fecha: caso.fecha };
  const r = core.evaluar(completo, hoy);
  if (r.estado === "error") return { ...base, estado: "incompleto", nota: r.motivo };
  if (r.estado === "faltan_datos")
    return { ...base, estado: "incompleto", nota: "Falta saber si la aerolínea tiene licencia de la UE." };
  if (r.estado === "sin_derecho") return { ...base, estado: "sin_derecho", nota: r.motivo };

  // El texto libre nunca dice si hubo un vuelo alternativo, y eso puede bajar el importe o quitarlo.
  const condicional = r.estado === "con_derecho" && tipo !== "retraso" && !caso.alternativa;
  const carta = core.redactarCarta({ caso: completo, resultado: r, aerolinea: aerolinea.nombre, vuelo }, hoy);
  return {
    ...comun,
    estado: condicional ? "condicional" : r.estado,
    importe: r.importe,
    nota: condicional ? "Depende también de si te ofrecieron otro vuelo." : r.motivo,
    asunto: carta.asunto,
    parrafos: carta.cuerpo.split("\n\n").filter((p) => !p.startsWith("Fecha:")),
  };
}

function borrador(
  caso: ReturnType<Interpretar>["caso"],
  origen: Vista["origen"],
  destino: Vista["destino"],
  aerolinea?: Aerolinea,
): Pick<Vista, "asunto" | "parrafos"> {
  return {
    asunto: "Datos del vuelo",
    parrafos: [
      [
        `Aerolínea: ${aerolinea?.nombre ?? "[aerolínea]"}`,
        `Trayecto: ${origen?.ciudad ?? "[origen]"} – ${destino?.ciudad ?? "[destino]"}`,
        `Fecha: ${caso.fecha ? fechaLarga(caso.fecha) : "[fecha]"}`,
        `Qué pasó: ${caso.tipo ? TIPO[caso.tipo] : "[retraso, cancelación…]"}`,
      ].join("\n"),
    ],
  };
}
