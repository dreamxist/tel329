/* Resultados de la simulación: generado por generar-datos.py desde ../resultados/resumen.json (analizar.py).
   Para actualizar: python3 analizar.py && python3 presentacion/generar-datos.py */
window.BAJO_CERO = {
  "generado": "2026-12-01T00:18:08+00:00",
  "duracion_sim_s": 1800,
  "semillas": [
    1,
    2,
    3
  ],
  "modelo_energia": "CC2420 + MSP430 a 3 V: TX 17,4 mA, RX/escucha 18,8 mA, CPU 1,8 mA, LPM 0,0545 mA, sobre los contadores Energest de la ventana de 30 min. En Cooja motes el CPU nunca pasa a LPM (Energest cuenta CPU todo el tiempo), asi que el CPU es un piso constante de 9,72 J por nodo igual en todos los escenarios; reduccion_pct se calcula sobre la energia de radio.",
  "nodos": [
    {
      "id": 1,
      "rol": "sink",
      "x": 0.0,
      "y": 20.0,
      "saltos": 0
    },
    {
      "id": 2,
      "rol": "camara",
      "x": 25.0,
      "y": 10.0,
      "saltos": 1
    },
    {
      "id": 3,
      "rol": "camara",
      "x": 25.0,
      "y": 30.0,
      "saltos": 1
    },
    {
      "id": 4,
      "rol": "camara",
      "x": 50.0,
      "y": 10.0,
      "saltos": 2
    },
    {
      "id": 5,
      "rol": "camara",
      "x": 50.0,
      "y": 30.0,
      "saltos": 2
    },
    {
      "id": 6,
      "rol": "puerta",
      "x": 45.0,
      "y": 20.0,
      "saltos": 2
    },
    {
      "id": 7,
      "rol": "camara",
      "x": 75.0,
      "y": 10.0,
      "saltos": 3
    },
    {
      "id": 8,
      "rol": "camara",
      "x": 75.0,
      "y": 30.0,
      "saltos": 3
    },
    {
      "id": 9,
      "rol": "puerta",
      "x": 70.0,
      "y": 20.0,
      "saltos": 3
    },
    {
      "id": 10,
      "rol": "camara",
      "x": 100.0,
      "y": 10.0,
      "saltos": 4
    },
    {
      "id": 11,
      "rol": "camara",
      "x": 100.0,
      "y": 30.0,
      "saltos": 4
    },
    {
      "id": 12,
      "rol": "puerta",
      "x": 95.0,
      "y": 20.0,
      "saltos": 4
    },
    {
      "id": 13,
      "rol": "anden",
      "x": 40.0,
      "y": 50.0,
      "saltos": 2
    },
    {
      "id": 14,
      "rol": "anden",
      "x": 85.0,
      "y": 50.0,
      "saltos": 4
    }
  ],
  "escenarios": [
    {
      "mac": "csma",
      "modo": "periodico",
      "energia_total_mj_prom": 111233.2,
      "energia_radio_mj_prom": 101513.2,
      "energia_tx_mj_prom": 85.0,
      "duty_cycle_radio_pct": 100.0,
      "paquetes_enviados": 2287,
      "paquetes_recibidos": 2287,
      "pdr_pct": 100.0,
      "latencia_alerta_ms": {
        "mediana": 18571.7,
        "p95": 27979.2,
        "max": 28108.7,
        "n": 42
      }
    },
    {
      "mac": "csma",
      "modo": "evento",
      "energia_total_mj_prom": 111238.5,
      "energia_radio_mj_prom": 101518.5,
      "energia_tx_mj_prom": 18.4,
      "duty_cycle_radio_pct": 100.0,
      "paquetes_enviados": 318,
      "paquetes_recibidos": 318,
      "pdr_pct": 100.0,
      "latencia_alerta_ms": {
        "mediana": 75.6,
        "p95": 110.6,
        "max": 133.7,
        "n": 42
      }
    },
    {
      "mac": "tsch",
      "modo": "periodico",
      "energia_total_mj_prom": 12581.0,
      "energia_radio_mj_prom": 2861.0,
      "energia_tx_mj_prom": 60.8,
      "duty_cycle_radio_pct": 2.82,
      "paquetes_enviados": 2287,
      "paquetes_recibidos": 2287,
      "pdr_pct": 100.0,
      "latencia_alerta_ms": {
        "mediana": 19061.9,
        "p95": 28123.5,
        "max": 29187.4,
        "n": 42
      }
    },
    {
      "mac": "tsch",
      "modo": "evento",
      "energia_total_mj_prom": 12521.1,
      "energia_radio_mj_prom": 2801.1,
      "energia_tx_mj_prom": 18.1,
      "duty_cycle_radio_pct": 2.76,
      "paquetes_enviados": 318,
      "paquetes_recibidos": 318,
      "pdr_pct": 100.0,
      "latencia_alerta_ms": {
        "mediana": 434.3,
        "p95": 603.3,
        "max": 692.3,
        "n": 42
      }
    }
  ],
  "reduccion_pct": {
    "csma": 0.0,
    "tsch": 2.1
  },
  "latencia_por_saltos": [
    {
      "mac": "csma",
      "modo": "periodico",
      "saltos": 1,
      "mediana_ms": 14542.9
    },
    {
      "mac": "csma",
      "modo": "periodico",
      "saltos": 2,
      "mediana_ms": 25056.7
    },
    {
      "mac": "csma",
      "modo": "periodico",
      "saltos": 3,
      "mediana_ms": 11576.2
    },
    {
      "mac": "csma",
      "modo": "periodico",
      "saltos": 4,
      "mediana_ms": 18069.8
    },
    {
      "mac": "csma",
      "modo": "evento",
      "saltos": 1,
      "mediana_ms": 30.4
    },
    {
      "mac": "csma",
      "modo": "evento",
      "saltos": 2,
      "mediana_ms": 50.6
    },
    {
      "mac": "csma",
      "modo": "evento",
      "saltos": 3,
      "mediana_ms": 92.7
    },
    {
      "mac": "csma",
      "modo": "evento",
      "saltos": 4,
      "mediana_ms": 84.7
    },
    {
      "mac": "tsch",
      "modo": "periodico",
      "saltos": 1,
      "mediana_ms": 14819.6
    },
    {
      "mac": "tsch",
      "modo": "periodico",
      "saltos": 2,
      "mediana_ms": 25289.3
    },
    {
      "mac": "tsch",
      "modo": "periodico",
      "saltos": 3,
      "mediana_ms": 9440.3
    },
    {
      "mac": "tsch",
      "modo": "periodico",
      "saltos": 4,
      "mediana_ms": 19506.4
    },
    {
      "mac": "tsch",
      "modo": "periodico",
      "saltos": 5,
      "mediana_ms": 18622.4
    },
    {
      "mac": "tsch",
      "modo": "evento",
      "saltos": 1,
      "mediana_ms": 117.6
    },
    {
      "mac": "tsch",
      "modo": "evento",
      "saltos": 2,
      "mediana_ms": 292.3
    },
    {
      "mac": "tsch",
      "modo": "evento",
      "saltos": 3,
      "mediana_ms": 433.4
    },
    {
      "mac": "tsch",
      "modo": "evento",
      "saltos": 4,
      "mediana_ms": 561.3
    },
    {
      "mac": "tsch",
      "modo": "evento",
      "saltos": 5,
      "mediana_ms": 599.3
    }
  ],
  "conclusion_hipotesis": "se refuta: reportar por evento ahorra 0,0 % con CSMA y 2,1 % con TSCH de energia de radio, lejos del 80 %, porque la escucha del MAC (radio siempre encendida en CSMA, celdas de Orchestra en TSCH) domina sobre el trafico de datos; la alerta si llega antes (mediana 0,08 s frente a 18,6 s con CSMA; 0,43 s frente a 19,1 s con TSCH) y la PDR no empeora (100 %)",
  "variantes": [
    {
      "mac": "csma",
      "variante": "",
      "modo": "evento",
      "unicast": null,
      "comun": null,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 101518.5,
      "duty_cycle_radio_pct": 100.0,
      "paquetes_enviados": 318,
      "paquetes_recibidos": 318,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 75.6,
        "p95": 110.6,
        "max": 133.7
      },
      "timeouts_coap": 0,
      "duplicados": 0,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "csma",
      "variante": "",
      "modo": "periodico",
      "unicast": null,
      "comun": null,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 101513.2,
      "duty_cycle_radio_pct": 100.0,
      "paquetes_enviados": 2287,
      "paquetes_recibidos": 2287,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 18571.7,
        "p95": 27979.2,
        "max": 28108.7
      },
      "timeouts_coap": 0,
      "duplicados": 1,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "csma",
      "variante": "p70",
      "modo": "evento",
      "unicast": null,
      "comun": null,
      "exito_rx": 0.7,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 101517.9,
      "duty_cycle_radio_pct": 100.0,
      "paquetes_enviados": 318,
      "paquetes_recibidos": 318,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 97.2,
        "p95": 175.4,
        "max": 207.7
      },
      "timeouts_coap": 0,
      "duplicados": 0,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "csma",
      "variante": "p70",
      "modo": "periodico",
      "unicast": null,
      "comun": null,
      "exito_rx": 0.7,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 101509.0,
      "duty_cycle_radio_pct": 100.0,
      "paquetes_enviados": 2287,
      "paquetes_recibidos": 2287,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 18643.2,
        "p95": 28004.8,
        "max": 28183.7
      },
      "timeouts_coap": 0,
      "duplicados": 5,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 100.0,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "",
      "modo": "evento",
      "unicast": 17,
      "comun": 31,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 2801.1,
      "duty_cycle_radio_pct": 2.761,
      "paquetes_enviados": 318,
      "paquetes_recibidos": 318,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 434.3,
        "p95": 603.3,
        "max": 692.3
      },
      "timeouts_coap": 0,
      "duplicados": 0,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 2.78,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 2.78,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "",
      "modo": "periodico",
      "unicast": 17,
      "comun": 31,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 2861.0,
      "duty_cycle_radio_pct": 2.823,
      "paquetes_enviados": 2287,
      "paquetes_recibidos": 2287,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 19061.9,
        "p95": 28123.5,
        "max": 29187.4
      },
      "timeouts_coap": 0,
      "duplicados": 1,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 2.87,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 2.96,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 2.86,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 2.91,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 2.83,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 2.84,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 2.8,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 2.79,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 2.78,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "p70",
      "modo": "evento",
      "unicast": 17,
      "comun": 31,
      "exito_rx": 0.7,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 2811.9,
      "duty_cycle_radio_pct": 2.772,
      "paquetes_enviados": 318,
      "paquetes_recibidos": 318,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 517.3,
        "p95": 1266.3,
        "max": 2562.3
      },
      "timeouts_coap": 0,
      "duplicados": 32,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 2.83,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 2.79,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 2.78,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 2.78,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "p70",
      "modo": "periodico",
      "unicast": 17,
      "comun": 31,
      "exito_rx": 0.7,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 15007.8,
      "duty_cycle_radio_pct": 14.791,
      "paquetes_enviados": 2287,
      "paquetes_recibidos": 1323,
      "pdr_pct": 57.85,
      "alertas": 42,
      "alertas_perdidas": 17,
      "latencia_alerta_ms": {
        "mediana": 21570.3,
        "p95": 232812.8,
        "max": 418635.3
      },
      "timeouts_coap": 31,
      "duplicados": 393,
      "descartes_cola": 855,
      "nodos": {
        "2": {
          "duty_pct": 3.15,
          "pdr_pct": 72.3
        },
        "3": {
          "duty_pct": 2.94,
          "pdr_pct": 84.1
        },
        "4": {
          "duty_pct": 4.43,
          "pdr_pct": 61.9
        },
        "5": {
          "duty_pct": 5.77,
          "pdr_pct": 71.4
        },
        "6": {
          "duty_pct": 4.81,
          "pdr_pct": 89.7
        },
        "7": {
          "duty_pct": 20.33,
          "pdr_pct": 41.5
        },
        "8": {
          "duty_pct": 5.16,
          "pdr_pct": 44.0
        },
        "9": {
          "duty_pct": 7.85,
          "pdr_pct": 48.0
        },
        "10": {
          "duty_pct": 39.29,
          "pdr_pct": 41.5
        },
        "11": {
          "duty_pct": 29.04,
          "pdr_pct": 42.0
        },
        "12": {
          "duty_pct": 27.73,
          "pdr_pct": 41.2
        },
        "13": {
          "duty_pct": 12.07,
          "pdr_pct": 73.9
        },
        "14": {
          "duty_pct": 29.72,
          "pdr_pct": 40.9
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "p85",
      "modo": "evento",
      "unicast": 17,
      "comun": 31,
      "exito_rx": 0.85,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 2808.1,
      "duty_cycle_radio_pct": 2.768,
      "paquetes_enviados": 318,
      "paquetes_recibidos": 318,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 455.8,
        "p95": 771.5,
        "max": 2465.3
      },
      "timeouts_coap": 0,
      "duplicados": 11,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 2.81,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 2.78,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 2.79,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 2.78,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 2.76,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 2.75,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "p85",
      "modo": "periodico",
      "unicast": 17,
      "comun": 31,
      "exito_rx": 0.85,
      "coap_timeout_s": 3,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 2896.4,
      "duty_cycle_radio_pct": 2.86,
      "paquetes_enviados": 2287,
      "paquetes_recibidos": 2287,
      "pdr_pct": 100.0,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 19061.9,
        "p95": 28306.0,
        "max": 34117.4
      },
      "timeouts_coap": 2,
      "duplicados": 93,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 3.12,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 2.95,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 2.95,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 2.9,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 2.84,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 2.82,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 2.88,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 2.84,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 2.81,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 2.77,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u101",
      "modo": "evento",
      "unicast": 101,
      "comun": 199,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1
      ],
      "energia_radio_mj_prom": 11343.0,
      "duty_cycle_radio_pct": 11.177,
      "paquetes_enviados": 106,
      "paquetes_recibidos": 72,
      "pdr_pct": 67.92,
      "alertas": 14,
      "alertas_perdidas": 5,
      "latencia_alerta_ms": {
        "mediana": 12985.3,
        "p95": 460243.9,
        "max": 744744.3
      },
      "timeouts_coap": 12,
      "duplicados": 113,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 0.69,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 0.6,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 5.05,
          "pdr_pct": 83.3
        },
        "5": {
          "duty_pct": 0.57,
          "pdr_pct": 33.3
        },
        "6": {
          "duty_pct": 0.67,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 7.04,
          "pdr_pct": 37.5
        },
        "8": {
          "duty_pct": 13.2,
          "pdr_pct": 50.0
        },
        "9": {
          "duty_pct": 7.33,
          "pdr_pct": 60.0
        },
        "10": {
          "duty_pct": 19.9,
          "pdr_pct": 37.5
        },
        "11": {
          "duty_pct": 34.57,
          "pdr_pct": 50.0
        },
        "12": {
          "duty_pct": 9.35,
          "pdr_pct": 60.0
        },
        "13": {
          "duty_pct": 11.02,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 35.32,
          "pdr_pct": 62.5
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u101",
      "modo": "periodico",
      "unicast": 101,
      "comun": 199,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1
      ],
      "energia_radio_mj_prom": 7046.0,
      "duty_cycle_radio_pct": 6.946,
      "paquetes_enviados": 411,
      "paquetes_recibidos": 164,
      "pdr_pct": 39.9,
      "alertas": 14,
      "alertas_perdidas": 7,
      "latencia_alerta_ms": {
        "mediana": 198334.4,
        "p95": 1243585.8,
        "max": 1438095.3
      },
      "timeouts_coap": 29,
      "duplicados": 397,
      "descartes_cola": 231,
      "nodos": {
        "2": {
          "duty_pct": 0.8,
          "pdr_pct": 78.0
        },
        "3": {
          "duty_pct": 1.04,
          "pdr_pct": 74.6
        },
        "4": {
          "duty_pct": 0.71,
          "pdr_pct": 13.6
        },
        "5": {
          "duty_pct": 0.86,
          "pdr_pct": 10.3
        },
        "6": {
          "duty_pct": 0.62,
          "pdr_pct": 55.2
        },
        "7": {
          "duty_pct": 3.53,
          "pdr_pct": 13.6
        },
        "8": {
          "duty_pct": 4.39,
          "pdr_pct": null
        },
        "9": {
          "duty_pct": 1.11,
          "pdr_pct": null
        },
        "10": {
          "duty_pct": 24.36,
          "pdr_pct": null
        },
        "11": {
          "duty_pct": 21.81,
          "pdr_pct": null
        },
        "12": {
          "duty_pct": 14.92,
          "pdr_pct": null
        },
        "13": {
          "duty_pct": 13.14,
          "pdr_pct": 33.9
        },
        "14": {
          "duty_pct": 3.01,
          "pdr_pct": null
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u101c10",
      "modo": "evento",
      "unicast": 101,
      "comun": 199,
      "exito_rx": 1.0,
      "coap_timeout_s": 10,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 561.6,
      "duty_cycle_radio_pct": 0.556,
      "paquetes_enviados": 312,
      "paquetes_recibidos": 309,
      "pdr_pct": 99.04,
      "alertas": 42,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 2975.4,
        "p95": 15992.0,
        "max": 33023.3
      },
      "timeouts_coap": 0,
      "duplicados": 120,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 0.57,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 0.6,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 0.55,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 0.58,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 0.57,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 0.54,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 0.56,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 0.56,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 0.53,
          "pdr_pct": 95.5
        },
        "11": {
          "duty_pct": 0.54,
          "pdr_pct": 95.7
        },
        "12": {
          "duty_pct": 0.55,
          "pdr_pct": 96.4
        },
        "13": {
          "duty_pct": 0.54,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 0.53,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u101c10",
      "modo": "periodico",
      "unicast": 101,
      "comun": 199,
      "exito_rx": 1.0,
      "coap_timeout_s": 10,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 6779.0,
      "duty_cycle_radio_pct": 6.683,
      "paquetes_enviados": 1786,
      "paquetes_recibidos": 579,
      "pdr_pct": 32.42,
      "alertas": 42,
      "alertas_perdidas": 23,
      "latencia_alerta_ms": {
        "mediana": 124433.1,
        "p95": 933533.0,
        "max": 1067459.3
      },
      "timeouts_coap": 27,
      "duplicados": 497,
      "descartes_cola": 1121,
      "nodos": {
        "2": {
          "duty_pct": 0.74,
          "pdr_pct": 65.5
        },
        "3": {
          "duty_pct": 1.05,
          "pdr_pct": 76.7
        },
        "4": {
          "duty_pct": 1.74,
          "pdr_pct": 13.6
        },
        "5": {
          "duty_pct": 1.53,
          "pdr_pct": 34.5
        },
        "6": {
          "duty_pct": 1.31,
          "pdr_pct": 53.4
        },
        "7": {
          "duty_pct": 5.99,
          "pdr_pct": 1.1
        },
        "8": {
          "duty_pct": 5.05,
          "pdr_pct": 21.0
        },
        "9": {
          "duty_pct": 2.29,
          "pdr_pct": 34.4
        },
        "10": {
          "duty_pct": 22.42,
          "pdr_pct": 39.3
        },
        "11": {
          "duty_pct": 19.31,
          "pdr_pct": 14.6
        },
        "12": {
          "duty_pct": 8.45,
          "pdr_pct": 0.6
        },
        "13": {
          "duty_pct": 7.81,
          "pdr_pct": 23.9
        },
        "14": {
          "duty_pct": 9.2,
          "pdr_pct": 37.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u151",
      "modo": "evento",
      "unicast": 151,
      "comun": 307,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1
      ],
      "energia_radio_mj_prom": 1672.2,
      "duty_cycle_radio_pct": 1.652,
      "paquetes_enviados": 85,
      "paquetes_recibidos": 75,
      "pdr_pct": 88.24,
      "alertas": 14,
      "alertas_perdidas": 1,
      "latencia_alerta_ms": {
        "mediana": 19553.3,
        "p95": 283834.7,
        "max": 564266.3
      },
      "timeouts_coap": 27,
      "duplicados": 163,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 0.85,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 0.54,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 1.42,
          "pdr_pct": 66.7
        },
        "5": {
          "duty_pct": 0.54,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 0.41,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 1.05,
          "pdr_pct": 87.5
        },
        "8": {
          "duty_pct": 2.63,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 0.87,
          "pdr_pct": 88.9
        },
        "10": {
          "duty_pct": 2.19,
          "pdr_pct": 0.0
        },
        "11": {
          "duty_pct": 0.44,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 5.52,
          "pdr_pct": 83.3
        },
        "13": {
          "duty_pct": 2.65,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 2.37,
          "pdr_pct": 40.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u151",
      "modo": "periodico",
      "unicast": 151,
      "comun": 307,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1
      ],
      "energia_radio_mj_prom": 2260.8,
      "duty_cycle_radio_pct": 2.231,
      "paquetes_enviados": 351,
      "paquetes_recibidos": 67,
      "pdr_pct": 19.09,
      "alertas": 14,
      "alertas_perdidas": 10,
      "latencia_alerta_ms": {
        "mediana": 244505.4,
        "p95": 1006291.7,
        "max": 1132793.1
      },
      "timeouts_coap": 43,
      "duplicados": 214,
      "descartes_cola": 267,
      "nodos": {
        "2": {
          "duty_pct": 0.57,
          "pdr_pct": 37.3
        },
        "3": {
          "duty_pct": 0.92,
          "pdr_pct": 25.4
        },
        "4": {
          "duty_pct": 0.56,
          "pdr_pct": 22.0
        },
        "5": {
          "duty_pct": 2.23,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 0.77,
          "pdr_pct": 3.4
        },
        "7": {
          "duty_pct": 0.49,
          "pdr_pct": 23.6
        },
        "8": {
          "duty_pct": 1.32,
          "pdr_pct": null
        },
        "9": {
          "duty_pct": 0.36,
          "pdr_pct": null
        },
        "10": {
          "duty_pct": 1.12,
          "pdr_pct": null
        },
        "11": {
          "duty_pct": 7.95,
          "pdr_pct": null
        },
        "12": {
          "duty_pct": 0.35,
          "pdr_pct": null
        },
        "13": {
          "duty_pct": 0.92,
          "pdr_pct": 0.0
        },
        "14": {
          "duty_pct": 11.44,
          "pdr_pct": null
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u151c15",
      "modo": "evento",
      "unicast": 151,
      "comun": 307,
      "exito_rx": 1.0,
      "coap_timeout_s": 15,
      "semillas": [
        1
      ],
      "energia_radio_mj_prom": 2689.6,
      "duty_cycle_radio_pct": 2.653,
      "paquetes_enviados": 80,
      "paquetes_recibidos": 67,
      "pdr_pct": 83.75,
      "alertas": 14,
      "alertas_perdidas": 2,
      "latencia_alerta_ms": {
        "mediana": 36703.3,
        "p95": 626621.2,
        "max": 648826.3
      },
      "timeouts_coap": 3,
      "duplicados": 34,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 0.48,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 0.46,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 0.4,
          "pdr_pct": 33.3
        },
        "5": {
          "duty_pct": 0.45,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 0.47,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 0.63,
          "pdr_pct": 12.5
        },
        "8": {
          "duty_pct": 1.2,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 0.45,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 19.47,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 0.38,
          "pdr_pct": 0.0
        },
        "12": {
          "duty_pct": 5.47,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 2.64,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 2.0,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u151c15",
      "modo": "periodico",
      "unicast": 151,
      "comun": 307,
      "exito_rx": 1.0,
      "coap_timeout_s": 15,
      "semillas": [
        1
      ],
      "energia_radio_mj_prom": 10116.9,
      "duty_cycle_radio_pct": 9.968,
      "paquetes_enviados": 411,
      "paquetes_recibidos": 118,
      "pdr_pct": 28.71,
      "alertas": 14,
      "alertas_perdidas": 10,
      "latencia_alerta_ms": {
        "mediana": 245085.3,
        "p95": 607727.4,
        "max": 642043.4
      },
      "timeouts_coap": 5,
      "duplicados": 81,
      "descartes_cola": 272,
      "nodos": {
        "2": {
          "duty_pct": 0.52,
          "pdr_pct": 94.9
        },
        "3": {
          "duty_pct": 0.64,
          "pdr_pct": 50.8
        },
        "4": {
          "duty_pct": 4.03,
          "pdr_pct": 3.4
        },
        "5": {
          "duty_pct": 3.17,
          "pdr_pct": 0.0
        },
        "6": {
          "duty_pct": 0.43,
          "pdr_pct": 44.8
        },
        "7": {
          "duty_pct": 2.55,
          "pdr_pct": 6.8
        },
        "8": {
          "duty_pct": 1.33,
          "pdr_pct": null
        },
        "9": {
          "duty_pct": 6.73,
          "pdr_pct": null
        },
        "10": {
          "duty_pct": 53.84,
          "pdr_pct": null
        },
        "11": {
          "duty_pct": 0.36,
          "pdr_pct": null
        },
        "12": {
          "duty_pct": 53.48,
          "pdr_pct": null
        },
        "13": {
          "duty_pct": 2.16,
          "pdr_pct": 0.0
        },
        "14": {
          "duty_pct": 0.36,
          "pdr_pct": null
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u47",
      "modo": "evento",
      "unicast": 47,
      "comun": 97,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1
      ],
      "energia_radio_mj_prom": 1056.1,
      "duty_cycle_radio_pct": 1.042,
      "paquetes_enviados": 106,
      "paquetes_recibidos": 106,
      "pdr_pct": 100.0,
      "alertas": 14,
      "alertas_perdidas": 0,
      "latencia_alerta_ms": {
        "mediana": 1443.4,
        "p95": 7512.2,
        "max": 8210.4
      },
      "timeouts_coap": 0,
      "duplicados": 45,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 1.07,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 1.07,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 1.06,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 1.06,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 1.04,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 1.05,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 1.04,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 1.03,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 1.03,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 1.03,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 1.03,
          "pdr_pct": 100.0
        },
        "13": {
          "duty_pct": 1.03,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 1.02,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u47",
      "modo": "periodico",
      "unicast": 47,
      "comun": 97,
      "exito_rx": 1.0,
      "coap_timeout_s": 3,
      "semillas": [
        1
      ],
      "energia_radio_mj_prom": 3601.7,
      "duty_cycle_radio_pct": 3.56,
      "paquetes_enviados": 764,
      "paquetes_recibidos": 503,
      "pdr_pct": 65.84,
      "alertas": 14,
      "alertas_perdidas": 4,
      "latencia_alerta_ms": {
        "mediana": 23508.3,
        "p95": 423778.0,
        "max": 557640.4
      },
      "timeouts_coap": 16,
      "duplicados": 765,
      "descartes_cola": 208,
      "nodos": {
        "2": {
          "duty_pct": 1.61,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 1.29,
          "pdr_pct": 84.7
        },
        "4": {
          "duty_pct": 1.61,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 1.34,
          "pdr_pct": 77.6
        },
        "6": {
          "duty_pct": 1.28,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 3.32,
          "pdr_pct": 55.9
        },
        "8": {
          "duty_pct": 1.18,
          "pdr_pct": 44.1
        },
        "9": {
          "duty_pct": 1.66,
          "pdr_pct": 54.2
        },
        "10": {
          "duty_pct": 1.36,
          "pdr_pct": 48.3
        },
        "11": {
          "duty_pct": 9.06,
          "pdr_pct": 37.3
        },
        "12": {
          "duty_pct": 4.27,
          "pdr_pct": 49.2
        },
        "13": {
          "duty_pct": 1.07,
          "pdr_pct": 61.0
        },
        "14": {
          "duty_pct": 17.22,
          "pdr_pct": 44.1
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u47c6",
      "modo": "evento",
      "unicast": 47,
      "comun": 97,
      "exito_rx": 1.0,
      "coap_timeout_s": 6,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 1048.9,
      "duty_cycle_radio_pct": 1.035,
      "paquetes_enviados": 318,
      "paquetes_recibidos": 316,
      "pdr_pct": 99.37,
      "alertas": 42,
      "alertas_perdidas": 1,
      "latencia_alerta_ms": {
        "mediana": 1268.4,
        "p95": 2982.3,
        "max": 9486.3
      },
      "timeouts_coap": 0,
      "duplicados": 18,
      "descartes_cola": 0,
      "nodos": {
        "2": {
          "duty_pct": 1.05,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 1.05,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 1.05,
          "pdr_pct": 100.0
        },
        "5": {
          "duty_pct": 1.05,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 1.03,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 1.03,
          "pdr_pct": 100.0
        },
        "8": {
          "duty_pct": 1.04,
          "pdr_pct": 100.0
        },
        "9": {
          "duty_pct": 1.04,
          "pdr_pct": 100.0
        },
        "10": {
          "duty_pct": 1.02,
          "pdr_pct": 100.0
        },
        "11": {
          "duty_pct": 1.02,
          "pdr_pct": 100.0
        },
        "12": {
          "duty_pct": 1.03,
          "pdr_pct": 93.3
        },
        "13": {
          "duty_pct": 1.02,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 1.02,
          "pdr_pct": 100.0
        }
      }
    },
    {
      "mac": "tsch",
      "variante": "u47c6",
      "modo": "periodico",
      "unicast": 47,
      "comun": 97,
      "exito_rx": 1.0,
      "coap_timeout_s": 6,
      "semillas": [
        1,
        2,
        3
      ],
      "energia_radio_mj_prom": 3877.1,
      "duty_cycle_radio_pct": 3.826,
      "paquetes_enviados": 2287,
      "paquetes_recibidos": 1935,
      "pdr_pct": 84.61,
      "alertas": 42,
      "alertas_perdidas": 7,
      "latencia_alerta_ms": {
        "mediana": 21901.1,
        "p95": 93994.7,
        "max": 180053.3
      },
      "timeouts_coap": 13,
      "duplicados": 356,
      "descartes_cola": 307,
      "nodos": {
        "2": {
          "duty_pct": 1.24,
          "pdr_pct": 100.0
        },
        "3": {
          "duty_pct": 1.28,
          "pdr_pct": 100.0
        },
        "4": {
          "duty_pct": 1.21,
          "pdr_pct": 90.3
        },
        "5": {
          "duty_pct": 1.21,
          "pdr_pct": 100.0
        },
        "6": {
          "duty_pct": 1.14,
          "pdr_pct": 100.0
        },
        "7": {
          "duty_pct": 2.95,
          "pdr_pct": 74.4
        },
        "8": {
          "duty_pct": 1.19,
          "pdr_pct": 53.7
        },
        "9": {
          "duty_pct": 1.33,
          "pdr_pct": 83.1
        },
        "10": {
          "duty_pct": 11.12,
          "pdr_pct": 75.6
        },
        "11": {
          "duty_pct": 12.16,
          "pdr_pct": 74.4
        },
        "12": {
          "duty_pct": 1.87,
          "pdr_pct": 72.3
        },
        "13": {
          "duty_pct": 1.05,
          "pdr_pct": 100.0
        },
        "14": {
          "duty_pct": 12.0,
          "pdr_pct": 76.1
        }
      }
    }
  ]
};
window.BAJO_CERO_EXTRA = { tx_mj: {"csma": {"periodico": 85.0, "evento": 18.4}, "tsch": {"periodico": 60.8, "evento": 18.1}} };
