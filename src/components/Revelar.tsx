"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Marca su contenido con `data-ver`: "espera" si al cargar queda por debajo de la pantalla
 * y "ya" cuando asoma. Sin JavaScript no hay marca y todo se ve desde el principio.
 */
export function Revelar({ className, children }: { className?: string; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caja.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.ver = "espera";
    const o = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.ver = "ya";
        o.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    o.observe(el);
    return () => {
      o.disconnect();
      delete el.dataset.ver;
    };
  }, []);
  return (
    <div ref={caja} className={className}>
      {children}
    </div>
  );
}
