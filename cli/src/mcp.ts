import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { INSTRUCCIONES, registrarHerramientas, SERVIDOR } from "../../src/core/herramientas.ts";

/** Sirve las herramientas por stdio. En este modo stdout es solo para el protocolo. */
export function servirMcp(): void {
  serveStdio(() => {
    const server = new McpServer(SERVIDOR, { instructions: INSTRUCCIONES });
    registrarHerramientas(server);
    return server;
  });
}
