import { buscarAeropuerto, todosLosAeropuertos } from "../../src/core/aeropuertos.ts";
import { casoSchema } from "../../src/core/esquema.ts";
import { CIUDADES } from "../../src/core/interpretar.ts";

/** Convierte lo que escribe el usuario en un valor, o lanza un Error con el mensaje para volver a preguntar. */
export type Lector<T> = (respuesta: string) => T;

const normalizar = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export const leerMinutos: Lector<number> = (r) => {
  const t = normalizar(r).replace(",", ".");
  if (t === "0") return 0;
  const reloj = /^(\d{1,3}):([0-5]\d)$/.exec(t);
  if (reloj) return Number(reloj[1]) * 60 + Number(reloj[2]);
  const horas = /^(\d{1,3}(?:\.\d+)?)\s*(?:h|horas?)(?:\s*(?:y\s*)?(\d{1,2})\s*(?:m|min|minutos?)?)?$/.exec(t);
  if (horas) return Math.round(Number(horas[1]) * 60) + Number(horas[2] ?? 0);
  const minutos = /^(\d{1,5})\s*(?:m|min|minutos?)$/.exec(t);
  if (minutos) return Number(minutos[1]);
  throw new Error("Escríbelo con la unidad: 4 h, 3 h 20 min o 200 min.");
};

export const leerDias: Lector<number> = (r) => {
  const m = /^(\d{1,4})(?:\s*dias?)?$/.exec(normalizar(r));
  if (!m) throw new Error("Escribe un número de días; 0 si fue el mismo día.");
  return Number(m[1]);
};

export const leerFecha: Lector<string> = (r) => {
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(r.trim());
  const iso = m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : r.trim();
  if (!casoSchema.shape.fecha.safeParse(iso).success) throw new Error("Escribe la fecha así: 03/11/2026.");
  return iso;
};

export const leerSiNo: Lector<boolean> = (r) => {
  const t = normalizar(r);
  if (["s", "si"].includes(t)) return true;
  if (["n", "no"].includes(t)) return false;
  throw new Error("Responde s o n.");
};

export const leerAeropuerto: Lector<string> = (r) => {
  const t = normalizar(r);
  if (!t) throw new Error("Escribe la ciudad o el código de tres letras, por ejemplo MAD.");
  if (Object.hasOwn(CIUDADES, t)) return CIUDADES[t];
  const directo = buscarAeropuerto(r);
  if (directo) return directo.iata;
  const hallados = todosLosAeropuertos().filter((a) => normalizar(a.ciudad) === t);
  if (hallados.length === 1) return hallados[0].iata;
  if (hallados.length > 1)
    throw new Error(`Hay varios. Escribe el código: ${hallados.map((a) => `${a.iata} (${a.nombre})`).join(", ")}.`);
  throw new Error("No lo encuentro. Prueba con el código de tres letras que sale en tu billete.");
};
