/*
 * TEL329 - Proyecto Bajo Cero: nodo sensor de la bodega (cliente CoAP).
 *
 * Un solo firmware para los 13 sensores; el rol sale del node_id (modelo.h).
 * Cada segundo el proceso avanza el reloj local y decide:
 *   - camara: lee temperatura cada MUESTREO_S; cruzar 6,0 C hacia arriba es
 *     una alerta (TEMP_ALTA), bajar de 5,5 C es una normalizacion (TEMP_OK).
 *   - puerta / anden: aperturas agendadas; abrir es alerta, cerrar normaliza.
 * Los eventos ocurren y se registran (EVT) igual en ambos modos. Lo que cambia
 * es que se manda:
 *   PERIODICO (MODO_EVENTO=0): un reporte cada PERIODO_S con el estado actual.
 *   EVENTO    (MODO_EVENTO=1): un mensaje por cada evento, apenas ocurre, mas
 *                              un latido cada LATIDO_S.
 * Todos los mensajes son POST confirmables a coap://[raiz]/bodega. Cada uno
 * lleva e=<ultimo evento visto>, asi el analisis mide la latencia de la alerta
 * igual en los dos modos: desde el EVT hasta el primer REG en el sink con
 * e >= ese evento.
 *
 * Energest: cada 60 s locales una linea EN con los contadores acumulados.
 */
#include "contiki.h"
#include "contiki-net.h"
#include "coap-engine.h"
#include "coap-callback-api.h"
#include "net/routing/routing.h"
#include "sys/node-id.h"
#include "sys/energest.h"
#include "sys/log.h"
#include "modelo.h"

#include <inttypes.h>
#include <stdio.h>
#include <string.h>

#define LOG_MODULE "BC"
#define LOG_LEVEL LOG_LEVEL_INFO

#ifndef MODO_EVENTO
#define MODO_EVENTO 0
#endif

#define PERIODO_S   30
#define LATIDO_S    300
#define ENERGEST_S  60
#define COLA_MAX    6
#define URI         "bodega"

struct mensaje {
  uint32_t seq;
  char tipo;        /* P periodico, H latido, A alerta, N normalizacion */
  uint16_t ev;      /* ultimo evento visto al generar el mensaje */
  int16_t temp;     /* decimas de grado; solo camaras */
  uint8_t abierta;  /* solo puertas y andenes */
};

static struct mensaje cola[COLA_MAX];
static uint8_t cola_n;
static uint8_t en_vuelo;
static struct mensaje actual;

static coap_endpoint_t server_ep;
static coap_message_t request[1];
static coap_callback_request_state_t req_state;
static char payload[64];

static uint8_t rol;
static uint32_t seq;
static uint16_t eventos;
static uint8_t alerta;      /* camara sobre umbral o puerta abierta */
static int16_t temp_actual;
static uint32_t estado_ruido;
static uint8_t unido;       /* ya estuvo en el DODAG al menos una vez */

static void
encolar(char tipo)
{
  struct mensaje m;
  m.seq = ++seq;
  m.tipo = tipo;
  m.ev = eventos;
  m.temp = temp_actual;
  m.abierta = alerta;

  if(cola_n == COLA_MAX) {
    /* Cola llena: se descarta el mas viejo que no sea alerta. */
    uint8_t i, victima = 0;
    for(i = 0; i < cola_n; i++) {
      if(cola[i].tipo != 'A') {
        victima = i;
        break;
      }
    }
    LOG_INFO("DROP id=%u seq=%" PRIu32 " k=%c cola llena\n",
             node_id, cola[victima].seq, cola[victima].tipo);
    memmove(&cola[victima], &cola[victima + 1], (cola_n - victima - 1) * sizeof(m));
    cola_n--;
  }

  if(tipo == 'A' || tipo == 'N') {
    /* Los eventos se adelantan a los reportes que esperan. */
    memmove(&cola[1], &cola[0], cola_n * sizeof(m));
    cola[0] = m;
  } else {
    cola[cola_n] = m;
  }
  cola_n++;
  LOG_INFO("GEN id=%u seq=%" PRIu32 " k=%c e=%u\n", node_id, m.seq, tipo, m.ev);
}

static void
respuesta_cb(coap_callback_request_state_t *cb_state)
{
  coap_request_state_t *st = &cb_state->state;

  switch(st->status) {
  case COAP_REQUEST_STATUS_RESPONSE:
    LOG_INFO("RX id=%u seq=%" PRIu32 " code=%u.%02u\n", node_id, actual.seq,
             st->response->code >> 5, st->response->code & 0x1f);
    break;
  case COAP_REQUEST_STATUS_TIMEOUT:
    LOG_INFO("TIMEOUT id=%u seq=%" PRIu32 "\n", node_id, actual.seq);
    en_vuelo = 0;
    break;
  default:
    en_vuelo = 0;
    break;
  }
}

static void
intentar_envio(void)
{
  uip_ipaddr_t raiz;

  if(en_vuelo || cola_n == 0) {
    return;
  }
  if(!NETSTACK_ROUTING.node_is_reachable() ||
     !NETSTACK_ROUTING.get_root_ipaddr(&raiz)) {
    return;
  }

  actual = cola[0];
  memmove(&cola[0], &cola[1], (cola_n - 1) * sizeof(actual));
  cola_n--;

  if(rol == ROL_CAMARA) {
    snprintf(payload, sizeof(payload), "i=%u s=%" PRIu32 " k=%c e=%u t=%d.%d",
             node_id, actual.seq, actual.tipo, actual.ev,
             actual.temp / 10, actual.temp % 10);
  } else {
    snprintf(payload, sizeof(payload), "i=%u s=%" PRIu32 " k=%c e=%u p=%u",
             node_id, actual.seq, actual.tipo, actual.ev, actual.abierta);
  }

  uip_ipaddr_copy(&server_ep.ipaddr, &raiz);
  server_ep.port = UIP_HTONS(COAP_DEFAULT_PORT);
  server_ep.secure = 0;

  coap_init_message(request, COAP_TYPE_CON, COAP_POST, 0);
  coap_set_header_uri_path(request, URI);
  coap_set_payload(request, (uint8_t *)payload, strlen(payload));

  if(coap_send_request(&req_state, &server_ep, request, respuesta_cb)) {
    en_vuelo = 1;
    LOG_INFO("TX id=%u seq=%" PRIu32 " k=%c e=%u '%s'\n",
             node_id, actual.seq, actual.tipo, actual.ev, payload);
  } else {
    LOG_INFO("NOTX id=%u seq=%" PRIu32 " sin transaccion libre\n", node_id, actual.seq);
  }
}

static void
evento(const char *tipo, int16_t valor, uint8_t es_alerta)
{
  eventos++;
  alerta = es_alerta;
  LOG_INFO("EVT id=%u ev=%u tipo=%s val=%d\n", node_id, eventos, tipo, valor);
#if MODO_EVENTO
  encolar(es_alerta ? 'A' : 'N');
#endif
}

static void
imprimir_energest(uint32_t t)
{
  energest_flush();
  LOG_INFO("EN id=%u t=%" PRIu32 " cpu=%" PRIu64 " lpm=%" PRIu64 " tx=%" PRIu64
           " rx=%" PRIu64 " tot=%" PRIu64 "\n", node_id, t,
           energest_type_time(ENERGEST_TYPE_CPU), energest_type_time(ENERGEST_TYPE_LPM),
           energest_type_time(ENERGEST_TYPE_TRANSMIT),
           energest_type_time(ENERGEST_TYPE_LISTEN), ENERGEST_GET_TOTAL_TIME());
}

PROCESS(nodo_process, "Nodo sensor bodega");
AUTOSTART_PROCESSES(&nodo_process);

PROCESS_THREAD(nodo_process, ev, data)
{
  static struct etimer tick;
  static uint32_t t;
  static uint32_t fase;
  uint8_t i;

  PROCESS_BEGIN();

  rol = modelo_rol(node_id);
  estado_ruido = modelo_semilla(node_id);
  /* Desfase fijo por nodo para que los reportes no salgan todos juntos. */
  fase = modelo_xorshift(&estado_ruido) % PERIODO_S;
  temp_actual = modelo_base_decimas(node_id);

  LOG_INFO("ROL id=%u rol=%s camara=%u modo=%s base=%d fase=%" PRIu32 "\n", node_id,
           modelo_rol_txt(rol), modelo_camara(node_id),
           MODO_EVENTO ? "evento" : "periodico", temp_actual, fase);

  NETSTACK_MAC.on();
  etimer_set(&tick, CLOCK_SECOND);

  while(1) {
    PROCESS_WAIT_EVENT();
    if(ev != PROCESS_EVENT_TIMER || data != &tick) {
      continue;
    }
    etimer_reset(&tick);
    t++;

    if(rol == ROL_CAMARA && t % MUESTREO_S == 0) {
      temp_actual = modelo_temperatura(node_id, t, &estado_ruido);
      if(!alerta && temp_actual > UMBRAL_ALTA_DECIMAS) {
        evento("TEMP_ALTA", temp_actual, 1);
      } else if(alerta && temp_actual < UMBRAL_OK_DECIMAS) {
        evento("TEMP_OK", temp_actual, 0);
      }
    }

    if(rol == ROL_PUERTA || rol == ROL_ANDEN) {
      for(i = 0; i < N_APERTURAS; i++) {
        if(aperturas[i].nodo != node_id) {
          continue;
        }
        if(t == aperturas[i].abre) {
          evento("APERTURA", 1, 1);
        } else if(t == aperturas[i].cierra) {
          evento("CIERRE", 0, 0);
        }
      }
    }

    /* Los reportes y latidos empiezan con la primera union a la red: un nodo
       que arranca no acumula reportes viejos que saldrian en rafaga al unirse.
       Despues se generan siempre, este o no alcanzable, para que una caida de
       la red se vea como perdida. Los eventos se generan desde el arranque. */
    if(!unido && NETSTACK_ROUTING.node_is_reachable()) {
      unido = 1;
      LOG_INFO("UNION id=%u t=%" PRIu32 "\n", node_id, t);
    }
#if MODO_EVENTO
    if(unido && t >= fase && (t - fase) % LATIDO_S == 0) {
      encolar('H');
    }
#else
    if(unido && t >= fase && (t - fase) % PERIODO_S == 0) {
      encolar('P');
    }
#endif

    intentar_envio();

    if(t % ENERGEST_S == 0) {
      imprimir_energest(t);
    }
  }

  PROCESS_END();
}
