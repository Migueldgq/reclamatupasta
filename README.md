<a href="https://reclamatupasta.miguelddev.com"><img src="src/app/icon.svg" width="96" height="96" alt="Logo de Reclama tu pasta"></a>

# Reclama tu pasta

¿Tu vuelo llegó tarde, lo cancelaron o no te dejaron embarcar? Cuenta qué pasó y la app calcula si te corresponde
una compensación, de cuánto, y te escribe la reclamación.

**Web:** https://reclamatupasta.miguelddev.com

> Información orientativa, no es asesoramiento jurídico.

## Tres formas de usarlo

- **Web.** Sin cuenta. Los datos de tu caso no salen del navegador.
- **Terminal.** El cálculo se hace en tu ordenador, sin enviar tu caso a ningún sitio.

  ```sh
  npx https://reclamatupasta.miguelddev.com/cli.tgz "Mi vuelo Madrid–Roma de Ryanair llegó 4 h tarde el 3 de noviembre"
  ```

- **Tu agente (MCP).** Añade `https://reclamatupasta.miguelddev.com/api/mcp` como servidor. Los datos pasan por tu agente y
  por nuestro servidor, que no los guarda. Para que no pasen por nuestro servidor, usa la orden `mcp` de la
  [CLI](cli/README.md).

## Cómo se calcula

Sin IA: reglas fijas y con tests en [`src/core/reglas.ts`](src/core/reglas.ts), según el
[Reglamento (CE) 261/2004](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32004R0261) y la jurisprudencia
que cita la carta. La reforma aprobada en 2026 se aplica desde el 23 de octubre de 2027 y todavía no está incluida.

Los aeropuertos salen de [OurAirports](https://ourairports.com/data/) (dominio público).

## Desarrollo

Requiere Node.js 22.18 o posterior.

```sh
npm install
npm run dev        # web en http://localhost:3000
npm test           # reglas, parser, carta, MCP y CLI
cd cli && npm run tarball   # regenera public/cli.tgz; hazlo tras cambiar src/core o cli
```

Proyecto independiente, sin relación con las aerolíneas ni con AESA. La CLI tiene licencia [MIT](cli/LICENSE).
