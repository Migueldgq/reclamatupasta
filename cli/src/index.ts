import { parseArgs } from "node:util";
import { aplicarAerolinea, AVISO, casoSchema, hoyEnEspana, porConfirmar } from "../../src/core/esquema.ts";
import { siguientesPasos } from "../../src/core/carta.ts";
import { interpretar } from "../../src/core/interpretar.ts";
import { evaluar } from "../../src/core/reglas.ts";
import { modoGuiado } from "./guiado.ts";
import { servirMcp } from "./mcp.ts";
import { SALIDA } from "./salida.ts";

const AYUDA = `Reclama tu pasta
Calcula la compensación por tu vuelo y escribe la reclamación.

Uso:
  reclamatupasta                              Te guía con preguntas
  reclamatupasta "qué te ha pasado"           Parte de tu texto y pregunta lo que falte
  reclamatupasta --json "qué te ha pasado"    No pregunta: un documento JSON en stdout
  reclamatupasta mcp                          Servidor MCP por stdio, para tu agente

Ejemplo, sin instalar nada:
  npx https://reclamatupasta.miguelddev.com/cli.tgz "Mi vuelo Madrid–Roma de Iberia llegó 4 h tarde el 3 de noviembre"

Opciones:
  --json      Salida en JSON. Los errores van a stderr: {"error":{"message":"..."}}
  -h, --help  Muestra esta ayuda

Códigos de salida:
  0  Calculado, con o sin derecho a compensación
  1  Error, o cancelado
  2  Faltan datos (solo con --json)

Funciona en tu ordenador, sin conexión. Solo guarda la carta que tú le pidas.
${AVISO}`;

function modoJson(texto: string, hoy: string): number {
  const { caso: leido, aerolinea, vuelo } = interpretar(texto, hoy);
  const caso = aplicarAerolinea(leido, aerolinea?.nombre).caso;
  const imprimir = (datos: object) =>
    console.log(
      JSON.stringify({ ...datos, caso, aerolinea: aerolinea?.nombre ?? null, vuelo: vuelo ?? null, aviso: AVISO }, null, 2),
    );

  const campos = (["tipo", "origen", "destino", "fecha"] as const).filter((c) => caso[c] === undefined);
  if (campos.length) {
    imprimir({ estado: "faltan_datos", campos, motivo: `No he encontrado en el texto: ${campos.join(", ")}.` });
    return SALIDA.faltanDatos;
  }
  const completo = casoSchema.parse(caso);
  const resultado = evaluar(completo, hoy);
  if (resultado.estado === "error") throw new Error(resultado.motivo);
  if (resultado.estado === "faltan_datos") {
    imprimir({ estado: resultado.estado, campos: [resultado.campo], motivo: resultado.motivo });
    return SALIDA.faltanDatos;
  }
  imprimir({
    ...resultado,
    porConfirmar: porConfirmar(completo, resultado),
    siguientesPasos: "importe" in resultado ? siguientesPasos(completo, resultado, aerolinea) : [],
  });
  return SALIDA.ok;
}

async function main(): Promise<number> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { json: { type: "boolean" }, help: { type: "boolean", short: "h" } },
  });
  const texto = positionals.join(" ").trim();
  const terminal = process.stdin.isTTY && process.stdout.isTTY;

  if (values.help || (!texto && !values.json && !terminal)) {
    console.log(AYUDA);
    return SALIDA.ok;
  }
  if (values.json) {
    if (!texto) throw new Error('Con --json, escribe qué ha pasado entre comillas: reclamatupasta --json "..."');
    return modoJson(texto, hoyEnEspana());
  }
  if (texto === "mcp") {
    servirMcp();
    return SALIDA.ok;
  }
  if (!terminal) throw new Error("Para responder a las preguntas hace falta un terminal. Sin él, usa --json.");
  return modoGuiado(texto, hoyEnEspana());
}

try {
  process.exitCode = await main();
} catch (e) {
  const opcion = (e as NodeJS.ErrnoException).code?.startsWith("ERR_PARSE_ARGS");
  const message = opcion ? "Opción desconocida. Usa --help para ver cómo funciona." : (e as Error).message;
  console.error(process.argv.includes("--json") ? JSON.stringify({ error: { message } }) : message);
  process.exitCode = SALIDA.error;
}
