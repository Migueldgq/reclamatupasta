const FUENTES = [
  ["Reglamento (CE) 261/2004", "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32004R0261"],
  ["AESA, derechos de los pasajeros", "https://www.seguridadaerea.gob.es/es/ambitos/derechos-de-los-pasajeros"],
  ["OurAirports, aeropuertos", "https://ourairports.com/data/"],
];

export function Pie() {
  return (
    <footer className="pie">
      <p>
        <strong>Información orientativa, no es asesoramiento jurídico.</strong>
      </p>
      <p>
        Fuentes:{" "}
        {FUENTES.map(([nombre, url], i) => (
          <span key={url}>
            {i > 0 && " · "}
            <a className="enlace" href={url} target="_blank" rel="noreferrer">
              {nombre}
            </a>
          </span>
        ))}
      </p>
    </footer>
  );
}
