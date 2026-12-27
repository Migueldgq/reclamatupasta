import { ChipEstado } from "./Previa";
import { euros } from "./formato";
import { Huecos } from "./Huecos";
import { Revelar } from "./Revelar";
import type { Vista } from "./vista";

/** Los tres pasos con trozos reales del producto, todos del mismo caso. */
export function Como({ texto, vista: v }: { texto: string; vista: Vista }) {
  const peticion = v.parrafos.find((p) => p.startsWith("Por todo ello"));
  return (
    <section className="bloque" aria-labelledby="como">
      <h2 id="como" className="titulo-2">
        Cómo funciona
      </h2>
      <ol className="como">
        <li>
          <div>
            <h3>Lo cuentas a tu manera</h3>
            <p>Una frase vale. Saco de ahí los datos del vuelo y te pregunto solo lo que falte.</p>
          </div>
          <Revelar>
            <blockquote className="como-frase">{texto}</blockquote>
          </Revelar>
        </li>
        <li>
          <div>
            <h3>Ves si te corresponde y cuánto</h3>
            <p>Las reglas del Reglamento europeo 261/2004, aplicadas a tu caso. Si la respuesta es no, también te lo digo.</p>
          </div>
          <Revelar className="como-importe">
            <ChipEstado estado={v.estado} />
            {v.importe !== undefined && <p className="como-cifra">{euros(v.importe)}</p>}
            <p className="como-motivo">{v.nota}</p>
          </Revelar>
        </li>
        <li>
          <div>
            <h3>Te llevas la carta y a quién enviarla</h3>
            <p>En PDF o para copiar, con el siguiente paso si la aerolínea no contesta. La envías tú.</p>
          </div>
          <Revelar className="como-carta">
            <p className="previa-asunto">
              <Huecos texto={v.asunto} />
            </p>
            {peticion && (
              <p>
                <Huecos texto={peticion} />
              </p>
            )}
            <p className="como-envio">
              <span>1. Página de reclamaciones de Iberia</span>
              <span>2. Si no responde en un mes, AESA</span>
            </p>
          </Revelar>
        </li>
      </ol>
    </section>
  );
}
