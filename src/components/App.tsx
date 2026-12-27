"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Caso } from "@/core/reglas";
import { Carta, type Personales } from "./Carta";
import { Datos } from "./Datos";
import { fechaDeHoy } from "./formato";
import { aCaso, desdeInterpretacion, VACIO, type Formulario } from "./formulario";
import { IconoAtras, IconoAviso, IconoFuera, Marca } from "./iconos";
import { Inicio } from "./Inicio";
import { cargarNucleo, type Nucleo } from "./nucleo";
import { Resultado, type Calculado } from "./Resultado";
import type { Vista } from "./vista";

type Paso = "inicio" | "datos" | "resultado" | "carta";
const PASOS: [Paso, string][] = [
  ["datos", "Datos"],
  ["resultado", "Resultado"],
  ["carta", "Carta"],
];

type Sesion = { nucleo: Nucleo; hoy: string; relato: string; entendido: boolean };
type Veredicto = { caso: Caso; resultado: Calculado };

export function App({ ejemplo, children }: { ejemplo: Vista; children: ReactNode }) {
  const [pedido, setPedido] = useState<Paso>("inicio");
  const [texto, setTexto] = useState("");
  const [sesion, setSesion] = useState<Sesion>();
  const [formulario, setFormulario] = useState<Formulario>(VACIO);
  const [veredicto, setVeredicto] = useState<Veredicto>();
  const [personales, setPersonales] = useState<Personales>({});
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const conImporte = veredicto && veredicto.resultado.estado !== "sin_derecho";
  // Tras recargar, el historial puede pedir un paso cuyos datos ya no existen.
  const disponible: Record<Paso, boolean> = {
    inicio: true,
    datos: Boolean(sesion),
    resultado: Boolean(sesion && veredicto),
    carta: Boolean(sesion && conImporte),
  };
  const paso: Paso = disponible[pedido] ? pedido : disponible.datos ? "datos" : "inicio";

  /** El historial solo guarda el nombre del paso: ni la URL ni el estado llevan datos del caso. */
  function ir(p: Paso) {
    setError("");
    setPedido(p);
    window.history.pushState({ paso: p }, "");
  }

  useEffect(() => {
    const volver = (e: PopStateEvent) => setPedido((e.state?.paso as Paso) ?? "inicio");
    window.addEventListener("popstate", volver);
    return () => window.removeEventListener("popstate", volver);
  }, []);

  const anterior = useRef(paso);
  useEffect(() => {
    if (anterior.current === paso) return;
    anterior.current = paso;
    window.scrollTo(0, 0);
    document.getElementById("titulo-paso")?.focus({ preventScroll: true });
  }, [paso]);

  async function empezar(relato: string) {
    if (cargando) return;
    setCargando(true);
    setError("");
    try {
      const nucleo = await cargarNucleo();
      const hoy = fechaDeHoy();
      const leido = relato ? nucleo.interpretar(relato, hoy) : undefined;
      const entendido = Boolean(leido && (Object.keys(leido.caso).length || leido.aerolinea || leido.vuelo));
      setSesion({ nucleo, hoy, relato, entendido });
      setFormulario(leido ? desdeInterpretacion(leido) : VACIO);
      setPersonales((p) => ({ ...p, vuelo: leido?.vuelo, localizador: undefined }));
      setVeredicto(undefined);
      ir("datos");
    } catch {
      setError("No he podido cargar las reglas. Comprueba la conexión e inténtalo otra vez.");
    } finally {
      setCargando(false);
    }
  }

  function calcular(f: Formulario) {
    if (!sesion) return;
    const caso = aCaso(f, sesion.nucleo);
    const resultado = sesion.nucleo.evaluar(caso, sesion.hoy);
    if (resultado.estado === "error" || resultado.estado === "faltan_datos") {
      setError(resultado.motivo);
      return;
    }
    setVeredicto({ caso, resultado });
    ir("resultado");
  }

  function otro() {
    setTexto("");
    ir("inicio");
  }

  const directorio = sesion?.nucleo.buscarAerolinea(formulario.aerolinea);
  const indice = PASOS.findIndex(([p]) => p === paso);

  return (
    <>
      <header className="cabecera">
        {paso === "inicio" ? (
          <>
            <span className="marca">
              <Marca /> Reclama tu pasta
            </span>
            <nav aria-label="Enlaces" className="enlaces">
              <a className="enlace enlace-agente" href="#agente">
                Úsalo desde tu agente
              </a>
              <a
                className="enlace"
                href="https://github.com/Migueldgq/reclamatupasta"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
                <IconoFuera />
              </a>
            </nav>
          </>
        ) : (
          <>
            <button type="button" className="marca" onClick={() => ir("inicio")}>
              <Marca /> Reclama tu pasta
            </button>
            <nav aria-label="Pasos">
              <ol className="migas">
                {PASOS.map(([p, nombre], i) => (
                  <li key={p}>
                    {i < indice ? (
                      <button type="button" onClick={() => ir(p)}>
                        {nombre}
                      </button>
                    ) : (
                      <span aria-current={i === indice ? "step" : undefined}>{nombre}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          </>
        )}
      </header>
      <main key={paso} className="principal">
        {paso !== "inicio" && (
          <button type="button" className="volver" onClick={() => ir(indice === 0 ? "inicio" : PASOS[indice - 1][0])}>
            <IconoAtras /> Volver
          </button>
        )}
        {paso === "inicio" && (
          <Inicio
            texto={texto}
            onTexto={setTexto}
            ejemplo={ejemplo}
            cargando={cargando}
            error={error}
            onAMano={() => empezar("")}
            onEnviar={(t) =>
              t.trim() ? empezar(t.trim()) : setError("Escribe qué pasó o prueba con uno de los ejemplos.")
            }
          >
            {children}
          </Inicio>
        )}
        {paso === "datos" && sesion && (
          <>
            <Datos
              nucleo={sesion.nucleo}
              hoy={sesion.hoy}
              relato={sesion.relato}
              entendido={sesion.entendido}
              valor={formulario}
              onCambio={(f) => {
                setFormulario(f);
                setVeredicto(undefined);
                setError("");
              }}
              onEnviar={calcular}
            />
            <div role="alert">
              {error && (
                <p className="error">
                  <IconoAviso />
                  {error}
                </p>
              )}
            </div>
          </>
        )}
        {paso === "resultado" && sesion && veredicto && (
          <Resultado
            nucleo={sesion.nucleo}
            {...veredicto}
            aerolinea={directorio}
            onCarta={() => ir("carta")}
            onCambiar={() => ir("datos")}
            onOtro={otro}
          />
        )}
        {paso === "carta" && sesion && veredicto && veredicto.resultado.estado !== "sin_derecho" && (
          <Carta
            nucleo={sesion.nucleo}
            hoy={sesion.hoy}
            datos={{ caso: veredicto.caso, resultado: veredicto.resultado, aerolinea: formulario.aerolinea.trim() }}
            directorio={directorio}
            personales={personales}
            onPersonales={setPersonales}
          />
        )}
      </main>
    </>
  );
}
