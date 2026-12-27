import { AEROLINEAS } from "./aerolineas.ts";
import { buscarAeropuerto } from "./aeropuertos.ts";
import type { Aerolinea, Interpretacion } from "./contratos.ts";
import type { Caso, Causa } from "./reglas.ts";

/** Nombres en español, sin tildes. Las ciudades con varios aeropuertos van al principal. */
export const CIUDADES: Record<string, string> = {
  bcn: "BCN",
  // España
  "madrid": "MAD", "madrid barajas": "MAD", "barajas": "MAD", "barcelona": "BCN", "barcelona el prat": "BCN", "el prat": "BCN",
  "palma": "PMI", "palma de mallorca": "PMI", "mallorca": "PMI", "malaga": "AGP", "alicante": "ALC", "valencia": "VLC",
  "sevilla": "SVQ", "bilbao": "BIO", "santiago": "SCQ", "santiago de compostela": "SCQ", "vigo": "VGO", "a coruna": "LCG",
  "la coruna": "LCG", "coruna": "LCG", "asturias": "OVD", "oviedo": "OVD", "santander": "SDR", "san sebastian": "EAS",
  "pamplona": "PNA", "vitoria": "VIT", "logrono": "RJL", "zaragoza": "ZAZ", "valladolid": "VLL", "salamanca": "SLM",
  "leon": "LEN", "badajoz": "BJZ", "granada": "GRX", "almeria": "LEI", "jerez": "XRY", "jerez de la frontera": "XRY",
  "murcia": "RMU", "girona": "GRO", "gerona": "GRO", "reus": "REU", "lleida": "ILD", "lerida": "ILD", "castellon": "CDT",
  "melilla": "MLN", "ibiza": "IBZ", "menorca": "MAH", "mahon": "MAH", "gran canaria": "LPA", "las palmas": "LPA",
  "las palmas de gran canaria": "LPA", "tenerife": "TFS", "tenerife sur": "TFS", "tenerife norte": "TFN",
  "lanzarote": "ACE", "fuerteventura": "FUE", "la palma": "SPC", "santa cruz de la palma": "SPC", "la gomera": "GMZ", "el hierro": "VDE",
  // Europa
  "londres": "LHR", "londres heathrow": "LHR", "heathrow": "LHR", "londres gatwick": "LGW", "gatwick": "LGW",
  "londres stansted": "STN", "stansted": "STN", "londres luton": "LTN", "luton": "LTN", "manchester": "MAN",
  "liverpool": "LPL", "bristol": "BRS", "birmingham": "BHX", "edimburgo": "EDI", "glasgow": "GLA", "dublin": "DUB", "cork": "ORK",
  "paris": "CDG", "paris charles de gaulle": "CDG", "charles de gaulle": "CDG", "paris orly": "ORY", "orly": "ORY",
  "paris beauvais": "BVA", "beauvais": "BVA", "lyon": "LYS", "marsella": "MRS", "niza": "NCE", "toulouse": "TLS",
  "burdeos": "BOD", "nantes": "NTE", "roma": "FCO", "roma fiumicino": "FCO", "fiumicino": "FCO", "roma ciampino": "CIA",
  "ciampino": "CIA", "milan": "MXP", "milan malpensa": "MXP", "malpensa": "MXP", "milan linate": "LIN", "linate": "LIN",
  "milan bergamo": "BGY", "bergamo": "BGY", "venecia": "VCE", "florencia": "FLR", "napoles": "NAP", "bolonia": "BLQ",
  "pisa": "PSA", "turin": "TRN", "verona": "VRN", "bari": "BRI", "palermo": "PMO", "catania": "CTA", "cagliari": "CAG",
  "lisboa": "LIS", "oporto": "OPO", "porto": "OPO", "faro": "FAO", "funchal": "FNC", "madeira": "FNC", "berlin": "BER",
  "munich": "MUC", "frankfurt": "FRA", "francfort": "FRA", "hamburgo": "HAM", "dusseldorf": "DUS", "colonia": "CGN",
  "stuttgart": "STR", "viena": "VIE", "zurich": "ZRH", "ginebra": "GVA", "basilea": "BSL", "bruselas": "BRU",
  "bruselas charleroi": "CRL", "charleroi": "CRL", "amsterdam": "AMS", "eindhoven": "EIN", "luxemburgo": "LUX",
  "copenhague": "CPH", "estocolmo": "ARN", "oslo": "OSL", "helsinki": "HEL", "reikiavik": "KEF", "praga": "PRG",
  "budapest": "BUD", "varsovia": "WAW", "cracovia": "KRK", "bucarest": "OTP", "sofia": "SOF", "atenas": "ATH",
  "santorini": "JTR", "mikonos": "JMK", "malta": "MLA", "zagreb": "ZAG", "dubrovnik": "DBV", "split": "SPU",
  "belgrado": "BEG", "riga": "RIX", "vilna": "VNO", "tallin": "TLL", "moscu": "SVO", "estambul": "IST",
  // Resto del mundo
  "nueva york": "JFK", "new york": "JFK", "newark": "EWR", "miami": "MIA", "orlando": "MCO", "boston": "BOS",
  "washington": "IAD", "chicago": "ORD", "los angeles": "LAX", "san francisco": "SFO", "dallas": "DFW", "toronto": "YYZ",
  "montreal": "YUL", "ciudad de mexico": "MEX", "cancun": "CUN", "la habana": "HAV", "punta cana": "PUJ",
  "santo domingo": "SDQ", "bogota": "BOG", "medellin": "MDE", "caracas": "CCS", "quito": "UIO", "guayaquil": "GYE",
  "lima": "LIM", "santiago de chile": "SCL", "buenos aires": "EZE", "montevideo": "MVD", "sao paulo": "GRU",
  "rio de janeiro": "GIG", "marrakech": "RAK", "casablanca": "CMN", "tanger": "TNG", "el cairo": "CAI", "dakar": "DSS",
  "tel aviv": "TLV", "dubai": "DXB", "doha": "DOH", "abu dabi": "AUH", "tokio": "HND", "pekin": "PEK", "shanghai": "PVG",
  "hong kong": "HKG", "singapur": "SIN", "bangkok": "BKK", "bali": "DPS", "delhi": "DEL", "bombay": "BOM",
};

// ---------- Texto ----------

/** Quita tildes carácter a carácter: las posiciones siguen coincidiendo con el original. */
const sinTildes = (s: string) => Array.from({ length: s.length }, (_, i) => s[i].normalize("NFD")[0]).join("");
const aplanar = (s: string) => sinTildes(s).toLowerCase().replace(/[–—−]/g, "-");
const tapar = (s: string, ini: number, fin: number) => s.slice(0, ini) + "#".repeat(fin - ini) + s.slice(fin);
const unico = <T>(xs: T[]): T | undefined => (new Set(xs).size === 1 ? xs[0] : undefined);

type Tramo<T> = { ini: number; fin: number; valor: T };

/** Busca nombres completos, primero los más largos, sin solaparse. */
function buscarNombres<T>(plano: string, nombres: [string, T][]): Tramo<T>[] {
  const hallados: Tramo<T>[] = [];
  for (const [nombre, valor] of [...nombres].sort((a, b) => b[0].length - a[0].length)) {
    const patron = nombre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s-]+");
    for (const m of plano.matchAll(new RegExp(`(^|[^a-z0-9])(${patron})(?![a-z0-9])`, "g"))) {
      const ini = m.index + m[1].length;
      hallados.push({ ini, fin: ini + m[2].length, valor });
      plano = tapar(plano, ini, ini + m[2].length);
    }
  }
  return hallados.sort((a, b) => a.ini - b.ini);
}

const NEGADO =
  /(^|\W)(no|sin|ni|tampoco)\s+((me|nos|lo|la|se|fue|ha|han|habia|hubo|hay|era|es|esta|estaba|sido|por|ningun|ninguna|un|una|el|vuelo)\s+)*$/;

/** Fragmentos que cumplen el patrón y no están negados. */
const afirma = (t: string, patron: RegExp) =>
  [...t.matchAll(new RegExp(patron.source, "g"))].some((m) => !NEGADO.test(t.slice(0, m.index)));

// ---------- Vuelo y aerolínea ----------

function buscarVuelos(original: string, conocidos: Set<string>): Tramo<string>[] {
  const gritado = !/[a-z]/.test(original);
  return [...original.matchAll(/\b([A-Za-z]{2}|[A-Za-z]\d|\d[A-Za-z])(\s?)(\d{2,4})\b/g)].flatMap((m) => {
    const codigo = m[1].toUpperCase();
    const conocido = conocidos.has(codigo);
    const mayusculas = m[1] === codigo;
    const vale =
      !(/^(CE|UE|EU)$/.test(codigo) && m[3] === "261") &&
      (m[2] ? conocido && mayusculas && !gritado : conocido || mayusculas) &&
      // "A320" o "B737" son aviones, no vuelos.
      !(/\d/.test(codigo) && m[3].length < 3);
    return vale ? [{ ini: m.index, fin: m.index + m[0].length, valor: codigo + m[3] }] : [];
  });
}

const NOMBRES_AEROLINEAS = () =>
  AEROLINEAS.flatMap((a) => [a.nombre, ...a.alias].map((n): [string, Aerolinea] => [aplanar(n), a]));

// ---------- Ruta ----------

/** Códigos IATA que en mayúsculas también son palabras o siglas corrientes. */
const PALABRAS = new Set(
  ("FUE DEL CON SIN LAS LOS POR QUE UNA UNO MAL DIA VIA DOS SER SUS MIS TAN VEZ MAS HAY HAN SON ERA MUY NOS LES " +
    "ESO ESA ASI AUN SAL MAR SOL PAN PAZ LUZ AVE IVA DNI PNR EUR USD ETA PDF CEO UTC ATC TCP SMS IAG PCR NIE APP WEB PMR ESP CIF OCU VIP").split(" "),
);

type Lugar = Tramo<string> & { codigo: boolean; debil: boolean };

function buscarRuta(original: string, plano: string): Pick<Partial<Caso>, "origen" | "destino"> {
  const gritado = !/[a-z]/.test(original);
  const ciudades: Lugar[] = buscarNombres(plano, Object.entries(CIUDADES)).map((t) => ({ ...t, codigo: false, debil: false }));
  const codigos: Lugar[] = [...sinTildes(original).matchAll(/\b[A-Z]{3}\b/g)]
    .map((m) => ({ ini: m.index, fin: m.index + 3, valor: m[0], codigo: true, debil: gritado || PALABRAS.has(m[0]) }))
    .filter((c) => original.slice(c.ini, c.fin) === c.valor && plano[c.ini] !== "#" && buscarAeropuerto(c.valor) && !ciudades.some((x) => c.ini < x.fin && x.ini < c.fin));

  // "Londres (LGW)": el paréntesis concreta la ciudad.
  const lugares: Lugar[] = [];
  for (const l of [...ciudades, ...codigos].sort((a, b) => a.ini - b.ini)) {
    const previo = lugares.at(-1);
    if (previo && /^\s*\(\s*$/.test(plano.slice(previo.fin, l.ini)) && plano[l.fin] === ")")
      lugares[lugares.length - 1] = { ...l, ini: previo.ini, fin: l.fin + 1, codigo: previo.codigo, debil: false };
    else lugares.push(l);
  }

  const antes = (l: Lugar) => plano.slice(0, l.ini);
  const seguidos = (a: Lugar, b: Lugar) => {
    const hueco = plano.slice(a.fin, b.ini);
    const guion = /^\s*(-+>?|→|>|\/)\s*$/.test(hueco);
    if (a.debil || b.debil) return a.codigo && b.codigo && (guion || (/^\s+a\s+$/.test(hueco) && /(^|\W)(de|desde)\s+$/.test(antes(a))));
    return (
      guion ||
      /^\s+((a|hacia|hasta|con destino a?)\s+)?((el|al) aeropuerto de\s+)?$/.test(hueco) ||
      (/^\s+y\s+$/.test(hueco) && /(^|\W)entre\s+$/.test(antes(a)))
    );
  };

  // Trayectos explícitos ("X a Y", "X-Y-Z"): cuentan el primer origen y el destino final.
  const trayectos: [string, string][] = [];
  for (let i = 0; i < lugares.length; i++) {
    let j = i;
    while (j + 1 < lugares.length && seguidos(lugares[j], lugares[j + 1])) j++;
    if (j > i) trayectos.push([lugares[i].valor, lugares[j].valor]);
    i = j;
  }
  let origen: string | undefined;
  let destino: string | undefined;
  if (trayectos.length) {
    if (unico(trayectos.map((t) => t.join()))) [origen, destino] = trayectos[0];
  } else {
    const firmes = lugares.filter((l) => !l.debil);
    origen = unico(
      firmes
        .filter((l) => /(^|\W)(desde|(desde|de) (el )?aeropuerto de|de)\s+$/.test(antes(l)))
        .filter((l) => !/(^|\W)((en|al|el) aeropuerto|cerca|lejos|vez|lugar|hotel|centro|torre|controladores|escala|conexion) de\s+$/.test(antes(l)) ||
          /(^|\W)(desde|de) el aeropuerto de\s+$/.test(antes(l)))
        .map((l) => l.valor),
    );
    destino = unico(
      firmes
        .filter((l) => /(^|\W)(a|hacia|hasta|para|destino|al aeropuerto de)\s+$/.test(antes(l)))
        .filter((l) => !/desvi\w*\s+(\w+\s+){0,2}(a|hacia|al aeropuerto de)\s+$/.test(antes(l)))
        .map((l) => l.valor),
    );
  }
  if (origen === destino) return {};
  return { ...(origen && { origen }), ...(destino && { destino }) };
}

// ---------- Fecha ----------

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MES =
  "(ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|may(?:o)?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sep(?:t|tiembre)?|set(?:iembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?)";

function fechaISO(a: number, m: number, d: number): string | undefined {
  const f = new Date(Date.UTC(a, m - 1, d));
  return f.getUTCMonth() === m - 1 && f.getUTCDate() === d ? f.toISOString().slice(0, 10) : undefined;
}

function restarDias(hoy: string, dias: number): string {
  return new Date(Date.parse(`${hoy}T00:00:00Z`) - dias * 86_400_000).toISOString().slice(0, 10);
}

function buscarFecha(t: string, hoy: string): string | undefined {
  const esteAno = Number(hoy.slice(0, 4));
  /** Sin año: la más reciente que no sea futura. */
  const sinAno = (m: number, d: number) => {
    const f = fechaISO(esteAno, m, d);
    return f && f <= hoy ? f : fechaISO(esteAno - 1, m, d);
  };
  const ano = (s: string) => (s.length === 2 ? 2000 + Number(s) : Number(s));
  // Fechas del aviso, la compra o la reclamación, no del vuelo.
  const ajena = (i: number) => /(avis|comunic|notific|inform|reclam|compr|reserv)(?![^.,;]*vuelo)[^.,;]{0,25}$/.test(t.slice(0, i));

  const explicitas: (string | undefined)[] = [];
  const anotar = (patron: RegExp, leer: (m: RegExpMatchArray) => string | undefined) => {
    for (const m of t.matchAll(patron)) if (!ajena(m.index!)) explicitas.push(leer(m));
  };
  anotar(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g, (m) => fechaISO(+m[1], +m[2], +m[3]));
  anotar(/(?<![\d\/.-])(\d{1,2})([\/.-])(\d{1,2})\2(\d{4}|\d{2})(?!\d)/g, (m) => fechaISO(ano(m[4]), +m[3], +m[1]));
  anotar(/\b(?:el|del|dia)\s+(\d{1,2})\/(\d{1,2})(?![\d\/])/g, (m) => sinAno(+m[2], +m[1]));
  anotar(
    new RegExp(`(\\d+\\s*(?:-|al|o|y)\\s*(?:el\\s+)?)?\\b(\\d{1,2}|uno|primero)[ºo]?\\s+(?:de\\s+)?${MES}\\b\\.?(?:\\s+(?:del?\\s+)?(\\d{4})\\b|\\s+(del ano pasado))?`, "g"),
    (m) => {
      if (m[1]) return undefined; // "del 3 al 4 de noviembre"
      const dia = Number(m[2]) || 1;
      const mes = MESES.indexOf(m[3].slice(0, 3).replace("set", "sep")) + 1;
      return m[4] ? fechaISO(+m[4], mes, dia) : m[5] ? fechaISO(esteAno - 1, mes, dia) : sinAno(mes, dia);
    },
  );
  if (explicitas.length) return unico(explicitas);

  const relativas: string[] = [];
  for (const m of t.matchAll(/\b(anteayer|antes de ayer|ayer|anoche|hoy|hace (\w+) dias?)\b/g)) {
    const sigue = /^\s+(\w+\s+){0,2}(avis|comunic|notific|inform|reclam|compr|reserv|llam|escrib)/.test(t.slice(m.index + m[0].length));
    if (sigue || ajena(m.index) || /(hasta|a dia de|desde)\s+$/.test(t.slice(0, m.index))) continue;
    const dias = m[2] ? numero(m[2]) : m[1] === "hoy" ? 0 : m[1].startsWith("ante") ? 2 : 1;
    if (dias !== undefined) relativas.push(restarDias(hoy, dias));
  }
  return unico(relativas);
}

// ---------- Cantidades ----------

const NUMEROS: Record<string, number> = {
  un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11,
  doce: 12, trece: 13, catorce: 14, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50,
};
const NUM = `(\\d{1,4}(?:[.,]\\d+)?|${Object.keys(NUMEROS).join("|")})`;
function numero(s: string): number | undefined {
  return /^\d/.test(s) ? Number(s.replace(",", ".")) : NUMEROS[s];
}

/** "casi 3 horas", "3 o 4 horas", "unas 3 horas": no basta para fijar la cifra. */
const IMPRECISO = /(casi|menos de|unos|unas|aproximadamente|alrededor de|cerca de|como|entre|hasta|\d\s*(o|a|y|-)|(dos|tres|cuatro|cinco|seis|siete|ocho|nueve) (o|a|y))\s*$/;

const DURACION = new RegExp(
  `(?<![\\w:.,])(?:(\\d{1,2}):(\\d{2})\\s*(?:h|horas)\\b` +
    `|${NUM}\\s*h(\\d{2})(?:\\s*(?:m|min|minutos))?\\b` +
    `|${NUM}\\s*(?:h|hs|hrs?|horas?)\\b(?:\\s*(?:y|con)?\\s*(?:(media)\\b|(cuarto)\\b|${NUM}\\s*(?:(?:m|min|mins|minutos?)\\b|(?=\\s+(?:de (?:retraso|demora)|con retraso|tarde)\\b|\\s*(?:[.;]|$)))))?` +
    `|${NUM}\\s*(?:min|mins|minutos?)\\b)`,
  "g",
);

const SALIDA = "salio|salimos|salieron|salir|salida|saliendo|despeg\\w*|partio|partimos";
const LLEGADA = "lleg\\w*(?! al aeropuerto)|aterri\\w*";

function buscarRetraso(t: string): number | undefined {
  const llegada: number[] = [];
  const generico: number[] = [];
  for (const m of t.matchAll(DURACION)) {
    const antes = t.slice(0, m.index);
    const despues = t.slice(m.index + m[0].length);
    if (IMPRECISO.test(antes) || /\blas?\s+$/.test(antes) || /^\s*y pico/.test(despues)) continue;
    const n = (i: number) => (m[i] ? numero(m[i])! : 0);
    const min = Math.round((n(1) + n(3) + n(5)) * 60 + n(2) + n(4) + (m[6] ? 30 : 0) + (m[7] ? 15 : 0) + n(8) + n(9));

    const tarde = /^\s*(tarde|de (retraso|demora)|con retraso)\b/.test(despues);
    const masTarde = /^\s*(mas tarde|despues)\b/.test(despues);
    const retrasoDe = /(retras|demor)\w*(?![^.;]*\bvuelo de\s+$)[^.;,\d]{0,40}$/.test(antes);
    if (!tarde && !masTarde && !retrasoDe) continue;

    // Decide salida o llegada: primero lo que sigue ("de retraso en la salida"), luego el último verbo.
    const detras = despues.match(new RegExp(`^[^.;,\\d]{0,20}?\\b(?:en|a|al|de)\\s+(?:la\\s+|su\\s+)?(?:(salida|salir|despegar|despegue)|(llegada|llegar|aterrizar|destino))\\b`));
    const previo = [...antes.matchAll(new RegExp(`\\b(?:(${SALIDA})|(?:${LLEGADA}))\\b`, "g"))].at(-1);
    const sentido = detras ? (detras[1] ? "salida" : "llegada") : previo ? (previo[1] ? "salida" : "llegada") : undefined;
    if (sentido === "llegada") llegada.push(min);
    else if (!sentido && !masTarde) generico.push(min);
  }
  return unico(llegada.length ? llegada : generico);
}

function buscarAviso(t: string): number | undefined {
  const avisos: number[] = [];
  const patron = new RegExp(
    `\\b(?:${NUM}\\s*(minutos?|min|h|horas?|dias?|semanas?|mes(?:es)?)\\s+(?:antes|de antelacion)|(el mismo dia)|(el dia (?:antes|anterior)|la vispera))\\b`,
    "g",
  );
  for (const m of t.matchAll(patron)) {
    const antes = t.slice(0, m.index);
    if (IMPRECISO.test(antes) || /mas de\s*$/.test(antes)) continue;
    // Ni "llegué al aeropuerto dos horas antes" ni "me dieron otro que salía 5 horas antes" son el aviso.
    if (/(lleg|aeropuerto|fui|estaba|embar|compr|reserv|volv|viaj|ofrec|reubic|recoloc|\botr[oa]|alternativ|pusieron|metieron|dieron|sali|cambi)[^.,;]*$/.test(antes)) continue;
    if (m[3]) avisos.push(0);
    else if (m[4]) avisos.push(1);
    else {
      const n = numero(m[1])!;
      const u = m[2];
      avisos.push(Math.floor(u.startsWith("min") ? 0 : u[0] === "h" ? n / 24 : u[0] === "d" ? n : u[0] === "s" ? n * 7 : n * 30));
    }
  }
  return unico(avisos);
}

// ---------- Tipo y causa ----------

function buscarTipo(t: string): Caso["tipo"] | undefined {
  const cancelado = afirma(
    t.replace(/(seguro|gastos|politica|condiciones) de cancelacion/g, "#"),
    /\b(cancel(aron|ado|ada|ados|o|an|aban|acion)|anul(aron|ado|o|acion))\b(?! (la reserva|mi reserva|el hotel))/,
  );
  // "No me dejaron embarcar" ya lleva su propio "no".
  const denegado =
    /\bno (me|nos|le|les) (dejaron|dejo|dejaban|han dejado|permitieron|permitio) (embarcar|subir|volar)\b/.test(t) ||
    afirma(t, /\b(deneg\w+ (de |el )?embarque|embarque denegado|overbooking|sobreventa|exceso de reservas|(dejaron|dejo) en tierra)\b/);
  if (cancelado && denegado) return undefined;
  if (cancelado) return "cancelacion";
  if (denegado) return "denegacion";
  const tarde = /\b(lleg|aterri|sali|despeg)\w*\s+([^\s.;]+\s+){0,6}?tarde\b/.test(t.replace(/\b(la|esta|media) tarde\b/g, "#"));
  const cantidadTarde = /(?<![a-z])(h ?\d{2}|h|hs|hrs?|horas?|min|mins|minutos?|media|cuarto)\s+tarde\b/.test(t);
  return tarde || cantidadTarde || afirma(t, /\b((retras|demor)\w*|(despues|mas tarde) de lo previsto)/) ? "retraso" : undefined;
}

const CAUSAS: [Causa, RegExp][] = [
  ["control_aereo", /\b(controladores|control aereo|trafico aereo)\b/],
  ["huelga_propia", /\bhuelga (de |del )(los |las |la |sus )?(#|pilotos|tripula\w+|tcp|azafatas|auxiliares|personal de (cabina|la (aerolinea|compania))|(trabajadores|empleados) de la (aerolinea|compania))/],
  ["huelga_ajena", /\bhuelga (general|(de |del )(los |la )?((personal|trabajadores|empleados) )?((de |del )(la )?)?(aeropuerto|seguridad|aena|bomberos))\b/],
  ["tecnica", /\b(averia\w*|(problemas?|fallos?|motivos?|causas?|razones) (tecnic|mecanic)\w*)\b/],
  ["meteorologia", /\b(tormentas?|niebla|nieve|nevadas?|(un|el|por) temporal|mal tiempo|meteorolog\w*|climatolog\w*|viento|huracan)\b/],
  ["seguridad", /\b(amenaza de bomba|(riesgo|motivos?|alerta) de seguridad)\b/],
];

// ---------- Entrada ----------

/** Saca los datos del caso de un texto libre en español. Omite todo lo dudoso. `hoy` es AAAA-MM-DD. */
export function interpretar(texto: string, hoy: string): Interpretacion {
  const original = texto.normalize("NFC");
  let plano = aplanar(original);

  const porIata = new Map(AEROLINEAS.map((a) => [a.iata, a]));
  const vuelos = buscarVuelos(original, new Set(porIata.keys()));
  for (const v of vuelos) plano = tapar(plano, v.ini, v.fin);
  const nombradas = buscarNombres(plano, NOMBRES_AEROLINEAS());
  for (const a of nombradas) plano = tapar(plano, a.ini, a.fin);

  const vuelo = unico(vuelos.map((v) => v.valor));
  const aerolinea = nombradas.length
    ? unico(nombradas.map((a) => a.valor))
    : unico(vuelos.map((v) => porIata.get(v.valor.slice(0, 2))));

  const tipo = buscarTipo(plano);
  const fecha = buscarFecha(plano, hoy);
  const retrasoMin = tipo === "retraso" ? buscarRetraso(plano) : undefined;
  const avisoDias = tipo === "cancelacion" ? buscarAviso(plano) : undefined;
  const causa = unico(CAUSAS.filter(([, patron]) => afirma(plano, patron)).map(([c]) => c));

  const caso: Partial<Caso> = { ...buscarRuta(original, plano) };
  if (tipo) caso.tipo = tipo;
  if (fecha) caso.fecha = fecha;
  if (retrasoMin !== undefined) caso.retrasoMin = retrasoMin;
  if (avisoDias !== undefined) caso.avisoDias = avisoDias;
  if (causa) caso.causa = causa;
  if (typeof aerolinea?.ue === "boolean") caso.aerolineaUE = aerolinea.ue;

  return { caso, ...(aerolinea && { aerolinea }), ...(vuelo && { vuelo }) };
}
