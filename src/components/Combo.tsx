"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { MensajeError } from "./Campo";

export type Opcion = { id: string; principal: string; detalle?: string; codigo?: string };

type Props = {
  id: string;
  etiqueta: string;
  texto: string;
  opciones: Opcion[];
  onTexto: (texto: string) => void;
  onElegir: (opcion: Opcion) => void;
  placeholder?: string;
  error?: string;
  /** Mensaje cuando no hay coincidencias. Sin él, la lista vacía no se muestra. */
  sinResultados?: string;
};

/** Combobox de lista (patrón ARIA APG): el foco se queda en el campo. */
export function Combo({ id, etiqueta, texto, opciones, onTexto, onElegir, placeholder, error, sinResultados }: Props) {
  const lista = useId();
  const ul = useRef<HTMLUListElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState(0);
  const visible = abierto && opciones.length > 0;
  const vacio = abierto && opciones.length === 0 && texto.trim() !== "" && Boolean(sinResultados);

  function mover(i: number) {
    const n = (i + opciones.length) % opciones.length;
    setActiva(n);
    ul.current?.children[n]?.scrollIntoView({ block: "nearest" });
  }

  function elegir(o: Opcion) {
    onElegir(o);
    setAbierto(false);
  }

  function tecla(e: KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!opciones.length) return;
      e.preventDefault();
      if (!abierto) {
        setAbierto(true);
        setActiva(0);
      } else mover(activa + (e.key === "ArrowDown" ? 1 : -1));
    } else if (visible && (e.key === "Enter" || e.key === "Tab") && opciones[activa] && texto.trim()) {
      if (e.key === "Enter") e.preventDefault();
      elegir(opciones[activa]);
    } else if (e.key === "Escape" && abierto) {
      e.preventDefault();
      setAbierto(false);
    }
  }

  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="combo">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={visible}
          aria-controls={lista}
          aria-autocomplete="list"
          aria-activedescendant={visible ? `${lista}-${activa}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="entrada"
          placeholder={placeholder}
          value={texto}
          onChange={(e) => {
            onTexto(e.target.value);
            setActiva(0);
            setAbierto(true);
          }}
          onFocus={(e) => e.target.select()}
          onBlur={() => setAbierto(false)}
          onKeyDown={tecla}
        />
        <ul id={lista} ref={ul} role="listbox" aria-label={etiqueta} className="lista" hidden={!visible}>
          {opciones.map((o, i) => (
            <li
              key={o.id}
              id={`${lista}-${i}`}
              role="option"
              aria-selected={i === activa}
              className="opcion"
              onPointerDown={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => elegir(o)}
            >
              <span>
                {o.principal}
                {o.detalle && <small>{o.detalle}</small>}
              </span>
              {o.codigo && <span className="codigo">{o.codigo}</span>}
            </li>
          ))}
        </ul>
        {vacio && <p className="lista lista-vacia">{sinResultados}</p>}
      </div>
      <span role="status" className="solo-lector">
        {visible ? `${opciones.length} opciones` : vacio ? sinResultados : ""}
      </span>
      <MensajeError id={id} error={error} />
    </div>
  );
}
