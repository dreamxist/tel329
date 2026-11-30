CONTIKI_PROJECT = sink nodo
all: $(CONTIKI_PROJECT)

# Cooja compila sin $HOME: la ruta a Contiki-NG se resuelve relativa al repo
# primero (ver README de la raiz). Se busca Makefile.include y no el
# directorio, porque un symlink colgado tambien matchea en $(wildcard).
CONTIKI_CANDIDATOS = $(CURDIR)/../contiki-ng $(CURDIR)/../../contiki-ng $(HOME)/contiki-ng
CONTIKI ?= $(patsubst %/Makefile.include,%,$(firstword $(wildcard $(foreach d,$(CONTIKI_CANDIDATOS),$(d)/Makefile.include))))

# Los tres ejes del experimento, por linea de comandos:
#   MODO=periodico|evento   MAC=csma|tsch   SEMILLA=<n> (semilla del modelo)
# Cambiar cualquiera exige distclean: make no ve cambios de CFLAGS.
MODO ?= periodico
MAC ?= csma
SEMILLA ?= 1

ifeq ($(MODO),evento)
  CFLAGS += -DMODO_EVENTO=1
else ifeq ($(MODO),periodico)
  CFLAGS += -DMODO_EVENTO=0
else
  $(error MODO debe ser periodico o evento)
endif
CFLAGS += -DSEMILLA_MODELO=$(SEMILLA)

MAKE_NET = MAKE_NET_IPV6
MAKE_ROUTING = MAKE_ROUTING_RPL_LITE

include $(CONTIKI)/Makefile.dir-variables

ifeq ($(MAC),tsch)
  MAKE_MAC = MAKE_MAC_TSCH
  CFLAGS += -DMAC_TSCH=1
  # Orchestra con sus reglas por defecto: EB por fuente de tiempo, unicast por
  # vecino para RPL no-storing (el modo de RPL Lite) y la celda comun.
  MODULES += $(CONTIKI_NG_SERVICES_DIR)/orchestra
  # Sensibilidad: slotframes mas largos (menos celdas activas, menos escucha).
  ifneq ($(ORCH_UNICAST),)
    CFLAGS += -DORCHESTRA_CONF_UNICAST_PERIOD=$(ORCH_UNICAST)
  endif
  ifneq ($(ORCH_COMUN),)
    CFLAGS += -DORCHESTRA_CONF_COMMON_SHARED_PERIOD=$(ORCH_COMUN)
  endif
  # Con un horario ralo la ida y vuelta de 4 saltos supera los 3 s del timeout
  # de CoAP y el nodo reenvia lo que ya llego. COAP_TIMEOUT lo ajusta al RTT
  # (RFC 7252 4.8.1); correr.sh deja coap-constants.h aceptando el override.
  ifneq ($(COAP_TIMEOUT),)
    CFLAGS += -DCOAP_CONF_RESPONSE_TIMEOUT=$(COAP_TIMEOUT)
  endif
else ifeq ($(MAC),csma)
  MAKE_MAC = MAKE_MAC_CSMA
else
  $(error MAC debe ser csma o tsch)
endif

MODULES += $(CONTIKI_NG_APP_LAYER_DIR)/coap

include $(CONTIKI)/Makefile.include
