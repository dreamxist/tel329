/*
 * TEL329 - Proyecto Bajo Cero.
 *
 * Logs: la aplicacion en INFO (es la evidencia); el resto en WARN para que el
 * log de 35 min con 14 nodos siga siendo parseable.
 */
#ifndef PROJECT_CONF_H_
#define PROJECT_CONF_H_

#define ENERGEST_CONF_ON 1

#define LOG_CONF_LEVEL_RPL      LOG_LEVEL_WARN
#define LOG_CONF_LEVEL_COAP     LOG_LEVEL_WARN
#define LOG_CONF_LEVEL_IPV6     LOG_LEVEL_WARN
#define LOG_CONF_LEVEL_TCPIP    LOG_LEVEL_WARN
#define LOG_CONF_LEVEL_6LOWPAN  LOG_LEVEL_WARN
/* CSMA avisa en WARN cada trama ajena ("not for us"): no aporta. */
#define LOG_CONF_LEVEL_MAC      LOG_LEVEL_ERR
#define LOG_CONF_LEVEL_FRAMER   LOG_LEVEL_WARN

/* Trece clientes contra un servidor: cada respuesta ocupa una transaccion. */
#define COAP_MAX_OPEN_TRANSACTIONS 8

#if MAC_TSCH
/* Igual que examples/6tisch/simple-node: la MAC arranca con NETSTACK_MAC.on(),
   despues de que el sink se declara raiz (y por eso coordinador TSCH). */
#define TSCH_CONF_AUTOSTART 0
#define IEEE802154_CONF_PANID 0x81a5
#endif

#endif /* PROJECT_CONF_H_ */
