# Proyecto TEL329 · Bajo Cero

Inscripción enviada en Aula el 24-nov-2026 (`tel329-proyecto-encuesta`). Respuestas completas en [propuesta-inscripcion.pdf](propuesta-inscripcion.pdf).

**Grupo:** Bajo Cero · Francisco Zúñiga · Francisco Castillo · Ignacio Muñoz

**Título:** Reporte por evento vs. reporte periódico en una red de sensores de cadena de frío: consumo energético y latencia de alerta sobre 6LoWPAN/RPL

**Hipótesis:** en una bodega de perecibles con ~14 nodos en multisalto, reportar solo ante evento (temperatura sobre 6 °C o apertura de puerta) más un latido periódico baja más de un 80 % el consumo frente al reporte cada 30 s, con la alerta llegando al sink en pocos segundos y sin empeorar la entrega de paquetes.

**Entorno:** simulado, Cooja + Contiki-NG con Cooja motes.

**Protocolos:** IEEE 802.15.4 · 6LoWPAN · RPL · CoAP · opcional TSCH vs CSMA.

**Métricas:** consumo por nodo (Energest), latencia de la alerta extremo a extremo, PDR.

**Fechas:** certamen jue 26-nov · presentaciones 01 y 03-dic.

```
proyecto/
├── sink.c              raíz RPL Lite (y coordinador TSCH) + servidor CoAP, recurso "bodega"
├── nodo.c              un solo firmware para los 13 sensores; el rol sale del node_id
├── modelo.h            el mundo simulado: roles, temperaturas, calentamientos y aperturas
├── project-conf.h      Energest encendido, logs, transacciones CoAP, arranque TSCH
├── Makefile            MODO=periodico|evento · MAC=csma|tsch · SEMILLA=<n>
├── bodega.csc          la bodega en Cooja: 14 motes, UDGM 30 m
├── js/volcar-log.js    script headless que vuelca el Mote output con tiempo simulado
├── correr.sh           compila y corre UN escenario en Cooja headless (dentro del contenedor)
├── analizar.py         de los logs a CSV, evidencia/resumen.md y resultados/resumen.json
├── evidencia/          logs de cada corrida, CSV por nodo y por alerta, resumen.md
└── resultados/         resumen.json, el que lee el deck
```

## Diseño

### La bodega

Una bodega de 100 × 50 m con el sink en la oficina, en el extremo oeste, y
cuatro cámaras de frío en fila hacia el este. Las paredes metálicas se modelan
con un alcance de radio corto en UDGM: **30 m de transmisión y 60 m de
interferencia**. Con eso cada cámara queda un salto más lejos que la anterior.

| nodos | rol | posición | saltos al sink |
|---|---|---|---|
| 1 | sink | (0, 20) | — |
| 2, 3 | cámara 1, temperatura | x = 25 | 1 |
| 4, 5 · 6 | cámara 2, temperatura · puerta | x = 50 · (45, 20) | 2 |
| 7, 8 · 9 | cámara 3, temperatura · puerta | x = 75 · (70, 20) | 3 |
| 10, 11 · 12 | cámara 4, temperatura · puerta | x = 100 · (95, 20) | 4 |
| 13 | andén 1, portón | (40, 50) | 2 |
| 14 | andén 2, portón | (85, 50) | 4 |

Son 13 sensores: 8 de temperatura (dos por cámara), 3 de puerta (cámaras 2 a
4, las que están en multisalto) y 2 portones de andén. Los saltos de la tabla
son los que mide el sink en el hop limit IPv6 de cada paquete, no una
suposición: ver `evidencia/resumen.md`.

### Lo que sienten los nodos

`modelo.h` es el mundo simulado. Depende solo del `node_id`, del segundo local
desde el arranque y de `SEMILLA`, y usa su propio xorshift32: no toca
`random_rand()`, que depende de la semilla de Cooja y del orden de los eventos
de red. Así **los dos modos ven exactamente las mismas temperaturas y
aperturas**.

- Temperatura: base fija por nodo entre 2,0 y 4,0 °C, más ruido uniforme de
  ±0,2 °C, leída cada 5 s en ambos modos.
- Calentamientos agendados de 5 °C en 5 min (y 5 min de vuelta): cámara 1
  desde el s 600, cámara 3 desde el 1000 y cámara 4 desde el 1450. Las seis
  sondas de esas cámaras cruzan los 6 °C; así hay alertas de temperatura a 1, 3
  y 4 saltos.
- Aperturas agendadas: puertas de las cámaras 2, 3 y 4 dos veces cada una
  (60 s abiertas), y cada portón de andén una vez (120 s).
- Alerta: temperatura sobre 6,0 °C o apertura. Normalización: bajo 5,5 °C
  (histéresis, para que el ruido no la haga oscilar) o cierre.

### Los dos modos

| | PERIODICO | EVENTO |
|---|---|---|
| reporte | cada 30 s, con el estado actual | solo ante alerta o normalización, apenas ocurre |
| latido | — | cada 300 s |
| transporte | POST CoAP confirmable a `coap://[raíz]/bodega` | igual |

Todos los mensajes son confirmables en los dos modos, para que la PDR compare
lo mismo. Cada nodo tiene un mensaje en vuelo y una cola de 6 donde las alertas
se adelantan a los reportes.

**Por qué un latido de 5 min.** El latido es lo que le permite al sink
distinguir «nada pasó» de «el nodo murió». Con 5 min, un nodo caído se detecta
en 10 a 15 min (dos o tres latidos perdidos), dentro del intervalo de registro
de 15 min que suele exigirse en cadena de frío, y el tráfico baja 10 veces
frente al reporte cada 30 s. Un latido más corto acerca el modo EVENTO al
periódico; uno más largo deja nodos muertos sin detectar por media hora.

### Medición

- Cada nodo imprime en ASCII: `GEN` (mensaje generado, con número de
  secuencia), `TX` (entregado a CoAP), `EVT` (instante del evento), `RX` /
  `TIMEOUT` y, cada 60 s locales, `EN` con los contadores Energest acumulados
  (CPU, LPM, TX, LISTEN, total). El sink imprime `REG` por cada POST con el
  payload y los saltos, que salen del hop limit: `64 − ttl + 1`.
- **Ventana:** se simulan 2110 s y se mide de 300 a 2100 s (30 min). Los
  primeros 5 min son el arranque de RPL y de TSCH y se descartan.
- **Energía** por nodo en mJ con el modelo CC2420 + MSP430 a 3 V: TX 17,4 mA,
  RX/escucha 18,8 mA, CPU 1,8 mA, LPM 0,0545 mA, sobre la diferencia de los
  contadores Energest en 300 s y 2100 s.
- **Latencia de la alerta:** desde la línea `EVT` en el nodo hasta el primer
  `REG` en el sink de un mensaje de ese nodo que ya lleva ese evento (cada
  mensaje lleva `e=<último evento visto>`). En PERIODICO la alerta viaja en el
  siguiente reporte, así que se mide igual en los dos modos.
- **PDR:** `(nodo, seq)` únicos registrados en el sink sobre los generados en
  la ventana (menos los últimos 40 s, que no alcanzan a cerrar las
  retransmisiones CoAP).

### CSMA frente a TSCH: por qué hacen falta los dos

Contiki-NG con CSMA no tiene RDC: **la radio queda encendida todo el tiempo**
y la escucha domina la energía. Reportar menos casi no cambia el consumo,
porque lo que se ahorra en TX es una fracción mínima de lo que se gasta en
escuchar. Por eso la matriz es {PERIODICO, EVENTO} × {CSMA, TSCH con
Orchestra}: TSCH es el MAC con ciclo de trabajo, y ahí la radio solo se
enciende en las celdas del horario.

**Una advertencia sobre el CPU.** En Cooja motes el código corre en tiempo
simulado cero y la plataforma nunca pasa a LPM: Energest cuenta CPU el 100 %
del tiempo. El término de CPU (9,72 J por nodo en 30 min) es entonces un piso
constante, igual en todos los escenarios, que no dice nada del firmware. Por
eso se reporta la energía de radio aparte y la reducción de la hipótesis se
calcula sobre ella; la reducción sobre la energía total queda también en
`evidencia/resumen.md`.

## Reproducir

Desde la **raíz del repo**, una línea por escenario. Cada una compila, corre
Cooja headless y deja `proyecto/evidencia/<mac>-<modo>-s<semilla>.log`. Correr
de a una: el Mac se cuelga con dos Cooja en paralelo.

```bash
docker run --rm -e CCACHE_DISABLE=1 -e MAC=csma -e MODO=periodico -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/proyecto/correr.sh
docker run --rm -e CCACHE_DISABLE=1 -e MAC=csma -e MODO=evento    -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/proyecto/correr.sh
docker run --rm -e CCACHE_DISABLE=1 -e MAC=tsch -e MODO=periodico -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/proyecto/correr.sh
docker run --rm -e CCACHE_DISABLE=1 -e MAC=tsch -e MODO=evento    -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/proyecto/correr.sh

# con los logs que haya: CSV, evidencia/resumen.md y resultados/resumen.json
python3 proyecto/analizar.py
```

Para otras semillas se cambia `SEMILLA` (es la semilla de Cooja y la del
modelo). `correr.sh` acepta también `SEGUNDOS` (default 2110) y `LIMITE_S`, el
tope de reloj de pared para Cooja (default 1800). Para la GUI, abrir
`bodega.csc` en Cooja después de compilar con los mismos `MODO` y `MAC`.

Las variantes fuera de la matriz principal se reproducen con las mismas
líneas y estas variables; `VARIANTE` solo nombra el log
(`<mac>-<variante>-<modo>-s<n>.log`) y `analizar.py` la reconoce por el nombre:

| variante | variables | qué prueba |
|---|---|---|
| `p85`, `p70` | `EXITO_RX=0.85` o `0.7` | canal con pérdidas: éxito de recepción en el borde del alcance de UDGM, que baja con la distancia |
| `u47c6` | `ORCH_UNICAST=47 ORCH_COMUN=97 COAP_TIMEOUT=6` | horario TSCH más ralo, con el timeout de CoAP ajustado |
| `u101c10` | `ORCH_UNICAST=101 ORCH_COMUN=199 COAP_TIMEOUT=10` | horario todavía más ralo |

`COAP_TIMEOUT` necesita que `coap-constants.h` de Contiki-NG acepte
`COAP_CONF_RESPONSE_TIMEOUT`; `correr.sh` lo parcha solo si falta (sin el
flag sigue en 3 s, como upstream). Las variantes sin `c` (`u47`, `u101`, `u151`) usan los 3 s por
defecto y quedan como evidencia de por qué hubo que subirlo.

Para el deck: `python3 proyecto/presentacion/generar-datos.py` después de
`analizar.py` reescribe `presentacion/datos.js`.

## Resultados

Tres semillas (1, 2 y 3) por escenario, 12 corridas de 2110 s simulados,
medidas en la ventana de 300 a 2100 s. Energía promedio por nodo sensor (13
nodos, sin el sink) en esos 30 min. Detalle por nodo, por corrida y por alerta
en [evidencia/resumen.md](evidencia/resumen.md) y en los CSV de
`evidencia/`; lo que lee el deck, en
[resultados/resumen.json](resultados/resumen.json).

| MAC | modo | E radio mJ | E total mJ | duty radio | generados | PDR | alerta mediana | p95 | máx |
|---|---|---|---|---|---|---|---|---|---|
| CSMA | periódico | 101.513,2 | 111.233,2 | 100 % | 2287 | 100 % | 18,6 s | 28,0 s | 28,1 s |
| CSMA | evento | 101.518,5 | 111.238,5 | 100 % | 318 | 100 % | 80 ms | 125 ms | 133 ms |
| TSCH | periódico | 2.855,0 | 12.575,0 | 2,82 % | 2287 | 100 % | 19,0 s | 28,1 s | 28,8 s |
| TSCH | evento | 2.801,3 | 12.521,3 | 2,76 % | 318 | 100 % | 433 ms | 602 ms | 692 ms |

**Reducción de la energía de radio, evento frente a periódico: 0,0 % con CSMA
y 1,9 % con TSCH** (0,0 % y 0,4 % sobre la energía total, que arrastra el piso
constante del CPU). Cada escenario tiene 42 alertas medidas (14 por semilla) y
ninguna se perdió.

Latencia mediana de la alerta en modo EVENTO por saltos reales (hop limit en
el sink):

| saltos | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| CSMA | 28 ms | 40 ms | 84 ms | 103 ms |
| TSCH | 118 ms | 292 ms | 433 ms | 550 ms |

### Qué dicen los números

**La hipótesis se refuta.** Reportar por evento manda 7,2 veces menos
mensajes (318 frente a 2287) y casi no cambia la energía:

- **Con CSMA la radio nunca se apaga** (duty 100 %). Transmitir es el 0,08 %
  de la energía de radio en modo periódico (85 de 101.513 mJ); el resto es
  escucha. Mandar menos deja la radio escuchando en vez de transmitir, y como en
  el CC2420 escuchar (18,8 mA) cuesta más que transmitir (17,4 mA), el modo
  EVENTO gasta 5 mJ *más* por nodo. La diferencia es despreciable, pero muestra
  que el tráfico no es la variable.
- **Con TSCH y Orchestra la radio baja a un duty de 2,8 %**, 36 veces menos
  energía de radio que CSMA. Pero de ese 2,8 % casi todo es la escucha de las
  celdas del horario (EB, celda común cada 31 slots, celda unicast cada 17), que
  ocurre haya o no datos. El tráfico de aplicación es el 1,9 % de la energía de
  radio en promedio y llega a 5 o 6 % solo en los relevos más cargados (nodos
  3 y 5, que reenvían lo de las cámaras de atrás); en las hojas de 4 saltos es
  0,4 % (tabla por nodo en `evidencia/resumen.md`).
- **El resto de la hipótesis sí se cumple.** La alerta llega en milisegundos
  (80 ms con CSMA, 433 ms con TSCH), contra 19 s del periódico, que espera el
  siguiente reporte. La PDR no empeora: 100 % en los cuatro escenarios, con 0
  timeouts CoAP. Ojo: el medio UDGM no pierde tramas (`success_ratio` 1,0), así
  que la PDR mide colas y ruteo, no un canal con pérdidas, y no discrimina
  entre modos.

**La palanca es el MAC, no la aplicación.** Una corrida de sensibilidad apunta
en esa dirección, pero es una observación, no un resultado (TSCH, slotframes
47/97 en vez de 17/31, una sola semilla). Con el horario más ralo, el modo
EVENTO baja a 1.053,8 mJ de radio (duty 1,04 %, PDR 100 %, alerta mediana
1,3 s), un 62 % menos que EVENTO con el horario por defecto: ese ahorro es del
horario, no del modo. Entrega todo, pero al límite: 31 de sus 122 mensajes
llegan duplicados al sink, porque la ida y vuelta supera el timeout de ACK de
CoAP y el nodo reintenta.

El modo PERIODICO con el mismo horario pierde el ruteo. Los nodos 8, 10, 11 y
14 quedan fuera del DODAG desde antes de la ventana (hay `local repair (DAO max
rtx)`, `TSCH leaving` y 156 `could not enqueue EB packet`). La aplicación
descarta 354 mensajes porque el nodo no es alcanzable, CoAP agota sus
reintentos 18 veces, la PDR cae a 53,4 % y se pierden 5 de las 14 alertas (la
mediana de 23,8 s de `evidencia/resumen.md` se calcula solo sobre las que
llegaron). La energía de esa corrida viene de un estado patológico y no se
compara.

Repetido con la semilla 2 (`evidencia/tsch-lento-periodico-s2.log`), el
periódico vuelve a caer: PDR 48,0 %, 26 timeouts CoAP, 384 descartes, los nodos
10, 11 y 14 sin entregar nada en la ventana y otra vez 5 de las 14 alertas
perdidas. La caída no es de una semilla. Lo que sigue sin poder separarse es si
el periódico cae por capacidad o por un colapso de arranque: la aplicación empieza a enviar antes de que se forme la
red (`nodo.c`, al inicio del proceso). Falta repetirlo con más semillas y con
la aplicación esperando a estar en el DODAG, y correr el evento con más
semillas.

### Limitaciones

- **CPU en Cooja motes:** el código corre en tiempo simulado cero y la
  plataforma nunca pasa a LPM, así que Energest cuenta CPU el 100 % del tiempo.
  El término de CPU es un piso de 9.720 mJ por nodo igual en todo; por eso la
  reducción se calcula sobre la radio.
- **Canal ideal:** UDGM con éxito 1,0. Con pérdidas, el periódico tendría más
  retransmisiones y la diferencia de energía en TSCH crecería algo; no se corrió.
- **Una sola semilla en la sensibilidad** y un solo par de slotframes.
