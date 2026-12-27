import type { Aeropuerto } from "@/core/aeropuertos";
import { ciudadDe } from "./aeropuertosEs";

/** La distancia en línea recta es lo que fija el importe: por eso es el dibujo del resultado. */
export function Ruta({ origen, destino, km }: { origen: Aeropuerto; destino: Aeropuerto; km: number }) {
  const lugar = (a: Aeropuerto, clase: string) => (
    <p className={clase}>
      <strong>{a.iata}</strong>
      <span>{ciudadDe(a)}</span>
    </p>
  );
  return (
    <div className="ruta">
      <svg viewBox="0 0 600 96" aria-hidden="true">
        <path pathLength={1} className="trazo" d="M8 86 Q300 -66 592 86" />
        <circle cx="8" cy="86" r="6" className="punto" />
        <circle cx="592" cy="86" r="6" className="punto punto-fin" />
      </svg>
      <div className="ruta-pie">
        {lugar(origen, "")}
        <p className="ruta-km">{km.toLocaleString("es-ES", { useGrouping: "always" })} km</p>
        {lugar(destino, "ruta-fin")}
      </div>
    </div>
  );
}
