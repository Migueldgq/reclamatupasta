import { describe, expect, it } from "vitest";
import { aplicarAerolinea, casoSchema, porConfirmar } from "./esquema.ts";
import { evaluar, type Caso } from "./reglas.ts";

const base: Caso = { tipo: "retraso", origen: "JFK", destino: "MAD", fecha: "2026-11-03", retrasoMin: 240 };

describe("casoSchema", () => {
  it("normaliza los códigos IATA", () => expect(casoSchema.parse({ ...base, origen: " jfk " }).origen).toBe("JFK"));
  it("deja pasar los datos que falten para que los pida el motor", () =>
    expect(casoSchema.safeParse({ ...base, retrasoMin: undefined }).success).toBe(true));
  it.each([{ fecha: "2026-02-31" }, { origen: "Madrid" }, { retrasoMin: -1 }, { tipo: "otro" }])("rechaza %o", (c) =>
    expect(casoSchema.safeParse({ ...base, ...c }).success).toBe(false));
});

describe("aplicarAerolinea", () => {
  it("el directorio manda", () => {
    expect(aplicarAerolinea({ ...base, aerolineaUE: false }, "Iberia").caso.aerolineaUE).toBe(true);
    expect(aplicarAerolinea({ ...base, aerolineaUE: true }, "Delta").caso.aerolineaUE).toBe(false);
  });
  it("si depende de la filial o no está, conserva lo que se dijo", () => {
    expect(aplicarAerolinea(base, "Ryanair").caso.aerolineaUE).toBeUndefined();
    expect(aplicarAerolinea({ ...base, aerolineaUE: true }, "Ryanair").caso.aerolineaUE).toBe(true);
    expect(aplicarAerolinea(base, "Aerolínea Inventada")).toEqual({ caso: base, aerolinea: undefined });
  });
});

it("porConfirmar avisa solo cuando hay importe", () => {
  const cancelado: Caso = { ...base, origen: "MAD", destino: "FCO", tipo: "cancelacion", avisoDias: 2 };
  expect(porConfirmar(cancelado, evaluar(cancelado, "2026-12-27"))).toHaveLength(2);
  const aTiempo = { ...cancelado, avisoDias: 20 };
  expect(porConfirmar(aTiempo, evaluar(aTiempo, "2026-12-27"))).toEqual([]);
});
