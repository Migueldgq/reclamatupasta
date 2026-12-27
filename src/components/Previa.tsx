import { euros } from "./formato";
import { Huecos } from "./Huecos";
import { IconoAviso, IconoDuda, IconoHecho, IconoNo } from "./iconos";
import { Tablero } from "./Tablero";
import type { Vista } from "./vista";

const CHIP = {
  incompleto: { clase: "chip", Icono: IconoAviso, texto: "Faltan datos" },
  condicional: { clase: "chip", Icono: IconoAviso, texto: "Falta un dato" },
  con_derecho: { clase: "chip chip-si", Icono: IconoHecho, texto: "Tienes derecho" },
  dudoso: { clase: "chip", Icono: IconoDuda, texto: "Puede que no" },
  sin_derecho: { clase: "chip", Icono: IconoNo, texto: "No te corresponde" },
};

export function ChipEstado({ estado }: { estado: Vista["estado"] }) {
  const { clase, Icono, texto } = CHIP[estado];
  return (
    <span className={clase}>
      <Icono />
      {texto}
    </span>
  );
}

/**
 * Hoja de muestra de la portada. Va oculta a los lectores de pantalla: cambia con cada
 * pausa al escribir, y todo lo que enseña se lee después en los pasos de verdad.
 */
export function Previa({ vista: v, ejemplo }: { vista: Vista; ejemplo: boolean }) {
  // La ruta y el importe ya están arriba: de la carta se enseña lo que añade, no su asunto ni sus datos.
  const carta = v.importe === undefined ? v.parrafos : v.parrafos.filter((p) => !p.startsWith("Datos del vuelo"));
  return (
    <div className="previa" aria-hidden="true">
      <Tablero vista={v} />
      <div className="previa-cabeza">
        <span>{ejemplo ? "Ejemplo" : "Tu caso"}</span>
        <ChipEstado estado={v.estado} />
      </div>
      <div className="previa-importe">
        {v.importe !== undefined && (
          <p key={`${v.importe}${v.estado}`} className="previa-cifra" data-firme={v.estado === "con_derecho"}>
            {v.estado === "condicional" && <span>Hasta </span>}
            {v.estado === "dudoso" && <span>Quizá </span>}
            <strong>{euros(v.importe)}</strong>
            <span> por persona</span>
          </p>
        )}
        <p className="previa-nota">{v.nota}</p>
      </div>
      <div className="previa-carta">
        {carta.map((p, i) => (
          <p key={i}>
            <Huecos texto={p} />
          </p>
        ))}
      </div>
    </div>
  );
}
