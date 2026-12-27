"use client";

import { useMemo, useState } from "react";
import type { Causa } from "@/core/reglas";
import { buscarPorTexto, ciudadDe, detalleDe } from "./aeropuertosEs";
import { CampoDuracion, CampoOpciones, CampoTexto } from "./Campo";
import { Combo, type Opcion } from "./Combo";
import { normalizar } from "./formato";
import {
  preguntaAlternativa,
  preguntaCausa,
  preguntaLicencia,
  validar,
  type Campo,
  type Errores,
  type Formulario,
} from "./formulario";
import { IconoFlecha } from "./iconos";
import type { Nucleo } from "./nucleo";

const CAUSAS: [Causa, string][] = [
  ["desconocida", "No lo sé o no me lo dijeron"],
  ["tecnica", "Avería o problema técnico"],
  ["huelga_propia", "Huelga del personal de la aerolínea"],
  ["huelga_ajena", "Huelga ajena a la aerolínea"],
  ["meteorologia", "Mal tiempo"],
  ["control_aereo", "Control aéreo"],
  ["seguridad", "Riesgo de seguridad"],
];

const SI_NO: ["si" | "no", string][] = [
  ["si", "Sí"],
  ["no", "No"],
];

const siNo = (v: boolean | undefined) => (v === undefined ? "" : v ? "si" : "no");

/** Orden visual de los campos, para llevar el foco al primer error. */
const ORDEN: Campo[] = [
  "tipo", "origen", "destino", "fecha", "aerolinea", "aerolineaUE", "retrasoH", "avisoDias",
  "voluntario", "alternativa", "antesH", "despuesH", "causa",
];

type Props = {
  nucleo: Nucleo;
  hoy: string;
  relato: string;
  entendido: boolean;
  valor: Formulario;
  onCambio: (f: Formulario) => void;
  onEnviar: (f: Formulario) => void;
};

function Aeropuerto({
  id, etiqueta, iata, error, nucleo, onIata,
}: {
  id: "origen" | "destino"; etiqueta: string; iata: string; error?: string; nucleo: Nucleo; onIata: (iata: string) => void;
}) {
  const todos = useMemo(() => nucleo.todosLosAeropuertos(), [nucleo]);
  const [texto, setTexto] = useState(() => {
    const a = nucleo.buscarAeropuerto(iata);
    return a ? `${ciudadDe(a)} (${a.iata})` : "";
  });
  const opciones = useMemo(
    () =>
      buscarPorTexto(iata || texto, todos).map((a) => ({
        id: a.iata,
        principal: ciudadDe(a),
        detalle: detalleDe(a),
        codigo: a.iata,
      })),
    [texto, iata, todos],
  );
  return (
    <Combo
      id={id}
      etiqueta={etiqueta}
      texto={texto}
      opciones={opciones}
      placeholder="Ciudad o código"
      error={error}
      sinResultados="No encuentro ese aeropuerto. Prueba con su código de tres letras."
      onTexto={(t) => {
        setTexto(t);
        onIata("");
      }}
      onElegir={(o) => {
        setTexto(`${o.principal} (${o.id})`);
        onIata(o.id);
      }}
    />
  );
}

export function Datos({ nucleo, hoy, relato, entendido, valor: f, onCambio, onEnviar }: Props) {
  const [errores, setErrores] = useState<Errores>({});

  function poner(cambio: Partial<Formulario>) {
    onCambio({ ...f, ...cambio });
    const tocados = Object.keys(cambio) as Campo[];
    if (tocados.some((c) => errores[c])) {
      const resto = { ...errores };
      for (const c of tocados) delete resto[c];
      setErrores(resto);
    }
  }

  const aerolineas = useMemo<Opcion[]>(() => {
    const t = normalizar(f.aerolinea);
    return nucleo.AEROLINEAS.filter(
      (a) => a.iata.toLowerCase() === t || [a.nombre, ...a.alias].some((n) => normalizar(n).startsWith(t)),
    )
      .slice(0, 8)
      .map((a) => ({ id: a.iata, principal: a.nombre, codigo: a.iata }));
  }, [f.aerolinea, nucleo]);

  function enviar() {
    const e = validar(f, nucleo, hoy);
    setErrores(e);
    const primero = ORDEN.find((c) => e[c]);
    if (primero) document.getElementById(primero)?.focus();
    else onEnviar(f);
  }

  const cancelado = f.tipo === "cancelacion";

  return (
    <section className="paso" aria-labelledby="titulo-paso">
      <h1 id="titulo-paso" tabIndex={-1} className="titulo-1">
        {entendido ? "Revisa los datos" : "Datos del vuelo"}
      </h1>
      {entendido ? (
        <p className="texto-2">
          He rellenado lo que he entendido de «{relato}». Corrige lo que no cuadre y completa lo que falte.
        </p>
      ) : (
        <p className="texto-2">
          {relato
            ? "No he sacado los datos del vuelo de lo que has escrito. Rellénalos aquí, son pocos."
            : "Solo pregunto lo que cambia el resultado."}
        </p>
      )}
      <form
        className="formulario"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          enviar();
        }}
      >
        <CampoOpciones
          id="tipo"
          etiqueta="¿Qué pasó?"
          valor={f.tipo}
          error={errores.tipo}
          opciones={[
            ["retraso", "Llegó tarde"],
            ["cancelacion", "Lo cancelaron"],
            ["denegacion", "No me dejaron embarcar"],
          ]}
          onCambio={(tipo) => poner({ tipo })}
        />
        <div className="dos">
          <Aeropuerto id="origen" etiqueta="Desde" iata={f.origen} error={errores.origen} nucleo={nucleo} onIata={(origen) => poner({ origen })} />
          <Aeropuerto id="destino" etiqueta="Hasta (destino final)" iata={f.destino} error={errores.destino} nucleo={nucleo} onIata={(destino) => poner({ destino })} />
        </div>
        <div className="dos">
          <CampoTexto
            id="fecha"
            type="date"
            etiqueta="Fecha del vuelo"
            value={f.fecha}
            max={cancelado ? undefined : hoy}
            ayuda={
              entendido && f.fecha
                ? cancelado
                  ? "Comprueba el año. Si el vuelo aún no ha salido, corrígelo."
                  : "Comprueba el año. Si no lo dijiste, he puesto el más reciente."
                : undefined
            }
            error={errores.fecha}
            onCambio={(fecha) => poner({ fecha })}
          />
          <Combo
            id="aerolinea"
            etiqueta="Aerolínea"
            texto={f.aerolinea}
            opciones={aerolineas}
            placeholder="La que operó el vuelo"
            error={errores.aerolinea}
            onTexto={(aerolinea) => poner({ aerolinea, aerolineaUE: undefined })}
            onElegir={(o) => poner({ aerolinea: o.principal, aerolineaUE: undefined })}
          />
        </div>
        {preguntaLicencia(f, nucleo, hoy) && (
          <CampoOpciones
            id="aerolineaUE"
            etiqueta={`¿${f.aerolinea.trim()} operó este vuelo con licencia de la UE?`}
            ayuda="El vuelo sale de fuera de la UE, así que depende de esto. También valen Islandia, Noruega y Suiza. Suele constar en la tarjeta de embarque como «operado por»."
            valor={siNo(f.aerolineaUE)}
            error={errores.aerolineaUE}
            opciones={SI_NO}
            onCambio={(v) => poner({ aerolineaUE: v === "si" })}
          />
        )}
        {f.tipo === "retraso" && (
          <CampoDuracion
            id="retrasoH"
            etiqueta="Retraso al llegar"
            ayuda="Al destino final, cuando se abrió la puerta del avión."
            error={errores.retrasoH}
            horas={f.retrasoH}
            minutos={f.retrasoM}
            onHoras={(retrasoH) => poner({ retrasoH })}
            onMinutos={(retrasoM) => poner({ retrasoM, retrasoH: f.retrasoH })}
          />
        )}
        {cancelado && (
          <CampoTexto
            id="avisoDias"
            etiqueta="¿Con cuántos días de antelación te avisaron?"
            ayuda="Pon 0 si fue el mismo día."
            className="entrada entrada-corta"
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            value={f.avisoDias}
            error={errores.avisoDias}
            onCambio={(avisoDias) => poner({ avisoDias })}
          />
        )}
        {f.tipo === "denegacion" && (
          <CampoOpciones
            id="voluntario"
            etiqueta="¿Cediste tu plaza voluntariamente?"
            valor={siNo(f.voluntario)}
            error={errores.voluntario}
            opciones={SI_NO}
            onCambio={(v) => poner({ voluntario: v === "si" })}
          />
        )}
        {preguntaAlternativa(f) && (
          <CampoOpciones
            id="alternativa"
            etiqueta="¿La aerolínea te ofreció otro vuelo?"
            valor={f.alternativa}
            error={errores.alternativa}
            opciones={SI_NO}
            onCambio={(alternativa) => poner({ alternativa })}
          />
        )}
        {preguntaAlternativa(f) && f.alternativa === "si" && (
          <div className="dos">
            {cancelado && (
              <CampoDuracion
                id="antesH"
                etiqueta="¿Cuánto antes salía?"
                ayuda="Déjalo vacío si salía después."
                error={errores.antesH}
                horas={f.antesH}
                minutos={f.antesM}
                onHoras={(antesH) => poner({ antesH })}
                onMinutos={(antesM) => poner({ antesM, antesH: f.antesH })}
              />
            )}
            <CampoDuracion
              id="despuesH"
              etiqueta="¿Cuánto más tarde llegaba?"
              ayuda="Respecto a la llegada original."
              error={errores.despuesH}
              horas={f.despuesH}
              minutos={f.despuesM}
              onHoras={(despuesH) => poner({ despuesH })}
              onMinutos={(despuesM) => poner({ despuesM, despuesH: f.despuesH })}
            />
          </div>
        )}
        {preguntaCausa(f) && (
          <div className="campo">
            <label htmlFor="causa">¿Qué motivo te dieron?</label>
            <select
              id="causa"
              className="entrada"
              value={f.causa}
              onChange={(e) => poner({ causa: e.target.value as Causa })}
            >
              {CAUSAS.map(([v, texto]) => (
                <option key={v} value={v}>
                  {texto}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="acciones">
          <button type="submit" className="boton">
            Calcular
            <IconoFlecha />
          </button>
        </div>
      </form>
    </section>
  );
}
