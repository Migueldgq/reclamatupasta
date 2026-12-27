// Presentación en terminal. Sin color si se pide NO_COLOR o la salida no es un terminal.
const color = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR && process.env.TERM !== "dumb";
const sgr = (abre: number, cierra: number) => (s: string) => (color ? `\x1b[${abre}m${s}\x1b[${cierra}m` : s);

export const negrita = sgr(1, 22);
export const tenue = sgr(2, 22);
export const verde = sgr(32, 39);
export const amarillo = sgr(33, 39);

/** Ajusta el texto al ancho del terminal, con sangría en todas las líneas. */
export function parrafo(texto: string, sangria = 2): string {
  const ancho = Math.max(20, Math.min(process.stdout.columns || 80, 76) - sangria);
  const lineas: string[] = [""];
  for (const palabra of texto.split(/\s+/)) {
    const actual = lineas[lineas.length - 1];
    if (actual && actual.length + 1 + palabra.length > ancho) lineas.push(palabra);
    else lineas[lineas.length - 1] = actual ? `${actual} ${palabra}` : palabra;
  }
  return lineas.map((l) => " ".repeat(sangria) + l).join("\n");
}

const CIFRAS: Record<string, [string, string, string]> = {
  "0": ["█▀█", "█ █", "▀▀▀"],
  "1": ["▀█ ", " █ ", "▀▀▀"],
  "2": ["▀▀█", "█▀▀", "▀▀▀"],
  "3": ["▀▀█", " ▀█", "▀▀▀"],
  "4": ["█ █", "▀▀█", "  ▀"],
  "5": ["█▀▀", "▀▀█", "▀▀▀"],
  "6": ["█▀▀", "█▀█", "▀▀▀"],
  "7": ["▀▀█", "  █", "  ▀"],
  "8": ["█▀█", "█▀█", "▀▀▀"],
  "9": ["█▀█", "▀▀█", "▀▀▀"],
  "€": [" █▀▀", "▀█▀▀", " ▀▀▀"],
};

/** El importe en grande, por ejemplo "250 €". */
export function cifraGrande(importe: number): string {
  const signos = [...String(importe), "€"].map((c) => CIFRAS[c]);
  return [0, 1, 2].map((f) => `  ${signos.map((s) => s[f]).join(" ")}`).join("\n");
}
