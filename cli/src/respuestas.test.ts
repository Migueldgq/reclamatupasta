import { expect, it } from "vitest";
import { leerAeropuerto, leerDias, leerFecha, leerMinutos, leerSiNo } from "./respuestas.ts";

it.each([["4 h", 240], ["4h20", 260], ["3 h 20 min", 200], ["3 horas y 5 minutos", 185], ["3:20", 200], ["2,5 h", 150], ["200 min", 200], ["0", 0]])(
  "minutos: %s → %s", (r, min) => expect(leerMinutos(r)).toBe(min));
it.each(["4", "mucho", ""])("minutos: pide la unidad con %j", (r) => expect(() => leerMinutos(r)).toThrow());
it("días", () => {
  expect(leerDias("3 días")).toBe(3);
  expect(() => leerDias("-1")).toThrow();
});
it("fecha", () => {
  expect(leerFecha("3/11/2026")).toBe("2026-11-03");
  expect(leerFecha("2026-11-03")).toBe("2026-11-03");
  expect(() => leerFecha("31/02/2026")).toThrow();
});
it("sí o no", () => {
  expect(leerSiNo("Sí")).toBe(true);
  expect(leerSiNo("n")).toBe(false);
  expect(() => leerSiNo("")).toThrow();
});
it("aeropuerto", () => {
  expect(leerAeropuerto("mad")).toBe("MAD");
  expect(leerAeropuerto("Málaga")).toBe("AGP");
  expect(leerAeropuerto("Roma")).toBe("FCO");
  expect(() => leerAeropuerto("Narnia")).toThrow();
});
