"use client";

import type { Aerolinea } from "@/core/contratos";
import type { Caso, Resultado as TipoResultado } from "@/core/reglas";
import { euros } from "./formato";
import { IconoDuda, IconoFlecha, IconoFuera, IconoHecho, IconoNo } from "./iconos";
import type { Nucleo } from "./nucleo";
import { Ruta } from "./Ruta";

export type Calculado = Extract<TipoResultado, { distanciaKm: number }>;

type Props = {
  nucleo: Nucleo;
  caso: Caso;
  resultado: Calculado;
  aerolinea?: Aerolinea;
  onCarta: () => void;
  onCambiar: () => void;
  onOtro: () => void;
};

const CHIP = {
  con_derecho: { clase: "chip chip-si", Icono: IconoHecho, texto: "Tienes derecho" },
  dudoso: { clase: "chip", Icono: IconoDuda, texto: "Puede que no" },
  sin_derecho: { clase: "chip", Icono: IconoNo, texto: "No te corresponde" },
};

export function Resultado({ nucleo, caso, resultado: r, aerolinea, onCarta, onCambiar, onOtro }: Props) {
  const { clase, Icono, texto } = CHIP[r.estado];
  const origen = nucleo.buscarAeropuerto(caso.origen);
  const destino = nucleo.buscarAeropuerto(caso.destino);

  return (
    <section className="paso" aria-labelledby="titulo-paso">
      <p className={clase}>
        <Icono />
        {texto}
      </p>
      {r.estado === "sin_derecho" ? (
        <h1 id="titulo-paso" tabIndex={-1} className="titulo-1">
          Con estos datos no te corresponde compensación
        </h1>
      ) : (
        <h1 id="titulo-paso" tabIndex={-1} className="veredicto">
          <span>{r.estado === "dudoso" ? "Podrían corresponderte" : "Según lo que cuentas, te corresponden"}</span>{" "}
          <span className={r.estado === "dudoso" ? "cifra cifra-duda" : "cifra"}>{euros(r.importe)}</span>{" "}
          <span>{r.estado === "dudoso" ? "por persona, si la causa no exime a la aerolínea" : "por persona"}</span>
        </h1>
      )}
      <p className="motivo">{r.motivo}</p>
      {origen && destino && <Ruta origen={origen} destino={destino} km={r.distanciaKm} />}

      {r.estado === "sin_derecho" ? (
        <>
          <p className="texto-2">
            Esto solo mira la compensación económica del Reglamento 261/2004. Puede que tengas derecho a otras cosas,
            como el reembolso del billete o los gastos de comida y hotel.
          </p>
          <div className="acciones">
            <button type="button" className="boton" onClick={onCambiar}>
              Cambiar los datos
            </button>
            <button type="button" className="boton boton-2" onClick={onOtro}>
              Mirar otro vuelo
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="acciones">
            <button type="button" className="boton" onClick={onCarta}>
              Escribir la reclamación
              <IconoFlecha />
            </button>
            <button type="button" className="boton boton-2" onClick={onCambiar}>
              Cambiar los datos
            </button>
          </div>
          <Pasos nucleo={nucleo} caso={caso} resultado={r} aerolinea={aerolinea} />
          <Compartir importe={r.importe} dudoso={r.estado === "dudoso"} />
        </>
      )}
    </section>
  );
}

function Pasos({
  nucleo, caso, resultado, aerolinea,
}: {
  nucleo: Nucleo; caso: Caso; resultado: Extract<Calculado, { importe: number }>; aerolinea?: Aerolinea;
}) {
  return (
    <section className="bloque" aria-labelledby="pasos">
      <h2 id="pasos" className="titulo-2">
        Qué hacer ahora
      </h2>
      <ol className="pasos">
        {nucleo.siguientesPasos(caso, resultado, aerolinea).map((p) => (
          <li key={p.titulo}>
            <h3>{p.titulo}</h3>
            <p>{p.detalle}</p>
            {p.url && (
              <a className="enlace" href={p.url} target="_blank" rel="noreferrer">
                Abrir la página oficial
                <IconoFuera />
              </a>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Compartir({ importe, dudoso }: { importe: number; dudoso: boolean }) {
  const texto = dudoso
    ? `Puede que me correspondan ${euros(importe)} por un vuelo. Mira tu caso en Reclama tu pasta:`
    : `Me corresponden ${euros(importe)} por un vuelo y no lo sabía. Mira tu caso en Reclama tu pasta:`;
  return (
    <div className="compartir">
      <p>
        ¿Conoces a alguien a quien le haya pasado? <span>Solo se comparte el importe, nada de tu vuelo.</span>
      </p>
      <button
        type="button"
        className="boton boton-2"
        onClick={() => {
          const p = new URLSearchParams({ text: texto, url: window.location.origin });
          window.open(`https://x.com/intent/post?${p}`, "_blank", "noopener,noreferrer");
        }}
      >
        Compartir en X
        <IconoFuera />
      </button>
    </div>
  );
}
