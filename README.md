# Bajo Cero · red de sensores para cadena de frío

¿Conviene que los sensores de una bodega refrigerada reporten solo cuando pasa algo
en vez de cada 30 segundos? Este repo lo mide en una red simulada de 14 nodos sobre
802.15.4, 6LoWPAN, RPL y CoAP, con Contiki-NG y Cooja, comparando CSMA con TSCH.

Proyecto del grupo Bajo Cero (Francisco Zúñiga, Francisco Castillo e Ignacio Muñoz)
para el ramo TEL329 Redes de Sensores Inalámbricas, UTFSM, segundo semestre de 2026.

## Qué se encontró

La hipótesis era que reportar por evento (temperatura sobre 6 °C o puerta abierta,
más un latido cada 5 min) baja más de un 80 % el consumo frente al reporte periódico,
con la alerta llegando en pocos segundos y sin perder paquetes.

Con un canal ideal **se refuta**: el modo evento manda 7,2 veces menos mensajes, pero
la energía de radio baja 0 % con CSMA y 2,1 % con TSCH, porque lo que gasta la radio
es escuchar, no transmitir. Con un canal con pérdidas (70 % de éxito en el borde del
alcance) y TSCH **se cumple**: el evento gasta 81,3 % menos energía de radio, entrega
el 100 % de los mensajes contra 57,9 % del periódico y no pierde ninguna de las 42
alertas, mientras el periódico pierde 17. El periódico satura la cola de los nodos
relevo con reintentos, la red RPL se desarma y los nodos TSCH que quedan fuera
vuelven a escanear con la radio encendida.

Las tablas completas, el mecanismo, las variantes de horario TSCH y las limitaciones
están en [proyecto/README.md](proyecto/README.md#resultados).

## Qué hay en el repo

| Ruta | Qué es |
|---|---|
| [`proyecto/sink.c`](proyecto/sink.c), [`proyecto/nodo.c`](proyecto/nodo.c) | firmware: raíz RPL con servidor CoAP, y un solo firmware para los 13 sensores |
| [`proyecto/modelo.h`](proyecto/modelo.h) | el mundo simulado: temperaturas, calentamientos y aperturas de puerta, deterministas por semilla |
| [`proyecto/bodega.csc`](proyecto/bodega.csc) | la bodega en Cooja: 14 motes, cuatro cámaras en fila, multisalto |
| [`proyecto/correr.sh`](proyecto/correr.sh), [`proyecto/lote.sh`](proyecto/lote.sh) | corren un escenario o una cola de escenarios en Cooja headless |
| [`proyecto/analizar.py`](proyecto/analizar.py) | de los logs a CSV, `evidencia/resumen.md` y `resultados/resumen.json` |
| [`proyecto/evidencia/`](proyecto/evidencia/) | logs de cada corrida (tres semillas por punto) y los CSV por nodo y por alerta |
| [`proyecto/presentacion/`](proyecto/presentacion/) | el deck, con la bodega en 3D y la simulación en vivo |
| [`proyecto/caso-bodega.md`](proyecto/caso-bodega.md) | el caso de negocio con sus fuentes |

## Cómo correrlo

Hace falta Docker (o OrbStack) y Contiki-NG clonado en la raíz del repo, donde lo
buscan los `Makefile`. Está en `.gitignore`:

```bash
git clone https://github.com/contiki-ng/contiki-ng.git
```

Un escenario, desde la raíz (`MAC=csma|tsch`, `MODO=periodico|evento`, `SEMILLA=<n>`).
Deja el log en `proyecto/evidencia/`. Conviene correr de a uno: dos Cooja en paralelo
cuelgan una máquina normal.

```bash
docker run --rm -e CCACHE_DISABLE=1 -e MAC=tsch -e MODO=evento -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/proyecto/correr.sh
```

Con los logs que haya, el análisis:

```bash
python3 proyecto/analizar.py
```

El deck no se compila, pero necesita un servidor estático porque los módulos no cargan
desde `file://`:

```bash
python3 -m http.server 8767 --directory proyecto/presentacion
```

La matriz completa, las variantes con canal con pérdidas y horarios TSCH más ralos, y
los modos del deck (`?scroll`, `?estatico`, `?video`) están en
[proyecto/README.md](proyecto/README.md#reproducir).

## Trampas del entorno

Ninguna tira error:

1. **Cooja compila sin `$HOME`.** Al compilar un mote desde la GUI arma un entorno
   mínimo con `PATH`, `CC` y `LIBNAME`, y nada más. Un `Makefile` que dependa de
   `$HOME` compila en la terminal y falla al abrir la simulación con un
   `/Makefile.include: No such file or directory`. Por eso el `Makefile` busca
   Contiki-NG primero relativo al repo.
2. **Los `printf` van en ASCII puro.** Un guión largo o una tilde salen corruptos en
   el *Mote Output*.
3. **`node_id` vale 0 en Cooja sin IPv6.** No afecta a este proyecto, que corre con
   RPL/IPv6, pero sí a cualquier build NullNet que se arme encima.
