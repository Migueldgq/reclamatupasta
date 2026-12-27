import { createMcpHandler } from "mcp-handler";
import { INSTRUCCIONES, registrarHerramientas, SERVIDOR } from "../../../core/herramientas.ts";

// Los datos del pasajero no se guardan ni se registran: sin verboseLogs, onEvent ni telemetría.
const handler = createMcpHandler(registrarHerramientas, {
  serverInfo: SERVIDOR,
  instructions: INSTRUCCIONES,
  telemetry: false,
});

export { handler as GET, handler as POST };
