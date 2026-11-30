#!/usr/bin/env python3
"""Del log de Cooja a las metricas del proyecto Bajo Cero.

Lee todos los evidencia/<mac>-<modo>-s<semilla>.log que haya y escribe:
  evidencia/nodos-<escenario>.csv     energia y PDR por nodo y semilla
  evidencia/alertas-<escenario>.csv   una fila por alerta con su latencia
  evidencia/resumen.md                tablas por escenario
  resultados/resumen.json             el esquema que lee el deck

Ventana de medicion: de VENTANA_INI a VENTANA_FIN segundos (reloj local de
cada nodo para Energest, tiempo simulado para paquetes y alertas). Lo anterior
es el arranque de RPL/TSCH y se descarta.
"""
import argparse
import csv
import json
import re
import statistics
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

AQUI = Path(__file__).resolve().parent
VENTANA_INI = 300
VENTANA_FIN = 2100
# Los mensajes generados en los ultimos MARGEN_PDR s de la ventana no alcanzan
# a completar las retransmisiones CoAP antes de que termine la simulacion.
MARGEN_PDR = 40

VOLTAJE = 3.0
CORRIENTE_MA = {"cpu": 1.8, "lpm": 0.0545, "tx": 17.4, "rx": 18.8}
MODELO_TXT = ("CC2420 + MSP430 a 3 V: TX 17,4 mA, RX/escucha 18,8 mA, CPU 1,8 mA, "
              "LPM 0,0545 mA, sobre los contadores Energest de la ventana de 30 min. "
              "En Cooja motes el CPU nunca pasa a LPM (Energest cuenta CPU todo el tiempo), "
              "asi que el CPU es un piso constante de 9,72 J por nodo igual en todos los "
              "escenarios; reduccion_pct se calcula sobre la energia de radio.")

ALERTAS = {"APERTURA", "TEMP_ALTA"}

RE_NOMBRE = re.compile(r"(csma|tsch)(?:-([a-z0-9]+))?-(periodico|evento)-s(\d+)\.log$")
# Variantes: uNN = slotframe unicast de Orchestra (la celda comun va con el par
# fijo de abajo); pNN = exito de recepcion de UDGM en el borde, en %; cNN =
# timeout de CoAP en s (3 por defecto).
COMUN_DE = {17: 31, 47: 97, 101: 199, 151: 307, 211: 409}
RE_LINEA = re.compile(r"^(\d+) n(\d+) \[[A-Z]+: *\w+ *\] (\w+) (.*)$")
RE_KV = re.compile(r"(\w+)=('[^']*'|\S+)")


def kv(texto):
    return {k: v.strip("'") for k, v in RE_KV.findall(texto)}


def leer_log(ruta):
    d = {"rol": {}, "en": defaultdict(dict), "gen": {}, "tx": set(), "evt": [],
         "reg": {}, "dup": 0, "timeouts": 0, "drops": 0, "fin_us": None}
    for linea in ruta.read_text(errors="replace").splitlines():
        if linea.startswith("--- fin"):
            m = re.search(r"(\d+) us", linea)
            d["fin_us"] = int(m.group(1)) if m else None
            continue
        m = RE_LINEA.match(linea)
        if not m:
            continue
        t_us, nodo, tipo, resto = int(m.group(1)), int(m.group(2)), m.group(3), m.group(4)
        c = kv(resto)
        if tipo == "ROL":
            d["rol"][nodo] = (c["rol"], int(c.get("camara", 0)))
        elif tipo == "EN":
            d["en"][nodo][int(c["t"])] = {k: int(c[k]) for k in ("cpu", "lpm", "tx", "rx", "tot")}
        elif tipo == "GEN":
            d["gen"][(nodo, int(c["seq"]))] = (t_us, c["k"])
        elif tipo == "TX":
            d["tx"].add((nodo, int(c["seq"])))
        elif tipo == "EVT":
            d["evt"].append((t_us, nodo, int(c["ev"]), c["tipo"]))
        elif tipo == "REG":
            clave = (int(c["i"]), int(c["s"]))
            if clave not in d["reg"]:  # los duplicados CoAP cuentan una vez
                d["reg"][clave] = (t_us, int(c["e"]), int(c["hops"]), c["k"])
            else:
                d["dup"] += 1
        elif tipo == "TIMEOUT":
            d["timeouts"] += 1
        elif tipo == "DROP":
            d["drops"] += 1
    return d


def energia_nodo(muestras):
    if VENTANA_INI not in muestras or VENTANA_FIN not in muestras:
        return None
    a, b = muestras[VENTANA_INI], muestras[VENTANA_FIN]
    seg = {k: (b[k] - a[k]) / 1e6 for k in ("cpu", "lpm", "tx", "rx", "tot")}
    mj = {k: CORRIENTE_MA[k] * VOLTAJE * seg[k] for k in CORRIENTE_MA}
    return {
        "seg": seg,
        "mj": mj,
        "radio_mj": mj["tx"] + mj["rx"],
        "total_mj": sum(mj.values()),
        "duty_pct": 100.0 * (seg["tx"] + seg["rx"]) / seg["tot"] if seg["tot"] else 0.0,
    }


def percentil(xs, p):
    xs = sorted(xs)
    if not xs:
        return None
    k = (len(xs) - 1) * p / 100.0
    i = int(k)
    j = min(i + 1, len(xs) - 1)
    return xs[i] + (xs[j] - xs[i]) * (k - i)


def analizar_corrida(d):
    ini_us, fin_us = VENTANA_INI * 1_000_000, VENTANA_FIN * 1_000_000
    sensores = sorted(n for n, (rol, _) in d["rol"].items() if rol != "sink")

    nodos = {}
    for n in sensores + [1]:
        e = energia_nodo(d["en"].get(n, {}))
        gen = [k for k, (t, _) in d["gen"].items()
               if k[0] == n and ini_us <= t <= fin_us - MARGEN_PDR * 1_000_000]
        rec = [k for k in gen if k in d["reg"]]
        hops = [h for (i, _), (_, _, h, _) in d["reg"].items() if i == n]
        nodos[n] = {"energia": e, "gen": len(gen), "rec": len(rec),
                    "hops": max(set(hops), key=hops.count) if hops else None}

    alertas = []
    for t_evt, n, ev, tipo in d["evt"]:
        if tipo not in ALERTAS or not (ini_us <= t_evt <= fin_us):
            continue
        llegadas = [(t, h) for (i, _), (t, e, h, _) in d["reg"].items()
                    if i == n and e >= ev and t >= t_evt]
        if llegadas:
            t_reg, h = min(llegadas)
            alertas.append({"nodo": n, "ev": ev, "tipo": tipo, "t_evt_s": t_evt / 1e6,
                            "t_reg_s": t_reg / 1e6, "lat_ms": (t_reg - t_evt) / 1000.0,
                            "hops": h})
        else:
            alertas.append({"nodo": n, "ev": ev, "tipo": tipo, "t_evt_s": t_evt / 1e6,
                            "t_reg_s": None, "lat_ms": None, "hops": None})
    return {"nodos": nodos, "sensores": sensores, "alertas": alertas,
            "timeouts": d["timeouts"], "drops": d["drops"], "dup": d["dup"],
            "tx": len(d["tx"]), "fin_us": d["fin_us"]}


def posiciones_csc():
    xml = (AQUI / "bodega.csc").read_text()
    pos = {}
    for bloque in re.findall(r"<mote>(.*?)</mote>", xml, re.S):
        x = float(re.search(r"<x>([-\d.]+)</x>", bloque).group(1))
        y = float(re.search(r"<y>([-\d.]+)</y>", bloque).group(1))
        i = int(re.search(r"<id>(\d+)</id>", bloque).group(1))
        pos[i] = (x, y)
    return pos


def r1(x):
    return None if x is None else round(x, 1) + 0.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--evidencia", default=str(AQUI / "evidencia"))
    ap.add_argument("--json", default=str(AQUI / "resultados" / "resumen.json"))
    args = ap.parse_args()
    evid = Path(args.evidencia)

    todas = {}
    for ruta in sorted(evid.glob("*-s*.log")):
        m = RE_NOMBRE.match(ruta.name)
        if not m:
            continue
        d = leer_log(ruta)
        if d["fin_us"] is None or d["fin_us"] < VENTANA_FIN * 1_000_000:
            print(f"  {ruta.name}: incompleto (fin={d['fin_us']}), se ignora")
            continue
        todas[(m.group(1), m.group(2) or "", m.group(3), int(m.group(4)))] = analizar_corrida(d)
        print(f"  {ruta.name}: ok")
    corridas = {(mac, modo, s): r for (mac, var, modo, s), r in todas.items() if var == ""}

    if not corridas:
        raise SystemExit("no hay corridas completas en " + str(evid))

    roles = {}
    for ruta in sorted(evid.glob("*-s*.log")):
        roles.update(leer_log(ruta)["rol"])
        break
    pos = posiciones_csc()

    escenarios = sorted({(mac, modo) for mac, modo, _ in corridas},
                        key=lambda e: (e[0] != "csma", e[1] != "periodico"))
    semillas = sorted({s for _, _, s in corridas})
    agg = {}
    for mac, modo in escenarios:
        runs = {s: r for (a, b, s), r in corridas.items() if (a, b) == (mac, modo)}
        filas_nodo, alertas = [], []
        gen = rec = tx = timeouts = drops = 0
        for s, r in sorted(runs.items()):
            for n in r["sensores"]:
                info = r["nodos"][n]
                if info["energia"] is None:
                    raise SystemExit(f"{mac}-{modo}-s{s}: nodo {n} sin muestras Energest en la ventana")
                filas_nodo.append((s, n, info))
                gen += info["gen"]
                rec += info["rec"]
            tx += r["tx"]
            timeouts += r["timeouts"]
            drops += r["drops"]
            alertas += [dict(a, semilla=s) for a in r["alertas"]]
        lat = [a["lat_ms"] for a in alertas if a["lat_ms"] is not None]
        prom = lambda f: statistics.mean(f(info["energia"]) for _, _, info in filas_nodo)
        agg[(mac, modo)] = {
            "runs": runs, "filas": filas_nodo, "alertas": alertas,
            "total": prom(lambda e: e["total_mj"]), "radio": prom(lambda e: e["radio_mj"]),
            "tx_mj": prom(lambda e: e["mj"]["tx"]), "rx_mj": prom(lambda e: e["mj"]["rx"]),
            "cpu_mj": prom(lambda e: e["mj"]["cpu"]), "lpm_mj": prom(lambda e: e["mj"]["lpm"]),
            "duty": prom(lambda e: e["duty_pct"]),
            "gen": gen, "rec": rec, "pdr": 100.0 * rec / gen if gen else None,
            "tx": tx, "timeouts": timeouts, "drops": drops,
            "lat": lat, "perdidas": sum(1 for a in alertas if a["lat_ms"] is None),
        }

        nombre = f"{mac}-{modo}"
        with open(evid / f"nodos-{nombre}.csv", "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["semilla", "nodo", "rol", "saltos", "cpu_s", "lpm_s", "tx_s", "rx_s",
                        "e_cpu_mj", "e_lpm_mj", "e_tx_mj", "e_rx_mj", "e_radio_mj",
                        "e_total_mj", "duty_radio_pct", "generados", "recibidos"])
            for s, n, info in filas_nodo:
                e = info["energia"]
                w.writerow([s, n, roles.get(n, ("?",))[0], info["hops"],
                            *(round(e["seg"][k], 3) for k in ("cpu", "lpm", "tx", "rx")),
                            *(round(e["mj"][k], 3) for k in ("cpu", "lpm", "tx", "rx")),
                            round(e["radio_mj"], 3), round(e["total_mj"], 3),
                            round(e["duty_pct"], 4), info["gen"], info["rec"]])
        with open(evid / f"alertas-{nombre}.csv", "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["semilla", "nodo", "ev", "tipo", "t_evento_s", "t_sink_s", "latencia_ms", "saltos"])
            for a in alertas:
                w.writerow([a["semilla"], a["nodo"], a["ev"], a["tipo"], round(a["t_evt_s"], 3),
                            None if a["t_reg_s"] is None else round(a["t_reg_s"], 3),
                            None if a["lat_ms"] is None else round(a["lat_ms"], 1), a["hops"]])

    # Saltos por nodo: moda de los REG en la corrida de referencia (CSMA
    # periodico, la que mas paquetes tiene), o la primera disponible.
    ref = next((k for k in [("csma", "periodico")] if k in agg), escenarios[0])
    saltos_nodo = defaultdict(list)
    for (mac, modo, s), r in corridas.items():
        if (mac, modo) == ref:
            for n, info in r["nodos"].items():
                if info["hops"] is not None:
                    saltos_nodo[n].append(info["hops"])

    reduccion, reduccion_total = {}, {}
    for mac in ("csma", "tsch"):
        if (mac, "periodico") in agg and (mac, "evento") in agg:
            p, e = agg[(mac, "periodico")], agg[(mac, "evento")]
            reduccion[mac] = 100.0 * (1 - e["radio"] / p["radio"])
            reduccion_total[mac] = 100.0 * (1 - e["total"] / p["total"])

    por_saltos = []
    for (mac, modo), a in agg.items():
        grupos = defaultdict(list)
        for al in a["alertas"]:
            if al["lat_ms"] is not None:
                grupos[al["hops"]].append(al["lat_ms"])
        for h in sorted(grupos):
            por_saltos.append({"mac": mac, "modo": modo, "saltos": h,
                               "mediana_ms": r1(statistics.median(grupos[h])), "n": len(grupos[h])})

    conclusion = redactar_conclusion(agg, reduccion)

    salida = {
        "generado": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "duracion_sim_s": VENTANA_FIN - VENTANA_INI,
        "semillas": semillas,
        "modelo_energia": MODELO_TXT,
        "nodos": [{"id": n, "rol": roles.get(n, ("?",))[0], "x": pos[n][0], "y": pos[n][1],
                   "saltos": 0 if n == 1 else (max(set(saltos_nodo[n]), key=saltos_nodo[n].count)
                                               if saltos_nodo[n] else None)}
                  for n in sorted(pos)],
        "escenarios": [{
            "mac": mac, "modo": modo,
            "energia_total_mj_prom": r1(a["total"]),
            "energia_radio_mj_prom": r1(a["radio"]),
            "energia_tx_mj_prom": r1(a["tx_mj"]),
            "duty_cycle_radio_pct": round(a["duty"], 2),
            "paquetes_enviados": a["gen"], "paquetes_recibidos": a["rec"],
            "pdr_pct": round(a["pdr"], 2),
            "latencia_alerta_ms": {
                "mediana": r1(statistics.median(a["lat"])) if a["lat"] else None,
                "p95": r1(percentil(a["lat"], 95)), "max": r1(max(a["lat"]) if a["lat"] else None),
                "n": len(a["lat"])},
        } for (mac, modo), a in agg.items()],
        "reduccion_pct": {k: r1(v) for k, v in reduccion.items()},
        "latencia_por_saltos": [{k: v for k, v in f.items() if k != "n"} for f in por_saltos],
        "conclusion_hipotesis": conclusion,
    }
    Path(args.json).parent.mkdir(parents=True, exist_ok=True)
    Path(args.json).write_text(json.dumps(salida, ensure_ascii=False, indent=2) + "\n")

    variantes = resumir_variantes(todas)
    salida["variantes"] = variantes
    Path(args.json).write_text(json.dumps(salida, ensure_ascii=False, indent=2) + "\n")

    escribir_md(evid / "resumen.md", agg, reduccion, reduccion_total, por_saltos, semillas,
                salida, saltos_nodo, variantes)
    print(json.dumps(salida["escenarios"], ensure_ascii=False, indent=1))
    print("reduccion radio:", salida["reduccion_pct"], " total:",
          {k: r1(v) for k, v in reduccion_total.items()})
    print(conclusion)


def describir_variante(mac, var):
    u = re.search(r"u(\d+)", var)
    p = re.search(r"p(\d+)", var)
    c = re.search(r"c(\d+)", var)
    unicast = int(u.group(1)) if u else (17 if mac == "tsch" else None)
    return {"unicast": unicast, "comun": COMUN_DE.get(unicast) if unicast else None,
            "exito_rx": int(p.group(1)) / 100 if p else 1.0,
            "coap_timeout_s": int(c.group(1)) if c else 3}


def resumir_variantes(todas):
    """Todas las corridas agrupadas por (mac, variante, modo), semillas juntas."""
    grupos = defaultdict(dict)
    for (mac, var, modo, s), r in todas.items():
        grupos[(mac, var, modo)][s] = r
    filas = []
    for (mac, var, modo), runs in sorted(grupos.items()):
        es, gen, rec, lat, perd, to, dup, drops = [], 0, 0, [], 0, 0, 0, 0
        por_nodo = defaultdict(lambda: {"duty": [], "gen": 0, "rec": 0})
        for r in runs.values():
            for n in r["sensores"]:
                info = r["nodos"][n]
                if info["energia"] is not None:
                    por_nodo[n]["duty"].append(info["energia"]["duty_pct"])
                por_nodo[n]["gen"] += info["gen"]
                por_nodo[n]["rec"] += info["rec"]
            es += [r["nodos"][n]["energia"] for n in r["sensores"]]
            gen += sum(r["nodos"][n]["gen"] for n in r["sensores"])
            rec += sum(r["nodos"][n]["rec"] for n in r["sensores"])
            lat += [a["lat_ms"] for a in r["alertas"] if a["lat_ms"] is not None]
            perd += sum(1 for a in r["alertas"] if a["lat_ms"] is None)
            to += r["timeouts"]
            dup += r["dup"]
            drops += r["drops"]
        if any(e is None for e in es):
            print(f"  {mac}-{var}-{modo}: nodo sin Energest en la ventana, se omite")
            continue
        filas.append({
            "mac": mac, "variante": var, "modo": modo, **describir_variante(mac, var),
            "semillas": sorted(runs),
            "energia_radio_mj_prom": r1(statistics.mean(e["radio_mj"] for e in es)),
            "duty_cycle_radio_pct": round(statistics.mean(e["duty_pct"] for e in es), 3),
            "paquetes_enviados": gen, "paquetes_recibidos": rec,
            "pdr_pct": round(100.0 * rec / gen, 2) if gen else None,
            "alertas": len(lat) + perd, "alertas_perdidas": perd,
            "latencia_alerta_ms": {
                "mediana": r1(statistics.median(lat)) if lat else None,
                "p95": r1(percentil(lat, 95)), "max": r1(max(lat)) if lat else None},
            "timeouts_coap": to, "duplicados": dup, "descartes_cola": drops,
            # Por nodo, promedio de semillas: lo usa la bodega 3D para saber que nodos quedan sin red.
            "nodos": {str(n): {"duty_pct": round(statistics.mean(x["duty"]), 2) if x["duty"] else None,
                               "pdr_pct": round(100.0 * x["rec"] / x["gen"], 1) if x["gen"] else None}
                      for n, x in sorted(por_nodo.items())},
        })
    return filas


def redactar_conclusion(agg, reduccion):
    if not reduccion:
        return "sin pares periodico/evento completos para concluir"
    ok = {m: r > 80 for m, r in reduccion.items()}
    if all(ok.values()):
        veredicto = "se confirma"
    elif any(ok.values()):
        veredicto = "se confirma parcial"
    else:
        veredicto = "se refuta"
    ahorro = " y ".join(f"{round(reduccion[m], 1) + 0.0:.1f} % con {m.upper()}".replace(".", ",")
                        for m in reduccion)
    lat = []
    for m in reduccion:
        p, e = agg[(m, "periodico")], agg[(m, "evento")]
        if p["lat"] and e["lat"]:
            lat.append(f"{statistics.median(e['lat']) / 1000:.2f} s frente a "
                       f"{statistics.median(p['lat']) / 1000:.1f} s con {m.upper()}".replace(".", ","))
    pdr = sorted({round(a["pdr"], 1) for a in agg.values()})
    return (f"{veredicto}: reportar por evento ahorra {ahorro} de energia de radio, lejos del 80 %, "
            f"porque la escucha del MAC (radio siempre encendida en CSMA, celdas de Orchestra en TSCH) "
            f"domina sobre el trafico de datos; la alerta si llega antes (mediana {'; '.join(lat)}) "
            f"y la PDR no empeora ({', '.join(f'{x:g}' for x in pdr)} %)")


def fmt(x, dec=1):
    if x is None:
        return "-"
    x = round(x, dec) + 0.0
    return f"{x:,.{dec}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def escribir_md(ruta, agg, reduccion, reduccion_total, por_saltos, semillas, salida, saltos_nodo,
                sens=None):
    L = []
    L.append("# Resultados medidos · Bajo Cero\n")
    L.append(f"Generado por `analizar.py` el {salida['generado']}. Semillas: "
             f"{', '.join(map(str, semillas))}. Ventana de medicion: {VENTANA_INI}-{VENTANA_FIN} s "
             f"({VENTANA_FIN - VENTANA_INI} s); lo anterior es arranque de RPL/TSCH y se descarta. "
             "Energia promedio por nodo sensor (13 nodos, sin el sink) en la ventana.\n")
    L.append(f"Modelo de energia: {MODELO_TXT}\n")
    L.append("## Por escenario\n")
    L.append("| MAC | modo | E total mJ | E radio mJ | TX mJ | RX/escucha mJ | CPU mJ | duty radio % "
             "| generados | recibidos | PDR % | timeouts CoAP* | descartes cola* |")
    L.append("|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    for (mac, modo), a in agg.items():
        L.append(f"| {mac} | {modo} | {fmt(a['total'])} | {fmt(a['radio'])} | {fmt(a['tx_mj'])} | "
                 f"{fmt(a['rx_mj'])} | {fmt(a['cpu_mj'])} | {fmt(a['duty'], 3)} | {a['gen']} | {a['rec']} | "
                 f"{fmt(a['pdr'], 2)} | {a['timeouts']} | {a['drops']} |")
    L.append("")
    L.append("\\* timeouts y descartes se cuentan en toda la corrida, arranque incluido; "
             "generados, recibidos y PDR solo en la ventana.\n")
    L.append("## Reduccion de evento frente a periodico\n")
    L.append("| MAC | sobre energia de radio | sobre energia total (CPU incluido) |")
    L.append("|---|---|---|")
    for mac in reduccion:
        L.append(f"| {mac} | {fmt(reduccion[mac] + 0.0)} % | {fmt(reduccion_total[mac] + 0.0)} % |")
    L.append("")
    L.append("## Latencia de la alerta\n")
    L.append("Desde el instante del evento en el nodo (linea EVT) hasta el primer REG en el sink "
             "con un e >= ese evento. En modo periodico la alerta viaja en el siguiente reporte.\n")
    L.append("| MAC | modo | n | mediana ms | p95 ms | max ms | alertas sin llegar |")
    L.append("|---|---|---|---|---|---|---|")
    for (mac, modo), a in agg.items():
        lat = a["lat"]
        L.append(f"| {mac} | {modo} | {len(lat)} | {fmt(statistics.median(lat) if lat else None)} | "
                 f"{fmt(percentil(lat, 95))} | {fmt(max(lat) if lat else None)} | {a['perdidas']} |")
    L.append("")
    L.append("### Por saltos (saltos IPv6 reales, del hop limit en el sink)\n")
    L.append("| MAC | modo | saltos | n | mediana ms |")
    L.append("|---|---|---|---|---|")
    for f in por_saltos:
        L.append(f"| {f['mac']} | {f['modo']} | {f['saltos']} | {f['n']} | {fmt(f['mediana_ms'])} |")
    L.append("")
    L.append("## Energia de radio por nodo (promedio de semillas)\n")
    L.append("Los nodos cerca del sink reenvian el trafico de los de atras, asi que el ahorro "
             "posible es mayor en ellos.\n")
    macs = [m for m in ("csma", "tsch") if (m, "periodico") in agg and (m, "evento") in agg]
    if macs:
        cab = "| nodo | rol | saltos | " + " | ".join(
            f"{m} periodico mJ | {m} evento mJ | {m} reduccion %" for m in macs) + " |"
        L.append(cab)
        L.append("|" + "---|" * (3 + 3 * len(macs)))
        def por_nodo(a):
            acc = defaultdict(list)
            for _, n, info in a["filas"]:
                acc[n].append(info["energia"]["radio_mj"])
            return {n: statistics.mean(v) for n, v in acc.items()}
        tablas = {m: (por_nodo(agg[(m, "periodico")]), por_nodo(agg[(m, "evento")])) for m in macs}
        for n in sorted(tablas[macs[0]][0]):
            fila = f"| {n} | {next(x['rol'] for x in salida['nodos'] if x['id'] == n)} | " \
                   f"{next(x['saltos'] for x in salida['nodos'] if x['id'] == n)} |"
            for m in macs:
                pe, ev = tablas[m][0][n], tablas[m][1][n]
                fila += f" {fmt(pe)} | {fmt(ev)} | {fmt(100 * (1 - ev / pe) + 0.0)} |"
            L.append(fila)
        L.append("")
    if sens:
        L.append("## Todas las variantes\n")
        L.append("Cada fila junta sus semillas. `uNN` = slotframe unicast de Orchestra de NN slots "
                 "(celda comun en el par fijo: 17/31 por defecto, 47/97, 101/199, 151/307); "
                 "`pNN` = exito de recepcion de UDGM en el borde del alcance de NN % "
                 "(perdida que crece con el cuadrado de la distancia). Sin variante = matriz principal.\n")
        L.append("| MAC | variante | modo | slotframes | exito rx | semillas | E radio mJ | duty % | PDR % "
                 "| coap s | alertas | perdidas | mediana ms | p95 ms | max ms | timeouts | duplicados |")
        L.append("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|")
        for v in sens:
            sf = f"{v['unicast']}/{v['comun']}" if v["unicast"] else "-"
            la = v["latencia_alerta_ms"]
            L.append(f"| {v['mac']} | {v['variante'] or '-'} | {v['modo']} | {sf} | {fmt(v['exito_rx'], 2)} | "
                     f"{','.join(map(str, v['semillas']))} | {fmt(v['energia_radio_mj_prom'])} | "
                     f"{fmt(v['duty_cycle_radio_pct'], 3)} | {fmt(v['pdr_pct'], 2)} | {v['coap_timeout_s']} | {v['alertas']} | "
                     f"{v['alertas_perdidas']} | {fmt(la['mediana'])} | {fmt(la['p95'])} | {fmt(la['max'])} | "
                     f"{v['timeouts_coap']} | {v['duplicados']} |")
        L.append("")
    L.append("## Por corrida\n")
    L.append("| MAC | modo | semilla | E radio mJ prom | duty % | PDR % | alertas n | mediana ms |")
    L.append("|---|---|---|---|---|---|---|---|")
    for (mac, modo), a in agg.items():
        for s, r in sorted(a["runs"].items()):
            es = [r["nodos"][n]["energia"] for n in r["sensores"]]
            g = sum(r["nodos"][n]["gen"] for n in r["sensores"])
            rc = sum(r["nodos"][n]["rec"] for n in r["sensores"])
            lat = [al["lat_ms"] for al in r["alertas"] if al["lat_ms"] is not None]
            L.append(f"| {mac} | {modo} | {s} | {fmt(statistics.mean(e['radio_mj'] for e in es))} | "
                     f"{fmt(statistics.mean(e['duty_pct'] for e in es), 3)} | {fmt(100 * rc / g if g else None, 2)} | "
                     f"{len(lat)} | {fmt(statistics.median(lat) if lat else None)} |")
    L.append("")
    L.append("## Nodos\n")
    L.append("| id | rol | x | y | saltos |")
    L.append("|---|---|---|---|---|")
    for n in salida["nodos"]:
        L.append(f"| {n['id']} | {n['rol']} | {n['x']:g} | {n['y']:g} | {n['saltos']} |")
    L.append("")
    L.append(f"**Conclusion:** {salida['conclusion_hipotesis']}\n")
    ruta.write_text("\n".join(L))


if __name__ == "__main__":
    main()
