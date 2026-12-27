"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { EJEMPLOS } from "./ejemplos";
import { fechaDeHoy } from "./formato";
import { IconoAviso, IconoCandado, IconoFlecha } from "./iconos";
import { cargarNucleo, precargarNucleo } from "./nucleo";
import { Previa } from "./Previa";
import { previsualizar, type Vista } from "./vista";

type Props = {
  texto: string;
  onTexto: (t: string) => void;
  onEnviar: (texto: string) => void;
  onAMano: () => void;
  cargando: boolean;
  error: string;
  /** Vista del primer ejemplo, calculada en el servidor con las mismas reglas. */
  ejemplo: Vista;
  children: ReactNode;
};

export function Inicio({ texto, onTexto, onEnviar, onAMano, cargando, error, ejemplo, children }: Props) {
  const [vista, setVista] = useState<Vista>();
  const campo = useRef<HTMLTextAreaElement>(null);
  const escrito = texto.trim();

  useEffect(() => {
    let vigente = true;
    const reloj = setTimeout(() => {
      if (!escrito) return setVista(undefined);
      cargarNucleo().then(
        (nucleo) => vigente && setVista(previsualizar(escrito, fechaDeHoy(), nucleo)),
        () => {}, // Sin reglas no hay vista previa; el error se cuenta al pulsar el botón.
      );
    }, 250);
    return () => {
      vigente = false;
      clearTimeout(reloj);
    };
  }, [escrito]);

  function tecla(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <>
      <section className="portada">
        <div className="portada-texto">
          <h1 id="titulo-paso" tabIndex={-1} className="titulo-portada">
            ¿Vuelo tarde o cancelado? Reclama tu pasta.
          </h1>
          <p className="entradilla">
            <strong>Hasta 600&nbsp;€ por persona</strong> si llegaste 3 horas tarde o más, te cancelaron con menos de
            14 días de aviso o no te dejaron embarcar. Depende de la distancia y de la causa.
          </p>
          {/* Los campos no llevan `name`: si se envía antes de hidratar, nada acaba en la URL. */}
          <form
            className="relato"
            onSubmit={(e) => {
              e.preventDefault();
              onEnviar(texto);
            }}
          >
            <label htmlFor="relato">Cuéntame qué te ha pasado</label>
            <div className="relato-caja">
              <textarea
                id="relato"
                ref={campo}
                rows={2}
                value={texto}
                placeholder="Ruta, aerolínea, fecha y qué ocurrió"
                enterKeyHint="go"
                aria-describedby={error ? "relato-error relato-privado" : "relato-privado"}
                aria-invalid={error ? true : undefined}
                onChange={(e) => onTexto(e.target.value)}
                onFocus={precargarNucleo}
                onKeyDown={tecla}
              />
              <div className="relato-pie">
                <button type="submit" className="boton" aria-disabled={cargando} onPointerEnter={precargarNucleo}>
                  {cargando ? "Leyendo…" : "Ver mi caso"}
                  <IconoFlecha />
                </button>
                <button type="button" className="boton-texto" onClick={onAMano} onPointerEnter={precargarNucleo}>
                  Prefiero rellenarlo a mano
                </button>
              </div>
            </div>
            <div role="alert">
              {error && (
                <p id="relato-error" className="error">
                  <IconoAviso />
                  {error}
                </p>
              )}
            </div>
          </form>
          <div className="ejemplos">
            <p id="ejemplos">Prueba con</p>
            <ul aria-labelledby="ejemplos">
              {EJEMPLOS.map((ej) => (
                <li key={ej.corto}>
                  <button
                    type="button"
                    className="ejemplo"
                    onPointerEnter={precargarNucleo}
                    onClick={() => {
                      onTexto(ej.texto);
                      campo.current?.focus({ preventScroll: true });
                    }}
                  >
                    {ej.corto}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p id="relato-privado" className="privado">
            <IconoCandado />
            Todo se calcula en tu navegador. Lo que escribes aquí no se envía ni se guarda.
          </p>
        </div>
        <Previa vista={(escrito && vista) || ejemplo} ejemplo={!escrito || !vista} />
      </section>
      {children}
    </>
  );
}
