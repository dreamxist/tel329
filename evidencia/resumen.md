# Resultados medidos · Bajo Cero

Generado por `analizar.py` el 2026-12-01T00:18:08+00:00. Semillas: 1, 2, 3. Ventana de medicion: 300-2100 s (1800 s); lo anterior es arranque de RPL/TSCH y se descarta. Energia promedio por nodo sensor (13 nodos, sin el sink) en la ventana.

Modelo de energia: CC2420 + MSP430 a 3 V: TX 17,4 mA, RX/escucha 18,8 mA, CPU 1,8 mA, LPM 0,0545 mA, sobre los contadores Energest de la ventana de 30 min. En Cooja motes el CPU nunca pasa a LPM (Energest cuenta CPU todo el tiempo), asi que el CPU es un piso constante de 9,72 J por nodo igual en todos los escenarios; reduccion_pct se calcula sobre la energia de radio.

## Por escenario

| MAC | modo | E total mJ | E radio mJ | TX mJ | RX/escucha mJ | CPU mJ | duty radio % | generados | recibidos | PDR % | timeouts CoAP* | descartes cola* |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| csma | periodico | 111.233,2 | 101.513,2 | 85,0 | 101.428,2 | 9.720,0 | 100,000 | 2287 | 2287 | 100,00 | 0 | 0 |
| csma | evento | 111.238,5 | 101.518,5 | 18,4 | 101.500,2 | 9.720,0 | 100,000 | 318 | 318 | 100,00 | 0 | 0 |
| tsch | periodico | 12.581,0 | 2.861,0 | 60,8 | 2.800,2 | 9.720,0 | 2,823 | 2287 | 2287 | 100,00 | 0 | 0 |
| tsch | evento | 12.521,1 | 2.801,1 | 18,1 | 2.783,1 | 9.720,0 | 2,761 | 318 | 318 | 100,00 | 0 | 0 |

\* timeouts y descartes se cuentan en toda la corrida, arranque incluido; generados, recibidos y PDR solo en la ventana.

## Reduccion de evento frente a periodico

| MAC | sobre energia de radio | sobre energia total (CPU incluido) |
|---|---|---|
| csma | 0,0 % | 0,0 % |
| tsch | 2,1 % | 0,5 % |

## Latencia de la alerta

Desde el instante del evento en el nodo (linea EVT) hasta el primer REG en el sink con un e >= ese evento. En modo periodico la alerta viaja en el siguiente reporte.

| MAC | modo | n | mediana ms | p95 ms | max ms | alertas sin llegar |
|---|---|---|---|---|---|---|
| csma | periodico | 42 | 18.571,7 | 27.979,2 | 28.108,7 | 0 |
| csma | evento | 42 | 75,6 | 110,6 | 133,7 | 0 |
| tsch | periodico | 42 | 19.061,9 | 28.123,5 | 29.187,4 | 0 |
| tsch | evento | 42 | 434,3 | 603,3 | 692,3 | 0 |

### Por saltos (saltos IPv6 reales, del hop limit en el sink)

| MAC | modo | saltos | n | mediana ms |
|---|---|---|---|---|
| csma | periodico | 1 | 6 | 14.542,9 |
| csma | periodico | 2 | 9 | 25.056,7 |
| csma | periodico | 3 | 12 | 11.576,2 |
| csma | periodico | 4 | 15 | 18.069,8 |
| csma | evento | 1 | 6 | 30,4 |
| csma | evento | 2 | 9 | 50,6 |
| csma | evento | 3 | 12 | 92,7 |
| csma | evento | 4 | 15 | 84,7 |
| tsch | periodico | 1 | 6 | 14.819,6 |
| tsch | periodico | 2 | 9 | 25.289,3 |
| tsch | periodico | 3 | 10 | 9.440,3 |
| tsch | periodico | 4 | 14 | 19.506,4 |
| tsch | periodico | 5 | 3 | 18.622,4 |
| tsch | evento | 1 | 6 | 117,6 |
| tsch | evento | 2 | 9 | 292,3 |
| tsch | evento | 3 | 11 | 433,4 |
| tsch | evento | 4 | 14 | 561,3 |
| tsch | evento | 5 | 2 | 599,3 |

## Energia de radio por nodo (promedio de semillas)

Los nodos cerca del sink reenvian el trafico de los de atras, asi que el ahorro posible es mayor en ellos.

| nodo | rol | saltos | csma periodico mJ | csma evento mJ | csma reduccion % | tsch periodico mJ | tsch evento mJ | tsch reduccion % |
|---|---|---|---|---|---|---|---|---|
| 2 | camara | 1 | 101.506,0 | 101.517,7 | 0,0 | 2.909,8 | 2.803,5 | 3,7 |
| 3 | camara | 1 | 101.499,4 | 101.516,5 | 0,0 | 2.996,3 | 2.822,6 | 5,8 |
| 4 | camara | 2 | 101.512,1 | 101.518,4 | 0,0 | 2.895,6 | 2.802,3 | 3,2 |
| 5 | camara | 2 | 101.505,2 | 101.517,1 | 0,0 | 2.943,3 | 2.815,4 | 4,3 |
| 6 | puerta | 2 | 101.516,0 | 101.518,8 | 0,0 | 2.808,2 | 2.798,3 | 0,3 |
| 7 | camara | 3 | 101.515,0 | 101.518,8 | 0,0 | 2.865,4 | 2.798,4 | 2,3 |
| 8 | camara | 3 | 101.511,0 | 101.518,1 | 0,0 | 2.881,6 | 2.804,6 | 2,7 |
| 9 | puerta | 3 | 101.515,9 | 101.518,8 | 0,0 | 2.835,9 | 2.804,0 | 1,1 |
| 10 | camara | 4 | 101.518,1 | 101.519,3 | 0,0 | 2.805,6 | 2.792,4 | 0,5 |
| 11 | camara | 4 | 101.518,0 | 101.519,2 | 0,0 | 2.805,7 | 2.794,2 | 0,4 |
| 12 | puerta | 4 | 101.517,8 | 101.519,0 | 0,0 | 2.828,0 | 2.796,9 | 1,1 |
| 13 | anden | 2 | 101.518,3 | 101.519,6 | 0,0 | 2.816,6 | 2.792,1 | 0,9 |
| 14 | anden | 4 | 101.518,3 | 101.519,6 | 0,0 | 2.801,7 | 2.790,2 | 0,4 |

## Todas las variantes

Cada fila junta sus semillas. `uNN` = slotframe unicast de Orchestra de NN slots (celda comun en el par fijo: 17/31 por defecto, 47/97, 101/199, 151/307); `pNN` = exito de recepcion de UDGM en el borde del alcance de NN % (perdida que crece con el cuadrado de la distancia). Sin variante = matriz principal.

| MAC | variante | modo | slotframes | exito rx | semillas | E radio mJ | duty % | PDR % | coap s | alertas | perdidas | mediana ms | p95 ms | max ms | timeouts | duplicados |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| csma | - | evento | - | 1,00 | 1,2,3 | 101.518,5 | 100,000 | 100,00 | 3 | 42 | 0 | 75,6 | 110,6 | 133,7 | 0 | 0 |
| csma | - | periodico | - | 1,00 | 1,2,3 | 101.513,2 | 100,000 | 100,00 | 3 | 42 | 0 | 18.571,7 | 27.979,2 | 28.108,7 | 0 | 1 |
| csma | p70 | evento | - | 0,70 | 1,2,3 | 101.517,9 | 100,000 | 100,00 | 3 | 42 | 0 | 97,2 | 175,4 | 207,7 | 0 | 0 |
| csma | p70 | periodico | - | 0,70 | 1,2,3 | 101.509,0 | 100,000 | 100,00 | 3 | 42 | 0 | 18.643,2 | 28.004,8 | 28.183,7 | 0 | 5 |
| tsch | - | evento | 17/31 | 1,00 | 1,2,3 | 2.801,1 | 2,761 | 100,00 | 3 | 42 | 0 | 434,3 | 603,3 | 692,3 | 0 | 0 |
| tsch | - | periodico | 17/31 | 1,00 | 1,2,3 | 2.861,0 | 2,823 | 100,00 | 3 | 42 | 0 | 19.061,9 | 28.123,5 | 29.187,4 | 0 | 1 |
| tsch | p70 | evento | 17/31 | 0,70 | 1,2,3 | 2.811,9 | 2,772 | 100,00 | 3 | 42 | 0 | 517,3 | 1.266,3 | 2.562,3 | 0 | 32 |
| tsch | p70 | periodico | 17/31 | 0,70 | 1,2,3 | 15.007,8 | 14,791 | 57,85 | 3 | 42 | 17 | 21.570,3 | 232.812,8 | 418.635,3 | 31 | 393 |
| tsch | p85 | evento | 17/31 | 0,85 | 1,2,3 | 2.808,1 | 2,768 | 100,00 | 3 | 42 | 0 | 455,8 | 771,5 | 2.465,3 | 0 | 11 |
| tsch | p85 | periodico | 17/31 | 0,85 | 1,2,3 | 2.896,4 | 2,860 | 100,00 | 3 | 42 | 0 | 19.061,9 | 28.306,0 | 34.117,4 | 2 | 93 |
| tsch | u101 | evento | 101/199 | 1,00 | 1 | 11.343,0 | 11,177 | 67,92 | 3 | 14 | 5 | 12.985,3 | 460.243,9 | 744.744,3 | 12 | 113 |
| tsch | u101 | periodico | 101/199 | 1,00 | 1 | 7.046,0 | 6,946 | 39,90 | 3 | 14 | 7 | 198.334,4 | 1.243.585,8 | 1.438.095,3 | 29 | 397 |
| tsch | u101c10 | evento | 101/199 | 1,00 | 1,2,3 | 561,6 | 0,556 | 99,04 | 10 | 42 | 0 | 2.975,4 | 15.992,0 | 33.023,3 | 0 | 120 |
| tsch | u101c10 | periodico | 101/199 | 1,00 | 1,2,3 | 6.779,0 | 6,683 | 32,42 | 10 | 42 | 23 | 124.433,1 | 933.533,0 | 1.067.459,3 | 27 | 497 |
| tsch | u151 | evento | 151/307 | 1,00 | 1 | 1.672,2 | 1,652 | 88,24 | 3 | 14 | 1 | 19.553,3 | 283.834,7 | 564.266,3 | 27 | 163 |
| tsch | u151 | periodico | 151/307 | 1,00 | 1 | 2.260,8 | 2,231 | 19,09 | 3 | 14 | 10 | 244.505,4 | 1.006.291,7 | 1.132.793,1 | 43 | 214 |
| tsch | u151c15 | evento | 151/307 | 1,00 | 1 | 2.689,6 | 2,653 | 83,75 | 15 | 14 | 2 | 36.703,3 | 626.621,2 | 648.826,3 | 3 | 34 |
| tsch | u151c15 | periodico | 151/307 | 1,00 | 1 | 10.116,9 | 9,968 | 28,71 | 15 | 14 | 10 | 245.085,3 | 607.727,4 | 642.043,4 | 5 | 81 |
| tsch | u47 | evento | 47/97 | 1,00 | 1 | 1.056,1 | 1,042 | 100,00 | 3 | 14 | 0 | 1.443,4 | 7.512,2 | 8.210,4 | 0 | 45 |
| tsch | u47 | periodico | 47/97 | 1,00 | 1 | 3.601,7 | 3,560 | 65,84 | 3 | 14 | 4 | 23.508,3 | 423.778,0 | 557.640,4 | 16 | 765 |
| tsch | u47c6 | evento | 47/97 | 1,00 | 1,2,3 | 1.048,9 | 1,035 | 99,37 | 6 | 42 | 1 | 1.268,4 | 2.982,3 | 9.486,3 | 0 | 18 |
| tsch | u47c6 | periodico | 47/97 | 1,00 | 1,2,3 | 3.877,1 | 3,826 | 84,61 | 6 | 42 | 7 | 21.901,1 | 93.994,7 | 180.053,3 | 13 | 356 |

## Por corrida

| MAC | modo | semilla | E radio mJ prom | duty % | PDR % | alertas n | mediana ms |
|---|---|---|---|---|---|---|---|
| csma | periodico | 1 | 101.513,1 | 100,000 | 100,00 | 14 | 16.545,1 |
| csma | periodico | 2 | 101.513,2 | 100,000 | 100,00 | 14 | 20.053,1 |
| csma | periodico | 3 | 101.513,2 | 100,000 | 100,00 | 14 | 17.119,2 |
| csma | evento | 1 | 101.518,5 | 100,000 | 100,00 | 14 | 81,7 |
| csma | evento | 2 | 101.518,5 | 100,000 | 100,00 | 14 | 70,7 |
| csma | evento | 3 | 101.518,5 | 100,000 | 100,00 | 14 | 78,7 |
| tsch | periodico | 1 | 2.851,7 | 2,813 | 100,00 | 14 | 16.718,7 |
| tsch | periodico | 2 | 2.862,2 | 2,824 | 100,00 | 14 | 20.271,2 |
| tsch | periodico | 3 | 2.869,2 | 2,832 | 100,00 | 14 | 17.598,4 |
| tsch | evento | 1 | 2.801,4 | 2,761 | 100,00 | 14 | 430,3 |
| tsch | evento | 2 | 2.802,0 | 2,762 | 100,00 | 14 | 437,8 |
| tsch | evento | 3 | 2.800,0 | 2,759 | 100,00 | 14 | 448,9 |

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

**Conclusion:** se refuta: reportar por evento ahorra 0,0 % con CSMA y 2,1 % con TSCH de energia de radio, lejos del 80 %, porque la escucha del MAC (radio siempre encendida en CSMA, celdas de Orchestra en TSCH) domina sobre el trafico de datos; la alerta si llega antes (mediana 0,08 s frente a 18,6 s con CSMA; 0,43 s frente a 19,1 s con TSCH) y la PDR no empeora (100 %)
