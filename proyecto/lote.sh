#!/bin/bash
# Corre en serie las corridas de una cola: una por línea, "MAC MODO SEMILLA [VAR=valor ...]"; # comenta.
# Uso, desde cualquier carpeta: proyecto/lote.sh cola.txt > lote.log 2>&1
REPO="$(cd "$(dirname "$0")/.." && pwd)"
cola=$1
while read -r mac modo sem resto; do
  [ -z "$mac" ] && continue
  case "$mac" in \#*) continue;; esac
  envs=(-e CCACHE_DISABLE=1 -e MAC=$mac -e MODO=$modo -e SEMILLA=$sem)
  for kv in $resto; do envs+=(-e "$kv"); done
  echo "### $(date +%H:%M:%S) $mac $modo s$sem $resto"
  docker run --rm "${envs[@]}" -v "$REPO"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$REPO":/work contiker/contiki-ng /work/proyecto/correr.sh 2>&1 | tail -12
done < "$cola"
echo "### $(date +%H:%M:%S) LOTE TERMINADO"
