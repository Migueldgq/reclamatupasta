import type { ReactNode } from "react";

function Icono({ children }: { children: ReactNode }) {
  return (
    <svg
      className="icono"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const IconoHecho = () => <Icono><path d="m4.5 10.5 3.7 3.7 7.3-8" /></Icono>;
export const IconoDuda = () => (
  <Icono>
    <path d="M7.2 7.4a2.9 2.9 0 1 1 4.3 2.5c-1 .6-1.5 1.1-1.5 2.1" />
    <path d="M10 15.2v.1" />
  </Icono>
);
export const IconoNo = () => <Icono><path d="m5.5 5.5 9 9m0-9-9 9" /></Icono>;
export const IconoAviso = () => (
  <Icono>
    <circle cx="10" cy="10" r="7.2" />
    <path d="M10 6.4v4.4m0 2.7v.1" />
  </Icono>
);
export const IconoFlecha = () => <Icono><path d="M4 10h12m-4.5-4.5L16 10l-4.5 4.5" /></Icono>;
export const IconoAtras = () => <Icono><path d="M16 10H4m4.5-4.5L4 10l4.5 4.5" /></Icono>;
export const IconoCopiar = () => (
  <Icono>
    <rect x="7" y="7" width="9.5" height="9.5" rx="2" />
    <path d="M13 7V5.5a2 2 0 0 0-2-2H5.5a2 2 0 0 0-2 2V11a2 2 0 0 0 2 2H7" />
  </Icono>
);
export const IconoBajar = () => <Icono><path d="M10 3.5v9m-3.8-3.6L10 12.7l3.8-3.8M4 16.5h12" /></Icono>;
export const IconoFuera = () => <Icono><path d="M8 5H5v10h10v-3M11.5 4.5h4v4M15.2 4.8 9.5 10.5" /></Icono>;
export const IconoCandado = () => (
  <Icono>
    <rect x="4.5" y="9" width="11" height="7.5" rx="2" />
    <path d="M7 9V6.8a3 3 0 0 1 6 0V9" />
  </Icono>
);

export function Marca() {
  return (
    <svg className="marca-dibujo" viewBox="0 0 28 18" fill="none" aria-hidden="true">
      <path d="M4 14a10.4 10.4 0 0 1 20 0" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="4" cy="14" r="3" fill="currentColor" />
      <circle cx="24" cy="14" r="3" fill="var(--acento)" />
    </svg>
  );
}
