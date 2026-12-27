import { buscarAeropuerto, distanciaKm } from "@/core/aeropuertos";
import { Revelar } from "./Revelar";

const TRAMOS = [
  { importe: 250, destino: "FCO", ruta: "Madrid–Roma", texto: "Hasta 1.500 km" },
  {
    importe: 400,
    destino: "HEL",
    ruta: "Madrid–Helsinki",
    texto: "Más de 1.500 km dentro de la UE, o entre 1.500 y 3.500 km si sale o llega fuera",
  },
  { importe: 600, destino: "JFK", ruta: "Madrid–Nueva York", texto: "Más de 3.500 km, si sale o llega fuera de la UE" },
];

const ANCHO = 1120;
const X0 = 9;
const Y0 = 246;
/** Altura del arco respecto a su largo: igual en los tres, para que no se crucen. */
const CURVA = 0.41;

export function Tramos() {
  const madrid = buscarAeropuerto("MAD")!;
  const km = TRAMOS.map((t) => distanciaKm(madrid, buscarAeropuerto(t.destino)!));
  const escala = (ANCHO - X0 * 2) / Math.max(...km);
  const fin = km.map((d) => X0 + d * escala);

  return (
    <section className="bloque" aria-labelledby="tramos">
      <h2 id="tramos" className="titulo-2">
        Cuanto más lejos, mayor el importe
      </h2>
      <p className="texto-2">
        El importe lo fija la distancia en línea recta, no lo que pagaste. Estos tres vuelos salen de Madrid y están a
        escala.
      </p>
      <Revelar className="escala">
        <svg viewBox={`0 0 ${ANCHO} 258`} aria-hidden="true">
          <path className="suelo" d={`M${X0} ${Y0}H${ANCHO - X0}`} />
          {TRAMOS.map((t, i) => (
            <g key={t.importe}>
              <path
                pathLength={1}
                className="trazo"
                style={{ animationDelay: `${i * 0.18}s` }}
                d={`M${X0} ${Y0} Q${(X0 + fin[i]) / 2} ${Y0 - (fin[i] - X0) * CURVA} ${fin[i]} ${Y0}`}
              />
              <circle cx={fin[i]} cy={Y0} r="8" className="punto punto-fin" />
            </g>
          ))}
          <circle cx={X0} cy={Y0} r="8" className="punto" />
        </svg>
        <ul
          className="importes"
          style={{ "--c1": `${fin[0]}fr`, "--c2": `${fin[1] - fin[0]}fr`, "--c3": `${ANCHO - fin[1]}fr` } as React.CSSProperties}
        >
          {TRAMOS.map((t, i) => (
            <li key={t.importe}>
              <strong>{t.importe}&nbsp;€</strong>
              <div>
                <p>{t.texto}</p>
                <p className="importes-ruta">
                  {t.ruta}, {Math.round(km[i]).toLocaleString("es-ES", { useGrouping: "always" })}&nbsp;km
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Revelar>
      <p className="nota">
        Importes por persona. A veces la aerolínea puede reducirlos a la mitad, y no paga si demuestra una causa
        extraordinaria, como el mal tiempo.
      </p>
    </section>
  );
}
