import { describe, expect, it } from "vitest";
import { buscarAeropuerto } from "./aeropuertos.ts";
import type { Caso } from "./reglas.ts";
import { CIUDADES, interpretar } from "./interpretar.ts";

const HOY = "2026-12-27";
const caso = (texto: string, hoy = HOY) => interpretar(texto, hoy).caso;

describe("frases completas", () => {
  it("retraso", () => {
    const r = interpretar("Mi vuelo Madrid–Roma de Ryanair llegó 4 h tarde el 3 de noviembre", HOY);
    expect(r.caso).toMatchObject({ tipo: "retraso", origen: "MAD", destino: "FCO", fecha: "2026-11-03", retrasoMin: 240 });
    expect(r.aerolinea?.iata).toBe("FR");
    expect(r).not.toHaveProperty("vuelo");
  });
  it("cancelación", () => {
    const r = interpretar("Me cancelaron el vuelo de Barcelona a París con Vueling 3 días antes", HOY);
    expect(r.caso).toMatchObject({ tipo: "cancelacion", origen: "BCN", destino: "CDG", avisoDias: 3 });
    expect(r.caso).not.toHaveProperty("fecha");
    expect(r.aerolinea?.iata).toBe("VY");
  });
  it("denegación", () => {
    const r = interpretar("Iberia no me dejó embarcar por overbooking en el IB6251 de Madrid a Nueva York ayer", HOY);
    expect(r.caso).toMatchObject({ tipo: "denegacion", origen: "MAD", destino: "JFK", fecha: "2026-12-26" });
    expect(r.aerolinea?.iata).toBe("IB");
    expect(r.vuelo).toBe("IB6251");
  });
  it.each(["", "Hola, ¿me podéis ayudar?", "Quiero que me devuelvan el dinero de la lavadora"])(
    "sin nada útil: %j", (t) => expect(interpretar(t, HOY)).toStrictEqual({ caso: {} }));
});

describe("ruta", () => {
  it("todos los alias existen en la tabla", () => {
    for (const [ciudad, iata] of Object.entries(CIUDADES)) expect(buscarAeropuerto(iata), ciudad).toBeDefined();
  });
  it.each<[string, string | undefined, string | undefined]>([
    ["vuelo de Malaga a Munich", "AGP", "MUC"],
    ["vuelo MAD-LHR", "MAD", "LHR"],
    ["MAD-LHR", "MAD", "LHR"],
    ["Madrid (MAD) a Londres (LGW)", "MAD", "LGW"],
    ["de Madrid-Barajas a Londres-Heathrow", "MAD", "LHR"],
    ["volaba a Lisboa desde Bilbao", "BIO", "LIS"],
    ["de Sevilla con Ryanair a Milán", "SVQ", "MXP"],
    ["Madrid - París - Tokio", "MAD", "HND"],
    ["de Madrid a Lima con escala en Bogotá", "MAD", "LIM"],
    ["de La Palma a Las Palmas", "SPC", "LPA"],
    ["de Palma de Mallorca a Tenerife Norte", "PMI", "TFN"],
    ["de Santiago de Chile a Santiago", "SCL", "SCQ"],
    ["de A Coruña a Tenerife", "LCG", "TFS"],
    ["de FUE a MAD", "FUE", "MAD"],
    ["EL VUELO DE MADRID A ROMA FUE CANCELADO", "MAD", "FCO"],
    ["El vuelo FUE a Roma", undefined, "FCO"],
    ["EL VUELO FUE CANCELADO SIN MAS", undefined, undefined],
    ["vuelo de mad a fco", undefined, undefined],
    ["huelga de TCP", undefined, undefined],
    ["volvía de PERÚ", undefined, undefined],
    ["vivo en Madrid y me cancelaron el vuelo", undefined, undefined],
    ["de Madrid a Roma y de Roma a Madrid", undefined, undefined],
    ["vuelo de Bilbao a Barcelona, nos desviaron a Girona", "BIO", "BCN"],
  ])("%s", (t, origen, destino) => {
    const c = caso(t);
    expect([c.origen, c.destino]).toEqual([origen, destino]);
  });
});

describe("retraso a la llegada", () => {
  it.each<[string, number | undefined]>([
    ["llegó 3h 20min tarde", 200],
    ["llegó 3h20 tarde", 200],
    ["llego con tres horas y media de retraso", 210],
    ["llegamos con 200 minutos de retraso", 200],
    ["un retraso de 4 horas y 15 minutos", 255],
    ["aterrizó 3,5 horas tarde", 210],
    ["salimos a las 10 y llegamos 6 horas después de lo previsto", 360],
    ["llegó con más de 3 horas de retraso", 180],
    ["salió 2 h tarde y llegó 4 h tarde", 240],
    ["llegó 4 h tarde 3 de noviembre", 240],
    ["salió con 4 horas de retraso", undefined],
    ["tuvo 4 horas de retraso en la salida", undefined],
    ["despegó 5 h tarde pero no sé cuándo llegó", undefined],
    ["llegó con casi 3 horas de retraso", undefined],
    ["llegó con 3 o 4 horas de retraso", undefined],
    ["llegó tarde, a las 18 h", undefined],
    ["un vuelo de 3 horas que llegó con retraso", undefined],
  ])("%s → %s", (t, min) => {
    const c = caso(t);
    expect(c.tipo).toBe("retraso");
    expect(c.retrasoMin).toBe(min);
    expect("retrasoMin" in c).toBe(min !== undefined);
  });
  it("«por la tarde» no es un retraso", () => expect(caso("llegó a las 5 de la tarde")).toStrictEqual({}));
  it("«sin retraso» no es un retraso", () => expect(caso("llegó sin retraso")).toStrictEqual({}));
});

describe("fecha", () => {
  it.each<[string, string | undefined]>([
    ["vuelo del 03/11/2026", "2026-11-03"],
    ["vuelo del 3-11-26", "2026-11-03"],
    ["vuelo del 2026-11-03", "2026-11-03"],
    ["el 3 de noviembre de 2024", "2024-11-03"],
    ["el 3 de noviembre del año pasado", "2025-11-03"],
    ["el 30 de diciembre", "2025-12-30"],
    ["hoy", "2026-12-27"],
    ["anteayer", "2026-12-25"],
    ["antes de ayer", "2026-12-25"],
    ["hace 3 días", "2026-12-24"],
    ["el 31/02/2026", undefined],
    ["la noche del 3 al 4 de noviembre", undefined],
    ["el 3 de noviembre o el 5 de diciembre", undefined],
    ["me avisaron el 1 de noviembre, el vuelo era el 3 de noviembre", "2026-11-03"],
    ["según el Reglamento 261/2004", undefined],
    ["Ayer me avisaron de que cancelan mi vuelo", undefined],
    ["Hoy me han llamado para cancelarlo", undefined],
  ])("%s → %s", (t, f) => expect(caso(t).fecha).toBe(f));
  it("sin año, cruza al año anterior", () => expect(caso("el 3 de noviembre", "2026-02-10").fecha).toBe("2025-11-03"));
  it("ayer cruza de año", () => expect(caso("ayer", "2026-01-01").fecha).toBe("2025-12-31"));
});

describe("tipo y aviso", () => {
  it.each<[string, number | undefined]>([
    ["Me cancelaron el vuelo el mismo día", 0],
    ["Cancelado cinco horas antes", 0],
    ["Vuelo cancelado con dos semanas de antelación", 14],
    ["Me cancelaron el vuelo el día anterior", 1],
    ["Vuelo cancelado. Llegué al aeropuerto dos horas antes", undefined],
    ["Cancelaron el vuelo menos de 14 días antes", undefined],
    ["Cancelaron el vuelo", undefined],
    ["Me cancelaron el vuelo y me reubicaron en otro el mismo día", undefined],
    ["Me cancelaron el vuelo y me dieron otro que salía 5 horas antes", undefined],
    ["Me cancelaron el vuelo y me pusieron en un vuelo el día anterior", undefined],
  ])("%s → %s", (t, d) => {
    expect(caso(t).tipo).toBe("cancelacion");
    expect(caso(t).avisoDias).toBe(d);
  });
  it.each<[string, Caso["tipo"] | undefined]>([
    ["No lo cancelaron, llegó con retraso", "retraso"],
    ["Me cancelaron el vuelo y llegué 8 horas tarde", "cancelacion"],
    ["Me denegaron el embarque", "denegacion"],
    ["Tengo un seguro de cancelación", undefined],
  ])("%s → %s", (t, tipo) => expect(caso(t).tipo).toBe(tipo));
});

describe("causa", () => {
  it.each<[string, Caso["causa"]]>([
    ["huelga de pilotos", "huelga_propia"],
    ["huelga de la tripulación", "huelga_propia"],
    ["huelga de controladores", "control_aereo"],
    ["huelga del personal del aeropuerto", "huelga_ajena"],
    ["huelga", undefined],
    ["por una averia", "tecnica"],
    ["problemas técnicos", "tecnica"],
    ["había tormenta", "meteorologia"],
    ["por la niebla", "meteorologia"],
    ["amenaza de bomba", "seguridad"],
    ["dijeron que por niebla, pero fue una avería", undefined],
    ["no había niebla", undefined],
  ])("%s → %s", (t, c) => expect(caso(t).causa).toBe(c));
});

describe("aerolínea y vuelo", () => {
  it.each<[string, string | undefined, string | undefined]>([
    ["vuelo IB 6251", "IB6251", "IB"],
    ["vuelo fr1234", "FR1234", "FR"],
    ["volé con ryanair", undefined, "FR"],
    ["Iberia me cambió a Vueling", undefined, undefined],
    ["un A320 con el Reglamento CE261 y la T4", undefined, undefined],
    ["EL 15 DE 2025 EN 30", undefined, undefined],
    ["vuelos IB3170 y IB6251", undefined, "IB"],
  ])("%s", (t, vuelo, iata) => {
    const r = interpretar(t, HOY);
    expect(r.vuelo).toBe(vuelo);
    expect(r.aerolinea?.iata).toBe(iata);
  });
  it("aerolineaUE solo si el directorio lo sabe", () => {
    const r = interpretar("volé con Ryanair", HOY);
    if (typeof r.aerolinea?.ue === "boolean") expect(r.caso.aerolineaUE).toBe(r.aerolinea.ue);
    else expect(r.caso).not.toHaveProperty("aerolineaUE");
  });
});

describe("frases cortas de usuarios", () => {
  it.each<[string, number]>([
    ["Iberia Madrid–Nueva York, llegué con 3 h 30 de retraso", 210],
    ["llegamos 3 horas 45 tarde", 225],
    ["Londres-Madrid Ryanair 5 horas tarde ayer", 300],
    ["vuelo de bcn a Londres 4h tarde", 240],
    ["llegué 4 horas tarde el 15 de octubre", 240],
    ["llegamos con un retraso de 4 horas 15 de octubre", 240],
  ])("%s → %s min", (t, min) => expect(caso(t)).toMatchObject({ tipo: "retraso", retrasoMin: min }));
  it("bcn en minúsculas", () => expect(caso("vuelo de bcn a Londres 4h tarde").origen).toBe("BCN"));
  it("la tarde del día no es un retraso", () => expect(caso("volé a las 5 de la tarde").tipo).toBeUndefined());
});
