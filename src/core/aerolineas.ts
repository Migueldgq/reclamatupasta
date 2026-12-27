import type { Aerolinea } from "./contratos.ts";

/**
 * `ue`: licencia de explotación de la UE, Islandia, Noruega o Suiza.
 * `null`: la marca vuela con filiales de la UE y del Reino Unido; depende de cuál operó el vuelo.
 * `reclamaciones`: solo páginas localizadas en el dominio de la propia aerolínea. Varias webs bloquean
 * las comprobaciones automáticas: conviene abrirlas a mano de vez en cuando.
 */
export const AEROLINEAS: Aerolinea[] = [
  { iata: "IB", nombre: "Iberia", alias: ["iberia lineas aereas"], ue: true,
    reclamaciones: "https://www.iberia.com/es/reclamaciones-justificantes/" },
  { iata: "I2", nombre: "Iberia Express", alias: ["iberiaexpress"], ue: true,
    reclamaciones: "https://booking.iberiaexpress.com/complaints/informacion-general/contacto/atencion-cliente/formulario" },
  { iata: "YW", nombre: "Air Nostrum", alias: ["airnostrum", "iberia regional", "iberia regional air nostrum"], ue: true },
  { iata: "VY", nombre: "Vueling", alias: ["vueling airlines"], ue: true,
    reclamaciones: "https://help.vueling.com/hc/es/articles/19798807271441-Reclamaci%C3%B3n-y-reembolsos" },
  { iata: "UX", nombre: "Air Europa", alias: ["aireuropa", "air europa express"], ue: true,
    reclamaciones: "https://customerservice.aireuropa.com/complaints/es/es/complaints-compliments/claims-form" },
  { iata: "V7", nombre: "Volotea", alias: [], ue: true,
    reclamaciones: "https://www.volotea.com/es/reclamaciones/" },
  { iata: "NT", nombre: "Binter", alias: ["binter canarias"], ue: true },
  { iata: "FR", nombre: "Ryanair", alias: ["ryan air", "ryanair uk", "malta air", "buzz"], ue: null,
    reclamaciones: "https://help.ryanair.com/hc/en-us/articles/360017825538-EU-261-Passenger-Rights" },
  { iata: "U2", nombre: "easyJet", alias: ["easy jet", "easyjet europe", "easyjet switzerland"], ue: null,
    reclamaciones: "https://www.easyjet.com/claim/es/eu261" },
  { iata: "W6", nombre: "Wizz Air", alias: ["wizzair", "wizz", "wizz air malta", "wizz air uk"], ue: null,
    reclamaciones: "https://www.wizzair.com/en-gb/help-centre/my-wizz-account/claims-and-compensation/ec261-regulation" },
  { iata: "LH", nombre: "Lufthansa", alias: ["lufthansa cityline"], ue: true,
    reclamaciones: "https://www.lufthansa.com/us/en/fast-compensation" },
  { iata: "EW", nombre: "Eurowings", alias: ["euro wings"], ue: true,
    reclamaciones: "https://www.eurowings.com/en/4u/online-service-for-the-right-to-compensation.html" },
  { iata: "AF", nombre: "Air France", alias: ["airfrance"], ue: true,
    reclamaciones: "https://wwws.airfrance.fr/en/information/legal/assistance-et-indemnisation" },
  { iata: "KL", nombre: "KLM", alias: ["klm royal dutch airlines"], ue: true,
    reclamaciones: "https://www.klm.com/information/refund-compensation/compensation" },
  { iata: "HV", nombre: "Transavia", alias: ["transavia france"], ue: true,
    reclamaciones: "https://www.transavia.com/help/en-eu/contact-complaints/contact/submit-claim" },
  { iata: "TP", nombre: "TAP Air Portugal", alias: ["tap", "tap portugal", "air portugal"], ue: true,
    reclamaciones: "https://www.flytap.com/en-es/help/requests-complaints/complaints" },
  { iata: "AZ", nombre: "ITA Airways", alias: ["ita"], ue: true,
    reclamaciones: "https://www.ita-airways.com/us/en/support/flight-disruptions" },
  { iata: "LX", nombre: "Swiss", alias: ["swiss international air lines", "swiss air", "swissair"], ue: true,
    reclamaciones: "https://www.swiss.com/gb/en/fast-compensation" },
  { iata: "OS", nombre: "Austrian Airlines", alias: ["austrian"], ue: true,
    reclamaciones: "https://www.austrian.com/at/en/fast-compensation" },
  { iata: "SN", nombre: "Brussels Airlines", alias: ["brussels"], ue: true,
    reclamaciones: "https://www.brusselsairlines.com/xx/en/contact/feedback/general/delays-and-cancellation" },
  { iata: "SK", nombre: "SAS", alias: ["scandinavian airlines", "scandinavian"], ue: true,
    reclamaciones: "https://www.flysas.com/en/legal-info/eu-passenger-rights" },
  { iata: "DY", nombre: "Norwegian", alias: ["norwegian air shuttle", "norwegian air"], ue: true,
    reclamaciones: "https://www.norwegian.com/en/help-contact/claims/" },
  { iata: "AY", nombre: "Finnair", alias: [], ue: true,
    reclamaciones: "https://www.finnair.com/en/customer-care-and-contact-information/contact-and-request-forms/feedback-and-compensation" },
  { iata: "EI", nombre: "Aer Lingus", alias: ["aerlingus"], ue: true,
    reclamaciones: "https://www.aerlingus.com/app/support/forms/flight-disruption-compensation-form" },
  { iata: "LO", nombre: "LOT Polish Airlines", alias: ["lot"], ue: true,
    reclamaciones: "https://www.lot.com/pl/en/help-center/contact/forms/form-claim-after-departure" },
  { iata: "BA", nombre: "British Airways", alias: ["british"], ue: false,
    reclamaciones: "https://www.britishairways.com/content/information/delayed-or-cancelled-flights" },
  { iata: "LS", nombre: "Jet2", alias: ["jet2.com", "jet 2"], ue: false,
    reclamaciones: "https://www.jet2.com/en/delays-and-cancellations" },
  { iata: "TK", nombre: "Turkish Airlines", alias: ["turkish"], ue: false },
  { iata: "EK", nombre: "Emirates", alias: ["fly emirates"], ue: false },
  { iata: "QR", nombre: "Qatar Airways", alias: ["qatar"], ue: false },
  { iata: "AT", nombre: "Royal Air Maroc", alias: ["ram", "air maroc"], ue: false,
    reclamaciones: "https://www.royalairmaroc.com/us-en/information/service-claims" },
  { iata: "AA", nombre: "American Airlines", alias: ["american"], ue: false },
  { iata: "DL", nombre: "Delta Air Lines", alias: ["delta", "delta airlines"], ue: false },
  { iata: "UA", nombre: "United Airlines", alias: ["united"], ue: false },
  { iata: "AV", nombre: "Avianca", alias: [], ue: false,
    reclamaciones: "https://www.avianca.com/en/legal-information/passenger-rights-information" },
  { iata: "LA", nombre: "LATAM Airlines", alias: ["latam", "lan", "tam"], ue: false },
  { iata: "AM", nombre: "Aeroméxico", alias: ["aero mexico"], ue: false },
  { iata: "AC", nombre: "Air Canada", alias: ["aircanada"], ue: false },
];

function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Busca por código IATA, nombre o alias exactos, sin distinguir tildes ni mayúsculas. */
export function buscarAerolinea(texto: string): Aerolinea | undefined {
  const t = normalizar(texto);
  if (!t) return undefined;
  return AEROLINEAS.find((a) => [a.iata, a.nombre, ...a.alias].some((x) => normalizar(x) === t));
}
