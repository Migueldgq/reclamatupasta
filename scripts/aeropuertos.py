"""Genera src/core/aeropuertos.json desde airports.csv de OurAirports (dominio público).
Uso: python3 scripts/aeropuertos.py airports.csv"""
import csv, json, sys
from pathlib import Path

filas = {}
with open(sys.argv[1], encoding="utf-8") as f:
    for r in csv.DictReader(f):
        iata = r["iata_code"].strip()
        # ECN está en el norte de Chipre, donde no se aplica el Derecho de la UE.
        if len(iata) != 3 or r["scheduled_service"] != "yes" or iata == "ECN":
            continue
        if r["type"] not in ("large_airport", "medium_airport", "small_airport"):
            continue
        filas[iata] = [r["municipality"] or r["name"], r["name"], r["iso_country"],
                       round(float(r["latitude_deg"]), 4), round(float(r["longitude_deg"]), 4)]
salida = Path(__file__).parent.parent / "src/core/aeropuertos.json"
salida.write_text(json.dumps(dict(sorted(filas.items())), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(filas), "aeropuertos,", salida.stat().st_size, "bytes")
