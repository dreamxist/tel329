# Resultados medidos · Bajo Cero

Generado por `analizar.py` el 2026-11-30T23:34:18+00:00. Semillas: 1, 2. Ventana de medicion: 300-2100 s (1800 s); lo anterior es arranque de RPL/TSCH y se descarta. Energia promedio por nodo sensor (13 nodos, sin el sink) en la ventana.

Modelo de energia: CC2420 + MSP430 a 3 V: TX 17,4 mA, RX/escucha 18,8 mA, CPU 1,8 mA, LPM 0,0545 mA, sobre los contadores Energest de la ventana de 30 min. En Cooja motes el CPU nunca pasa a LPM (Energest cuenta CPU todo el tiempo), asi que el CPU es un piso constante de 9,72 J por nodo igual en todos los escenarios; reduccion_pct se calcula sobre la energia de radio.

## Por escenario

| MAC | modo | E total mJ | E radio mJ | TX mJ | RX/escucha mJ | CPU mJ | duty radio % | generados | recibidos | PDR % | timeouts CoAP* | descartes cola* |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| tsch | periodico | 12.576,9 | 2.856,9 | 58,1 | 2.798,9 | 9.720,0 | 2,819 | 1525 | 1525 | 100,00 | 0 | 0 |
| tsch | evento | 12.521,7 | 2.801,7 | 18,3 | 2.783,4 | 9.720,0 | 2,761 | 212 | 212 | 100,00 | 0 | 0 |

\* timeouts y descartes se cuentan en toda la corrida, arranque incluido; generados, recibidos y PDR solo en la ventana.

## Reduccion de evento frente a periodico

| MAC | sobre energia de radio | sobre energia total (CPU incluido) |
|---|---|---|
| tsch | 1,9 % | 0,4 % |

## Latencia de la alerta

Desde el instante del evento en el nodo (linea EVT) hasta el primer REG en el sink con un e >= ese evento. En modo periodico la alerta viaja en el siguiente reporte.

| MAC | modo | n | mediana ms | p95 ms | max ms | alertas sin llegar |
|---|---|---|---|---|---|---|
| tsch | periodico | 28 | 19.506,4 | 27.369,0 | 29.187,4 | 0 |
| tsch | evento | 28 | 433,8 | 600,2 | 603,4 | 0 |

### Por saltos (saltos IPv6 reales, del hop limit en el sink)

| MAC | modo | saltos | n | mediana ms |
|---|---|---|---|---|
| tsch | periodico | 1 | 4 | 9.125,6 |
| tsch | periodico | 2 | 6 | 23.264,8 |
| tsch | periodico | 3 | 7 | 9.445,3 |
| tsch | periodico | 4 | 9 | 19.511,4 |
| tsch | periodico | 5 | 2 | 20.149,4 |
| tsch | evento | 1 | 4 | 120,6 |
| tsch | evento | 2 | 6 | 293,3 |
| tsch | evento | 3 | 7 | 432,3 |
| tsch | evento | 4 | 9 | 556,3 |
| tsch | evento | 5 | 2 | 599,3 |

## Energia de radio por nodo (promedio de semillas)

Los nodos cerca del sink reenvian el trafico de los de atras, asi que el ahorro posible es mayor en ellos.

| nodo | rol | saltos | tsch periodico mJ | tsch evento mJ | tsch reduccion % |
|---|---|---|---|---|---|
| 2 | camara | 1 | 2.950,6 | 2.803,0 | 5,0 |
| 3 | camara | 1 | 2.939,3 | 2.822,7 | 4,0 |
| 4 | camara | 2 | 2.941,1 | 2.804,0 | 4,7 |
| 5 | camara | 2 | 2.883,9 | 2.813,5 | 2,4 |
| 6 | puerta | 2 | 2.808,7 | 2.799,3 | 0,3 |
| 7 | camara | 3 | 2.895,8 | 2.800,1 | 3,3 |
| 8 | camara | 3 | 2.863,8 | 2.802,9 | 2,1 |
| 9 | puerta | 3 | 2.807,7 | 2.808,1 | 0,0 |
| 10 | camara | 4 | 2.805,3 | 2.793,3 | 0,4 |
| 11 | camara | 4 | 2.804,8 | 2.794,9 | 0,4 |
| 12 | puerta | 4 | 2.823,3 | 2.797,6 | 0,9 |
| 13 | anden | 2 | 2.814,9 | 2.791,8 | 0,8 |
| 14 | anden | 4 | 2.801,0 | 2.791,0 | 0,4 |

## Todas las variantes

Cada fila junta sus semillas. `uNN` = slotframe unicast de Orchestra de NN slots (celda comun en el par fijo: 17/31 por defecto, 47/97, 101/199, 151/307); `pNN` = exito de recepcion de UDGM en el borde del alcance de NN % (perdida que crece con el cuadrado de la distancia). Sin variante = matriz principal.

| MAC | variante | modo | slotframes | exito rx | semillas | E radio mJ | duty % | PDR % | coap s | alertas | perdidas | mediana ms | p95 ms | max ms | timeouts | duplicados |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| csma | p70 | evento | - | 0,70 | 1 | 101.517,8 | 100,000 | 100,00 | 3 | 14 | 0 | 89,7 | 162,3 | 187,7 | 0 | 0 |
| csma | p70 | periodico | - | 0,70 | 1 | 101.508,7 | 100,000 | 100,00 | 3 | 14 | 0 | 16.547,6 | 22.187,8 | 24.258,8 | 0 | 0 |
| tsch | - | evento | 17/31 | 1,00 | 1,2 | 2.801,7 | 2,761 | 100,00 | 3 | 28 | 0 | 433,8 | 600,2 | 603,4 | 0 | 0 |
| tsch | - | periodico | 17/31 | 1,00 | 1,2 | 2.856,9 | 2,819 | 100,00 | 3 | 28 | 0 | 19.506,4 | 27.369,0 | 29.187,4 | 0 | 1 |
| tsch | p70 | evento | 17/31 | 0,70 | 1,2,3 | 2.811,9 | 2,772 | 100,00 | 3 | 42 | 0 | 517,3 | 1.266,3 | 2.562,3 | 0 | 32 |
| tsch | p70 | periodico | 17/31 | 0,70 | 1,2,3 | 15.007,8 | 14,791 | 57,85 | 3 | 42 | 17 | 21.570,3 | 232.812,8 | 418.635,3 | 31 | 393 |
| tsch | p85 | evento | 17/31 | 0,85 | 1,2,3 | 2.808,1 | 2,768 | 100,00 | 3 | 42 | 0 | 455,8 | 771,5 | 2.465,3 | 0 | 11 |
| tsch | p85 | periodico | 17/31 | 0,85 | 1,2,3 | 2.896,4 | 2,860 | 100,00 | 3 | 42 | 0 | 19.061,9 | 28.306,0 | 34.117,4 | 2 | 93 |
| tsch | u101 | evento | 101/199 | 1,00 | 1 | 11.343,0 | 11,177 | 67,92 | 3 | 14 | 5 | 12.985,3 | 460.243,9 | 744.744,3 | 12 | 113 |
| tsch | u101 | periodico | 101/199 | 1,00 | 1 | 7.046,0 | 6,946 | 39,90 | 3 | 14 | 7 | 198.334,4 | 1.243.585,8 | 1.438.095,3 | 29 | 397 |
| tsch | u101c10 | evento | 101/199 | 1,00 | 1 | 564,7 | 0,559 | 97,17 | 10 | 14 | 0 | 3.155,9 | 12.279,8 | 19.176,3 | 0 | 45 |
| tsch | u101c10 | periodico | 101/199 | 1,00 | 1 | 3.102,6 | 3,062 | 44,29 | 10 | 14 | 4 | 142.088,2 | 296.472,1 | 306.950,3 | 7 | 247 |
| tsch | u151 | evento | 151/307 | 1,00 | 1 | 1.672,2 | 1,652 | 88,24 | 3 | 14 | 1 | 19.553,3 | 283.834,7 | 564.266,3 | 27 | 163 |
| tsch | u151 | periodico | 151/307 | 1,00 | 1 | 2.260,8 | 2,231 | 19,09 | 3 | 14 | 10 | 244.505,4 | 1.006.291,7 | 1.132.793,1 | 43 | 214 |
| tsch | u151c15 | evento | 151/307 | 1,00 | 1 | 2.689,6 | 2,653 | 83,75 | 15 | 14 | 2 | 36.703,3 | 626.621,2 | 648.826,3 | 3 | 34 |
| tsch | u151c15 | periodico | 151/307 | 1,00 | 1 | 10.116,9 | 9,968 | 28,71 | 15 | 14 | 10 | 245.085,3 | 607.727,4 | 642.043,4 | 5 | 81 |
| tsch | u47 | evento | 47/97 | 1,00 | 1 | 1.056,1 | 1,042 | 100,00 | 3 | 14 | 0 | 1.443,4 | 7.512,2 | 8.210,4 | 0 | 45 |
| tsch | u47 | periodico | 47/97 | 1,00 | 1 | 3.601,7 | 3,560 | 65,84 | 3 | 14 | 4 | 23.508,3 | 423.778,0 | 557.640,4 | 16 | 765 |
| tsch | u47c6 | evento | 47/97 | 1,00 | 1 | 1.051,5 | 1,037 | 98,11 | 6 | 14 | 1 | 1.198,4 | 5.389,6 | 9.486,3 | 0 | 6 |
| tsch | u47c6 | periodico | 47/97 | 1,00 | 1 | 1.112,5 | 1,101 | 100,00 | 6 | 14 | 0 | 18.358,7 | 25.320,9 | 25.823,4 | 0 | 39 |

## Por corrida

| MAC | modo | semilla | E radio mJ prom | duty % | PDR % | alertas n | mediana ms |
|---|---|---|---|---|---|---|---|
| tsch | periodico | 1 | 2.851,7 | 2,813 | 100,00 | 14 | 16.718,7 |
| tsch | periodico | 2 | 2.862,2 | 2,824 | 100,00 | 14 | 20.271,2 |
| tsch | evento | 1 | 2.801,4 | 2,761 | 100,00 | 14 | 430,3 |
| tsch | evento | 2 | 2.802,0 | 2,762 | 100,00 | 14 | 437,8 |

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

**Conclusion:** se refuta: reportar por evento ahorra 1,9 % con TSCH de energia de radio, lejos del 80 %, porque la escucha del MAC (radio siempre encendida en CSMA, celdas de Orchestra en TSCH) domina sobre el trafico de datos; la alerta si llega antes (mediana 0,43 s frente a 19,5 s con TSCH) y la PDR no empeora (100 %)
