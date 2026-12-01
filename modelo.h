/*
 * TEL329 - Proyecto Bajo Cero: el mundo simulado de la bodega.
 *
 * Todo lo que el nodo "siente" sale de aca y depende solo del node_id, del
 * segundo local desde el arranque y de SEMILLA_MODELO. No usa random_rand():
 * el generador de Contiki depende de la semilla de Cooja y del orden de los
 * eventos de red, y eso cambiaria entre PERIODICO y EVENTO. Con este modelo
 * ambos modos ven exactamente las mismas temperaturas y aperturas.
 *
 * Nodos (ver bodega.csc):
 *   1          sink (raiz RPL + servidor CoAP), en la oficina, extremo oeste
 *   2, 3       camara 1, temperatura                 ~1 salto
 *   4, 5       camara 2, temperatura                 ~2 saltos
 *   6          camara 2, puerta
 *   7, 8       camara 3, temperatura                 ~3 saltos
 *   9          camara 3, puerta
 *   10, 11     camara 4, temperatura                 ~4 saltos
 *   12         camara 4, puerta
 *   13         anden 1, porton                       ~2 saltos
 *   14         anden 2, porton                       ~4 saltos
 */
#ifndef MODELO_H_
#define MODELO_H_

#include <stdint.h>

#ifndef SEMILLA_MODELO
#define SEMILLA_MODELO 1
#endif

#define ROL_SINK   0
#define ROL_CAMARA 1
#define ROL_PUERTA 2
#define ROL_ANDEN  3

#define UMBRAL_ALTA_DECIMAS 60  /* alerta sobre 6,0 C */
#define UMBRAL_OK_DECIMAS   55  /* vuelve a normal bajo 5,5 C (histeresis) */
#define MUESTREO_S          5   /* el sensor lee cada 5 s en ambos modos */

/* Episodio de calentamiento por camara: sube RAMPA_DECIMAS en SUBIDA_S y baja
   en BAJADA_S. inicio 0 = la camara no se calienta en la corrida. */
#define RAMPA_DECIMAS 50
#define SUBIDA_S      300
#define BAJADA_S      300
static const uint16_t calentamiento_inicio[5] = { 0, 600, 0, 1000, 1450 };

/* Aperturas agendadas: nodo, segundo de apertura, segundo de cierre. */
struct apertura { uint8_t nodo; uint16_t abre; uint16_t cierra; };
static const struct apertura aperturas[] = {
  {  6,  420,  480 }, {  6, 1380, 1440 },
  {  9,  660,  720 }, {  9, 1620, 1680 },
  { 12,  900,  960 }, { 12, 1860, 1920 },
  { 13,  540,  660 },
  { 14, 1140, 1260 },
};
#define N_APERTURAS (sizeof(aperturas) / sizeof(aperturas[0]))

static inline uint8_t
modelo_rol(uint16_t id)
{
  switch(id) {
  case 1: return ROL_SINK;
  case 6: case 9: case 12: return ROL_PUERTA;
  case 13: case 14: return ROL_ANDEN;
  default: return ROL_CAMARA;
  }
}

static inline uint8_t
modelo_camara(uint16_t id)
{
  if(id >= 2 && id <= 3) return 1;
  if(id >= 4 && id <= 6) return 2;
  if(id >= 7 && id <= 9) return 3;
  if(id >= 10 && id <= 12) return 4;
  return 0;
}

static inline const char *
modelo_rol_txt(uint8_t rol)
{
  static const char *txt[] = { "sink", "camara", "puerta", "anden" };
  return txt[rol];
}

/* xorshift32: estado propio por nodo, sembrado con la semilla y el id. */
static inline uint32_t
modelo_xorshift(uint32_t *s)
{
  uint32_t x = *s;
  x ^= x << 13;
  x ^= x >> 17;
  x ^= x << 5;
  *s = x;
  return x;
}

static inline uint32_t
modelo_semilla(uint16_t id)
{
  uint32_t s = (uint32_t)SEMILLA_MODELO * 2654435761u ^ ((uint32_t)id * 40503u + 0x9e3779b9u);
  return s ? s : 1;
}

/* Base de la camara entre 2,0 y 4,0 C, fija por nodo y semilla. */
static inline int16_t
modelo_base_decimas(uint16_t id)
{
  uint32_t s = modelo_semilla(id);
  modelo_xorshift(&s);
  return 20 + (int16_t)(modelo_xorshift(&s) % 21);
}

static inline int16_t
modelo_rampa_decimas(uint16_t id, uint32_t t)
{
  uint16_t t0 = calentamiento_inicio[modelo_camara(id)];
  if(t0 == 0 || t < t0) return 0;
  t -= t0;
  if(t < SUBIDA_S) return (int16_t)(RAMPA_DECIMAS * t / SUBIDA_S);
  t -= SUBIDA_S;
  if(t < BAJADA_S) return (int16_t)(RAMPA_DECIMAS * (BAJADA_S - t) / BAJADA_S);
  return 0;
}

/* Lectura en el segundo t: base + rampa + ruido uniforme en [-0,2, +0,2] C.
   El ruido avanza un paso del generador por muestra, y el numero de muestras
   no depende del modo. */
static inline int16_t
modelo_temperatura(uint16_t id, uint32_t t, uint32_t *estado)
{
  int16_t ruido = (int16_t)(modelo_xorshift(estado) % 5) - 2;
  return modelo_base_decimas(id) + modelo_rampa_decimas(id, t) + ruido;
}

#endif /* MODELO_H_ */
