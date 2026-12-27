import datos from "./aeropuertos.json" with { type: "json" };

export type Aeropuerto = {
  iata: string;
  ciudad: string;
  nombre: string;
  pais: string;
  lat: number;
  lon: number;
};

const tabla = datos as unknown as Record<string, [string, string, string, number, number]>;

export function buscarAeropuerto(iata: string): Aeropuerto | undefined {
  const codigo = iata.trim().toUpperCase();
  if (!Object.hasOwn(tabla, codigo)) return undefined;
  const [ciudad, nombre, pais, lat, lon] = tabla[codigo];
  return { iata: codigo, ciudad, nombre, pais, lat, lon };
}

export function todosLosAeropuertos(): Aeropuerto[] {
  return Object.keys(tabla).map((iata) => buscarAeropuerto(iata)!);
}

/** Distancia ortodrómica en km (art. 7.4 del Reglamento 261/2004). */
export function distanciaKm(a: Aeropuerto, b: Aeropuerto): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// UE-27, regiones ultraperiféricas francesas, y Islandia, Noruega y Suiza.
const TERRITORIO = new Set(
  ("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE " +
    "GP MQ GF RE YT MF IS NO CH").split(" "),
);

export function enTerritorioUE(a: Aeropuerto): boolean {
  // Svalbard queda fuera del Acuerdo EEE.
  return TERRITORIO.has(a.pais) && a.iata !== "LYR";
}
