#!/bin/bash
#
# Una corrida del experimento: compila sink y nodo para un MODO y una MAC,
# corre bodega.csc en Cooja headless y deja en evidencia/:
#   <mac>-<modo>-s<semilla>.log   Mote output con tiempo simulado (us)
# Despues, analizar.py arma los CSV, resumen.md y resultados/resumen.json a
# partir de todos los logs que haya.
#
# Corre DENTRO del contenedor contiker/contiki-ng (usa sed y timeout de GNU):
#
#   docker run --rm -e CCACHE_DISABLE=1 -e MAC=csma -e MODO=evento -e SEMILLA=1 \
#     -v <repo>/contiki-ng:/home/user/contiki-ng \
#     -v ~/.gradle-contiker:/home/user/.gradle \
#     -v <repo>:/work contiker/contiki-ng /work/proyecto/correr.sh
#
# Variables: MAC (csma|tsch), MODO (periodico|evento), SEMILLA (semilla de
# Cooja y del modelo, default 1), SEGUNDOS (tiempo simulado, default 2110),
# LIMITE_S (tope de reloj de pared para Cooja, default 1800), EXITO_RX (exito
# de recepcion de UDGM en el borde del alcance, default 1.0: canal sin perdidas;
# con 0.7 un enlace de 25 m pierde ~21 % de las tramas, ver README).
#
set -u

AQUI=$(cd "$(dirname "$0")" && pwd)
EVIDENCIA="$AQUI/evidencia"
MAC=${MAC:-csma}
MODO=${MODO:-periodico}
SEMILLA=${SEMILLA:-1}
SEGUNDOS=${SEGUNDOS:-2110}
EXITO_RX=${EXITO_RX:-1.0}
LIMITE_S=${LIMITE_S:-1800}
# VARIANTE nombra una corrida de sensibilidad (por ejemplo ORCH_UNICAST=47
# ORCH_COMUN=97 VARIANTE=lento): queda como <mac>-<variante>-<modo>-s<n>.log
# y analizar.py la reporta aparte, fuera de la matriz principal.
NOMBRE="$MAC${VARIANTE:+-$VARIANTE}-$MODO-s$SEMILLA"

if [ -z "${CONTIKI:-}" ]; then
  for d in "$AQUI/../contiki-ng" /home/user/contiki-ng "$HOME/contiki-ng"; do
    if [ -f "$d/Makefile.include" ]; then
      CONTIKI=$d
      break
    fi
  done
fi
if [ ! -f "${CONTIKI:-}/Makefile.include" ]; then
  echo "No encuentro Contiki-NG. Exportar CONTIKI=/ruta/a/contiki-ng" >&2
  exit 1
fi

mkdir -p "$EVIDENCIA"
VARS="CONTIKI=$CONTIKI MAC=$MAC MODO=$MODO SEMILLA=$SEMILLA"
[ -n "${ORCH_UNICAST:-}" ] && VARS="$VARS ORCH_UNICAST=$ORCH_UNICAST"
[ -n "${ORCH_COMUN:-}" ] && VARS="$VARS ORCH_COMUN=$ORCH_COMUN"
[ -n "${COAP_TIMEOUT:-}" ] && VARS="$VARS COAP_TIMEOUT=$COAP_TIMEOUT"

# Contiki-NG define el timeout de CoAP sin #ifndef. Se deja configurable con
# COAP_CONF_RESPONSE_TIMEOUT (sin el flag queda en 3 s, como upstream). Es
# idempotente: si ya esta aplicado no hace nada.
cc="$CONTIKI/os/net/app-layer/coap/coap-constants.h"
if ! grep -q COAP_CONF_RESPONSE_TIMEOUT "$cc"; then
  sed -i 's|^#define COAP_RESPONSE_TIMEOUT  *3$|#ifdef COAP_CONF_RESPONSE_TIMEOUT\n#define COAP_RESPONSE_TIMEOUT COAP_CONF_RESPONSE_TIMEOUT\n#else\n#define COAP_RESPONSE_TIMEOUT 3\n#endif|' "$cc"
fi

# Cada escenario recompila desde cero: los flags cambian por linea de comandos
# y make no los ve como dependencia.
echo "=== $NOMBRE: compilando sink y nodo ==="
make -C "$AQUI" distclean TARGET=cooja $VARS >/dev/null 2>&1
if ! make -C "$AQUI" TARGET=cooja $VARS -j4 >"$EVIDENCIA/.make-$NOMBRE.txt" 2>&1; then
  echo "  compilacion FALLO, ver $EVIDENCIA/.make-$NOMBRE.txt" >&2
  tail -20 "$EVIDENCIA/.make-$NOMBRE.txt" >&2
  exit 1
fi
rm -f "$EVIDENCIA/.make-$NOMBRE.txt"

# El .csc headless vive junto a los fuentes: [CONFIG_DIR] es su directorio.
js="$AQUI/.headless.js"
csc="$AQUI/.headless.csc"
sed -e "s/^TIMEOUT(.*/TIMEOUT($(( (SEGUNDOS + 10) * 1000 )), finalizar());/" \
    -e "s/^var FIN_US = .*/var FIN_US = $(( SEGUNDOS * 1000000 ));/" \
    "$AQUI/js/volcar-log.js" > "$js"
plugin="  <plugin>\n\
    org.contikios.cooja.plugins.ScriptRunner\n\
    <plugin_config>\n\
      <scriptfile>$js<\/scriptfile>\n\
      <active>true<\/active>\n\
    <\/plugin_config>\n\
  <\/plugin>"
# Cooja recompila cada tipo de mote con el comando del .csc y sin $HOME: los
# flags del escenario y CONTIKI van explicitos.
sed -e "s|TARGET=cooja|TARGET=cooja $VARS|" \
    -e "s|<randomseed>[0-9]*</randomseed>|<randomseed>$SEMILLA</randomseed>|" \
    -e "s|<success_ratio_rx>[0-9.]*</success_ratio_rx>|<success_ratio_rx>$EXITO_RX</success_ratio_rx>|" \
    -e "s|</simconf>|$plugin\n</simconf>|" \
    "$AQUI/bodega.csc" > "$csc"

echo "=== $NOMBRE: Cooja headless, $SEGUNDOS s simulados (tope $LIMITE_S s de pared) ==="
logdir=$(mktemp -d)
inicio=$(date +%s)
(cd "$CONTIKI/tools/cooja" && \
  timeout "$LIMITE_S" ./gradlew --no-daemon --quiet run \
    --args="--no-gui --random-seed=$SEMILLA --logdir=$logdir $csc") \
  > "$logdir/stdout.txt" 2>&1
salida=$?
echo "  Cooja salio con $salida en $(( $(date +%s) - inicio )) s de pared"

fallo=0
if [ -f "$logdir/COOJA.testlog" ]; then
  cp "$logdir/COOJA.testlog" "$EVIDENCIA/$NOMBRE.log"
  echo "  -> evidencia/$NOMBRE.log ($(wc -l < "$EVIDENCIA/$NOMBRE.log") lineas)"
  for k in GEN TX REG EVT TIMEOUT DROP; do
    printf "  %-8s %s\n" "$k" "$(grep -c "] $k " "$EVIDENCIA/$NOMBRE.log")"
  done
  grep "^--- fin" "$EVIDENCIA/$NOMBRE.log" || echo "  (sin linea de fin: la corrida no llego al final)"
else
  echo "  sin COOJA.testlog; stdout de Cooja:" >&2
  tail -30 "$logdir/stdout.txt" >&2
  fallo=1
fi

rm -rf "$logdir" "$js" "$csc"
[ $fallo -ne 0 ] && exit 1
echo "listo"
