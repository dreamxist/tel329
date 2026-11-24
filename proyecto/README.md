# Proyecto TEL329 · Bajo Cero

Inscripción enviada en Aula el 24-nov-2026 (`tel329-proyecto-encuesta`). Respuestas completas en [propuesta-inscripcion.pdf](propuesta-inscripcion.pdf).

**Grupo:** Bajo Cero · Francisco Zúñiga · Francisco Castillo · Ignacio Muñoz

**Título:** Reporte por evento vs. reporte periódico en una red de sensores de cadena de frío: consumo energético y latencia de alerta sobre 6LoWPAN/RPL

**Hipótesis:** en una bodega de perecibles con ~14 nodos en multisalto, reportar solo ante evento (temperatura sobre 6 °C o apertura de puerta) más un latido periódico baja más de un 80 % el consumo frente al reporte cada 30 s, con la alerta llegando al sink en pocos segundos y sin empeorar la entrega de paquetes.

**Entorno:** simulado, Cooja + Contiki-NG con Cooja motes.

**Protocolos:** IEEE 802.15.4 · 6LoWPAN · RPL · CoAP · opcional TSCH vs CSMA.

**Métricas:** consumo por nodo (Energest), latencia de la alerta extremo a extremo, PDR.

**Fechas:** certamen jue 26-nov · presentaciones 01 y 03-dic.
