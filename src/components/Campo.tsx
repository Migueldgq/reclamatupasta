"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { IconoAviso } from "./iconos";

export function MensajeError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className="error">
      <IconoAviso />
      {error}
    </p>
  );
}

const describe = (id: string, ayuda?: ReactNode, error?: string) =>
  [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

type CampoProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "id"> & {
  id: string;
  etiqueta: string;
  ayuda?: ReactNode;
  error?: string;
  onCambio: (valor: string) => void;
};

export function CampoTexto({ id, etiqueta, ayuda, error, onCambio, ...resto }: CampoProps) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input
        id={id}
        type="text"
        className="entrada"
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(id, ayuda, error)}
        onChange={(e) => onCambio(e.target.value)}
        {...resto}
      />
      {ayuda && (
        <p id={`${id}-ayuda`} className="ayuda">
          {ayuda}
        </p>
      )}
      <MensajeError id={id} error={error} />
    </div>
  );
}

type DuracionProps = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  horas: string;
  minutos: string;
  onHoras: (v: string) => void;
  onMinutos: (v: string) => void;
};

export function CampoDuracion({ id, etiqueta, ayuda, error, horas, minutos, onHoras, onMinutos }: DuracionProps) {
  const comun = {
    type: "text",
    inputMode: "numeric" as const,
    maxLength: 3,
    autoComplete: "off",
    className: "entrada entrada-corta",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describe(id, ayuda, error),
  };
  return (
    <fieldset className="campo">
      <legend>{etiqueta}</legend>
      <div className="duracion">
        <input {...comun} id={id} aria-label="Horas" value={horas} onChange={(e) => onHoras(e.target.value)} />
        <span aria-hidden="true">h</span>
        <input {...comun} aria-label="Minutos" value={minutos} onChange={(e) => onMinutos(e.target.value)} />
        <span aria-hidden="true">min</span>
      </div>
      {ayuda && (
        <p id={`${id}-ayuda`} className="ayuda">
          {ayuda}
        </p>
      )}
      <MensajeError id={id} error={error} />
    </fieldset>
  );
}

type OpcionesProps<T extends string> = {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  valor: T | "";
  opciones: [T, string][];
  onCambio: (v: T) => void;
};

export function CampoOpciones<T extends string>({ id, etiqueta, ayuda, error, valor, opciones, onCambio }: OpcionesProps<T>) {
  return (
    <fieldset className="campo" aria-describedby={describe(id, ayuda, error)}>
      <legend>{etiqueta}</legend>
      <div className="opciones">
        {opciones.map(([v, texto], i) => (
          <label key={v} className="radio">
            <input
              id={i === 0 ? id : undefined}
              type="radio"
              name={id}
              value={v}
              checked={valor === v}
              onChange={() => onCambio(v)}
            />
            <span>{texto}</span>
          </label>
        ))}
      </div>
      {ayuda && (
        <p id={`${id}-ayuda`} className="ayuda">
          {ayuda}
        </p>
      )}
      <MensajeError id={id} error={error} />
    </fieldset>
  );
}
