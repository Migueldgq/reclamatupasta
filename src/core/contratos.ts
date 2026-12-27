import type { Caso, Resultado } from "./reglas.ts";

/** Aerolínea del directorio. `ue: null` = depende de qué filial operó el vuelo: hay que preguntar. */
export type Aerolinea = {
  iata: string;
  nombre: string;
  alias: string[];
  ue: boolean | null;
  /** Página oficial de reclamaciones comprobada. Si no se pudo comprobar, se omite. */
  reclamaciones?: string;
};

/** Lo que el parser saca del texto libre. Solo incluye lo que ha entendido. */
export type Interpretacion = {
  caso: Partial<Caso>;
  aerolinea?: Aerolinea;
  vuelo?: string;
};

/** interpretar(texto, hoy): Interpretacion — en interpretar.ts */
export type Interpretar = (texto: string, hoy: string) => Interpretacion;

export type DatosCarta = {
  caso: Caso;
  resultado: Extract<Resultado, { importe: number }>;
  aerolinea: string;
  vuelo?: string;
  localizador?: string;
  nombre?: string;
  documento?: string;
  email?: string;
  iban?: string;
};

export type Carta = { asunto: string; cuerpo: string };

/** redactarCarta(datos, hoy): Carta — en carta.ts. Lo que falte sale como [hueco]. */
export type RedactarCarta = (datos: DatosCarta, hoy: string) => Carta;

export type Paso = { titulo: string; detalle: string; url?: string };

/** siguientesPasos(caso, resultado, aerolinea?): Paso[] — en carta.ts */
export type SiguientesPasos = (
  caso: Caso,
  resultado: Extract<Resultado, { importe: number }>,
  aerolinea?: Aerolinea,
) => Paso[];
