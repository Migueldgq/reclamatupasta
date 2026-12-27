import type { Interpretacion } from "@/core/contratos";
import type { Caso, Causa } from "@/core/reglas";
import type { Nucleo } from "./nucleo";

export type Formulario = {
  tipo: Caso["tipo"] | "";
  origen: string;
  destino: string;
  fecha: string;
  aerolinea: string;
  vuelo: string;
  retrasoH: string;
  retrasoM: string;
  avisoDias: string;
  alternativa: "" | "si" | "no";
  antesH: string;
  antesM: string;
  despuesH: string;
  despuesM: string;
  causa: Causa;
  /** Respuesta a mano; solo se pregunta cuando el directorio no lo sabe. */
  aerolineaUE?: boolean;
  voluntario?: boolean;
};

export type Campo = keyof Formulario;
export type Errores = Partial<Record<Campo, string>>;

export const VACIO: Formulario = {
  tipo: "",
  origen: "",
  destino: "",
  fecha: "",
  aerolinea: "",
  vuelo: "",
  retrasoH: "",
  retrasoM: "",
  avisoDias: "",
  alternativa: "",
  antesH: "",
  antesM: "",
  despuesH: "",
  despuesM: "",
  causa: "desconocida",
};

function partir(min: number | undefined): [string, string] {
  return min === undefined ? ["", ""] : [String(Math.floor(min / 60)), String(min % 60)];
}

function minutos(h: string, m: string): number {
  return Number(h || 0) * 60 + Number(m || 0);
}

export function desdeInterpretacion({ caso, aerolinea, vuelo }: Interpretacion): Formulario {
  const [retrasoH, retrasoM] = partir(caso.retrasoMin);
  const [antesH, antesM] = partir(caso.alternativa?.salidaAntesMin);
  const [despuesH, despuesM] = partir(caso.alternativa?.llegadaDespuesMin);
  return {
    ...VACIO,
    tipo: caso.tipo ?? "",
    origen: caso.origen ?? "",
    destino: caso.destino ?? "",
    fecha: caso.fecha ?? "",
    aerolinea: aerolinea?.nombre ?? "",
    vuelo: vuelo ?? "",
    retrasoH,
    retrasoM,
    avisoDias: caso.avisoDias === undefined ? "" : String(caso.avisoDias),
    alternativa: caso.alternativa ? "si" : "",
    antesH,
    antesM,
    despuesH,
    despuesM,
    causa: caso.causa ?? "desconocida",
    aerolineaUE: caso.aerolineaUE,
    voluntario: caso.voluntario,
  };
}

export function preguntaAlternativa(f: Formulario): boolean {
  return f.tipo === "denegacion" || (f.tipo === "cancelacion" && f.avisoDias !== "" && Number(f.avisoDias) < 14);
}

export function preguntaCausa(f: Formulario): boolean {
  return f.tipo === "retraso" || (f.tipo === "cancelacion" && f.avisoDias !== "" && Number(f.avisoDias) < 14);
}

/** Licencia según el directorio; si allí no consta o depende de la filial, la respuesta del usuario. */
function licenciaUE(f: Formulario, nucleo: Nucleo): boolean | undefined {
  return nucleo.buscarAerolinea(f.aerolinea)?.ue ?? f.aerolineaUE;
}

export function aCaso(f: Formulario, nucleo: Nucleo): Caso {
  const caso: Caso = {
    tipo: f.tipo || "retraso",
    origen: f.origen,
    destino: f.destino,
    fecha: f.fecha,
  };
  const ue = licenciaUE(f, nucleo);
  if (ue !== undefined) caso.aerolineaUE = ue;
  if (f.tipo === "retraso" && (f.retrasoH || f.retrasoM)) caso.retrasoMin = minutos(f.retrasoH, f.retrasoM);
  if (f.tipo === "cancelacion" && f.avisoDias) caso.avisoDias = Number(f.avisoDias);
  if (f.tipo === "denegacion") caso.voluntario = f.voluntario;
  if (preguntaCausa(f)) caso.causa = f.causa;
  if (preguntaAlternativa(f) && f.alternativa === "si")
    caso.alternativa = {
      salidaAntesMin: f.tipo === "cancelacion" ? minutos(f.antesH, f.antesM) : 0,
      llegadaDespuesMin: minutos(f.despuesH, f.despuesM),
    };
  return caso;
}

/** Pregunta por la licencia solo cuando las reglas dicen que la necesitan para esta ruta y aerolínea. */
export function preguntaLicencia(f: Formulario, nucleo: Nucleo, hoy: string): boolean {
  if (!f.origen || !f.destino || !f.aerolinea.trim()) return false;
  const r = nucleo.evaluar(
    { tipo: "denegacion", origen: f.origen, destino: f.destino, fecha: hoy, aerolineaUE: nucleo.buscarAerolinea(f.aerolinea)?.ue ?? undefined },
    hoy,
  );
  return r.estado === "faltan_datos" && r.campo === "aerolineaUE";
}

const NUMERO = /^\d{1,3}$/;
const vale = (s: string) => s === "" || NUMERO.test(s);

export function validar(f: Formulario, nucleo: Nucleo, hoy: string): Errores {
  const e: Errores = {};
  if (!f.tipo) e.tipo = "Elige qué pasó con el vuelo.";
  if (!f.origen) e.origen = "Elige el aeropuerto de salida de la lista.";
  if (!f.destino) e.destino = "Elige el aeropuerto de llegada de la lista.";
  else if (f.destino === f.origen) e.destino = "El origen y el destino son el mismo aeropuerto.";
  if (!f.fecha) e.fecha = "Pon la fecha del vuelo.";
  else if (f.tipo !== "cancelacion" && f.fecha > hoy) e.fecha = "Esa fecha todavía no ha llegado.";
  if (!f.aerolinea.trim()) e.aerolinea = "Escribe la aerolínea que operó el vuelo.";
  if (preguntaLicencia(f, nucleo, hoy) && f.aerolineaUE === undefined)
    e.aerolineaUE = "Hace falta para saber si la norma se aplica.";
  if (f.tipo === "retraso" && ((!f.retrasoH && !f.retrasoM) || !vale(f.retrasoH) || !vale(f.retrasoM)))
    e.retrasoH = "Pon el retraso en horas y minutos, por ejemplo 3 y 30.";
  if (f.tipo === "cancelacion" && !NUMERO.test(f.avisoDias))
    e.avisoDias = "Pon los días de antelación. Si fue el mismo día, 0.";
  if (f.tipo === "denegacion" && f.voluntario === undefined) e.voluntario = "Elige una opción.";
  if (preguntaAlternativa(f)) {
    if (!f.alternativa) e.alternativa = "Elige una opción. Puede cambiar el importe.";
    if (f.alternativa === "si") {
      if (f.tipo === "cancelacion" && (!vale(f.antesH) || !vale(f.antesM))) e.antesH = "Usa solo números.";
      if ((!f.despuesH && !f.despuesM) || !vale(f.despuesH) || !vale(f.despuesM))
        e.despuesH = "Pon cuánto más tarde llegaste. Si no llegaste más tarde, 0.";
    }
  }
  return e;
}
