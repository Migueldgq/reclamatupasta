import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { buscarAeropuerto } from "../../src/core/aeropuertos.ts";
import { redactarCarta, siguientesPasos } from "../../src/core/carta.ts";
import { aplicarAerolinea, AVISO, casoSchema } from "../../src/core/esquema.ts";
import { interpretar } from "../../src/core/interpretar.ts";
import { evaluar, type CampoPendiente, type Caso, type Causa } from "../../src/core/reglas.ts";
import { amarillo, cifraGrande, negrita, parrafo, tenue, verde } from "./estilo.ts";
import { leerAeropuerto, leerDias, leerFecha, leerMinutos, leerSiNo, type Lector } from "./respuestas.ts";
import { SALIDA } from "./salida.ts";

const TIPOS: [Caso["tipo"], string][] = [
  ["retraso", "Llegó con retraso"],
  ["cancelacion", "Lo cancelaron"],
  ["denegacion", "No me dejaron embarcar"],
];
const CAUSAS: [Causa, string][] = [
  ["desconocida", "No lo sé o no me la dieron"],
  ["tecnica", "Avería o problema técnico"],
  ["huelga_propia", "Huelga del personal de la aerolínea"],
  ["huelga_ajena", "Huelga de otros, como controladores o aeropuerto"],
  ["meteorologia", "Mal tiempo"],
  ["control_aereo", "Control aéreo"],
  ["seguridad", "Riesgo de seguridad"],
];

/** Pregunta lo que falte, muestra el resultado y, si se pide, guarda la carta. */
export async function modoGuiado(textoInicial: string, hoy: string): Promise<number> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const cierre = new AbortController();
  rl.on("close", () => cierre.abort());

  const di = (linea = "") => console.log(linea);
  const texto = async (pregunta: string) =>
    (await rl.question(`  ${pregunta} `, { signal: cierre.signal })).trim();
  const preguntar = async <T>(pregunta: string, leer: Lector<T>, ayuda?: string): Promise<T> => {
    di(`\n${negrita(parrafo(pregunta))}${ayuda ? `\n${tenue(parrafo(ayuda))}` : ""}`);
    for (;;) {
      const respuesta = await texto("›");
      try {
        return leer(respuesta);
      } catch (e) {
        di(amarillo(parrafo((e as Error).message)));
      }
    }
  };
  const elegir = async <T>(pregunta: string, opciones: [T, string][]): Promise<T> => {
    di(`\n${negrita(parrafo(pregunta))}`);
    opciones.forEach(([, t], i) => di(`  ${tenue(String(i + 1))}  ${t}`));
    for (;;) {
      const r = await texto("›");
      const opcion = /^\d$/.test(r) ? opciones[Number(r) - 1] : undefined;
      if (opcion) return opcion[0];
      di(amarillo(`  Escribe un número del 1 al ${opciones.length}.`));
    }
  };

  try {
    di(`\n  ${negrita("Reclama tu pasta")}\n${tenue(parrafo("Calcula lo que te deben por tu vuelo. Todo se queda en tu ordenador."))}`);

    let caso: Partial<Caso> = {};
    let nombreAerolinea: string | undefined;
    let vuelo: string | undefined;
    if (textoInicial) {
      const leido = interpretar(textoInicial, hoy);
      const lineas = resumen(leido.caso, leido.aerolinea?.nombre);
      if (lineas.length) {
        di(`\n  ${negrita("He entendido")}`);
        for (const [campo, valor] of lineas) di(`  ${tenue(campo.padEnd(14))}${valor}`);
        if (await preguntar("¿Es correcto?", leerSiNo, "s o n")) {
          caso = leido.caso;
          nombreAerolinea = leido.aerolinea?.nombre;
          vuelo = leido.vuelo;
        }
      }
    }

    const preguntarAerolinea = async () => {
      nombreAerolinea = await preguntar(
        "¿Qué aerolínea operó el vuelo?",
        (r) => {
          if (!r) throw new Error("Escribe el nombre de la aerolínea.");
          return r;
        },
        'La que pone "operado por" en tu billete.',
      );
      const directorio = aplicarAerolinea(caso, nombreAerolinea);
      caso = directorio.caso;
      nombreAerolinea = directorio.aerolinea?.nombre ?? nombreAerolinea;
    };

    caso.tipo ??= await elegir("¿Qué pasó con tu vuelo?", TIPOS);
    caso.origen ??= await preguntar("¿De dónde salías?", leerAeropuerto, "Ciudad o código del aeropuerto. Si hubo escalas, el primero.");
    caso.destino ??= await preguntar("¿Cuál era tu destino final?", leerAeropuerto, "Ciudad o código del aeropuerto. Si hubo escalas, el último.");
    caso.fecha ??= await preguntar("¿Qué día era el vuelo?", leerFecha, "DD/MM/AAAA");

    const pendientes: Record<CampoPendiente, () => Promise<void>> = {
      retrasoMin: async () => {
        caso.retrasoMin = await preguntar("¿Con cuánto retraso llegaste a tu destino final?", leerMinutos, "Cuenta la llegada, no la salida. Por ejemplo, 3 h 20 min.");
      },
      avisoDias: async () => {
        caso.avisoDias = await preguntar("¿Con cuántos días de antelación te avisaron?", leerDias, "0 si fue el mismo día.");
      },
      aerolineaUE: async () => {
        if (!nombreAerolinea) await preguntarAerolinea();
        caso.aerolineaUE ??= await preguntar(
          "¿La compañía que operó el vuelo tiene licencia de la UE, Islandia, Noruega o Suiza?",
          leerSiNo,
          `${nombreAerolinea}: mira "operado por" en tu billete. s o n`,
        );
      },
    };
    const calcular = async () => {
      for (;;) {
        const r = evaluar(casoSchema.parse(caso), hoy);
        if (r.estado !== "faltan_datos") return r;
        await pendientes[r.campo]();
      }
    };

    let resultado = await calcular();
    // Solo se pregunta más si puede cambiar un resultado con importe.
    if ("importe" in resultado) {
      if (caso.tipo === "denegacion")
        caso.voluntario ??= await preguntar("¿Cediste tu plaza voluntariamente?", leerSiNo, "s o n");
      if (caso.tipo !== "retraso" && !caso.voluntario && !caso.alternativa) {
        if (await preguntar("¿Te ofrecieron un vuelo alternativo?", leerSiNo, "s o n"))
          caso.alternativa = {
            salidaAntesMin: await preguntar("¿Cuánto antes que el original salía?", leerMinutos, "0 si salía después. Por ejemplo, 1 h 30 min."),
            llegadaDespuesMin: await preguntar("¿Cuánto más tarde llegaba a tu destino final?", leerMinutos, "0 si llegaba antes. Por ejemplo, 2 h."),
          };
      }
      if (caso.tipo !== "denegacion") caso.causa ??= await elegir("¿Qué causa te dio la aerolínea?", CAUSAS);
      resultado = await calcular();
    }

    if (resultado.estado === "error") {
      di(`\n  ${negrita("No he podido calcularlo")}\n${parrafo(resultado.motivo)}\n`);
      return SALIDA.error;
    }
    if (!("importe" in resultado)) {
      di(`\n  ${negrita("No te corresponde compensación")}\n${parrafo(resultado.motivo)}\n\n${tenue(parrafo(AVISO))}\n`);
      return SALIDA.ok;
    }

    const completo = casoSchema.parse(caso);
    const dudoso = resultado.estado === "dudoso";
    const tono = dudoso ? amarillo : verde;
    di(`\n  ${dudoso ? "Podrían corresponderte" : "Te corresponden"} ${negrita(`${resultado.importe} €`)} por pasajero\n`);
    di(tono(cifraGrande(resultado.importe)));
    di(`\n${parrafo(resultado.motivo)}\n\n  ${negrita("Siguientes pasos")}`);
    const { aerolinea } = aplicarAerolinea(caso, nombreAerolinea);
    siguientesPasos(completo, resultado, aerolinea).forEach((p, i) => {
      di(`  ${i + 1}. ${p.titulo}\n${tenue(parrafo(p.detalle, 5))}`);
      if (p.url) di(`     ${p.url}`);
    });
    di(`\n${tenue(parrafo(AVISO))}`);

    if (!(await preguntar("¿Te escribo la reclamación en un archivo .txt?", leerSiNo, "s o n"))) return SALIDA.ok;
    if (!nombreAerolinea) await preguntarAerolinea();
    di(`\n  ${negrita("Tus datos para la carta")}\n${tenue(parrafo("Pulsa Intro en lo que prefieras rellenar tú después."))}`);
    const opcional = async (campo: string) => (await texto(`${campo}:`)) || undefined;
    const carta = redactarCarta(
      {
        caso: completo,
        resultado,
        aerolinea: nombreAerolinea!,
        vuelo: vuelo ?? (await opcional("Número de vuelo")),
        localizador: await opcional("Localizador de la reserva"),
        nombre: await opcional("Nombre y apellidos"),
        documento: await opcional("DNI, NIE o pasaporte"),
        email: await opcional("Correo"),
        iban: await opcional("IBAN donde cobrar"),
      },
      hoy,
    );

    di(`\n${negrita(parrafo("¿Cómo llamo al archivo?"))}\n${tenue("  Por ejemplo, reclamacion.txt")}`);
    for (;;) {
      const nombre = await texto("›");
      if (!nombre) continue;
      const ruta = resolve(/\.txt$/i.test(nombre) ? nombre : `${nombre}.txt`);
      try {
        // "wx" falla si el archivo ya existe: nunca se sobrescribe.
        await writeFile(ruta, `${carta.asunto}\n\n${carta.cuerpo}\n`, { flag: "wx", mode: 0o600 });
        di(`\n  ${verde("Guardada.")} Revísala antes de enviarla.\n  ${ruta}\n`);
        return SALIDA.ok;
      } catch (e) {
        const codigo = (e as NodeJS.ErrnoException).code;
        di(
          amarillo(
            codigo === "EEXIST"
              ? "  Ese archivo ya existe y no lo voy a sobrescribir. Prueba otro nombre."
              : `  No he podido guardarlo ahí (${codigo}). Prueba otro nombre.`,
          ),
        );
      }
    }
  } catch (e) {
    if (!cierre.signal.aborted) throw e;
    di("\n  Cancelado.");
    return SALIDA.error;
  } finally {
    rl.close();
  }
}

function duracion(min: number): string {
  const h = Math.floor(min / 60);
  return [h && `${h} h`, min % 60 && `${min % 60} min`].filter(Boolean).join(" ") || "0 min";
}

function resumen(c: Partial<Caso>, aerolinea?: string): [string, string][] {
  const lugar = (iata: string) => `${buscarAeropuerto(iata)?.ciudad ?? ""} (${iata})`;
  const lineas: [string, string][] = [];
  if (c.tipo) lineas.push(["Qué pasó", TIPOS.find(([t]) => t === c.tipo)![1]]);
  if (c.origen) lineas.push(["Origen", lugar(c.origen)]);
  if (c.destino) lineas.push(["Destino final", lugar(c.destino)]);
  if (c.fecha) lineas.push(["Fecha", c.fecha.split("-").reverse().join("/")]);
  if (aerolinea) lineas.push(["Aerolínea", aerolinea]);
  if (c.retrasoMin !== undefined) lineas.push(["Retraso", `${duracion(c.retrasoMin)} al llegar`]);
  if (c.avisoDias !== undefined) lineas.push(["Aviso", c.avisoDias ? `${c.avisoDias} días antes` : "el mismo día"]);
  if (c.causa) lineas.push(["Causa", CAUSAS.find(([x]) => x === c.causa)![1]]);
  return lineas;
}
