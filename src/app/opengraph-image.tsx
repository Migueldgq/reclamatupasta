import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Reclama tu pasta. ¿Vuelo retrasado o cancelado? Mira si te corresponde compensación.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fuente = (peso: string) =>
  readFile(join(process.cwd(), `src/components/fuentes/SchibstedGrotesk-${peso}.ttf`));

export default async function Image() {
  const [normal, negrita] = await Promise.all([fuente("Regular"), fuente("Bold")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#faf9f7",
          color: "#1f1c18",
          padding: "72px 80px",
          fontFamily: "Schibsted",
        }}
      >
        <svg width="1040" height="190" viewBox="0 0 1040 190">
          <path d="M14 172 Q520 -120 1026 172" fill="none" stroke="#1f1c18" strokeWidth="5" />
          <circle cx="16" cy="172" r="14" fill="#1f1c18" />
          <circle cx="1024" cy="172" r="14" fill="#17614a" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 128, fontWeight: 700, letterSpacing: -5, lineHeight: 1 }}>
            Reclama tu pasta
          </div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 32, color: "#645e55", lineHeight: 1.3 }}>
            ¿Vuelo retrasado o cancelado? Mira si te corresponde compensación y llévate la carta escrita.
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Schibsted", data: normal, weight: 400 },
        { name: "Schibsted", data: negrita, weight: 700 },
      ],
    },
  );
}
