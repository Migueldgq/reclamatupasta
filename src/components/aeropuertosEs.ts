import type { Aeropuerto } from "@/core/aeropuertos";
import { normalizar } from "./formato";

/**
 * La tabla de `core` trae los municipios en inglés o en el idioma local
 * ("Rome", "Ferno (VA)"). Aquí van los nombres con los que se buscan en España:
 * IATA|ciudad|aeropuerto|otros nombres.
 */
const NOMBRES = `MAD|Madrid|Barajas
BCN|Barcelona|El Prat
PMI|Palma de Mallorca||mallorca
AGP|Málaga|Costa del Sol
ALC|Alicante|Elche
VLC|Valencia|Manises
SVQ|Sevilla|San Pablo
BIO|Bilbao|Loiu
LPA|Gran Canaria||las palmas
TFN|Tenerife|Norte
TFS|Tenerife|Sur
ACE|Lanzarote||arrecife
FUE|Fuerteventura
SPC|La Palma
IBZ|Ibiza||eivissa
MAH|Menorca||mahon mao
SCQ|Santiago de Compostela
LCG|A Coruña||la coruna
VGO|Vigo
OVD|Asturias||oviedo gijon aviles
SDR|Santander
ZAZ|Zaragoza
GRX|Granada
XRY|Jerez||cadiz
RMU|Murcia|Corvera
LEI|Almería
REU|Reus
GRO|Girona||gerona
LIS|Lisboa
OPO|Oporto||porto
FAO|Faro||algarve
FNC|Madeira|Funchal
FCO|Roma|Fiumicino
CIA|Roma|Ciampino
MXP|Milán|Malpensa
LIN|Milán|Linate
BGY|Milán|Bérgamo
VCE|Venecia|Marco Polo
TSF|Venecia|Treviso
NAP|Nápoles
FLR|Florencia
PSA|Pisa
BLQ|Bolonia
TRN|Turín
GOA|Génova
CTA|Catania||sicilia
PMO|Palermo||sicilia
BRI|Bari
CAG|Cagliari||cerdena
CDG|París|Charles de Gaulle
ORY|París|Orly
BVA|París|Beauvais
NCE|Niza
MRS|Marsella
LYS|Lyon
BOD|Burdeos
TLS|Toulouse||tolosa
NTE|Nantes
LHR|Londres|Heathrow
LGW|Londres|Gatwick
STN|Londres|Stansted
LTN|Londres|Luton
LCY|Londres|City
MAN|Mánchester
EDI|Edimburgo
DUB|Dublín
AMS|Ámsterdam|Schiphol
EIN|Eindhoven
BRU|Bruselas|Zaventem
CRL|Bruselas|Charleroi
LUX|Luxemburgo
BER|Berlín
MUC|Múnich
FRA|Fráncfort||frankfurt
HAM|Hamburgo
CGN|Colonia||bonn
DUS|Düsseldorf
STR|Stuttgart
ZRH|Zúrich
GVA|Ginebra
BSL|Basilea
VIE|Viena
PRG|Praga
BUD|Budapest
WAW|Varsovia|Chopin
KRK|Cracovia
CPH|Copenhague
ARN|Estocolmo|Arlanda
GOT|Gotemburgo
OSL|Oslo
HEL|Helsinki
KEF|Reikiavik|Keflavik
ATH|Atenas
SKG|Salónica
HER|Creta|Heraclión
JTR|Santorini
JMK|Miconos||mykonos
CFU|Corfú
RHO|Rodas
MLA|Malta
LCA|Lárnaca||chipre
ZAG|Zagreb
DBV|Dubrovnik
SPU|Split
LJU|Liubliana
BTS|Bratislava
SOF|Sofía
OTP|Bucarest
RIX|Riga
VNO|Vilna
TLL|Tallin
BEG|Belgrado
TIA|Tirana
IST|Estambul|Nuevo aeropuerto
SAW|Estambul|Sabiha Gökçen
RAK|Marrakech
CMN|Casablanca
TNG|Tánger
FEZ|Fez
TUN|Túnez
CAI|El Cairo
TLV|Tel Aviv
DXB|Dubái
AUH|Abu Dabi
DOH|Doha
JFK|Nueva York|JFK
EWR|Nueva York|Newark
LGA|Nueva York|LaGuardia
BOS|Boston
MIA|Miami
MCO|Orlando
ORD|Chicago|O'Hare
IAD|Washington|Dulles
PHL|Filadelfia
ATL|Atlanta
DFW|Dallas
LAX|Los Ángeles
SFO|San Francisco
YYZ|Toronto
YUL|Montreal
MEX|Ciudad de México|Benito Juárez
CUN|Cancún
HAV|La Habana
PUJ|Punta Cana
SDQ|Santo Domingo
SJU|San Juan de Puerto Rico
PTY|Panamá
SJO|San José de Costa Rica
BOG|Bogotá
MDE|Medellín
CTG|Cartagena de Indias
UIO|Quito
GYE|Guayaquil
LIM|Lima
SCL|Santiago de Chile
EZE|Buenos Aires|Ezeiza
MVD|Montevideo
ASU|Asunción
CCS|Caracas
GRU|São Paulo|Guarulhos
GIG|Río de Janeiro|Galeão
HND|Tokio|Haneda
NRT|Tokio|Narita
ICN|Seúl|Incheon
PEK|Pekín|Capital
PVG|Shanghái|Pudong
HKG|Hong Kong
BKK|Bangkok|Suvarnabhumi
SIN|Singapur
DPS|Bali|Denpasar
DEL|Nueva Delhi
BOM|Bombay
SYD|Sídney`;

type Nombre = { ciudad: string; detalle: string; busqueda: string };

const ES = new Map<string, Nombre>(
  NOMBRES.split("\n").map((linea) => {
    const [iata, ciudad, detalle = "", otros = ""] = linea.split("|");
    return [iata, { ciudad, detalle, busqueda: normalizar(`${ciudad} ${detalle} ${otros}`) }];
  }),
);

export function ciudadDe(a: Aeropuerto): string {
  return ES.get(a.iata)?.ciudad ?? a.ciudad;
}

let paises: Intl.DisplayNames | undefined;

export function detalleDe(a: Aeropuerto): string {
  paises ??= new Intl.DisplayNames(["es"], { type: "region" });
  const es = ES.get(a.iata);
  const nombre = es ? es.detalle : a.nombre.replace(/\s+(International\s+)?Airport$/i, "");
  return [nombre, paises.of(a.pais)].filter(Boolean).join(", ");
}

/** Los aeropuertos con nombre en español van primero: son los más buscados aquí. */
export function buscarPorTexto(texto: string, todos: Aeropuerto[], max = 8): Aeropuerto[] {
  const t = normalizar(texto);
  if (!t) return [];
  const puntos = (a: Aeropuerto): number => {
    if (a.iata.toLowerCase() === t) return 0;
    const es = ES.get(a.iata);
    if (es) {
      if (es.busqueda.startsWith(t)) return 1;
      if (es.busqueda.includes(` ${t}`)) return 2;
    }
    const ciudad = normalizar(a.ciudad);
    if (ciudad.startsWith(t)) return es ? 2 : 3;
    if (t.length >= 3 && normalizar(`${a.ciudad} ${a.nombre}`).includes(t)) return es ? 4 : 5;
    return 9;
  };
  const orden = [...ES.keys()];
  const puesto = (a: Aeropuerto) => (ES.has(a.iata) ? orden.indexOf(a.iata) : orden.length);
  return todos
    .map((a) => ({ a, p: puntos(a) }))
    .filter((x) => x.p < 9)
    .sort((x, y) => x.p - y.p || puesto(x.a) - puesto(y.a))
    .slice(0, max)
    .map((x) => x.a);
}
