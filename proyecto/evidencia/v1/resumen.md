# Resultados medidos · Bajo Cero

Generado por `analizar.py` el 2026-11-30T20:35:10+00:00. Semillas: 1, 2, 3. Ventana de medicion: 300-2100 s (1800 s); lo anterior es arranque de RPL/TSCH y se descarta. Energia promedio por nodo sensor (13 nodos, sin el sink) en la ventana.

Modelo de energia: CC2420 + MSP430 a 3 V: TX 17,4 mA, RX/escucha 18,8 mA, CPU 1,8 mA, LPM 0,0545 mA, sobre los contadores Energest de la ventana de 30 min. En Cooja motes el CPU nunca pasa a LPM (Energest cuenta CPU todo el tiempo), asi que el CPU es un piso constante de 9,72 J por nodo igual en todos los escenarios; reduccion_pct se calcula sobre la energia de radio.

## Por escenario

| MAC | modo | E total mJ | E radio mJ | TX mJ | RX/escucha mJ | CPU mJ | duty radio % | generados | recibidos | PDR % | timeouts CoAP* | descartes cola* |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| csma | periodico | 111.233,2 | 101.513,2 | 85,1 | 101.428,0 | 9.720,0 | 100,000 | 2287 | 2287 | 100,00 | 0 | 0 |
| csma | evento | 111.238,5 | 101.518,5 | 18,3 | 101.500,2 | 9.720,0 | 100,000 | 318 | 318 | 100,00 | 0 | 0 |
| tsch | periodico | 12.575,0 | 2.855,0 | 57,1 | 2.798,0 | 9.720,0 | 2,817 | 2287 | 2287 | 100,00 | 0 | 3 |
| tsch | evento | 12.521,3 | 2.801,3 | 18,2 | 2.783,1 | 9.720,0 | 2,761 | 318 | 318 | 100,00 | 0 | 0 |

\* timeouts y descartes se cuentan en toda la corrida, arranque incluido; generados, recibidos y PDR solo en la ventana.

## Reduccion de evento frente a periodico

| MAC | sobre energia de radio | sobre energia total (CPU incluido) |
|---|---|---|
| csma | 0,0 % | 0,0 % |
| tsch | 1,9 % | 0,4 % |

## Latencia de la alerta

Desde el instante del evento en el nodo (linea EVT) hasta el primer REG en el sink con un e >= ese evento. En modo periodico la alerta viaja en el siguiente reporte.

| MAC | modo | n | mediana ms | p95 ms | max ms | alertas sin llegar |
|---|---|---|---|---|---|---|
| csma | periodico | 42 | 18.580,2 | 27.971,5 | 28.104,7 | 0 |
| csma | evento | 42 | 79,7 | 124,6 | 132,7 | 0 |
| tsch | periodico | 42 | 18.976,9 | 28.123,5 | 28.847,4 | 0 |
| tsch | evento | 42 | 433,4 | 602,1 | 692,3 | 0 |

### Por saltos (saltos IPv6 reales, del hop limit en el sink)

| MAC | modo | saltos | n | mediana ms |
|---|---|---|---|---|
| csma | periodico | 1 | 6 | 14.530,9 |
| csma | periodico | 2 | 9 | 25.053,7 |
| csma | periodico | 3 | 12 | 11.568,2 |
| csma | periodico | 4 | 15 | 18.089,8 |
| csma | evento | 1 | 6 | 27,9 |
| csma | evento | 2 | 9 | 39,6 |
| csma | evento | 3 | 12 | 84,2 |
| csma | evento | 4 | 15 | 102,7 |
| tsch | periodico | 1 | 6 | 14.904,6 |
| tsch | periodico | 2 | 7 | 21.240,3 |
| tsch | periodico | 3 | 14 | 17.399,4 |
| tsch | periodico | 4 | 15 | 18.452,4 |
| tsch | evento | 1 | 6 | 117,6 |
| tsch | evento | 2 | 9 | 292,3 |
| tsch | evento | 3 | 11 | 433,4 |
| tsch | evento | 4 | 14 | 549,9 |
| tsch | evento | 5 | 2 | 576,9 |

## Energia de radio por nodo (promedio de semillas)

Los nodos cerca del sink reenvian el trafico de los de atras, asi que el ahorro posible es mayor en ellos.

| nodo | rol | saltos | csma periodico mJ | csma evento mJ | csma reduccion % | tsch periodico mJ | tsch evento mJ | tsch reduccion % |
|---|---|---|---|---|---|---|---|---|
| 2 | camara | 1 | 101.504,1 | 101.517,3 | 0,0 | 2.893,4 | 2.808,2 | 2,9 |
| 3 | camara | 1 | 101.501,3 | 101.516,9 | 0,0 | 3.002,8 | 2.820,1 | 6,1 |
| 4 | camara | 2 | 101.512,1 | 101.518,4 | 0,0 | 2.866,3 | 2.802,7 | 2,2 |
| 5 | camara | 2 | 101.507,1 | 101.517,5 | 0,0 | 2.964,8 | 2.817,8 | 5,0 |
| 6 | puerta | 2 | 101.514,1 | 101.518,4 | 0,0 | 2.805,9 | 2.798,7 | 0,3 |
| 7 | camara | 3 | 101.515,0 | 101.518,7 | 0,0 | 2.829,3 | 2.800,2 | 1,0 |
| 8 | camara | 3 | 101.511,0 | 101.518,2 | 0,0 | 2.855,7 | 2.804,4 | 1,8 |
| 9 | puerta | 3 | 101.515,9 | 101.518,7 | 0,0 | 2.855,1 | 2.802,4 | 1,8 |
| 10 | camara | 4 | 101.518,1 | 101.519,3 | 0,0 | 2.803,3 | 2.791,2 | 0,4 |
| 11 | camara | 4 | 101.517,9 | 101.519,2 | 0,0 | 2.805,8 | 2.793,4 | 0,4 |
| 12 | puerta | 4 | 101.517,7 | 101.519,0 | 0,0 | 2.818,1 | 2.794,9 | 0,8 |
| 13 | anden | 2 | 101.518,3 | 101.519,5 | 0,0 | 2.813,0 | 2.791,9 | 0,7 |
| 14 | anden | 4 | 101.518,3 | 101.519,6 | 0,0 | 2.802,0 | 2.790,4 | 0,4 |

## Sensibilidad: TSCH con slotframes de Orchestra mas largos

Fuera de la matriz principal y de resumen.json. `lento` = unicast 47 y celda comun 97 slots (los defaults son 17 y 31): menos celdas activas, menos escucha.

| MAC | variante | semilla | modo | E radio mJ prom | duty % | PDR % | alerta mediana ms | timeouts CoAP | reduccion radio % |
|---|---|---|---|---|---|---|---|---|---|
| tsch | lento | 1 | periodico | 2.311,7 | 2,284 | 53,40 | 23.796,4 | 18 |  |
| tsch | lento | 1 | evento | 1.053,8 | 1,040 | 100,00 | 1.276,8 | 0 | 54,4 |
| tsch | lento | 2 | periodico | 5.360,1 | 5,287 | 47,96 | 61.717,4 | 26 |  |

## Por corrida

| MAC | modo | semilla | E radio mJ prom | duty % | PDR % | alertas n | mediana ms |
|---|---|---|---|---|---|---|---|
| csma | periodico | 1 | 101.513,1 | 100,000 | 100,00 | 14 | 16.542,6 |
| csma | periodico | 2 | 101.513,2 | 100,000 | 100,00 | 14 | 20.060,6 |
| csma | periodico | 3 | 101.513,2 | 100,000 | 100,00 | 14 | 17.146,2 |
| csma | evento | 1 | 101.518,5 | 100,000 | 100,00 | 14 | 69,2 |
| csma | evento | 2 | 101.518,5 | 100,000 | 100,00 | 14 | 86,2 |
| csma | evento | 3 | 101.518,5 | 100,000 | 100,00 | 14 | 70,1 |
| tsch | periodico | 1 | 2.854,8 | 2,817 | 100,00 | 14 | 16.718,7 |
| tsch | periodico | 2 | 2.857,8 | 2,820 | 100,00 | 14 | 20.271,2 |
| tsch | periodico | 3 | 2.852,5 | 2,814 | 100,00 | 14 | 17.598,4 |
| tsch | evento | 1 | 2.800,9 | 2,760 | 100,00 | 14 | 430,3 |
| tsch | evento | 2 | 2.801,3 | 2,761 | 100,00 | 14 | 432,8 |
| tsch | evento | 3 | 2.801,6 | 2,761 | 100,00 | 14 | 448,9 |

## Nodos

| id | rol | x | y | saltos |
|---|---|---|---|---|
| 1 | sink | 0 | 20 | 0 |
| 2 | camara | 25 | 10 | 1 |
| 3 | camara | 25 | 30 | 1 |
| 4 | camara | 50 | 10 | 2 |
| 5 | camara | 50 | 30 | 2 |
| 6 | puerta | 45 | 20 | 2 |
| 7 | camara | 75 | 10 | 3 |
| 8 | camara | 75 | 30 | 3 |
| 9 | puerta | 70 | 20 | 3 |
| 10 | camara | 100 | 10 | 4 |
| 11 | camara | 100 | 30 | 4 |
| 12 | puerta | 95 | 20 | 4 |
| 13 | anden | 40 | 50 | 2 |
| 14 | anden | 85 | 50 | 4 |

**Conclusion:** se refuta: reportar por evento ahorra 0,0 % con CSMA y 1,9 % con TSCH de energia de radio, lejos del 80 %, porque la escucha del MAC (radio siempre encendida en CSMA, celdas de Orchestra en TSCH) domina sobre el trafico de datos; la alerta si llega antes (mediana 0,08 s frente a 18,6 s con CSMA; 0,43 s frente a 19,0 s con TSCH) y la PDR no empeora (100 %)
