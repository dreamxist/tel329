/*
 * TEL329 - Proyecto Bajo Cero: el sink de la bodega.
 *
 * Nodo 1, en la oficina, extremo oeste de la bodega. Es la raiz del DODAG
 * (RPL Lite), y con TSCH tambien el coordinador de la red, y sirve el recurso
 * CoAP "bodega", que todos los sensores notifican con POST confirmable.
 *
 * Por cada POST registra una linea REG con el payload tal cual y los saltos,
 * que salen del hop limit del datagrama IPv6 que sigue en uip_buf mientras
 * corre el handler: saltos = UIP_TTL - ttl + 1.
 */
#include "contiki.h"
#include "contiki-net.h"
#include "coap-engine.h"
#include "net/routing/routing.h"
#include "net/ipv6/uip.h"
#include "sys/node-id.h"
#include "sys/energest.h"
#include "sys/log.h"

#include <inttypes.h>
#include <stdio.h>
#include <string.h>

#define LOG_MODULE "BC"
#define LOG_LEVEL LOG_LEVEL_INFO

static void res_post_handler(coap_message_t *request, coap_message_t *response,
                             uint8_t *buffer, uint16_t preferred_size, int32_t *offset);

RESOURCE(res_bodega, "title=\"Bodega de frio\";rt=\"sensor\"", NULL,
         res_post_handler, res_post_handler, NULL);

static uint32_t total;

static void
res_post_handler(coap_message_t *request, coap_message_t *response,
                 uint8_t *buffer, uint16_t preferred_size, int32_t *offset)
{
  const uint8_t *p = NULL;
  int len = coap_get_payload(request, &p);
  uint8_t ttl = UIP_IP_BUF->ttl;

  if(len <= 0 || p == NULL) {
    coap_set_status_code(response, BAD_REQUEST_4_00);
    return;
  }
  total++;
  LOG_INFO("REG %.*s hops=%u mid=%u n=%" PRIu32 "\n", len, (const char *)p,
           (unsigned)(UIP_TTL - ttl) + 1, request->mid, total);
  coap_set_status_code(response, CHANGED_2_04);
}

PROCESS(sink_process, "Sink bodega");
AUTOSTART_PROCESSES(&sink_process);

PROCESS_THREAD(sink_process, ev, data)
{
  static struct etimer et;
  static uint32_t t;

  PROCESS_BEGIN();

  NETSTACK_ROUTING.root_start();
  NETSTACK_MAC.on();
  coap_activate_resource(&res_bodega, "bodega");
  LOG_INFO("ROL id=%u rol=sink camara=0\n", node_id);

  etimer_set(&et, 60 * CLOCK_SECOND);
  while(1) {
    PROCESS_WAIT_EVENT_UNTIL(etimer_expired(&et));
    etimer_reset(&et);
    t += 60;
    energest_flush();
    LOG_INFO("EN id=%u t=%" PRIu32 " cpu=%" PRIu64 " lpm=%" PRIu64 " tx=%" PRIu64
             " rx=%" PRIu64 " tot=%" PRIu64 "\n", node_id, t,
             energest_type_time(ENERGEST_TYPE_CPU), energest_type_time(ENERGEST_TYPE_LPM),
             energest_type_time(ENERGEST_TYPE_TRANSMIT),
             energest_type_time(ENERGEST_TYPE_LISTEN), ENERGEST_GET_TOTAL_TIME());
  }

  PROCESS_END();
}
