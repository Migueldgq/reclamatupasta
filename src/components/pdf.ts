import type { Carta } from "@/core/contratos";

/** Fuente propia: las de serie de jsPDF pierden letras como la "ł" o la "ș" de un nombre. */
const FUENTE = "Schibsted";
const PESOS = [
  ["normal", new URL("./fuentes/SchibstedGrotesk-Regular.ttf", import.meta.url)],
  ["bold", new URL("./fuentes/SchibstedGrotesk-Bold.ttf", import.meta.url)],
] as const;

async function enBase64(url: URL): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`No se pudo cargar la fuente (${r.status})`);
  const bytes = new Uint8Array(await r.arrayBuffer());
  let binario = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binario);
}

/** Crea el PDF en el navegador. jsPDF y la fuente se descargan solo al pedirlo. */
export async function descargarPdf({ asunto, cuerpo }: Carta) {
  const [{ jsPDF }, ...fuentes] = await Promise.all([import("jspdf"), ...PESOS.map(([, url]) => enBase64(url))]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  PESOS.forEach(([estilo], i) => {
    doc.addFileToVFS(`${estilo}.ttf`, fuentes[i]);
    doc.addFont(`${estilo}.ttf`, FUENTE, estilo);
  });
  const margen = 22;
  const ancho = 210 - margen * 2;
  const fondo = 297 - margen;
  const alto = 5;
  let y = margen;

  function escribir(texto: string) {
    for (const parrafo of texto.split("\n")) {
      for (const linea of doc.splitTextToSize(parrafo, ancho) as string[]) {
        if (y > fondo) {
          doc.addPage();
          y = margen;
        }
        doc.text(linea, margen, y);
        y += alto;
      }
    }
  }

  doc.setProperties({ title: asunto });
  doc.setFontSize(10.5);
  doc.setFont(FUENTE, "bold");
  escribir(asunto);
  y += alto;
  doc.setFont(FUENTE, "normal");
  escribir(cuerpo);

  const total = doc.getNumberOfPages();
  if (total > 1) {
    doc.setFontSize(9);
    for (let i = 1; i <= total; i++) {
      doc.setPage(i);
      doc.text(`${i} de ${total}`, 210 - margen, 297 - 12, { align: "right" });
    }
  }
  doc.save("reclamacion.pdf");
}
