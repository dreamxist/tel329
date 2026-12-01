# Bajo Cero · red de sensores para cadena de frío

¿Conviene que los sensores de una bodega refrigerada reporten solo cuando pasa algo
en vez de cada 30 segundos? Este repo lo mide en una red simulada de 14 nodos sobre
802.15.4, 6LoWPAN, RPL y CoAP, con Contiki-NG y Cooja, comparando CSMA con TSCH.

Proyecto del grupo Bajo Cero (Francisco Zúñiga, Francisco Castillo e Ignacio Muñoz)
para el ramo TEL329 Redes de Sensores Inalámbricas, UTFSM, segundo semestre de 2026.
La propuesta inscrita está en [docs/propuesta-inscripcion.pdf](docs/propuesta-inscripcion.pdf).

## Qué se encontró

La hipótesis era que reportar por evento (temperatura sobre 6 °C o puerta abierta,
más un latido cada 5 min) baja más de un 80 % el consumo frente al reporte cada 30 s,
con la alerta llegando al sink en pocos segundos y sin empeorar la entrega de paquetes.
Se midió el consumo por nodo con Energest, la latencia de la alerta extremo a extremo
y la entrega de paquetes (PDR).

Con un canal ideal **se refuta**: el modo evento manda 7,2 veces menos mensajes, pero
la energía de radio baja 0 % con CSMA y 2,1 % con TSCH, porque lo que gasta la radio
es escuchar, no transmitir. Con un canal con pérdidas (70 % de éxito en el borde del
alcance) y TSCH **se cumple**: el evento gasta 81,3 % menos energía de radio, entrega
el 100 % de los mensajes contra 57,9 % del periódico y no pierde ninguna de las 42
alertas, mientras el periódico pierde 17. El detalle está en [Resultados](#resultados).

## Qué hay en el repo

```
├── sink.c              raíz RPL Lite (y coordinador TSCH) + servidor CoAP, recurso "bodega"
├── nodo.c              un solo firmware para los 13 sensores; el rol sale del node_id
├── modelo.h            el mundo simulado: roles, temperaturas, calentamientos y aperturas
├── project-conf.h      Energest encendido, logs, transacciones CoAP, arranque TSCH
├── Makefile            MODO=periodico|evento · MAC=csma|tsch · SEMILLA=<n>
├── bodega.csc          la bodega en Cooja: 14 motes, UDGM 30 m
├── js/volcar-log.js    script headless que vuelca el Mote output con tiempo simulado
├── correr.sh           compila y corre UN escenario en Cooja headless (dentro del contenedor)
├── lote.sh             corre en serie una cola de escenarios (una línea por corrida)
├── analizar.py         de los logs a CSV, evidencia/resumen.md y resultados/resumen.json
├── evidencia/          logs de cada corrida, CSV por nodo y por alerta, resumen.md
│   └── v1/             primera medición con canal ideal, reemplazada por la de evidencia/; se guarda como historia
├── resultados/         resumen.json, el que lee el deck
├── presentacion/       el deck: bodega en 3D, simulación en vivo y resultados
├── docs/               caso de negocio con sus fuentes y la propuesta inscrita
└── contiki-ng/         clon de Contiki-NG, fuera de git (ver Reproducir)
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

Hace falta Docker (o OrbStack) y Contiki-NG clonado en la raíz del repo, donde lo
buscan el `Makefile` y `correr.sh`. Está en `.gitignore`:

```bash
git clone https://github.com/contiki-ng/contiki-ng.git
```

Desde la **raíz del repo**, una línea por escenario. Cada una compila, corre
Cooja headless y deja `evidencia/<mac>-<modo>-s<semilla>.log`. Correr
de a una: el Mac se cuelga con dos Cooja en paralelo.

```bash
docker run --rm -e CCACHE_DISABLE=1 -e MAC=csma -e MODO=periodico -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/correr.sh
docker run --rm -e CCACHE_DISABLE=1 -e MAC=csma -e MODO=evento    -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/correr.sh
docker run --rm -e CCACHE_DISABLE=1 -e MAC=tsch -e MODO=periodico -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/correr.sh
docker run --rm -e CCACHE_DISABLE=1 -e MAC=tsch -e MODO=evento    -e SEMILLA=1 -v "$PWD"/contiki-ng:/home/user/contiki-ng -v ~/.gradle-contiker:/home/user/.gradle -v "$PWD":/work contiker/contiki-ng /work/correr.sh

# con los logs que haya: CSV, evidencia/resumen.md y resultados/resumen.json
python3 analizar.py
```

Para correr muchas sin vigilarlas, se escribe una cola con una corrida por
línea (`MAC MODO SEMILLA [VAR=valor ...]`, `#` comenta) y se lanza
`./lote.sh cola.txt > lote.log 2>&1`; las corre en serie, nunca dos a la vez.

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

Para el deck: `python3 presentacion/generar-datos.py` después de
`analizar.py` reescribe `presentacion/datos.js`.

## Resultados

Tres semillas (1, 2 y 3) por punto, cada corrida de 2110 s simulados y medida
en la ventana de 300 a 2100 s. Energía promedio por nodo sensor (13 nodos, sin
el sink) en esos 30 min. Cada escenario tiene 42 alertas medidas (14 por
semilla). Detalle por nodo, por corrida y por alerta en
[evidencia/resumen.md](evidencia/resumen.md) y en los CSV de `evidencia/`; lo
que lee el deck, en [resultados/resumen.json](resultados/resumen.json).

### Matriz base: canal ideal, horario por defecto

| MAC | modo | E radio mJ | E total mJ | duty radio | generados | PDR | alertas perdidas | alerta mediana | p95 |
|---|---|---|---|---|---|---|---|---|---|
| CSMA | periódico | 101.513,2 | 111.233,2 | 100 % | 2287 | 100 % | 0 de 42 | 18,6 s | 28,0 s |
| CSMA | evento | 101.518,5 | 111.238,5 | 100 % | 318 | 100 % | 0 de 42 | 76 ms | 111 ms |
| TSCH | periódico | 2.861,0 | 12.581,0 | 2,82 % | 2287 | 100 % | 0 de 42 | 19,1 s | 28,1 s |
| TSCH | evento | 2.801,1 | 12.521,1 | 2,76 % | 318 | 100 % | 0 de 42 | 434 ms | 603 ms |

Reducción de la energía de radio, evento frente a periódico: **0,0 % con CSMA
y 2,1 % con TSCH** (0,0 % y 0,5 % sobre la energía total, que arrastra el piso
constante del CPU).

Latencia mediana de la alerta en modo evento por saltos reales (hop limit en
el sink). Con TSCH algunos nodos del fondo llegan por un camino de 5 saltos:

| saltos | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| CSMA | 30 ms | 51 ms | 93 ms | 85 ms | |
| TSCH | 118 ms | 292 ms | 433 ms | 561 ms | 599 ms |

### Variantes: canal con pérdidas y horario TSCH

El canal con pérdidas es UDGM con éxito de recepción de 85 o 70 % en el borde
de los 30 m, que baja con la distancia. Los horarios son los slotframes
unicast/común de Orchestra, con el timeout de CoAP ajustado a cada uno.

| escenario | modo | E radio mJ | duty radio | PDR | alertas perdidas | alerta mediana | p95 |
|---|---|---|---|---|---|---|---|
| CSMA, canal 70 % | periódico | 101.509,0 | 100 % | 100 % | 0 de 42 | 18,6 s | 28,0 s |
| CSMA, canal 70 % | evento | 101.517,9 | 100 % | 100 % | 0 de 42 | 97 ms | 175 ms |
| TSCH, canal 85 % | periódico | 2.896,4 | 2,86 % | 100 % | 0 de 42 | 19,1 s | 28,3 s |
| TSCH, canal 85 % | evento | 2.808,1 | 2,77 % | 100 % | 0 de 42 | 456 ms | 772 ms |
| TSCH, canal 70 % | periódico | 15.007,8 | 14,79 % | 57,9 % | 17 de 42 | 21,6 s | 232,8 s |
| TSCH, canal 70 % | evento | 2.811,9 | 2,77 % | 100 % | 0 de 42 | 517 ms | 1,27 s |
| TSCH 47/97, CoAP 6 s | periódico | 3.877,1 | 3,83 % | 84,6 % | 7 de 42 | 21,9 s | 94,0 s |
| TSCH 47/97, CoAP 6 s | evento | 1.048,9 | 1,04 % | 99,4 % | 1 de 42 | 1,27 s | 2,98 s |
| TSCH 101/199, CoAP 10 s | periódico | 6.779,0 | 6,68 % | 32,4 % | 23 de 42 | 124,4 s | 933,5 s |
| TSCH 101/199, CoAP 10 s | evento | 561,6 | 0,56 % | 99,0 % | 0 de 42 | 2,98 s | 16,0 s |

Reducción de la energía de radio del evento frente al periódico de la misma
fila: 0,0 % con CSMA y canal 70 %, 3,0 % con TSCH y canal 85 %, **81,3 % con
TSCH y canal 70 %**, 73,0 % con 47/97 y 91,7 % con 101/199. Las corridas de una
sola semilla (`u47`, `u101`, `u151`, `u151c15`) quedan en `evidencia/` como
registro de cómo se llegó a los timeouts; no entran en las tablas.

### Qué dicen los números

**Con un canal ideal la hipótesis de energía se refuta.** Reportar por evento
manda 7,2 veces menos mensajes (318 frente a 2287) y la energía de radio baja
2,1 % con TSCH y nada con CSMA. Con CSMA la radio nunca se apaga y transmitir
es el 0,08 % de su energía (85 de 101.513 mJ): mandar menos deja la radio
escuchando en vez de transmitir, y como en el CC2420 escuchar (18,8 mA) cuesta
más que transmitir (17,4 mA), el evento gasta 5 mJ más por nodo. Con TSCH y
Orchestra la radio baja a un duty de 2,8 %, 35 veces menos energía que CSMA,
pero casi todo es la escucha de las celdas del horario (EB, celda común cada 31
slots, unicast cada 17), que ocurre haya o no datos. Transmitir es el 2,1 % de
la energía de radio en modo periódico. Sin pérdidas cada mensaje sale al primer
intento y no hay nada que ahorrar.

**Con un canal real la hipótesis se cumple en los tres criterios.** Con 70 % de
éxito en el borde y TSCH, el evento gasta 81,3 % menos energía de radio que el
periódico (2.812 frente a 15.008 mJ, 5,3 veces menos), entrega el 100 % de sus
mensajes contra 57,9 % del periódico y no pierde ninguna alerta, mientras el
periódico pierde 17 de 42. La alerta más lenta del modo evento con el horario
por defecto, con y sin pérdidas, tardó 2,6 s, bajo la meta de 5 s. Con 85 % de
éxito los dos modos todavía entregan todo y la diferencia de energía es de
3,0 %: el efecto aparece cuando el canal pierde lo bastante para saturar los
relevos.

El 81,3 % es un promedio que hay que leer con cuidado. El periódico colapsó en
2 de las 3 semillas (PDR 33,9 % y 40,4 %, con 20.282 y 21.815 mJ de radio) y en
la semilla 2 aguantó: entregó 99,3 % gastando 2.927 mJ, casi lo mismo que el
evento. El evento, en cambio, dio lo mismo en las tres (2.811 a 2.813 mJ,
100 %). Con un canal así el periódico está al borde del colapso y cae o no
según el orden en que se pierden las tramas; el evento queda lejos de ese borde.

**El mecanismo.** Cada trama perdida se reintenta en la capa MAC y, si no
llega, CoAP la reintenta otra vez. Con un reporte cada 30 s por nodo, los
reintentos llenan la cola TSCH de los relevos: en las semillas que colapsan hay
191 y 356 líneas `add packet failed`, casi todas del nodo 3, el relevo de un
salto por el que pasa lo de las cámaras de atrás. Los DAO no pasan, RPL hace `local repair
(DAO max rtx)` y los nodos del fondo quedan sin padre (`no parent, scheduling
periodic DIS`, 116 veces en la semilla 1). Un nodo TSCH que deja la red vuelve
a escanear con la radio encendida para encontrar un EB, y eso es lo que sube la
energía: con canal 70 % el duty del periódico llega a 39,3 % en el nodo 10 y
a 28 o 30 % en los nodos 11, 12 y 14, los de la cámara 4 y el andén 2, contra
2,8 % en todos los nodos del evento. Mientras tanto la cola de la aplicación se
llena y descarta 855 mensajes en las tres semillas. El modo evento manda 7
veces menos y sus reintentos caben en el horario.

**Con un horario más ralo el evento ahorra más, pero la alerta se alarga.** Con
slotframes 101/199 el evento baja a 561,6 mJ de radio (duty 0,56 %), 80,4 %
menos que el periódico con el horario por defecto, y entrega 99,0 % sin perder
alertas. El costo es la latencia: cada salto espera su ranura y la alerta tiene
mediana 3,0 s y p95 de 16,0 s, sobre la meta de 5 s. El periódico no cabe en
ese horario (PDR 32,4 %, 23 de 42 alertas perdidas). Con 47/97 el evento queda
en 1.048,9 mJ con p95 de 3,0 s, pero pierde 1 de 42 alertas, y el periódico ya
se cae en 2 de las 3 semillas (PDR 62,8 % y 90,9 %; la semilla 1 entregó todo).

**El timeout de CoAP hubo que ajustarlo.** Contiki-NG usa 3 s de
`COAP_RESPONSE_TIMEOUT`. Con ranuras ralas la ida y vuelta de varios saltos
supera ese tiempo, el nodo reintenta un mensaje que ya iba a llegar y la red se
llena de duplicados: con 101/199 y 3 s el evento entregó 67,9 % y el periódico
39,9 % (una semilla). El RFC 7252 (§4.8.1) deja `ACK_TIMEOUT` como parámetro
ajustable según la red, así que se subió a 6 s para 47/97 y a 10 s para
101/199. `correr.sh` lo pasa como `COAP_CONF_RESPONSE_TIMEOUT`.

**Los reportes parten al unirse al DODAG.** En la primera ronda los nodos
generaban reportes desde el arranque y, al unirse, salían en ráfaga; con el
horario ralo eso confundía un colapso de arranque con uno de capacidad. Ahora
cada nodo empieza a reportar (y a mandar latidos) cuando se une por primera vez
a la red (`UNION` en el log, `nodo.c`); los eventos se generan desde el
arranque. Después se generan siempre, esté o no alcanzable, para que una caída
de la red cuente como pérdida.

### El caso de negocio

Mantener la red de 13 nodos cuesta del orden de USD 200 al año en pilas y
visitas en el peor caso, y lo que protege vale miles a cientos de miles: un
pallet de vacunas con una excursión no se libera y puede valer hasta
USD 500.000, así que evitar uno en 10 años paga la red 250 veces; perder el 1 %
de un contenedor de cerezas (≈USD 81.000) paga 4 años de red, y recortar 1 %
de la energía de refrigeración de una bodega de 100 × 50 × 8 m con el aviso de
puerta son USD 2.000 a 2.600 al año. Ninguna norma pide alertas en segundos;
el valor está en registrar cada apertura de puerta, disparar la acción del WMS
(cuarentena del lote, bloqueo de la ubicación) al cruzar el umbral y reportar
con historia completa frente a registradores que leen cada 5 a 60 minutos.
Cifras, fuentes y cuentas en [docs/caso-bodega.md](docs/caso-bodega.md).

### Limitaciones

- **CPU en Cooja motes:** el código corre en tiempo simulado cero y la
  plataforma nunca pasa a LPM, así que Energest cuenta CPU el 100 % del tiempo.
  El término de CPU es un piso de 9.720 mJ por nodo igual en todo; por eso la
  reducción se calcula sobre la radio.
- **El canal es UDGM:** la pérdida crece con la distancia pero no hay paredes,
  multitrayecto ni interferencia externa. El 70 % en el borde es un punto
  elegido, no medido en una bodega real.
- **Tres semillas por punto:** alcanzan para ver que el periódico con canal 70 %
  o con horario 47/97 está al borde del colapso, no para estimar con qué
  probabilidad cae. El promedio de energía del periódico con pérdidas mezcla
  corridas que colapsan con una que no.
- **Un solo par de slotframes por horario y un timeout CoAP por horario,**
  elegidos a mano. No se buscó el horario que deje la alerta bajo 5 s con el
  mayor ahorro.
- **Sin hardware ni batería en días:** la energía está en mJ en 30 min; la
  duración de las pilas en `docs/caso-bodega.md` es una cuenta gruesa sobre el duty.

## Presentación

El deck está en `presentacion/` y no necesita compilar: es HTML, CSS y JS con
Chart.js y Three.js desde CDN. Se abre con un servidor estático en esa
carpeta, porque los módulos y `datos.js` no cargan desde `file://`:

```bash
python3 -m http.server 8767 --directory presentacion
```

y después `http://localhost:8767/`. Se avanza con las flechas, espacio, Re Pág
y Av Pág, la rueda o deslizando. Por defecto es un recorrido: la bodega en 3D
queda fija detrás (`bodega3d.js`) y cada lámina es una toma de cámara. Otros
modos por parámetro:

- `?scroll`: el deck de siempre, una lámina bajo otra.
- `?estatico`: sin movimiento, para exportar a PDF (una lámina por página al
  imprimir).
- `?guion`: solo los títulos, para ensayar.
- `?video`: mantiene el recorrido 3D y reemplaza la simulación en vivo por `assets/demo.mp4`.
- `?grabar#bodega`: el recorrido por escenarios sin barra, el que graba
  `assets/demo.mp4`.

Las cifras salen todas de `datos.js`, que escribe
`presentacion/generar-datos.py` desde `resultados/resumen.json`; cada
`<span data-r="…">` lo llena `resultados.js` y, si falta el dato, dice
«pendiente». Lo escrito a mano (los estados del veredicto, «7 veces», «35
veces») hay que revisarlo si se vuelve a correr.

La estructura sigue la pauta de 15 minutos de la Lección 0:

| parte | láminas |
|---|---|
| Introducción, 3 a 5 min | portada, el problema, hipótesis y objetivos, arquitectura, la bodega en 3D, estado del arte, metodología, los dos modos |
| Demo, 5 min | simulación en vivo sobre la bodega (en `?scroll` y `?estatico`, el video `assets/demo.mp4`) |
| Conclusiones y preguntas, 7 min | energía, la radio, un canal real, con pérdidas, la alerta, la hipótesis, impacto, lo que se juega, lo que logramos, preguntas |
| Anexos | A1 por qué gasta escuchar, A2 horario TSCH, A3 entrega en cada canal, A4 resultados completos |

## Trampas del entorno

Ninguna tira error:

1. **Cooja compila sin `$HOME`.** Al compilar un mote desde la GUI arma un entorno
   mínimo con `PATH`, `CC` y `LIBNAME`, y nada más. Un `Makefile` que dependa de
   `$HOME` compila en la terminal y falla al abrir la simulación con un
   `/Makefile.include: No such file or directory`. Por eso el `Makefile` busca
   Contiki-NG primero dentro del repo.
2. **Los `printf` van en ASCII puro.** Un guión largo o una tilde salen corruptos en
   el *Mote Output*.
3. **`node_id` vale 0 en Cooja sin IPv6.** No afecta a este proyecto, que corre con
   RPL/IPv6, pero sí a cualquier build NullNet que se arme encima.
