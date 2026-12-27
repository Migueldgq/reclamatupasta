"use client";

import { useState } from "react";
import type { Aerolinea, DatosCarta } from "@/core/contratos";
import { CampoTexto } from "./Campo";
import { Copiar } from "./Copiar";
import { HUECO, Huecos } from "./Huecos";
import { IconoAviso, IconoBajar, IconoFuera } from "./iconos";
import type { Nucleo } from "./nucleo";
import { descargarPdf } from "./pdf";

export type Personales = Pick<DatosCarta, "nombre" | "documento" | "email" | "localizador" | "vuelo" | "iban">;

type Props = {
  nucleo: Nucleo;
  hoy: string;
  datos: Pick<DatosCarta, "caso" | "resultado" | "aerolinea">;
  directorio?: Aerolinea;
  personales: Personales;
  onPersonales: (p: Personales) => void;
};

export function Carta({ nucleo, hoy, datos, directorio, personales, onPersonales }: Props) {
  const [pdf, setPdf] = useState<"" | "creando" | "fallo">("");
  const rellenos = Object.fromEntries(
    Object.entries(personales)
      .map(([k, v]) => [k, v?.trim()])
      .filter(([, v]) => v),
  ) as Personales;
  const carta = nucleo.redactarCarta({ ...datos, ...rellenos }, hoy);
  const huecos = Math.floor(carta.cuerpo.split(HUECO).length / 2);

  const campo = (k: keyof Personales) => ({
    id: k,
    value: personales[k] ?? "",
    onCambio: (v: string) => onPersonales({ ...personales, [k]: v }),
  });

  async function bajar() {
    if (pdf === "creando") return;
    setPdf("creando");
    try {
      await descargarPdf(carta);
      setPdf("");
    } catch {
      setPdf("fallo");
    }
  }

  return (
    <section className="paso paso-ancho" aria-labelledby="titulo-paso">
      <h1 id="titulo-paso" tabIndex={-1} className="titulo-1">
        Tu reclamación
      </h1>
      <p className="texto-2">
        Rellena lo que quieras: es opcional y no sale de tu navegador. Lo que dejes vacío queda marcado en la carta para
        que lo completes tú.
      </p>
      <div className="carta-rejilla">
        <form className="formulario" onSubmit={(e) => e.preventDefault()} aria-label="Datos para la carta">
          <CampoTexto {...campo("nombre")} etiqueta="Nombre y apellidos" autoComplete="name" />
          <CampoTexto {...campo("documento")} etiqueta="DNI, NIE o pasaporte" autoComplete="off" spellCheck={false} />
          <CampoTexto {...campo("email")} etiqueta="Correo" type="email" autoComplete="email" spellCheck={false} />
          <div className="dos">
            <CampoTexto {...campo("vuelo")} etiqueta="Número de vuelo" placeholder="IB1234" autoComplete="off" spellCheck={false} />
            <CampoTexto {...campo("localizador")} etiqueta="Localizador" placeholder="ABC123" autoComplete="off" spellCheck={false} />
          </div>
          <CampoTexto {...campo("iban")} etiqueta="IBAN para el pago" autoComplete="off" spellCheck={false} />
        </form>

        <div className="carta-lado">
          <div className="acciones acciones-carta">
            <button type="button" className="boton" onClick={bajar} aria-disabled={pdf === "creando"}>
              <IconoBajar />
              {pdf === "creando" ? "Creando PDF…" : "Descargar PDF"}
            </button>
            <Copiar etiqueta="Copiar" texto={() => `${carta.asunto}\n\n${carta.cuerpo}`} />
          </div>
          <div role="alert">
            {pdf === "fallo" && (
              <p className="error">
                <IconoAviso />
                No se ha podido crear el PDF. Inténtalo otra vez o copia el texto.
              </p>
            )}
          </div>
          <article className="hoja" aria-label="Vista previa de la carta">
            <h2>{carta.asunto}</h2>
            <p>
              <Huecos texto={carta.cuerpo} />
            </p>
          </article>
          <p className="nota">
            {huecos === 0
              ? "No queda nada por rellenar. Léela antes de enviarla."
              : `${huecos === 1 ? "Queda 1 hueco" : `Quedan ${huecos} huecos`} por rellenar, marcados entre corchetes.`}
          </p>
          <div className="destino">
            <h2 className="titulo-3">Dónde enviarla</h2>
            {directorio?.reclamaciones ? (
              <a className="enlace" href={directorio.reclamaciones} target="_blank" rel="noreferrer">
                Página de reclamaciones de {directorio.nombre}
                <IconoFuera />
              </a>
            ) : (
              <p>
                No tengo comprobada la página de reclamaciones de {datos.aerolinea}. Búscala en su web oficial y guarda
                una copia de lo que envíes.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
