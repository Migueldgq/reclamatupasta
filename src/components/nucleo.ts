/**
 * Único punto por el que la interfaz carga el código de `core`.
 * Las reglas arrastran la tabla de aeropuertos (280 KB), así que se piden
 * al empezar a escribir y no en la primera carga.
 */
async function importar() {
  const [reglas, aeropuertos, aerolineas, interpretar, carta] = await Promise.all([
    import("@/core/reglas"),
    import("@/core/aeropuertos"),
    import("@/core/aerolineas"),
    import("@/core/interpretar"),
    import("@/core/carta"),
  ]);
  return {
    evaluar: reglas.evaluar,
    buscarAeropuerto: aeropuertos.buscarAeropuerto,
    todosLosAeropuertos: aeropuertos.todosLosAeropuertos,
    AEROLINEAS: aerolineas.AEROLINEAS,
    buscarAerolinea: aerolineas.buscarAerolinea,
    interpretar: interpretar.interpretar,
    redactarCarta: carta.redactarCarta,
    siguientesPasos: carta.siguientesPasos,
  };
}

export type Nucleo = Awaited<ReturnType<typeof importar>>;

let promesa: Promise<Nucleo> | undefined;

export function cargarNucleo(): Promise<Nucleo> {
  promesa ??= importar().catch((e) => {
    promesa = undefined;
    throw e;
  });
  return promesa;
}

/** Adelanta la carga. Si falla, el error se muestra al pulsar el botón. */
export function precargarNucleo() {
  cargarNucleo().catch(() => {});
}
