"use client";

import { useSyncExternalStore } from "react";
import { Copiar } from "./Copiar";

const sinCambios = () => () => {};

/** Dirección de este mismo sitio, con botón de copiar. */
export function Direccion({ antes = "", ruta, etiqueta }: { antes?: string; ruta: string; etiqueta: string }) {
  const origen = useSyncExternalStore(sinCambios, () => window.location.origin, () => "");
  const texto = `${antes}${origen}${ruta}`;
  return (
    <div className="direccion">
      <code>{texto}</code>
      <Copiar texto={() => texto} etiqueta={etiqueta} />
    </div>
  );
}
