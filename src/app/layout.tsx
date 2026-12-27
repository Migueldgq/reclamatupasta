import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });

const titulo = "Reclama tu pasta: compensación por vuelos retrasados y cancelados";
const descripcion =
  "Cuenta qué pasó con tu vuelo, mira si la norma europea te da derecho a compensación y llévate la reclamación escrita. Gratis y sin registro.";

export const metadata: Metadata = {
  title: titulo,
  description: descripcion,
  applicationName: "Reclama tu pasta",
  openGraph: { title: titulo, description: descripcion, locale: "es_ES", type: "website", siteName: "Reclama tu pasta" },
  twitter: { card: "summary_large_image", title: titulo, description: descripcion },
};

export const viewport: Viewport = { themeColor: "#faf9f7", colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={schibsted.variable}>
      <body>{children}</body>
    </html>
  );
}
