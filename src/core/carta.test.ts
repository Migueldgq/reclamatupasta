import { describe, expect, it } from "vitest";
import { AEROLINEAS, buscarAerolinea } from "./aerolineas.ts";
import { redactarCarta, siguientesPasos } from "./carta.ts";
import type { DatosCarta } from "./contratos.ts";
import { evaluar, type Caso } from "./reglas.ts";

const HOY = "2026-12-27";
const base: Caso = { tipo: "retraso", origen: "MAD", destino: "FCO", fecha: "2026-11-03", retrasoMin: 250 };

function resultadoDe(caso: Caso): DatosCarta["resultado"] {
  const r = evaluar(caso, HOY);
  if (!("importe" in r)) throw new Error(`Sin importe: ${r.motivo}`);
  return r;
}
function carta(c: Partial<Caso> = {}, d: Partial<DatosCarta> = {}) {
  const caso = { ...base, ...c };
  return redactarCarta({ caso, resultado: resultadoDe(caso), aerolinea: "Ryanair", ...d }, HOY);
}
function pasos(c: Partial<Caso> = {}, aerolinea = buscarAerolinea("Iberia")) {
  const caso = { ...base, ...c };
  return siguientesPasos(caso, resultadoDe(caso), aerolinea);
}

describe("carta por tipo", () => {
  it("retraso", () => {
    const { asunto, cuerpo } = carta();
    expect(asunto).toContain("250 €");
    for (const t of ["retraso de 4 horas y 10 minutos", "3 de noviembre de 2026", "(MAD)", "(FCO)", "C-402/07", "C-581/10", "artículo 7.1", "artículo 5.3", "solicito el pago de 250 €"])
      expect(cuerpo).toContain(t);
  });
  it.each([[0, "el mismo día"], [1, "con 1 día de"], [5, "con 5 días de"]])("cancelación avisada %s días antes", (avisoDias, texto) => {
    const { cuerpo } = carta({ tipo: "cancelacion", retrasoMin: undefined, avisoDias });
    expect(cuerpo).toContain(texto);
    expect(cuerpo).toContain("artículo 5 del Reglamento");
    expect(cuerpo).not.toContain("C-402/07");
  });
  it("denegación: art. 4 y sin circunstancias extraordinarias", () => {
    const { cuerpo } = carta({ tipo: "denegacion", retrasoMin: undefined });
    expect(cuerpo).toContain("artículo 4");
    expect(cuerpo).not.toContain("extraordinarias");
  });
});

describe("importe reducido", () => {
  it("retraso de 3 a 4 h en un vuelo de 600 €", () => {
    const { asunto, cuerpo } = carta({ destino: "JFK", retrasoMin: 200 });
    expect(asunto).toContain("300 €");
    expect(cuerpo).toContain("solicito el pago de 300 €");
  });
  it("cancelación con alternativa cercana", () => {
    const { cuerpo } = carta({
      tipo: "cancelacion", retrasoMin: undefined, avisoDias: 2, alternativa: { salidaAntesMin: 90, llegadaDespuesMin: 60 },
    });
    expect(cuerpo).toContain("solicito el pago de 125 €");
    expect(cuerpo).toContain("transporte alternativo");
  });
});

describe("causas", () => {
  it("cita la jurisprudencia si la causa favorece", () => {
    expect(carta({ causa: "tecnica" }).cuerpo).toContain("C-257/14");
    expect(carta({ causa: "huelga_propia" }).cuerpo).toContain("C-195/17");
  });
  it("no atribuye una causa que el usuario no dio", () => {
    for (const causa of [undefined, "desconocida"] as const) expect(carta({ causa }).cuerpo).not.toContain("la causa fue");
  });
  it.each(["meteorologia", "control_aereo", "huelga_ajena", "seguridad"] as const)("no admite la causa dudosa %s", (causa) => {
    expect(carta({ causa }).cuerpo).toBe(carta().cuerpo);
  });
});

describe("datos personales", () => {
  it("lo que falta sale como hueco", () => {
    const { cuerpo } = carta({}, { aerolinea: "", nombre: "  " });
    for (const h of ["[aerolínea]", "[tu nombre]", "[tu DNI o pasaporte]", "[tu email]", "[tu IBAN]", "[número de vuelo]", "[localizador de la reserva]"])
      expect(cuerpo).toContain(h);
    expect(cuerpo).not.toContain("undefined");
  });
  it("con todo relleno no quedan huecos", () => {
    const { asunto, cuerpo } = carta({}, {
      vuelo: "FR1234", localizador: "ABC123", nombre: "Ana Ruiz", documento: "00000000T", email: "ana@example.com", iban: "ES00 0000",
    });
    expect(asunto + cuerpo).not.toMatch(/[[\]]/);
    expect(cuerpo).toContain("Ana Ruiz");
  });
});

describe("siguientes pasos", () => {
  it("AESA vinculante", () => {
    const p = pasos();
    expect(p[0].url).toBe(buscarAerolinea("IB")!.reclamaciones);
    expect(p[0].detalle).toContain("3 de noviembre de 2031");
    expect(p[2].detalle).toContain("obliga a la aerolínea, pero no a ti");
    expect(p[2].url).toMatch(/pmr$/);
  });
  it("AESA solo informativa antes del 2 de junio de 2023", () => {
    const p = pasos({ fecha: "2023-06-01" });
    expect(p[2].detalle).toContain("no obliga a la aerolínea");
    expect(p[2].url).toMatch(/pmr-0$/);
  });
  it("otro país: ni pasos ni carta mandan a AESA", () => {
    const caso = { origen: "CDG", destino: "MAD" };
    const p = pasos(caso);
    expect(JSON.stringify(p)).not.toMatch(/AESA|seguridadaerea/);
    expect(p[2].titulo).toContain("Francia");
    expect(p[2].url).toContain("transport.ec.europa.eu");
    expect(carta(caso).cuerpo).toContain("Francia");
    expect(carta(caso).cuerpo).not.toContain("AESA");
  });
  it("las regiones francesas van al organismo de Francia", () => {
    expect(pasos({ origen: "RUN", destino: "MAD" })[2].titulo).toContain("Francia");
  });
  it("sin página comprobada no hay enlace", () => {
    expect(pasos({}, buscarAerolinea("Air Nostrum"))[0]).not.toHaveProperty("url");
  });
});

describe("directorio", () => {
  it("busca por IATA, nombre y alias, sin tildes ni mayúsculas", () => {
    expect(buscarAerolinea("vy")?.nombre).toBe("Vueling");
    expect(buscarAerolinea(" AEROMEXICO ")?.iata).toBe("AM");
    expect(buscarAerolinea("Easy Jet")?.ue).toBeNull();
    expect(buscarAerolinea("")).toBeUndefined();
  });
  it("sin claves repetidas", () => {
    const claves = AEROLINEAS.flatMap((a) => [a.iata, a.nombre, ...a.alias]).map((x) => x.toLowerCase());
    expect(new Set(claves).size).toBe(claves.length);
  });
});
