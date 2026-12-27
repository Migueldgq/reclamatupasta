# reclamatupasta

Calcula cuánto te deben por un vuelo retrasado, cancelado o en el que no te dejaron embarcar (Reglamento CE 261/2004), te dice los siguientes pasos y escribe la reclamación. Funciona en la terminal, en scripts y como servidor MCP para tu agente.

**Información orientativa, no es asesoramiento jurídico.**

## Instalación

No hace falta instalar nada: `npx` lo descarga y lo ejecuta. Necesita Node 20 o posterior.

```bash
npx https://reclamatupasta.miguelddev.com/cli.tgz
```

La dirección funcionará cuando la web esté publicada.

## Comandos

| Comando | Qué hace |
|---|---|
| `reclamatupasta` | Te guía con preguntas. Sin terminal, muestra la ayuda. |
| `reclamatupasta "qué te ha pasado"` | Parte de tu texto y pregunta lo que falte. |
| `reclamatupasta --json "qué te ha pasado"` | No pregunta nada: escribe un documento JSON en stdout. |
| `reclamatupasta mcp` | Servidor MCP por stdio. |
| `reclamatupasta --help` | Ayuda. |

El modo guiado puede guardar la carta en un `.txt` con el nombre que elijas. Nunca sobrescribe un archivo. Los colores se quitan con `NO_COLOR=1`.

### Códigos de salida

| Código | Significado |
|---|---|
| `0` | Calculado, con o sin derecho a compensación. |
| `1` | Error, o cancelado. Con `--json`, stderr lleva `{"error":{"message":"..."}}` y stdout queda vacío. |
| `2` | Faltan datos (solo con `--json`). stdout lleva `estado: "faltan_datos"` y la lista `campos`. |

### Ejemplo con JSON

```bash
npx https://reclamatupasta.miguelddev.com/cli.tgz --json "Mi vuelo Madrid–Roma de Iberia llegó 4 h tarde el 3 de noviembre de 2026"
```

```json
{
  "estado": "con_derecho",
  "importe": 250,
  "importeCompleto": 250,
  "motivo": "Llegaste a tu destino con 3 horas o más de retraso.",
  "distanciaKm": 1331,
  "organismo": {
    "tipo": "aesa",
    "pais": "ES"
  },
  "porConfirmar": [
    "Qué causa alegó la aerolínea."
  ],
  "siguientesPasos": [
    {
      "titulo": "Reclama primero a Iberia",
      "detalle": "Envía la carta por su página oficial, junto con el billete o la tarjeta de embarque. Hazlo antes del 3 de noviembre de 2031: AESA pide reclamar a la aerolínea antes de que pasen cinco años. Guarda una copia y el justificante con la fecha de envío.",
      "url": "https://www.iberia.com/es/reclamaciones-justificantes/"
    },
    {
      "titulo": "Espera un mes",
      "detalle": "La aerolínea tiene un mes para contestar. Si alega circunstancias extraordinarias, pídele las pruebas: le toca a ella demostrarlas."
    },
    {
      "titulo": "Si no responde o la rechaza, reclama ante AESA",
      "detalle": "Es gratis. Tienes un año desde que reclamaste a la aerolínea. La decisión obliga a la aerolínea, pero no a ti. No vayas antes a los tribunales: cerrarías la vía de AESA.",
      "url": "https://sede.seguridadaerea.gob.es/sede-aesa/catalogo-de-procedimientos/reclamaciones-por-cancelaciones-retrasos-denegaciones-de-embarque-y-pmr"
    }
  ],
  "caso": {
    "origen": "MAD",
    "destino": "FCO",
    "tipo": "retraso",
    "fecha": "2026-11-03",
    "retrasoMin": 240,
    "aerolineaUE": true
  },
  "aerolinea": "Iberia",
  "vuelo": null,
  "aviso": "Información orientativa, no es asesoramiento jurídico."
}
```

`estado` puede ser `con_derecho`, `dudoso` (la causa alegada puede eximir a la aerolínea), `sin_derecho` o `faltan_datos`. `importe` son euros por pasajero. `porConfirmar` lista lo que no decía el texto y podría cambiar el resultado.

## Servidor MCP

```json
{
  "mcpServers": {
    "reclamatupasta": {
      "command": "npx",
      "args": ["-y", "https://reclamatupasta.miguelddev.com/cli.tgz", "mcp"]
    }
  }
}
```

- `calcular_compensacion`: estado, importe, motivo y siguientes pasos.
- `generar_reclamacion`: asunto y cuerpo de la carta. Se niega si no hay derecho a compensación. Los datos personales que falten quedan como huecos entre corchetes.

Ninguna de las dos envía nada a la aerolínea.

## Privacidad

El programa se ejecuta en tu ordenador y no se conecta a internet; solo `npx` lo hace, para descargarlo. No guarda nada, salvo la carta que le pidas. Si lo usas desde un agente, los datos que le des también pasan por el proveedor de ese agente.

## Desarrollo

La CLI usa las reglas de `../src/core`. Instala antes las dependencias con `npm install` en la raíz del repositorio.

```bash
cd cli
npm run tarball
```

Genera `dist/reclamatupasta.js`, un solo archivo sin dependencias, y lo empaqueta en `../public/cli.tgz`, que sirve la web. Repítelo cada vez que cambie `src/core` o `cli`.

## Licencia

MIT. El archivo generado incluye código de terceros: ver `LICENCIAS-TERCEROS.txt`.
