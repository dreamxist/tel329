"""Escribe presentacion/datos.js desde resultados/resumen.json. Correr después de analizar.py."""
import json
from pathlib import Path

aqui = Path(__file__).resolve().parent
d = json.loads((aqui.parent / "resultados" / "resumen.json").read_text())
tx = {}
for e in d["escenarios"]:
    if e.get("energia_tx_mj_prom") is not None:
        tx.setdefault(e["mac"], {})[e["modo"]] = e["energia_tx_mj_prom"]
(aqui / "datos.js").write_text(
    "/* Resultados de la simulación: generado por generar-datos.py desde ../resultados/resumen.json (analizar.py).\n"
    "   Para actualizar: python3 analizar.py && python3 presentacion/generar-datos.py */\n"
    "window.BAJO_CERO = " + json.dumps(d, ensure_ascii=False, indent=2) + ";\n"
    "window.BAJO_CERO_EXTRA = { tx_mj: " + json.dumps(tx) + " };\n")
print("datos.js:", len(d.get("variantes", [])), "variantes")
