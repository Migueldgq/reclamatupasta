import { describe, expect, it } from "vitest";
import { buscarAeropuerto, distanciaKm } from "./aeropuertos.ts";
import { evaluar, importeBase, type Caso } from "./reglas.ts";

const HOY = "2026-12-27";
const base: Caso = { tipo: "retraso", origen: "MAD", destino: "FCO", fecha: "2026-11-03", retrasoMin: 240 };
const ev = (c: Partial<Caso>) => evaluar({ ...base, ...c }, HOY);
const km = (a: string, b: string) => distanciaKm(buscarAeropuerto(a)!, buscarAeropuerto(b)!);

describe("tramos de distancia", () => {
  it.each([
    [1500, false, 250], [1500.1, false, 400], [3500, false, 400], [3500.1, false, 600], [1500, true, 250], [4700, true, 400],
  ])("%s km, intraUE %s → %s €", (d, ue, e) => expect(importeBase(d, ue)).toBe(e));
  it("distancias reales", () => {
    expect(km("MAD", "FCO")).toBeGreaterThan(1300);
    expect(km("MAD", "FCO")).toBeLessThan(1360);
    expect(km("LPA", "HEL")).toBeGreaterThan(3500);
    expect(km("MAD", "JFK")).toBeGreaterThan(5700);
  });
  it.each([["MAD", "FCO", 250], ["MAD", "LPA", 400], ["LPA", "HEL", 400], ["CDG", "RUN", 400], ["MAD", "IST", 400], ["MAD", "JFK", 600]])(
    "%s–%s → %s €", (origen, destino, importe) => expect(ev({ origen, destino })).toMatchObject({ estado: "con_derecho", importe }));
});

describe("retraso", () => {
  it("179 min no, 180 sí", () => {
    expect(ev({ retrasoMin: 179 }).estado).toBe("sin_derecho");
    expect(ev({ retrasoMin: 180 })).toMatchObject({ estado: "con_derecho", importe: 250 });
  });
  it("largo: 239 min 300 €, 240 min 600 €", () => {
    expect(ev({ destino: "JFK", retrasoMin: 239 })).toMatchObject({ importe: 300, importeCompleto: 600 });
    expect(ev({ destino: "JFK", retrasoMin: 240 })).toMatchObject({ importe: 600 });
  });
  it("pide el retraso si falta", () => expect(ev({ retrasoMin: undefined })).toMatchObject({ campo: "retrasoMin" }));
});

describe("ámbito", () => {
  const entra = { origen: "JFK", destino: "MAD" };
  it("sale de la UE con aerolínea de fuera: sí", () => expect(ev({ destino: "JFK", aerolineaUE: false }).estado).toBe("con_derecho"));
  it("llega a la UE: depende de la aerolínea", () => {
    expect(ev(entra)).toMatchObject({ campo: "aerolineaUE" });
    expect(ev({ ...entra, aerolineaUE: false }).estado).toBe("sin_derecho");
    expect(ev({ ...entra, aerolineaUE: true })).toMatchObject({ estado: "con_derecho", importe: 600 });
  });
  it("fuera de la UE: no", () => expect(ev({ origen: "JFK", destino: "LHR", aerolineaUE: true }).estado).toBe("sin_derecho"));
});

describe("cancelación", () => {
  const c = (avisoDias: number, salidaAntesMin?: number, llegadaDespuesMin?: number) =>
    ev({ tipo: "cancelacion", avisoDias, alternativa: salidaAntesMin === undefined ? undefined : { salidaAntesMin, llegadaDespuesMin: llegadaDespuesMin! } });
  it("14 días no, 13 sí", () => {
    expect(c(14).estado).toBe("sin_derecho");
    expect(c(13)).toMatchObject({ estado: "con_derecho", importe: 250 });
  });
  it("7 a 13 días: alternativa hasta 2 h antes y menos de 4 h después", () => {
    expect(c(7, 120, 239).estado).toBe("sin_derecho");
    expect(c(7, 121, 239).estado).toBe("con_derecho");
    expect(c(7, 120, 240).estado).toBe("con_derecho");
  });
  it("menos de 7 días: hasta 1 h antes y menos de 2 h después", () => {
    expect(c(6, 60, 119).estado).toBe("sin_derecho");
    expect(c(6, 60, 120)).toMatchObject({ estado: "con_derecho", importe: 125 });
    expect(c(6, 60, 121)).toMatchObject({ importe: 250 });
  });
});

describe("denegación de embarque", () => {
  it("involuntaria sí, voluntaria no", () => {
    expect(ev({ tipo: "denegacion" })).toMatchObject({ estado: "con_derecho", importe: 250 });
    expect(ev({ tipo: "denegacion", voluntario: true }).estado).toBe("sin_derecho");
  });
});

describe("causas", () => {
  it.each(["meteorologia", "control_aereo", "huelga_ajena", "seguridad"] as const)("%s: dudoso", (causa) =>
    expect(ev({ causa })).toMatchObject({ estado: "dudoso", importe: 250 }));
  it.each(["tecnica", "huelga_propia", "desconocida"] as const)("%s: con derecho", (causa) =>
    expect(ev({ causa }).estado).toBe("con_derecho"));
});

describe("organismo y fechas", () => {
  it.each([["MAD", "FCO", "aesa", "ES"], ["FCO", "MAD", "otro_pais", "IT"], ["JFK", "MAD", "aesa", "ES"]])(
    "%s–%s → %s %s", (origen, destino, tipo, pais) =>
      expect(ev({ origen, destino, aerolineaUE: true })).toMatchObject({ organismo: { tipo, pais } }));
  it("antes de junio de 2023 la vía de AESA es informativa", () => {
    expect(ev({ fecha: "2023-06-01" })).toMatchObject({ organismo: { tipo: "aesa_informativa" } });
    expect(ev({ fecha: "2023-06-02" })).toMatchObject({ organismo: { tipo: "aesa" } });
  });
  it("límite de cinco años", () => {
    expect(ev({ fecha: "2021-12-27" }).estado).toBe("sin_derecho");
    expect(ev({ fecha: "2021-12-28" }).estado).toBe("con_derecho");
  });
  it("rechaza fechas imposibles, futuras y aeropuertos desconocidos", () => {
    for (const c of [{ fecha: "2026-02-30" }, { fecha: "2026-12-28" }, { origen: "ZZZ" }, { destino: "MAD" }])
      expect(ev(c).estado).toBe("error");
    expect(ev({ tipo: "cancelacion", avisoDias: 1, fecha: "2027-10-23" }).estado).toBe("error");
  });
});

describe("nombres de ciudad", () => {
  it.each([["FCO", "Roma"], ["JFK", "Nueva York"], ["CDG", "París"], ["TFS", "Tenerife Sur"]])("%s → %s", (iata, ciudad) =>
    expect(buscarAeropuerto(iata)?.ciudad).toBe(ciudad));
});
