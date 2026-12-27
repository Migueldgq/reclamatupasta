import { Fragment } from "react";

export const HUECO = /(\[[^\]\n]+\])/;

/** Texto de la carta con los huecos por rellenar marcados. */
export function Huecos({ texto }: { texto: string }) {
  return texto
    .replaceAll(" €", "\u00a0€")
    .split(HUECO)
    .map((t, i) => <Fragment key={i}>{i % 2 ? <mark>{t}</mark> : t}</Fragment>);
}
