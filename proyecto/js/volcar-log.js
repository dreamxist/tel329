/*
 * Volcado del Mote output a COOJA.testlog, una linea por mensaje:
 * <tiempo_us> n<id> <mensaje>. Cooja --no-gui aborta con "No plugin
 * controlling simulation" si nadie maneja la simulacion: este script lo hace.
 *
 * La primera linea tiene que ser un ENTERO LITERAL en milisegundos: Cooja lo
 * saca del texto con una regex (ScriptParser.java). correr.sh lo reescribe.
 */
TIMEOUT(2110000, finalizar());

/* Cooja marca TEST FAILED cuando vence el TIMEOUT aunque se llame testOK()
   desde su accion, y la ultima linea se pierde: el fin se detecta aca, por
   tiempo simulado, y el TIMEOUT (10 s mas tarde) queda de respaldo. */
var FIN_US = 2100000 * 1000;

var terminado = false;

function finalizar() {
  if(terminado) {
    return;
  }
  terminado = true;
  log.log("--- fin: tiempo simulado " + time + " us\n");
  log.testOK();
}

while(true) {
  log.log(time + " n" + id + " " + msg + "\n");
  if(time >= FIN_US) {
    finalizar();
  }
  YIELD();
}
