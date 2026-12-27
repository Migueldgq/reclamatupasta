"use client";

import { useEffect, useRef, useState } from "react";
import { IconoCopiar, IconoHecho } from "./iconos";

type Props = { texto: () => string; etiqueta: string; clase?: string };

export function Copiar({ texto, etiqueta, clase = "boton boton-2" }: Props) {
  const [estado, setEstado] = useState<"" | "ok" | "fallo">("");
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reloj.current), []);

  async function copiar() {
    let ok = true;
    try {
      await navigator.clipboard.writeText(texto());
    } catch {
      ok = false;
    }
    setEstado(ok ? "ok" : "fallo");
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setEstado(""), 2500);
  }

  return (
    <span className="copiar">
      <button type="button" className={clase} onClick={copiar}>
        {estado === "ok" ? <IconoHecho /> : <IconoCopiar />}
        {etiqueta}
      </button>
      <span role="status" className="aviso-copia" data-visible={estado !== ""}>
        {estado === "ok" ? "Copiado" : estado === "fallo" ? "No se ha podido copiar" : ""}
      </span>
    </span>
  );
}
