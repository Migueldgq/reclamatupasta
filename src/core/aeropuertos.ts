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

/** OurAirports trae los nombres en inglés: estos son los habituales en español. */
const CIUDAD_ES: Record<string, string> = {
  GMZ: "La Gomera", LEN: "León", LEU: "La Seu d’Urgell", VDE: "El Hierro", VIT: "Vitoria",
  FCO: "Roma", CIA: "Roma", MXP: "Milán", LIN: "Milán", BGY: "Bérgamo",
  VCE: "Venecia", TSF: "Treviso", NAP: "Nápoles", FLR: "Florencia", TRN: "Turín",
  BLQ: "Bolonia", GOA: "Génova", CDG: "París", ORY: "París", BVA: "Beauvais",
  MRS: "Marsella", NCE: "Niza", BOD: "Burdeos", TLS: "Toulouse", BSL: "Basilea-Mulhouse",
  LHR: "Londres", LGW: "Londres", STN: "Londres", LTN: "Londres", LCY: "Londres",
  SEN: "Londres", EDI: "Edimburgo", LIS: "Lisboa", OPO: "Oporto", PDL: "Ponta Delgada",
  FNC: "Funchal", BRU: "Bruselas", CRL: "Charleroi", AMS: "Ámsterdam", LUX: "Luxemburgo",
  DUB: "Dublín", BER: "Berlín", MUC: "Múnich", FRA: "Fráncfort", HHN: "Fráncfort-Hahn",
  HAM: "Hamburgo", CGN: "Colonia", STR: "Stuttgart", DUS: "Düsseldorf", NUE: "Núremberg",
  ZRH: "Zúrich", GVA: "Ginebra", VIE: "Viena", PRG: "Praga", WAW: "Varsovia",
  WMI: "Varsovia-Modlin", KRK: "Cracovia", BUD: "Budapest", OTP: "Bucarest", SOF: "Sofía",
  ATH: "Atenas", SKG: "Tesalónica", CPH: "Copenhague", ARN: "Estocolmo", GOT: "Gotemburgo",
  HEL: "Helsinki", OSL: "Oslo", KEF: "Reikiavik", LYS: "Lyon", MLA: "Malta",
  IST: "Estambul", SAW: "Estambul", CAI: "El Cairo", RAK: "Marrakech", TNG: "Tánger",
  CMN: "Casablanca", FEZ: "Fez", ALG: "Argel", TUN: "Túnez", TLV: "Tel Aviv",
  DOH: "Doha", DXB: "Dubái", JFK: "Nueva York", EWR: "Nueva York (Newark)", LGA: "Nueva York",
  PHL: "Filadelfia", ORD: "Chicago", IAD: "Washington", YUL: "Montreal", YYZ: "Toronto",
  MEX: "Ciudad de México", CUN: "Cancún", HAV: "La Habana", SDQ: "Santo Domingo", PUJ: "Punta Cana",
  BOG: "Bogotá", MDE: "Medellín", PTY: "Ciudad de Panamá", GRU: "São Paulo", GIG: "Río de Janeiro",
  EZE: "Buenos Aires", SCL: "Santiago de Chile", HND: "Tokio", NRT: "Tokio", PEK: "Pekín",
  PKX: "Pekín", PVG: "Shanghái", ICN: "Seúl", SIN: "Singapur", DEL: "Nueva Delhi",
  PMI: "Palma de Mallorca", IBZ: "Ibiza", MAH: "Menorca", TFS: "Tenerife Sur", TFN: "Tenerife Norte",
  LPA: "Gran Canaria", ACE: "Lanzarote", FUE: "Fuerteventura", SPC: "La Palma", SVQ: "Sevilla",
  AGP: "Málaga", LCG: "A Coruña", SCQ: "Santiago de Compostela", XRY: "Jerez", LEI: "Almería",
  GRX: "Granada", VLC: "Valencia", ALC: "Alicante", BIO: "Bilbao", OVD: "Asturias",
  SDR: "Santander", ZAZ: "Zaragoza", GRO: "Girona", REU: "Reus", RMU: "Murcia",
  VGO: "Vigo", EAS: "San Sebastián", MAD: "Madrid", BCN: "Barcelona",
};

export function buscarAeropuerto(iata: string): Aeropuerto | undefined {
  const codigo = iata.trim().toUpperCase();
  if (!Object.hasOwn(tabla, codigo)) return undefined;
  const [municipio, nombre, pais, lat, lon] = tabla[codigo];
  // El municipio a veces trae una aclaración: "Paris (Roissy-en-France, Val-d'Oise)".
  const ciudad = CIUDAD_ES[codigo] ?? municipio.replace(/\s*\(.*$/, "");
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
