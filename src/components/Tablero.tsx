"use client";

import { useEffect, useRef, useState } from "react";
import type { Vista } from "./vista";

const COLUMNAS = 24;

/** Recorta con punto lo que no cabe: "AUSTRIAN AIRL." */
function encajar(s: string, n: number): string {
  return s.length <= n ? s.padEnd(n) : `${s.slice(0, n - 1).trimEnd()}.`.padEnd(n);
}

function importe({ estado, importe }: Vista): string {
  if (estado === "sin_derecho") return "SIN DERECHO";
  if (importe === undefined) return "";
  return `${estado === "condicional" ? "HASTA " : estado === "dudoso" ? "QUIZÁ " : ""}${importe} €`;
}

/** Dos filas de 24 casillas: ruta y aerolínea; qué pasó e importe. Lo que no se sabe queda en blanco. */
function filas(v: Vista): [string, string] {
  const ruta =
    v.origen || v.destino ? `${v.origen?.iata ?? "   "} → ${v.destino?.iata ?? "   "}` : "";
  return [
    `${ruta.padEnd(10)}${encajar((v.aerolinea ?? "").toLocaleUpperCase("es"), 14)}`,
    `${encajar(v.suceso, 12)}${importe(v).padStart(12)}`,
  ];
}

/** Una casilla gira solo si cambia su letra. Cambia de letra de canto, así nunca se ven dos a la vez. */
function Casilla({ letra, retardo }: { letra: string; retardo: number }) {
  const [visible, setVisible] = useState(letra);
  const enPantalla = useRef(letra);
  const caja = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = caja.current;
    if (!el || enPantalla.current === letra) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      enPantalla.current = letra;
      queueMicrotask(() => setVisible(letra));
      return;
    }
    const girar = (de: number, a: number, delay: number, easing: string) =>
      el.animate(
        [{ transform: `perspective(160px) rotateX(${de}deg)` }, { transform: `perspective(160px) rotateX(${a}deg)` }],
        { duration: 140, delay, easing, fill: "both" },
      );
    const animaciones = [girar(0, -90, retardo, "ease-in")];
    animaciones[0].onfinish = () => {
      enPantalla.current = letra;
      setVisible(letra);
      const vuelta = girar(90, 0, 0, "ease-out");
      vuelta.onfinish = () => animaciones.forEach((a) => a.cancel());
      animaciones.push(vuelta);
    };
    return () => animaciones.forEach((a) => a.cancel());
  }, [letra, retardo]);

  return (
    <span ref={caja} className="casilla">
      {visible}
    </span>
  );
}

/** Panel de salidas de la vista previa. Decorativo: su contenedor va oculto a los lectores de pantalla. */
export function Tablero({ vista }: { vista: Vista }) {
  return (
    <div className="tablero" data-firme={vista.estado === "con_derecho"}>
      {filas(vista).map((fila, f) => (
        <div key={f} className="tablero-fila">
          {Array.from({ length: COLUMNAS }, (_, i) => (
            <Casilla key={i} letra={fila[i] ?? " "} retardo={i * 12 + f * 40} />
          ))}
        </div>
      ))}
    </div>
  );
}
