import { buscarAeropuerto } from "./aeropuertos.ts";
import type { Paso, RedactarCarta, SiguientesPasos } from "./contratos.ts";
import { limiteReclamacion, type Caso } from "./reglas.ts";

const AESA = "https://sede.seguridadaerea.gob.es/sede-aesa/catalogo-de-procedimientos/reclamaciones-por-cancelaciones-retrasos-denegaciones-de-embarque-y-pmr";
/** Procedimiento de AESA para vuelos anteriores al 2 de junio de 2023. */
const AESA_INFORMATIVA = `${AESA}-0`;
const ORGANISMOS_UE = "https://transport.ec.europa.eu/transport-themes/passenger-rights/national-enforcement-bodies-neb_en";

/** Regiones ultraperiféricas con código propio: el organismo es el de Francia. */
const REGIONES_FRANCESAS = ["GP", "MQ", "GF", "RE", "YT", "MF"];

function nombrePais(codigo: string): string {
  const pais = REGIONES_FRANCESAS.includes(codigo) ? "FR" : codigo;
  return new Intl.DisplayNames(["es"], { type: "region" }).of(pais) ?? pais;
}

function fechaLarga(f: string): string {
  return new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${f}T00:00:00Z`));
}

function dato(valor: string | undefined, hueco: string): string {
  return valor?.trim() || `[${hueco}]`;
}

function lugar(iata: string): string {
  const a = buscarAeropuerto(iata);
  return a ? `${a.ciudad} (${a.iata})` : iata;
}

function plural(n: number, uno: string, varios: string): string {
  return `${n} ${n === 1 ? uno : varios}`;
}

function duracion(min: number | undefined): string {
  if (min === undefined) return "[tiempo de retraso]";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return plural(h, "hora", "horas") + (m ? ` y ${plural(m, "minuto", "minutos")}` : "");
}

function hechos(caso: Caso): string {
  if (caso.tipo === "retraso") return `El vuelo llegó al destino final con un retraso de ${duracion(caso.retrasoMin)}.`;
  if (caso.tipo === "denegacion") return "La compañía me denegó el embarque contra mi voluntad.";
  if (caso.avisoDias === undefined) return "La compañía canceló el vuelo y me avisó con [días de antelación].";
  if (caso.avisoDias === 0) return "La compañía canceló el vuelo y me avisó el mismo día de la salida.";
  return `La compañía canceló el vuelo y me avisó con ${plural(caso.avisoDias, "día", "días")} de antelación.`;
}

const FUNDAMENTO: Record<Caso["tipo"], string> = {
  retraso:
    "El Tribunal de Justicia de la Unión Europea ha declarado que los pasajeros que llegan a su destino final con un retraso de tres horas o más tienen derecho a la compensación del artículo 7 del Reglamento (CE) n.º 261/2004 (sentencias Sturgeon, C-402/07 y C-432/07, y Nelson, C-581/10).",
  cancelacion:
    "El artículo 5 del Reglamento (CE) n.º 261/2004 reconoce al pasajero, en caso de cancelación, el derecho a la compensación del artículo 7.",
  denegacion:
    "El artículo 4 del Reglamento (CE) n.º 261/2004 reconoce al pasajero al que se deniega el embarque contra su voluntad el derecho a la compensación del artículo 7.",
};

/** Solo se cita la causa cuando la dio el usuario y le favorece. */
function parrafoCausa(caso: Caso): string | undefined {
  // El art. 5.3 no exime en la denegación de embarque.
  if (caso.tipo === "denegacion") return undefined;
  const prueba =
    "Conforme al artículo 5.3 del Reglamento, corresponde a la compañía probar la existencia de circunstancias extraordinarias. Si las alegan, solicito que indiquen cuáles y aporten la documentación que las acredite.";
  if (caso.causa === "tecnica")
    return `Según la información de la que dispongo, la causa fue un problema técnico. El Tribunal de Justicia ha declarado que los problemas técnicos no constituyen, en principio, circunstancias extraordinarias (sentencia C-257/14). ${prueba}`;
  if (caso.causa === "huelga_propia")
    return `Según la información de la que dispongo, la causa fue una huelga del personal de la propia compañía. El Tribunal de Justicia ha declarado que una huelga de este tipo no constituye una circunstancia extraordinaria (sentencia C-195/17). ${prueba}`;
  return prueba;
}

export const redactarCarta: RedactarCarta = (datos, hoy) => {
  const { caso, resultado } = datos;
  const aerolinea = dato(datos.aerolinea, "aerolínea");
  const vuelo = dato(datos.vuelo, "número de vuelo");
  const localizador = dato(datos.localizador, "localizador de la reserva");
  const nombre = dato(datos.nombre, "tu nombre");
  const documento = dato(datos.documento, "tu DNI o pasaporte");
  const email = dato(datos.email, "tu email");
  const iban = dato(datos.iban, "tu IBAN");
  const fecha = fechaLarga(caso.fecha);
  const { importe, importeCompleto, organismo } = resultado;

  const distancia = `La distancia entre el primer punto de salida y el destino final, medida por el método de la ruta ortodrómica (artículo 7.4 del Reglamento y sentencia Bossen, C-559/16), es de unos ${resultado.distanciaKm} km.`;
  const cuantia =
    importe === importeCompleto
      ? `Para este trayecto, el artículo 7.1 fija una compensación de ${importe} €.`
      : `Para este trayecto, el artículo 7.1 fija una compensación de ${importeCompleto} €. Teniendo en cuenta la hora de llegada ${
          caso.tipo === "retraso" ? "al destino final" : "del transporte alternativo"
        }, solicito ${importe} €.`;

  const siguiente =
    organismo.tipo === "otro_pais"
      ? `al organismo nacional responsable de los derechos de los pasajeros aéreos (${nombrePais(organismo.pais)})`
      : "a la Agencia Estatal de Seguridad Aérea (AESA)";

  const parrafos = [
    `A la atención del servicio de atención al cliente de ${aerolinea}`,
    `Fecha: ${fechaLarga(hoy)}`,
    [
      "Datos del vuelo",
      `Vuelo: ${vuelo}`,
      `Fecha del vuelo: ${fecha}`,
      `Trayecto: ${lugar(caso.origen)} – ${lugar(caso.destino)}`,
      `Localizador: ${localizador}`,
    ].join("\n"),
    "Estimados señores:",
    `Yo, ${nombre}, con documento de identidad ${documento}, tenía una reserva confirmada en el vuelo ${vuelo} de ${aerolinea}, previsto para el ${fecha}, con salida de ${lugar(caso.origen)} y destino final ${lugar(caso.destino)}.`,
    hechos(caso),
    FUNDAMENTO[caso.tipo],
    `${distancia} ${cuantia}`,
    parrafoCausa(caso),
    `Por todo ello, solicito el pago de ${importe} € mediante transferencia a la cuenta ${iban}.`,
    `Ruego que respondan por escrito a ${email} en el plazo de un mes. Si no recibo respuesta o esta no es satisfactoria, trasladaré la reclamación ${siguiente}.`,
    "Esta reclamación se refiere únicamente a la compensación económica y no supone la renuncia a otros derechos que puedan corresponderme.",
    "Atentamente,",
    `${nombre}\n${documento}\n${email}`,
  ];

  return {
    asunto: `Reclamación de compensación de ${importe} € – vuelo ${vuelo} del ${fecha}`,
    cuerpo: parrafos.filter((p) => p !== undefined).join("\n\n"),
  };
};

export const siguientesPasos: SiguientesPasos = (caso, resultado, aerolinea) => {
  const { tipo, pais } = resultado.organismo;
  const nombre = aerolinea?.nombre ?? "la aerolínea";
  const plazo =
    tipo === "otro_pais"
      ? "Hazlo cuanto antes."
      : `Hazlo antes del ${fechaLarga(limiteReclamacion(caso.fecha))}: AESA pide reclamar a la aerolínea antes de que pasen cinco años.`;
  const canal = aerolinea?.reclamaciones ? "por su página oficial" : "por el canal de reclamaciones que indique en su web";

  const pasos: Paso[] = [
    {
      titulo: `Reclama primero a ${nombre}`,
      detalle: `Envía la carta ${canal}, junto con el billete o la tarjeta de embarque. ${plazo} Guarda una copia y el justificante con la fecha de envío.`,
      ...(aerolinea?.reclamaciones && { url: aerolinea.reclamaciones }),
    },
  ];

  const prueba =
    caso.tipo === "denegacion" ? "" : " Si alega circunstancias extraordinarias, pídele las pruebas: le toca a ella demostrarlas.";

  if (tipo === "otro_pais") {
    const p = nombrePais(pais);
    pasos.push(
      { titulo: "Espera la respuesta", detalle: `En la carta le pides que conteste en un mes.${prueba}` },
      {
        titulo: `Si no responde o la rechaza, acude al organismo de ${p}`,
        detalle: `De este vuelo se encarga el organismo nacional de ${p}, no el de España. Búscalo en la lista de la Comisión Europea y consulta allí sus plazos y requisitos.`,
        url: ORGANISMOS_UE,
      },
    );
    return pasos;
  }

  pasos.push({ titulo: "Espera un mes", detalle: `La aerolínea tiene un mes para contestar.${prueba}` });
  pasos.push(
    tipo === "aesa"
      ? {
          titulo: "Si no responde o la rechaza, reclama ante AESA",
          detalle:
            "Es gratis. Tienes un año desde que reclamaste a la aerolínea. La decisión obliga a la aerolínea, pero no a ti. No vayas antes a los tribunales: cerrarías la vía de AESA.",
          url: AESA,
        }
      : {
          titulo: "Si no responde o la rechaza, pide un informe a AESA",
          detalle:
            "Es gratis. Como tu vuelo es anterior al 2 de junio de 2023, AESA solo emite un informe, que no obliga a la aerolínea a pagar.",
          url: AESA_INFORMATIVA,
        },
  );
  return pasos;
};
