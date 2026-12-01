# Caso de bodega · dónde paga la alerta rápida

Investigación del 30-nov-2026 para el informe y la presentación. Cada cifra lleva su fuente. (s) = la cifra viene de un resumen de terceros y no del documento primario; (f) = la dice el fabricante. Las cuentas marcadas como cálculo propio usan solo cifras de esta nota.

## Lo que hay que decir con cuidado

Ninguna norma pide alertas en segundos. La OMS pide alarma automática por SMS o correo y registro continuo, y además recomienda no poner la sonda de temperatura donde una puerta abierta dispare alarmas. El producto tiene inercia térmica: pasar de 19 s a 1 s no lo salva por sí solo. El valor está en tres cosas:

1. **Ver todas las puertas.** El reporte cada 30 s puede no ver una apertura corta; el reporte por evento registra cada apertura con su hora y suma el tiempo abierto, que es lo que la OMS pide registrar y lo que pesa en la energía.
2. **Disparar la acción del WMS al cruzar el umbral**: cuarentena del lote, bloqueo de la ubicación, reasignación de la salida según la historia térmica, alarma 24/7.
3. **El mercado registra cada 5, 10 o 60 min.** Frente a eso, la red de la bodega reporta al instante y con historia completa.

## Normas y qué decide el WMS

| Dato | Cifra / exigencia | Fuente |
|---|---|---|
| OMS, bodegas de fármacos termosensibles | Monitoreo automatizado y continuo, alarma automática por SMS o correo con turnos de fin de semana, registro de aperturas de puerta, alarma por puerta abierta o corte de energía | WHO TRS 961 Anexo 9, Supl. 6 (2015): https://www.who.int/publications/m/item/Annex-9-e-trs-961 |
| MHRA, excursión en refrigerados | Si no se pueden confirmar las condiciones, el producto va a cuarentena y no se suministra | https://mhrainspectorate.blog.gov.uk/2016/01/26/refrigerated-medicinal-products-part-1-receipt-and-storage-some-things-to-consider |
| CDC, vacunas | Toda lectura fuera de rango es excursión: se rotula «DO NOT USE», se mantiene en frío y se consulta al fabricante | https://cdc.gov/vaccines/hcp/storage-handling/temp-monitoring.html |
| RSA Chile (DS 977/96) art. 37 | Equipos de frío con termómetro o registro de temperatura | https://www.minsal.cl/wp-content/uploads/2026/09/RSA-Decreto-977-96-actualizado-06-03-2026.pdf |
| RSA art. 186 y 189 | Congelado = −18 °C en el centro térmico; cámaras con registro continuo | ídem |
| RSA art. 190 a 192 | Se tolera hasta −15 °C en transporte, reducido rápidamente; −12 °C por periodos breves en distribución local | ídem |
| ISP Chile, NT 208 (refrigerados y congelados) | Rige desde el 30-sep-2020. No se verificó su intervalo de registro | https://www.bcn.cl/leychile/navegar?idNorma=1136838 |
| FSMA 204 (FDA) | Registros de trazabilidad entregados en 24 h; fiscalización desde el 20-jul-2028 | https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-requirements-additional-traceability-records-certain-foods |
| Liberación automática por QA | Roche con 99,5 % de liberaciones automatizadas (f) | https://www.controlant.com/pharma |
| Salida según historia térmica (LSFO) | Simulación Monte Carlo en congelados, Giannakourou y Taoukis, J. Food Sci. 68(1), 2003 | https://iifiir.org/en/fridoc/application-of-a-tti-based-distribution-management-system-for-quality-121834 |
| Cerezas | Respiran 3 a 5 ml CO₂/kg·h a 0 °C y 22 a 28 a 20 °C (s) | https://postharvest.ucdavis.edu/ar/node/5231 |
| Pescado | Vida útil de 10,1 días a 0 °C, 5,5 a 5 °C, 2,6 a 10 °C | https://www.fao.org/3/v7180e/v7180e07.htm |

## Lo que se pierde

| Dato | Cifra | Fuente |
|---|---|---|
| Alimentos perdidos por falta de frío | 526 Mt al año, 12 % de la producción (datos 2017) | UNEP/FAO 2022: https://unep.org/resources/report/sustainable-food-cold-chains-opportunities-challenges-and-way-forward |
| Lo mismo según el IIR | 13 % de la producción; solo se refrigera el 47 % de lo perecible | https://iifiir.org/en/news/new-iir-informatory-note-the-role-of-refrigeration-in-worldwide-nutrition |
| Pérdidas farma por excursiones | ≈USD 35 mil millones al año, atribuido a IQVIA; no se encontró el informe original | https://www.freightwaves.com/news/35-billion-saved-the-digital-shift-in-pharma-logistics |
| Pallet de vacunas | Hasta USD 500.000; con excursión no se libera y se despacha otro (CEO de SkyCell, 2020) | https://www.pharmaceuticalcommerce.com/view/todays-pharma-cold-chain-is-going-cryogenic |
| Cerezas Chile 2024/25 | USD 2.890 MM FOB por 625.300 t, ≈USD 4,6/kg (cálculo propio) (s) | https://www.odepa.gob.cl/publicaciones/boletines/boletin-de-fruta-julio-2025 |
| Contenedor de cerezas | 17,6 t, ≈USD 81.000 FOB (cálculo propio) | https://www.tridge.com/news/the-first-shipment-of-the-25th26th-season-of-fdpuvt |
| Salmón chileno a EE.UU. 2024 | 235.934 t por USD 2.577 MM, ≈USD 10,9/kg (cálculo propio) | https://www.fishfarmingexpert.com/brazil-chilean-aquaculture-export/salmonids-lose-second-place-on-the-list-of-chiles-export-products/1876330 |
| Retiro de alimentos | USD 10 MM de costo directo promedio; 23 % sobre USD 30 MM (encuesta Deloitte para GMA y FMI) | https://www.fooddive.com/news/more-than-money-what-a-recall-truly-costs/426855/ |

## Puertas y energía

| Dato | Cifra | Fuente |
|---|---|---|
| Refrigeración en el consumo de una bodega de frío | 60 a 70 % | IIR: https://iifiir.org/en/news/cold-stores-safety-and-energy-consumption |
| Consumo específico (417 cámaras, 23 países) | 50,2 kWh/m³·año refrigerados; 66,2 congelados y mixtos (s) | Evans et al. 2014: https://openresearch.lsbu.ac.uk/download/88723f0bd36192e43f9d38a89ccbcb974cd0d271195eada9a8e36a38eaaea8b7/2684045/ENB_4676%20%2Bcomments.pdf |
| Tiempo de puerta abierta en bodegas de mucho tráfico | Más de 1.000 h al año, aun con puertas rápidas; la humedad hace hielo en evaporadores | Craxton, IOR 2021: https://Ior.org.uk/public/downloads/odOK8/Paper%20ID%2004%20-M.%20Craxton.pdf |
| Proteger mejor las puertas | 47 a 59 % menos carga en los recintos estudiados | FRPERC/DEFRA: https://grimsby.ac.uk/documents/defra/stor-coldstorescasestudy.pdf |
| Cortina de tiras a −18 °C | 92 % menos infiltración (s) | https://bura.brunel.ac.uk/handle/2438/18126 |
| Precio de la energía en Chile | 98,7 US$/MWh, licitación regulada 2025/02 (solo energía) | https://www.cne.cl/?p=58455 |

## El sensor frente a la bodega

| Dato | Cifra | Fuente |
|---|---|---|
| Pila AA de litio L91 | 3.000 a 3.500 mAh, −40 a 60 °C; USD 1,6 a 6 según el paquete | https://data.energizer.com/pdfs/L91.pdf |
| Emerson Rosemount (WirelessHART, malla TSCH) | 10 años reportando cada 1 min | https://www.yokogawa.com/ca/library/resources/media-publications/chilling-and-freezing-are-temps-on-spec-in-your-freezer-and-cold-room/ |
| Analog Devices SmartMesh IP (6LoWPAN + TSCH) | Más de 99,999 % de datos entregados, duty bajo 1 % | https://www.analog.com/media/en/technical-documentation/product-selector-card/smartmesh_rev_d.pdf |
| Disruptive Technologies | Hasta 15 años de pila, sensor de puerta, alertas instantáneas | https://www.disruptive-technologies.com/cold-storage-solution |
| Monnit ALTA, AiroSensor T | 10 años; AiroSensor registra cada 5 min | https://www.monnit.com/temperature-monitoring/cold-chain |

Cálculo propio, solo la radio (18 mA escuchando, dos AA de ≈3 Ah): con duty de 0,5 % son ≈3,8 años por juego de pilas; con 3 %, ≈0,6 años. En el peor caso la red de 13 nodos cuesta ≈USD 200 al año en pilas y visitas, suponiendo USD 5 por visita (supuesto, sin fuente). Si el modo por evento gastara 20 % más, serían ≈USD 40 al año para toda la red. La energía eléctrica de la radio vale menos de un centavo al año por nodo.

## Cinco casos, con la cuenta gruesa

| Caso | Lo que se juega | Contra el sensor |
|---|---|---|
| Cámara de vacunas | Un pallet de hasta USD 500.000 queda en cuarentena con una excursión. Evitar uno en 10 años son USD 50.000 al año | 250 a 1.250 veces el costo de la red |
| Congelados y helados | El RSA exige registro continuo a −18 °C; el calentamiento recristaliza el producto. La puerta o el portón abierto se avisa al instante, no en el próximo reporte | El sobrecosto del evento (≈USD 40/año) es ≈10 kg de cereza de exportación |
| Andén de cerezas de exportación | Un contenedor ≈USD 81.000. Perder 1 % son USD 800; a 20 °C la cereza respira 6 a 7 veces más rápido | 4 veces el costo anual de toda la red |
| Energía de puertas y portones | Bodega de 100 × 50 × 8 m (altura supuesta): 2,0 a 2,6 GWh/año, USD 200.000 a 260.000/año. Recortar 1 % con el aviso de puerta son USD 2.000 a 2.600/año | 10 a 60 veces el costo de las pilas |
| Salmón fresco aéreo | ≈USD 10.900 por tonelada; horas a 5 °C cuestan días de vida comercial | Un rechazo de 2 % de una tonelada al año paga la red |

## Lo que no se encontró

El informe original de IQVIA; el intervalo de registro de la NT 208 del ISP; una norma del PNI sobre cadena de frío; el valor de un pallet de salmón o de helado; el costo de una visita de mantención; un estudio de cuántos °C sube el producto junto a una puerta abierta en una cámara grande.
