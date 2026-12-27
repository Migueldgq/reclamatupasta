import { Agente } from "@/components/Agente";
import { App } from "@/components/App";
import { Como } from "@/components/Como";
import { EJEMPLOS } from "@/components/ejemplos";
import { Pie } from "@/components/Pie";
import { Tramos } from "@/components/Tramos";
import { previsualizar } from "@/components/vista";
import { buscarAeropuerto } from "@/core/aeropuertos";
import { redactarCarta } from "@/core/carta";
import { interpretar } from "@/core/interpretar";
import { evaluar } from "@/core/reglas";

/** Fecha fija para las muestras: la página es estática y no depende del día en que se genera. */
const HOY = "2026-12-27";
const core = { interpretar, evaluar, redactarCarta, buscarAeropuerto };

export default function Home() {
  const [ryanair, , iberia] = EJEMPLOS;
  return (
    <>
      <App ejemplo={previsualizar(ryanair.texto, HOY, core)}>
        <Como texto={iberia.texto} vista={previsualizar(iberia.texto, HOY, core)} />
        <Tramos />
        <Agente />
      </App>
      <Pie />
    </>
  );
}
