import { expect, it, vi } from "vitest";
import { POST } from "./route.ts";

const base = { tipo: "retraso", origen: "MAD", destino: "FCO", fecha: "2026-11-03", retrasoMin: 240 };

async function llamar(name: string, args: object) {
  const res = await POST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    }),
  );
  const cuerpo = await res.text();
  const { result } = JSON.parse(cuerpo.match(/^data: (\{.*)$/m)?.[1] ?? cuerpo);
  return { isError: Boolean(result.isError), ...JSON.parse(result.content[0].text) };
}

it("calcula el importe", async () =>
  expect(await llamar("calcular_compensacion", base)).toMatchObject({ estado: "con_derecho", importe: 250 }));

it("dice qué dato falta", async () =>
  expect(await llamar("calcular_compensacion", { ...base, origen: "JFK", destino: "MAD" })).toMatchObject({
    estado: "faltan_datos",
    campo: "aerolineaUE",
  }));

it("deja huecos en la carta y no registra los datos", async () => {
  const espias = (["log", "info", "warn", "error"] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => {}));
  const carta = await llamar("generar_reclamacion", { ...base, aerolinea: "Iberia", nombre: "Ana Prueba" });
  expect(carta.cuerpo).toContain("Ana Prueba");
  expect(carta.cuerpo).toContain("[tu IBAN]");
  espias.forEach((e) => expect(e).not.toHaveBeenCalled());
  vi.restoreAllMocks();
});

it("no redacta la carta si no hay derecho", async () => {
  const r = await llamar("generar_reclamacion", { ...base, retrasoMin: 100, aerolinea: "Iberia" });
  expect(r).toMatchObject({ isError: true, estado: "sin_derecho" });
  expect(r.cuerpo).toBeUndefined();
});
