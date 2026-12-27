import { buscarAeropuerto, distanciaKm, enTerritorioUE, type Aeropuerto } from "./aeropuertos.ts";

export type Causa =
  | "desconocida"
  | "tecnica"
  | "huelga_propia"
  | "huelga_ajena"
  | "meteorologia"
  | "control_aereo"
  | "seguridad";

export type Alternativa = {
  /** Minutos que el vuelo alternativo sale antes que el original (0 si sale después). */
  salidaAntesMin: number;
  /** Minutos de retraso al llegar al destino final con el alternativo. */
  llegadaDespuesMin: number;
};

export type Caso = {
  tipo: "retraso" | "cancelacion" | "denegacion";
  /** Primer aeropuerto de la reserva y destino final, en IATA. */
  origen: string;
  destino: string;
  /** Fecha del vuelo, AAAA-MM-DD. */
  fecha: string;
  /** Licencia de la aerolínea que opera. Solo importa si el vuelo sale de fuera de la UE. */
  aerolineaUE?: boolean;
  /** Retraso a la llegada. Obligatorio si tipo es "retraso". */
  retrasoMin?: number;
  /** Días de antelación del aviso. Obligatorio si tipo es "cancelacion". */
  avisoDias?: number;
  alternativa?: Alternativa;
  causa?: Causa;
  /** Solo en denegación: el pasajero cedió su plaza voluntariamente. */
  voluntario?: boolean;
};

export type CampoPendiente = "aerolineaUE" | "retrasoMin" | "avisoDias";

export type Organismo = { tipo: "aesa" | "otro_pais" | "aesa_informativa"; pais: string };

export type Resultado =
  | { estado: "error"; motivo: string }
  | { estado: "faltan_datos"; campo: CampoPendiente; motivo: string }
  | { estado: "sin_derecho"; motivo: string; distanciaKm: number }
  | {
      /** "dudoso": la causa alegada puede eximir a la aerolínea, que debe probarla. */
      estado: "con_derecho" | "dudoso";
      importe: number;
      importeCompleto: number;
      motivo: string;
      distanciaKm: number;
      organismo: Organismo;
    };

/** Desde esta fecha se aplica la reforma, Reglamento (UE) 2026/2202. */
export const FECHA_REFORMA = "2027-10-23";
/** Desde esta fecha la decisión de AESA vincula a la aerolínea. */
export const FECHA_AESA_VINCULANTE = "2023-06-02";

/** Art. 7.1. "Intracomunitario" no tiene límite superior de distancia. */
export function importeBase(km: number, intraUE: boolean): 250 | 400 | 600 {
  if (km <= 1500) return 250;
  if (intraUE || km <= 3500) return 400;
  return 600;
}

const CAUSAS_DUDOSAS: Partial<Record<Causa, string>> = {
  meteorologia: "el mal tiempo",
  control_aereo: "las decisiones de control aéreo",
  huelga_ajena: "una huelga ajena a la aerolínea",
  seguridad: "un riesgo de seguridad",
};

function fechaValida(f: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f)) return false;
  const d = new Date(`${f}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === f;
}

function sumarAnios(f: string, n: number): string {
  const d = new Date(`${f}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + n);
  return d.toISOString().slice(0, 10);
}

/** Último día orientativo para reclamar a la aerolínea: AESA pide hacerlo antes de cinco años. */
export function limiteReclamacion(fecha: string): string {
  return sumarAnios(fecha, 5);
}

function organismo(o: Aeropuerto, d: Aeropuerto, fecha: string): Organismo {
  const pais = enTerritorioUE(o) ? o.pais : d.pais;
  if (pais !== "ES") return { tipo: "otro_pais", pais };
  return { tipo: fecha >= FECHA_AESA_VINCULANTE ? "aesa" : "aesa_informativa", pais };
}

export function evaluar(caso: Caso, hoy: string = new Date().toISOString().slice(0, 10)): Resultado {
  const o = buscarAeropuerto(caso.origen);
  const d = buscarAeropuerto(caso.destino);
  if (!o) return { estado: "error", motivo: `No conozco el aeropuerto "${caso.origen}".` };
  if (!d) return { estado: "error", motivo: `No conozco el aeropuerto "${caso.destino}".` };
  if (o.iata === d.iata) return { estado: "error", motivo: "El origen y el destino son el mismo aeropuerto." };
  if (!fechaValida(caso.fecha)) return { estado: "error", motivo: "La fecha no es válida. Usa AAAA-MM-DD." };
  if (caso.fecha >= FECHA_REFORMA)
    return { estado: "error", motivo: "Desde el 23 de octubre de 2027 se aplican reglas nuevas que aún no calculamos." };
  if (caso.tipo !== "cancelacion" && caso.fecha > hoy)
    return { estado: "error", motivo: "La fecha del vuelo todavía no ha llegado." };

  const km = distanciaKm(o, d);
  const distancia = Math.round(km);
  const no = (motivo: string): Resultado => ({ estado: "sin_derecho", motivo, distanciaKm: distancia });

  const saleUE = enTerritorioUE(o);
  const llegaUE = enTerritorioUE(d);
  if (!saleUE && !llegaUE)
    return no("El vuelo no sale de la UE ni llega a ella, así que esta norma europea no se aplica.");
  if (!saleUE) {
    if (caso.aerolineaUE === undefined)
      return {
        estado: "faltan_datos",
        campo: "aerolineaUE",
        motivo: "El vuelo sale de fuera de la UE: hace falta saber si lo operó una aerolínea con licencia de la UE.",
      };
    if (!caso.aerolineaUE)
      return no("El vuelo sale de fuera de la UE y no lo operó una aerolínea de la UE, así que la norma europea no se aplica.");
  }

  if (limiteReclamacion(caso.fecha) <= hoy)
    return no("Han pasado cinco años o más desde el vuelo, el plazo que indica AESA para reclamar a la aerolínea.");

  const completo = importeBase(km, saleUE && llegaUE);
  let importe: number = completo;
  let motivo: string;

  if (caso.tipo === "retraso") {
    if (caso.retrasoMin === undefined)
      return { estado: "faltan_datos", campo: "retrasoMin", motivo: "Falta saber con cuánto retraso llegaste." };
    if (caso.retrasoMin < 180)
      return no("Llegaste con menos de 3 horas de retraso, y la compensación empieza en 3 horas.");
    motivo = "Llegaste a tu destino con 3 horas o más de retraso.";
    if (completo === 600 && caso.retrasoMin < 240) {
      importe = 300;
      motivo = "Llegaste con entre 3 y 4 horas de retraso. En vuelos de esta distancia la aerolínea puede reducir la compensación a la mitad.";
    }
  } else {
    const alt = caso.alternativa;
    if (caso.tipo === "cancelacion") {
      if (caso.avisoDias === undefined)
        return { estado: "faltan_datos", campo: "avisoDias", motivo: "Falta saber con cuántos días de antelación te avisaron." };
      if (caso.avisoDias >= 14) return no("Te avisaron con 14 días o más de antelación.");
      const [antes, despues] = caso.avisoDias >= 7 ? [120, 240] : [60, 120];
      if (alt && alt.salidaAntesMin <= antes && alt.llegadaDespuesMin < despues)
        return no("Te ofrecieron un vuelo alternativo con un horario lo bastante cercano al original.");
      motivo = "Te cancelaron el vuelo con menos de 14 días de antelación.";
    } else {
      if (caso.voluntario) return no("Cediste tu plaza voluntariamente a cambio de lo acordado con la aerolínea.");
      motivo = "Te denegaron el embarque contra tu voluntad.";
    }
    const tope = completo === 250 ? 120 : completo === 400 ? 180 : 240;
    if (alt && alt.llegadaDespuesMin <= tope) {
      importe = completo / 2;
      motivo += " Como el vuelo alternativo llegó con poca diferencia, la aerolínea puede reducir la compensación a la mitad.";
    }
  }

  // Las circunstancias extraordinarias (art. 5.3) no eximen en la denegación de embarque.
  const excusa = caso.tipo === "denegacion" ? undefined : CAUSAS_DUDOSAS[caso.causa ?? "desconocida"];
  if (excusa)
    motivo += ` Pero ${excusa} puede eximir a la aerolínea de pagar. Le toca a ella demostrarlo.`;

  return {
    estado: excusa ? "dudoso" : "con_derecho",
    importe,
    importeCompleto: completo,
    motivo,
    distanciaKm: distancia,
    organismo: organismo(o, d, caso.fecha),
  };
}
