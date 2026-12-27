import { Direccion } from "./Direccion";

export function Agente() {
  return (
    <section className="bloque agente" aria-labelledby="agente">
      <div>
        <h2 id="agente" className="titulo-2">
          Úsalo desde tu agente o tu terminal
        </h2>
        <p className="texto-2">
          En la terminal, <code>npx</code> descarga el programa y el cálculo se hace en tu ordenador, sin enviar los
          datos de tu caso.
        </p>
        <Direccion antes="npx " ruta="/cli.tgz" etiqueta="Copiar orden" />
        <p className="texto-2">
          Si usas un asistente compatible con MCP, añade esta dirección como servidor y pídele que mire tu vuelo.
        </p>
        <Direccion ruta="/api/mcp" etiqueta="Copiar dirección" />
        <p className="nota">
          Por MCP los datos del vuelo pasan por tu agente y por nuestro servidor, que no los guarda.
        </p>
      </div>
      {/* Salida real de la orden, recortada donde pone […]. */}
      <figure className="terminal">
        <pre tabIndex={0} aria-label="Ejemplo de salida en la terminal">
          <b>{"$ reclamatupasta \"Mi vuelo Madrid–Roma de Iberia\n  llegó 4 h tarde el 3 de noviembre\"\n"}</b>
          {`
  He entendido
  Qué pasó      Llegó con retraso
  Origen        Madrid (MAD)
  Destino final Roma (FCO)
  Retraso       4 h al llegar
  [...]

`}
          <b>{"  Te corresponden 250 € por pasajero\n\n"}</b>
          <span className="terminal-cifra" aria-hidden="true">{`  ▀▀█ █▀▀ █▀█  █▀▀
  █▀▀ ▀▀█ █ █ ▀█▀▀
  ▀▀▀ ▀▀▀ ▀▀▀  ▀▀▀`}</span>
          {`
  Siguientes pasos
  1. Reclama primero a Iberia
  2. Espera un mes
  3. Si no responde o la rechaza, reclama ante AESA
  [...]`}
        </pre>
      </figure>
    </section>
  );
}
