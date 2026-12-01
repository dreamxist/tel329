/* bodega3d.js · la bodega de Bajo Cero en 3D (Three.js), recorriendo los escenarios del experimento.
   La geometría sale de los nodos de datos.js (x e y en metros; y pasa a ser la profundidad) y las cifras de window.BC.
   El árbol hacia el sink se deduce igual que en diagramas.js: el vecino a 30 m o menos con un salto menos.
   Dos formas de uso. En el recorrido (clase «historia» en <html>, el modo por defecto del deck) el lienzo va fijo
   detrás de todas las láminas en #escenario: cada lámina es una toma de cámara con su acto, y las de datos son
   objetos de la bodega (el camión, el monitor del sink, el tablero eléctrico) a los que la cámara vuela, y la demo es una simulación que se maneja en vivo. En los demás modos (?scroll, ?estatico, impresión)
   vive dentro de la lámina «bodega» y recorre solo los cinco escenarios; clic en el lienzo pausa, y con ?estatico
   o movimiento reducido queda un cuadro fijo. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const historia = document.documentElement.classList.contains('historia') && !!document.getElementById('escenario');
const cont = document.getElementById(historia ? 'escenario' : 'bodega3d');
const D = window.BAJO_CERO, BC = window.BC;
if (cont && D && D.nodos && D.nodos.length && BC) iniciar();

function iniciar() {
  const css = getComputedStyle(document.documentElement);
  const col = (n) => new THREE.Color(css.getPropertyValue('--' + n).trim());
  const V = BC.V, FMT = BC.FMT, quieto = BC.quieto;
  const f = (fmt, v) => (v == null ? '–' : FMT[fmt](v));
  // Una variante medida (analizar.py, «variantes» de resumen.json): mac, variante ('' = matriz principal,
  // 'p70' = canal con pérdidas, 'u101c10' = horario ralo con timeout de CoAP ajustado) y modo.
  const VAR = (mac, v, modo) => (D.variantes || []).find((x) => x.mac === mac && x.variante === v && x.modo === modo);
  // Los nodos que en esa variante quedaron sin red: radio encendida sobre 10 % (escanean) o entrega bajo 50 %.
  const caidos = (x, campo, umbral, sobre) => (x && x.nodos ? Object.keys(x.nodos).filter((id) => {
    const v = x.nodos[id][campo];
    return v != null && (sobre ? v > umbral : v < umbral);
  }).map(Number) : []);

  const TINTA = col('ink'), MUTED = col('muted'), PAPEL = col('paper');
  const ACENTO = col('accent'), ALERTA = col('serie-2');
  const ROLCOL = { sink: col('brand'), camara: col('serie-1'), puerta: col('serie-2'), anden: col('serie-3') };
  const FRIO = new THREE.Color('#CFE0E8'), CALOR = new THREE.Color('#EFB497'), APAGADO = new THREE.Color('#B9BCBF');
  const W = (x, y, h = 0) => new THREE.Vector3(x - 51, h, y - 29);
  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lim = (u) => Math.max(0, Math.min(1, u));
  const suave = (u) => { u = lim(u); return u * u * (3 - 2 * u); };

  /* ── Escena ─────────────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  cont.appendChild(renderer.domElement);
  if (historia) document.documentElement.classList.add('con-escenario');
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(40, 1, 1, 1500);
  escena.add(new THREE.HemisphereLight(0xffffff, 0xcfcac0, 2.4));
  const sol = new THREE.DirectionalLight(0xffffff, 1.5);
  sol.position.set(-60, 120, 80);
  escena.add(sol);

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o));
  const caja = (w, h, d, m, p) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.copy(p); escena.add(me); return me; };

  const piso = new THREE.Mesh(new THREE.PlaneGeometry(130, 70), mat(PAPEL));
  piso.rotation.x = -Math.PI / 2;
  piso.position.copy(W(51, 29, 0));
  escena.add(piso);
  const muro = mat(new THREE.Color('#E4E1DA'));
  caja(130, 1.4, 0.5, muro, W(51, -6, 0.7)); caja(130, 1.4, 0.5, muro, W(51, 64, 0.7));
  caja(0.5, 1.4, 70, muro, W(-14, 29, 0.7)); caja(0.5, 1.4, 70, muro, W(116, 29, 0.7));
  const marca = mat(MUTED, { transparent: true, opacity: 0.3 });
  caja(100, 0.05, 0.3, marca, W(62, 17.6, 0.03)); caja(100, 0.05, 0.3, marca, W(62, 22.4, 0.03));
  const borde = mat(new THREE.Color('#D8B24A'), { transparent: true, opacity: 0.7 });
  for (let x = -8; x < 114; x += 6) caja(3, 0.06, 0.8, borde, W(x, 42, 0.04));

  // Cámaras de frío: una por sensor de cámara, con dos pallets adentro.
  const carton = mat(new THREE.Color('#D9CDB6'));
  const CAM = {};
  D.nodos.filter((n) => n.rol === 'camara').forEach((n) => {
    const zc = n.y < 20 ? 10 : 30;
    const geo = new THREE.BoxGeometry(20, 6.5, 14);
    const m = mat(FRIO.clone(), { transparent: true, opacity: 0.34, roughness: 0.5, depthWrite: false });
    const me = new THREE.Mesh(geo, m);
    me.position.copy(W(n.x, zc, 3.25));
    me.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: TINTA, transparent: true, opacity: 0.4 })));
    escena.add(me);
    caja(4.5, 3, 5, carton, W(n.x - 5.5, zc, 1.5));
    caja(4.5, 2.2, 5, carton, W(n.x + 5.5, zc, 1.1));
    me.userData = { tipo: 'calentar', id: n.id };
    CAM[n.id] = { m, temp: 3, me };
  });
  // Puertas: el sensor vigila la cortina de la cámara que da al pasillo.
  const PUERTA = {};
  D.nodos.filter((n) => n.rol === 'puerta').forEach((n) => {
    const panel = caja(5, 4.6, 0.3, mat(new THREE.Color('#E9B9A2')), W(n.x, 17.2, 2.3));
    panel.userData = { tipo: 'puerta', id: n.id };
    PUERTA[n.id] = { panel, a: 0, meta: 0 };
  });
  // Oficina del sink, andén con camión y cajas.
  caja(10, 4, 10, mat(new THREE.Color('#ECEAE4')), W(-3, 20, 2));
  caja(20, 5.5, 7, mat(new THREE.Color('#D6D9DC')), W(60, 58, 2.75));
  caja(5, 4.4, 7, mat(new THREE.Color('#BFC4C9')), W(73, 58, 2.2));
  [[30, 52], [34, 53], [52, 47], [97, 54], [101, 49]].forEach((p) => caja(3.2, 2.6, 3.2, carton, W(p[0], p[1], 1.3)));

  /* ── Objetos de la bodega ──────────────────────────────── */
  // Cada lámina de datos aparece sobre un objeto que tiene que ver con lo que cuenta. DESTINO dice qué superficie
  // llena la pantalla cuando la cámara llega: su centro, hacia dónde mira (normal) y su tamaño en metros.
  const DESTINO = {};
  const P = (x, y, z) => new THREE.Vector3(x, y, z);
  const basico = (c) => new THREE.MeshBasicMaterial({ color: c });
  const tono = (id) => { const l = document.getElementById(id); return col(l && l.classList.contains('lamina--gris') ? 'soft' : 'paper'); };
  const plano = (w, h, m, p, n) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.copy(p); me.lookAt(p.clone().add(n)); escena.add(me); return me; };
  const tendido = (w, h, m, p) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.rotation.x = -Math.PI / 2; me.position.copy(p); escena.add(me); return me; };
  const madera = mat(new THREE.Color('#B9A27E')), metal = mat(new THREE.Color('#9BA1A6')), negro = mat(TINTA.clone()), amarillo = mat(new THREE.Color('#D8B24A'));
  const AZ = P(0, 0, 1), ATRAS = P(0, 0, -1), IZQ = P(-1, 0, 0), ARRIBA = P(0, 1, 0);
  const meson = (x, z, w, d) => {
    caja(w, 0.3, d, madera, P(x, 1.5, z));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((q) => caja(0.3, 1.5, 0.3, metal, P(x + q[0] * (w / 2 - 0.4), 0.75, z + q[1] * (d / 2 - 0.4))));
  };

  // Estado del arte: un libro abierto en el mesón del archivo, junto al estante de archivadores.
  meson(-57, -29, 9, 5.4);
  caja(1.2, 7, 8.4, madera, P(-63.7, 3.5, -21.5));
  ['#598B9E', '#C8623A', '#3E7A5E', '#5E6368', '#D8B24A'].forEach((c, k) => {
    [2.3, 4.7].forEach((y) => caja(0.9, 1.7, 0.6, mat(new THREE.Color(c)), P(-63.4, y, -24.6 + k * 1.5 + (y > 3 ? 0.4 : 0))));
  });
  tendido(5.7, 3.8, basico(TINTA), P(-57, 1.66, -29));
  tendido(5.3, 3.4, basico(tono('marco')), P(-57, 1.69, -29));
  caja(0.05, 0.03, 3.4, mat(new THREE.Color('#C9C5BC')), P(-57, 1.7, -29));
  DESTINO.marco = { centro: P(-57, 1.69, -29), normal: ARRIBA, ancho: 5.3, alto: 3.4 };

  // Metodología: cinco pallets en fila en el andén, uno por fase y cada uno con una caja más que el anterior.
  for (let k = 0; k < 5; k++) {
    const x = -52 + k * 6;
    caja(4.4, 0.3, 4.4, madera, P(x, 0.15, 24));
    for (let c = 0; c <= k; c++) caja(1.9, 1.5, 1.9, carton, P(x + (c % 2 ? 1 : -1), 1.05 + 1.5 * Math.floor(c / 2), 24 + ((c >> 1) % 2 ? 1 : -1)));
  }
  DESTINO.metodo = { centro: P(-40, 0, 24), normal: ARRIBA, ancho: 34, alto: 19 };

  // Energía: el tablero eléctrico, contra el muro del fondo.
  caja(5.6, 7.4, 1, metal, P(-46, 3.7, -34.3));
  caja(5.6, 0.5, 1.06, amarillo, P(-46, 7.15, -34.3));
  plano(5.2, 6.4, basico(tono('energia')), P(-46, 3.5, -33.78), AZ);
  caja(0.14, 0.9, 0.14, negro, P(-43.75, 3.5, -33.72));
  DESTINO.energia = { centro: P(-46, 3.5, -33.78), normal: AZ, ancho: 5.2, alto: 6.4 };

  // La alerta: el monitor donde el sink muestra los avisos, en el mesón frente a la oficina.
  meson(-54, -1.9, 7, 2.6);
  caja(0.3, 1.1, 0.3, metal, P(-54, 2.2, -2.4));
  caja(5.2, 3.1, 0.25, negro, P(-54, 3.95, -2.45));
  plano(4.8, 2.7, basico(tono('latencia')), P(-54, 3.95, -2.3), AZ);
  DESTINO.latencia = { centro: P(-54, 3.95, -2.3), normal: AZ, ancho: 4.8, alto: 2.7 };

  // El veredicto: la planilla de control colgada en el frente de una cámara.
  caja(4.4, 3.2, 0.12, madera, P(-6, 3.4, 8.12));
  plano(4, 2.8, basico(tono('hipotesis')), P(-6, 3.35, 8.2), AZ);
  caja(1.3, 0.36, 0.2, metal, P(-6, 4.86, 8.2));
  DESTINO.hipotesis = { centro: P(-6, 3.35, 8.2), normal: AZ, ancho: 4, alto: 2.8 };

  // Horario ralo: el horario de turnos del muro, una grilla de ranuras como el slotframe de TSCH.
  const lienzoH = document.createElement('canvas');
  lienzoH.width = 1000; lienzoH.height = 600;
  const g2 = lienzoH.getContext('2d');
  g2.fillStyle = '#' + tono('ralo').getHexString(); g2.fillRect(0, 0, 1000, 600);
  g2.strokeStyle = '#' + col('line').getHexString(); g2.lineWidth = 2;
  for (let c = 0; c <= 20; c++) { g2.beginPath(); g2.moveTo(c * 50, 0); g2.lineTo(c * 50, 600); g2.stroke(); }
  for (let r = 0; r <= 12; r++) { g2.beginPath(); g2.moveTo(0, r * 50); g2.lineTo(1000, r * 50); g2.stroke(); }
  g2.fillStyle = '#' + ACENTO.getHexString(); g2.globalAlpha = 0.5;
  for (let r = 0; r < 12; r++) g2.fillRect(((r * 7) % 20) * 50 + 4, r * 50 + 4, 42, 42);
  const texH = new THREE.CanvasTexture(lienzoH);
  texH.colorSpace = THREE.SRGBColorSpace;
  caja(0.3, 6.6, 10.6, negro, P(64.6, 5, 20));
  plano(10, 6, new THREE.MeshBasicMaterial({ map: texH }), P(64.4, 5, 20), IZQ);
  DESTINO.ralo = { centro: P(64.4, 5, 20), normal: IZQ, ancho: 10, alto: 6 };

  // Entrega: el costado del camión que espera en el andén.
  plano(19.2, 4.9, basico(tono('entrega')), P(9, 2.95, 25.45), ATRAS);
  [[1.5, 26], [1.5, 32], [16, 26], [16, 32], [22.5, 26], [22.5, 32]].forEach((q) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.7, 16), negro);
    r.rotation.x = Math.PI / 2; r.position.set(q[0], 0.9, q[1]); escena.add(r);
  });
  DESTINO.entrega = { centro: P(9, 2.95, 25.45), normal: ATRAS, ancho: 19.2, alto: 4.9 };

  // Resultados completos: la etiqueta del pallet que sale despachado.
  caja(6.6, 0.4, 6.6, madera, P(56, 0.2, 29));
  caja(6, 5, 6, carton, P(56, 2.9, 29));
  plano(4.6, 3.1, basico(tono('tabla')), P(56, 3, 25.96), ATRAS);
  DESTINO.tabla = { centro: P(56, 3, 25.96), normal: ATRAS, ancho: 4.6, alto: 3.1 };

  // Canal con pérdidas: el gabinete de red junto al tablero, con su pantalla y sus luces.
  caja(6.4, 8.2, 1.4, mat(new THREE.Color('#3C4146')), P(-34, 4.1, -34.1));
  plano(5.6, 4.2, basico(tono('perdidas')), P(-34, 5.2, -33.38), AZ);
  const luces = [];
  for (let k = 0; k < 8; k++) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.1), new THREE.MeshBasicMaterial({ color: k % 3 ? col('brand') : ALERTA }));
    l.position.set(-36.4 + k * 0.68, 2.1, -33.36);
    escena.add(l);
    luces.push(l);
  }
  DESTINO.perdidas = { centro: P(-34, 5.2, -33.38), normal: AZ, ancho: 5.6, alto: 4.2 };

  // Lo que vale: el contenedor refrigerado que espera en el andén, con su placa.
  const reefer = mat(new THREE.Color('#E8E5DE'));
  caja(12.4, 5.4, 5.2, reefer, P(34, 3.1, 29.2));
  for (let k = 0; k < 16; k++) caja(0.14, 5.1, 0.12, mat(new THREE.Color('#D3CFC6')), P(28.3 + k * 0.76, 3.1, 26.55));
  caja(1.3, 4.8, 4.6, metal, P(40.9, 3, 29.2));
  caja(0.1, 3.2, 3.4, negro, P(41.6, 3.2, 29.2));
  [[29.5, 0.2], [38.5, 0.2]].forEach((q) => caja(1.2, 0.4, 5, metal, P(q[0], q[1], 29.2)));
  plano(7.2, 3.6, basico(tono('valor')), P(34, 3.2, 26.45), ATRAS);
  DESTINO.valor = { centro: P(34, 3.2, 26.45), normal: ATRAS, ancho: 7.2, alto: 3.6 };

  // Una grúa horquilla que va y viene por el andén, para que la bodega no esté quieta.
  const grua = new THREE.Group();
  const pieza = (w, h, d, m, x, y, z) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); grua.add(me); };
  pieza(3, 1.5, 1.9, amarillo, 0, 1.15, 0); pieza(1.3, 1.7, 1.7, negro, -0.6, 2.7, 0);
  pieza(0.18, 4.2, 0.18, metal, 1.6, 2.3, 0.6); pieza(0.18, 4.2, 0.18, metal, 1.6, 2.3, -0.6);
  pieza(1.9, 0.12, 1.5, metal, 2.5, 0.9, 0); pieza(1.6, 1.4, 1.5, carton, 2.6, 1.66, 0);
  escena.add(grua);
  let tVida = 0;
  function vida(dt) {
    tVida += dt;
    const u = (tVida / 26000) % 1, ida = u < 0.5, k = ida ? u * 2 : 2 - u * 2;
    grua.position.set(-28 + 74 * ease(k), 0, 15);
    grua.rotation.y = ida ? 0 : Math.PI;
    luces.forEach((l, i) => { l.visible = Math.sin(tVida / (180 + i * 37) + i) > -0.2; });
  }
  vida(0);

  /* ── Nodos, árbol y enlaces ────────────────────────────── */
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const padre = {};
  D.nodos.forEach((n) => {
    if (n.rol === 'sink') return;
    const cerca = (fil) => D.nodos.filter((m) => m !== n && dist(m, n) <= 30.001 && fil(m)).sort((a, b) => dist(a, n) - dist(b, n))[0];
    const p = cerca((m) => m.saltos === n.saltos - 1) || cerca((m) => m.saltos < n.saltos);
    if (p) padre[n.id] = p.id;
  });
  const ruta = (id) => { const r = [id]; let g = 0; while (padre[r[r.length - 1]] && g++ < 20) r.push(padre[r[r.length - 1]]); return r; };

  const N = {};
  const geoBola = new THREE.SphereGeometry(1, 28, 18);
  const posteMat = mat(MUTED);
  let sinkId = null;
  D.nodos.forEach((n) => {
    const esSink = n.rol === 'sink';
    if (esSink) sinkId = n.id;
    const h = esSink ? 7 : 4.4;
    const g = new THREE.Group();
    g.position.copy(W(n.x, n.y, 0));
    escena.add(g);
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, h, 8), posteMat);
    poste.position.y = h / 2;
    g.add(poste);
    const bolaMat = mat((ROLCOL[n.rol] || MUTED).clone(), { roughness: 0.4 });
    const bola = new THREE.Mesh(geoBola, bolaMat);
    bola.position.y = h;
    bola.scale.setScalar(esSink ? 1.7 : 1.1);
    g.add(bola);
    const halo = new THREE.Mesh(geoBola, new THREE.MeshBasicMaterial({ color: ACENTO, transparent: true, opacity: 0, depthWrite: false }));
    halo.position.y = h;
    g.add(halo);
    N[n.id] = { n, g, bolaMat, base: bolaMat.color.clone(), halo, top: W(n.x, n.y, h), vivo: true };
  });
  const sensores = Object.values(N).filter((x) => x.n.rol !== 'sink');

  const aristas = {};
  Object.keys(padre).forEach((id) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([N[id].top, N[padre[id]].top]),
      new THREE.LineBasicMaterial({ color: TINTA.clone(), transparent: true, opacity: 0.35 }));
    escena.add(l);
    aristas[id] = l;
  });
  const pts = [];
  for (let i = 0; i < D.nodos.length; i++) for (let j = i + 1; j < D.nodos.length; j++) {
    if (dist(D.nodos[i], D.nodos[j]) <= 30) pts.push(N[D.nodos[i].id].top, N[D.nodos[j].id].top);
  }
  const alcance = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineDashedMaterial({ color: MUTED, dashSize: 0.8, gapSize: 1.4, transparent: true, opacity: 0.25 }));
  alcance.computeLineDistances();
  escena.add(alcance);

  // El relevo: el nodo a un salto por el que pasa más tráfico de las cámaras de atrás. Con pérdidas su cola se
  // llena primero; encima de él se apilan los mensajes que esperan.
  const relevo = sensores.filter((x) => x.n.saltos === 1)
    .map((x) => ({ id: x.n.id, carga: sensores.filter((y) => ruta(y.n.id).indexOf(x.n.id) > 0).length }))
    .sort((a, b) => b.carga - a.carga)[0];
  const relevoId = relevo ? relevo.id : null;
  const cola = [];
  if (relevoId) for (let k = 0; k < 9; k++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), new THREE.MeshBasicMaterial({ color: ACENTO.clone() }));
    c.position.copy(N[relevoId].top).add(new THREE.Vector3(0, 2 + k * 1.1, 0));
    c.visible = false;
    escena.add(c);
    cola.push(c);
  }
  function verCola(n, llena) {
    cola.forEach((c, k) => { c.visible = k < n; c.material.color.copy(llena ? ALERTA : ACENTO); });
  }

  /* ── Etiquetas HTML sobre el lienzo ────────────────────── */
  const capa = document.createElement('div');
  capa.className = 'b3-etiquetas';
  cont.appendChild(capa);
  let etiquetas = [];
  function etiqueta(pos, texto, clase, vida) {
    const el = document.createElement('div');
    el.className = 'b3-et' + (clase ? ' b3-et--' + clase : '');
    el.textContent = texto;
    capa.appendChild(el);
    const e = { el, pos: pos.clone(), vida: vida || Infinity, t: 0, fija: clase === 'fija' || clase === 'zona' };
    etiquetas.push(e);
    return e;
  }
  function quitar(e) { e.el.remove(); etiquetas = etiquetas.filter((x) => x !== e); }
  const arriba = (v, h) => v.clone().add(new THREE.Vector3(0, h, 0));
  etiqueta(arriba(N[sinkId].top, 2.5), 'Sink', 'fija');
  etiqueta(W(30, 58, 0.3), 'Andén', 'zona');
  etiqueta(W(62, 20, 0.3), 'Pasillo', 'zona');

  const ley = document.createElement('div');
  ley.className = 'b3-leyenda';
  ley.innerHTML = [['Sink', ROLCOL.sink], ['Cámara', ROLCOL.camara], ['Puerta', ROLCOL.puerta], ['Andén', ROLCOL.anden], ['Reporte', ACENTO], ['Alerta', ALERTA]]
    .map((x) => '<span><i style="background:#' + x[1].getHexString() + '"></i>' + x[0] + '</span>').join('');
  cont.appendChild(ley);

  /* ── Paquetes y ondas en el sink ───────────────────────── */
  const geoPaq = new THREE.SphereGeometry(1, 16, 12);
  const geoAnillo = new THREE.RingGeometry(0.85, 1, 48);
  const TIPOS = { aviso: { c: ACENTO, r: 0.75, hop: 520 }, alerta: { c: ALERTA, r: 1.1, hop: 360 }, latido: { c: MUTED, r: 0.5, hop: 520 } };
  // pPerdida: probabilidad de que un intento de salto falle (canal con pérdidas). La trama se pierde a mitad de
  // camino, destella y el nodo la reintenta. tiraEn: nodos cuya cola está llena y descartan lo que les llega.
  let paquetes = [], ondas = [], hopSim = null, pPerdida = 0, tiraEn = null;
  let est = { enviados: 0, entregados: 0, perdidos: 0, reintentos: 0 };
  const falla = () => pPerdida > 0 && Math.random() < pPerdida;
  function enviar(id, tipo, alLlegar) {
    const T = TIPOS[tipo];
    const m = new THREE.Mesh(geoPaq, new THREE.MeshBasicMaterial({ color: T.c, transparent: true }));
    m.scale.setScalar(T.r);
    m.position.copy(N[id].top);
    escena.add(m);
    paquetes.push({ r: ruta(id), i: 0, t: 0, hop: hopSim || T.hop, m, tipo, alLlegar, cae: !N[id].vivo, cayendo: null, falla: falla(), reint: 0 });
    est.enviados++;
  }
  function onda(c, pos, escala) {
    const m = new THREE.Mesh(geoAnillo, new THREE.MeshBasicMaterial({ color: c, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.copy(pos || N[sinkId].top);
    escena.add(m);
    ondas.push({ m, t: 0, k: escala || 1 });
  }
  function borrar(m) { escena.remove(m); m.material.dispose(); }
  function moverPaquetes(dt) {
    paquetes = paquetes.filter((p) => {
      if (p.cayendo != null) {
        p.cayendo += dt;
        const u = p.cayendo / 900;
        p.m.position.y = Math.max(0.5, p.m.position.y - dt * 0.012);
        p.m.material.opacity = 1 - u;
        if (u >= 1) { borrar(p.m); return false; }
        return true;
      }
      p.t += dt;
      if (p.falla && p.t >= p.hop * 0.55) {
        onda(ALERTA, p.m.position, 0.22);
        p.t = 0; p.reint++; est.reintentos++;
        p.falla = p.reint < 3 && falla();
      }
      while (p.t >= p.hop && p.i < p.r.length - 1) {
        p.t -= p.hop; p.i++; p.falla = falla();
        if (tiraEn && tiraEn.has(p.r[p.i]) && p.i < p.r.length - 1) {
          p.cayendo = 0; p.m.material.color.copy(ALERTA); est.perdidos++;
          p.m.position.copy(N[p.r[p.i]].top);
          return true;
        }
      }
      if (p.i >= p.r.length - 1) {
        borrar(p.m);
        onda(p.tipo === 'alerta' ? ALERTA : ACENTO);
        est.entregados++;
        if (p.alLlegar) p.alLlegar();
        return false;
      }
      const a = N[p.r[p.i]].top, b = N[p.r[p.i + 1]].top, u = p.t / p.hop;
      p.m.position.lerpVectors(a, b, u);
      p.m.position.y += Math.sin(Math.PI * u) * 3;
      if (p.cae && u > 0.5) { p.cayendo = 0; p.m.material.color.copy(ALERTA); est.perdidos++; }
      return true;
    });
    ondas = ondas.filter((o) => {
      o.t += dt;
      const u = o.t / 900;
      if (u >= 1) { borrar(o.m); return false; }
      o.m.scale.setScalar((2 + 11 * u) * o.k);
      o.m.material.opacity = 1 - u;
      return true;
    });
  }

  function temperatura(id, t) {
    const c = CAM[id];
    c.temp = t;
    const u = lim((t - 3) / 4);
    c.m.color.copy(FRIO).lerp(CALOR, u);
    c.m.opacity = 0.34 + 0.26 * u;
  }
  const julios = (mj) => (mj == null ? '–' : (mj / 1000).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' J');
  const fmtTemp = (t) => t.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' °C';
  function apagar(id) {
    const x = N[id];
    x.vivo = false;
    x.bolaMat.color.copy(APAGADO);
    if (aristas[id]) { aristas[id].material.color.copy(ALERTA); aristas[id].material.opacity = 0.6; }
  }
  // Un nodo de TSCH que pierde a su padre deja de estar sincronizado y busca la red con la radio encendida.
  function escanear(id) {
    apagar(id);
    N[id].escanea = true;
    N[id].halo.material.color.copy(ALERTA);
  }
  // Halos de radio: TSCH enciende la radio solo en sus ranuras; el que escanea la deja encendida.
  function halosTsch(t, periodo) {
    Object.values(N).forEach((x) => {
      if (x.escanea) { x.halo.material.opacity = 0.32 + 0.16 * Math.sin(t / 140 + x.n.id); x.halo.scale.setScalar(3.4); return; }
      if (!x.vivo) { x.halo.material.opacity = 0; return; }
      x.halo.material.opacity = (t + x.n.id * 97) % (periodo || 1100) < 80 ? 0.55 : 0; x.halo.scale.setScalar(2.3);
    });
  }

  // El canal con pérdidas en modo periódico, como pasó en las corridas: con los reintentos la cola del relevo se
  // llena, empieza a descartar, y los nodos de atrás pierden a su padre y quedan escaneando. Los nodos que caen
  // son los que en las corridas tsch-p70-periodico pasaron 10 % de radio encendida.
  const huerfanos = caidos(VAR('tsch', 'p70', 'periodico'), 'duty_pct', 10, true)
    .filter((id) => N[id] && id !== relevoId).sort((a, b) => N[b].n.saltos - N[a].n.saltos);
  function colapsar(t, dt, s) {
    reportes(t, dt, PER, desfase, 'aviso', (x) => x.vivo);
    if (!relevoId) return;
    const n = Math.max(0, Math.min(cola.length, Math.floor((t - 1800) / 520)));
    verCola(n, n >= cola.length);
    if (n >= cola.length && !s.llena) {
      s.llena = true;
      tiraEn = new Set([relevoId]);
      etiqueta(arriba(N[relevoId].top, 13), 'Cola llena: descarta', 'alerta', 5200);
    }
    huerfanos.forEach((id, k) => {
      if (t >= 8400 + k * 650 && !(s.caidos || (s.caidos = {}))[id]) {
        s.caidos[id] = true;
        escanear(id);
        etiqueta(arriba(N[id].top, 3.5), k === 0 ? 'Sin red: escanea con la radio encendida' : 'Sin red', 'fuera', 6000);
      }
    });
  }

  // Envía los reportes periódicos que caen en (t - dt, t].
  function reportes(t, dt, periodo, desfase, tipo, filtro) {
    sensores.forEach((x) => {
      const o = desfase(x.n.id);
      if (t - o < 0 || (filtro && !filtro(x))) return;
      if (dt > 0 && Math.floor((t - o) / periodo) > Math.floor((t - dt - o) / periodo)) enviar(x.n.id, tipo || 'aviso');
    });
  }
  const PER = 3000;
  const desfase = (id) => (id * 613) % PER;

  /* ── Escenarios ────────────────────────────────────────── */
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const cuenta = (r) => D.nodos.filter((n) => n.rol === r).length;
  // El horario ralo que se muestra: slotframes 101/199 con el timeout de CoAP en 10 s. Los nodos fuera del árbol
  // son los que en esas corridas entregaron menos de la mitad en modo periódico.
  const RALO = { v: 'u101c10', u: 101 };
  RALO.fuera = caidos(VAR('tsch', RALO.v, 'periodico'), 'pdr_pct', 50, false).filter((id) => N[id]);
  const ESC = [
    {
      chip: 'La bodega', dur: 14000,
      titulo: 'Bajo Cero en la bodega: 4 cámaras de frío con ' + cuenta('camara') + ' sondas, ' + cuenta('puerta') + ' puertas y el andén.',
      texto: 'Trece sensores a batería y un sink en la oficina. Las paredes metálicas cortan la señal, así que cada aviso salta de nodo en nodo por el árbol RPL hasta el sink.',
      cam: (u) => { const a = -1.05 + 1.5 * u; return { pos: v3(Math.sin(a) * 128, 104 - 12 * u, Math.cos(a) * 128 + 8), mira: v3(2, 0, 4) }; },
      metricas: () => [['Sensores', String(sensores.length)], ['Saltos máximos con CSMA', f('num0', V['red.saltos'])], ['Alcance de radio', '30 m']],
      inicio() { sensores.forEach((x) => x.g.scale.setScalar(0.001)); Object.values(aristas).forEach((l) => (l.material.opacity = 0)); alcance.material.opacity = 0; },
      paso(t, dt) {
        sensores.forEach((x) => {
          const u = ease(lim((t - 600 - x.n.saltos * 900) / 600));
          x.g.scale.setScalar(Math.max(0.001, u));
          if (aristas[x.n.id]) aristas[x.n.id].material.opacity = 0.35 * u;
        });
        alcance.material.opacity = 0.25 * lim((t - 5200) / 1500);
        if (t > 7000 && dt) reportes(t, dt, 2600, (id) => 7000 + (id * 433) % 2600);
      }
    },
    {
      chip: 'Periódico', dur: 15000,
      titulo: 'Periódico: cada nodo reporta cada 30 s, haya o no novedad.',
      texto: 'Una cámara se calienta y cruza los 6 °C, pero su alerta espera el próximo reporte. En la corrida, esa espera fue de ' + f('ms', V['latp.tsch.mediana']) + ' en la mediana.',
      cam: (u) => ({ pos: v3(-44 + 22 * u, 100, 108 - 6 * u), mira: v3(-2, 2, -4) }),
      metricas: () => [['Mensajes enviados', String(est.enviados)], ['Segundos entre reportes', '30'], ['Cámara 7', fmtTemp(CAM[7] ? CAM[7].temp : 3), CAM[7] && CAM[7].temp >= 6]],
      paso(t, dt, s) {
        const ALERTA_EN = 8350;
        reportes(t, dt, PER, (id) => (id === 7 ? ALERTA_EN % PER : desfase(id)), 'aviso', (x) => x.n.id !== 7 || t < 6000);
        if (!CAM[7]) return;
        temperatura(7, 3 + 4.5 * suave((t - 4000) / 4000));
        if (t >= 4000 && !s.et) s.et = etiqueta(arriba(N[7].top, 4.5), '', 'temp');
        if (s.et) {
          const caliente = CAM[7].temp >= 6;
          s.et.el.textContent = fmtTemp(CAM[7].temp) + (caliente && !s.envio ? ' · espera el reporte' : '');
          s.et.el.className = 'b3-et ' + (caliente ? 'b3-et--alerta' : 'b3-et--temp');
        }
        if (t >= ALERTA_EN && !s.envio) {
          s.envio = true;
          enviar(7, 'alerta', () => etiqueta(arriba(N[sinkId].top, 6), 'Alerta en el sink, ' + f('ms', V['latp.tsch.mediana']) + ' después del cruce', 'alerta', 4200));
        }
      }
    },
    {
      chip: 'Por evento', dur: 15000,
      titulo: 'Por evento: la red calla hasta que algo cambia.',
      texto: 'Cuando la cámara cruza 6 °C el aviso sale de inmediato y llega al sink en ' + f('ms', V['lat.tsch.mediana']) + '. Abrir una puerta también es un evento. Fuera de eso, cada nodo manda un latido cada 5 minutos.',
      cam: (u) => ({ pos: v3(34 - 20 * u, 100, 112), mira: v3(0, 2, -2) }),
      metricas: () => [['Mensajes enviados', String(est.enviados)], ['Alerta', f('ms', V['lat.tsch.mediana'])], ['Cámara 8', fmtTemp(CAM[8] ? CAM[8].temp : 3), CAM[8] && CAM[8].temp >= 6]],
      paso(t, dt, s) {
        reportes(t, dt, 30000, (id) => (id * 2113) % 14000, 'latido');
        if (CAM[8]) {
          temperatura(8, 3 + 4.5 * suave((t - 2600) / 3600));
          if (t >= 2600 && !s.et) s.et = etiqueta(arriba(N[8].top, 4.5), '', 'temp');
          if (s.et) {
            const caliente = CAM[8].temp >= 6;
            s.et.el.textContent = fmtTemp(CAM[8].temp) + (caliente ? ' · avisa ya' : '');
            s.et.el.className = 'b3-et ' + (caliente ? 'b3-et--alerta' : 'b3-et--temp');
            if (caliente && !s.envio) {
              s.envio = true;
              enviar(8, 'alerta', () => etiqueta(arriba(N[sinkId].top, 6), 'Alerta en el sink: ' + f('ms', V['lat.tsch.mediana']), 'alerta', 3800));
            }
          }
        }
        if (PUERTA[9] && t >= 9800 && !s.puerta) {
          s.puerta = true;
          PUERTA[9].meta = 1;
          etiqueta(arriba(N[9].top, 4), 'Puerta abierta', 'alerta', 3200);
          enviar(9, 'alerta');
        }
        if (PUERTA[9] && t >= 12800) PUERTA[9].meta = 0;
      }
    },
    {
      chip: 'La radio', dur: 16000,
      titulo: 'Lo que gasta es la radio escuchando, no los mensajes.',
      texto: 'Con CSMA la radio de cada nodo queda encendida el ' + f('pct0', V['duty.csma.periodico']) + ' del tiempo, transmita o no. TSCH con Orchestra la despierta solo en sus ranuras: ' +
        f('pct1', V['duty.tsch.periodico']) + '. Con el mismo tráfico, ' + f('num0', V['ratio.mac']) + ' veces menos energía.',
      cam: (u) => ({ pos: v3(-10 + 20 * u, 150, 62), mira: v3(2, 0, -2) }),
      metricas: (s) => [['Capa MAC', s.mac || 'CSMA'], ['Radio encendida', s.mac === 'TSCH' ? f('pct1', V['duty.tsch.periodico']) : f('pct0', V['duty.csma.periodico'])],
        ['Energía de radio por nodo', julios(s.mac === 'TSCH' ? V['radio.tsch.periodico'] : V['radio.csma.periodico'])]],
      paso(t, dt, s) {
        s.mac = t < 8000 ? 'CSMA' : 'TSCH';
        if (t >= 8000 && !s.cambio) { s.cambio = true; etiqueta(W(51, 29, 14), 'Ahora con TSCH', 'fija', 2600).fija = false; }
        reportes(t, dt, PER, desfase);
        Object.values(N).forEach((x) => {
          if (s.mac === 'CSMA') { x.halo.material.opacity = 0.2 + 0.05 * Math.sin(t / 260 + x.n.id); x.halo.scale.setScalar(2.7); }
          else { const on = (t + x.n.id * 97) % 1100 < 70; x.halo.material.opacity = on ? 0.55 : 0; x.halo.scale.setScalar(2.3); }
        });
      }
    },
    {
      chip: 'Canal real', dur: 17000,
      titulo: 'Con un canal que pierde tramas, el periódico tumba la red.',
      texto: 'Cada trama perdida se reintenta. Con un reporte cada 30 s los reintentos llenan la cola del relevo, los nodos de atrás pierden a su padre y escanean con la radio encendida. En las corridas el periódico entregó ' +
        f('pct0', V['v.tsch.p70.periodico.pdr']) + '; el reporte por evento entregó ' + f('pct0', V['v.tsch.p70.evento.pdr']) + ' con ' + f('pct0', V['v.tsch.p70.reduccion']) + ' menos energía de radio.',
      cam: (u) => ({ pos: v3(-30 + 30 * u, 96, 104), mira: v3(6, 0, -4) }),
      metricas: () => [['Reintentos', String(est.reintentos)], ['Perdidos', String(est.perdidos), est.perdidos > 0], ['Entrega medida', f('pct0', V['v.tsch.p70.periodico.pdr']), true]],
      inicio() { pPerdida = 0.25; },
      paso(t, dt, s) { colapsar(t, dt, s); halosTsch(t); }
    },
    {
      chip: 'Horario ralo', dur: 16000,
      titulo: 'Con un horario TSCH más ralo, el modo periódico no cabe.',
      texto: 'Con ranuras cada ' + RALO.u + ' slots y el timeout de CoAP ajustado, reportar cada 30 s satura la red: la entrega bajó a ' + f('pct0', V['v.tsch.' + RALO.v + '.periodico.pdr']) +
        '. Por evento, la misma red entregó ' + f('pct0', V['v.tsch.' + RALO.v + '.evento.pdr']) + ' con la radio encendida el ' + f('pct1', V['v.tsch.' + RALO.v + '.evento.duty']) + ' del tiempo.',
      cam: (u) => ({ pos: v3(70 - 24 * u, 100, 108), mira: v3(2, 2, 0) }),
      metricas: () => [['Enviados', String(est.enviados)], ['Entregados', String(est.entregados)], ['Perdidos', String(est.perdidos), est.perdidos > 0]],
      paso(t, dt, s) {
        reportes(t, dt, PER, desfase);
        if (t >= 3200 && !s.caida) {
          s.caida = true;
          RALO.fuera.forEach((id) => { apagar(id); etiqueta(arriba(N[id].top, 3.5), 'Fuera del árbol', 'fuera', 4500); });
        }
      }
    }
  ];

  // Actos que solo usa el recorrido: la red en reposo, el árbol con sus saltos y la red como va el producto.
  const fluir = (t, dt) => reportes(t, dt, 2600, (id) => (id * 433) % 2600);
  const EXTRA = {
    flujo: { dur: 60000, paso(t, dt) { fluir(t, dt); } },
    bodega: { dur: 60000, titulo: ESC[0].titulo, texto: ESC[0].texto, metricas: ESC[0].metricas, paso(t, dt) { fluir(t, dt); } },
    arbol: {
      dur: 60000,
      inicio() {
        Object.values(aristas).forEach((l) => { l.material.opacity = 0.85; });
        alcance.material.opacity = 0.14;
        sensores.forEach((x) => { etiqueta(arriba(x.top, 1.4), x.n.saltos + (x.n.saltos === 1 ? ' salto' : ' saltos'), 'salto').fija = false; });
      },
      paso(t, dt) { fluir(t, dt); }
    },
    producto: {
      dur: 15000,
      paso(t, dt, s) {
        ESC[2].paso(t, dt, s);
        Object.values(N).forEach((x) => { const on = (t + x.n.id * 97) % 1100 < 70; x.halo.material.opacity = on ? 0.55 : 0; x.halo.scale.setScalar(2.3); });
      }
    }
  };

  EXTRA.tsch = {
    dur: 60000,
    paso(t, dt) {
      fluir(t, dt);
      Object.values(N).forEach((x) => { const on = (t + x.n.id * 97) % 1100 < 90; x.halo.material.opacity = on ? 0.55 : 0; x.halo.scale.setScalar(2.3); });
    }
  };

  // Canal con pérdidas: el mismo canal en los dos modos, uno detrás del otro, con las cifras medidas.
  const canalMet = (modo) => () => {
    const x = VAR('tsch', 'p70', modo);
    return [['Entrega medida', f('pct0', x && x.pdr_pct), x && x.pdr_pct < 99], ['Alertas perdidas', x ? x.alertas_perdidas + ' de ' + x.alertas : '–', x && x.alertas_perdidas > 0],
      ['Radio encendida', f('pct1', x && x.duty_cycle_radio_pct), x && x.duty_cycle_radio_pct > 5], ['Reintentos en pantalla', String(est.reintentos)]];
  };
  EXTRA.canalPer = { dur: 17000, metricas: canalMet('periodico'), inicio() { pPerdida = 0.25; }, paso(t, dt, s) { colapsar(t, dt, s); halosTsch(t); } };
  EXTRA.canalEv = {
    dur: 13000, metricas: canalMet('evento'),
    inicio() { pPerdida = 0.25; },
    paso(t, dt, s) {
      reportes(t, dt, 9000, (id) => (id * 2113) % 9000, 'latido');
      halosTsch(t);
      const id = huerfanos[0];
      if (id && t >= 2600 && !s.alerta) {
        s.alerta = true;
        etiqueta(arriba(N[id].top, 3.5), 'Alerta: reintenta y llega', 'alerta', 4200);
        enviar(id, 'alerta', () => etiqueta(arriba(N[sinkId].top, 6), 'Alerta en el sink', 'alerta', 3000));
      }
    }
  };

  // Impacto: lo que hace el WMS con cada alerta. Una puerta abierta queda registrada con su duración y avisa al
  // turno; una cámara que se calienta bloquea la ubicación y deja el lote en cuarentena hasta que lo libera calidad.
  // Es un esquema: 1 s de pantalla son 10 s de bodega.
  const PUERTA_WMS = PUERTA[9] ? 9 : Number(Object.keys(PUERTA)[0]);
  const CAM_WMS = CAM[10] ? 10 : Number(Object.keys(CAM).slice(-1)[0]);
  const reloj10 = (ms) => { const s = Math.round(ms / 100); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  EXTRA.impacto = {
    dur: 19000,
    metricas: (s) => [['Alerta al WMS, mediana', f('ms', V['lat.tsch.mediana'])], ['Aperturas registradas', String(s.aperturas || 0)], ['Lotes en cuarentena', String(s.cuarentena ? 1 : 0), !!s.cuarentena]],
    paso(t, dt, s) {
      reportes(t, dt, 9000, (id) => (id * 2113) % 9000, 'latido');
      halosTsch(t);
      const P9 = PUERTA[PUERTA_WMS];
      if (P9 && t >= 1200 && !s.abre) {
        s.abre = true; s.aperturas = 1; P9.meta = 1;
        s.reloj = etiqueta(arriba(N[PUERTA_WMS].top, 4), '', 'alerta');
        enviar(PUERTA_WMS, 'alerta', () => etiqueta(arriba(N[sinkId].top, 6), 'WMS: apertura registrada, aviso al turno', 'alerta', 4200));
      }
      if (s.reloj && !s.cierra) s.reloj.el.textContent = 'Puerta abierta ' + reloj10(t - 1200);
      if (P9 && t >= 6000 && !s.cierra) {
        s.cierra = true; P9.meta = 0;
        s.reloj.el.textContent = 'Cerrada: ' + reloj10(4800) + ' abierta, queda en el registro';
        s.reloj.el.className = 'b3-et b3-et--temp';
        s.reloj.vida = s.reloj.t + 3600;
      }
      if (CAM[CAM_WMS] && t >= 7000) {
        const e = t - 7000;
        temperatura(CAM_WMS, 3 + 4.5 * suave(e / 2400) * (1 - suave((e - 6800) / 1800)));
        if (!s.et) s.et = etiqueta(arriba(N[CAM_WMS].top, 4.5), '', 'temp');
        const caliente = CAM[CAM_WMS].temp >= 6;
        s.et.el.textContent = fmtTemp(CAM[CAM_WMS].temp) + (caliente ? ' · avisa ya' : '');
        s.et.el.className = 'b3-et ' + (caliente ? 'b3-et--alerta' : 'b3-et--temp');
        if (caliente && !s.envio) {
          s.envio = true;
          enviar(CAM_WMS, 'alerta', () => {
            s.cuarentena = true;
            s.bloqueo = etiqueta(W(D.nodos.find((n) => n.id === CAM_WMS).x, 10, 9.5), 'Ubicación bloqueada · lote en cuarentena', 'fuera');
          });
        }
        if (s.cuarentena && t >= 16200 && !s.libera) {
          s.libera = true; s.cuarentena = false;
          quitar(s.bloqueo);
          etiqueta(W(D.nodos.find((n) => n.id === CAM_WMS).x, 10, 9.5), 'Calidad revisa la curva y libera el lote', 'temp', 2800);
        }
      }
    }
  };

  /* ── Simulación de la demo ─────────────────────────────── */
  // Quien presenta elige el modo de reporte y la capa MAC, y provoca los eventos. Lo que se mueve es un esquema
  // acelerado; las cifras del panel son las medidas en las corridas para ese caso.
  // canal: 'ideal' (UDGM sin pérdidas) o 'perdidas' (70 % de éxito en el borde del alcance). El horario ralo solo
  // se midió con el canal ideal, así que elegirlo vuelve el canal a ideal.
  const sim = { modo: 'periodico', mac: 'tsch', canal: 'ideal' };
  const HOP = { csma: 190, tsch: 420, ralo: 640 };
  const siguiente = (id, t) => { const o = desfase(id); return o + Math.ceil((t - o) / PER) * PER; };
  function medido() {
    const mac = sim.mac === 'ralo' ? 'tsch' : sim.mac;
    const v = sim.mac === 'ralo' ? RALO.v : sim.canal === 'perdidas' ? 'p70' : '';
    const x = VAR(mac, v, sim.modo) || {};
    const l = x.latencia_alerta_ms || {};
    return { ms: l.mediana, alerta: f('ms', l.mediana), perdidas: x.alertas_perdidas, alertas: x.alertas,
      duty: f(x.duty_cycle_radio_pct > 50 ? 'pct0' : 'pct1', x.duty_cycle_radio_pct), energia: julios(x.energia_radio_mj_prom), entrega: f('pct0', x.pdr_pct) };
  }
  const SIM = {
    dur: Infinity,
    metricas() {
      const m = medido();
      const cae = m.perdidas > 0;
      return [[cae ? 'Alertas perdidas' : 'Alerta, mediana', cae ? m.perdidas + ' de ' + m.alertas : m.alerta, cae], ['Radio encendida', m.duty], ['Energía de radio por nodo', m.energia],
        ['Entrega medida', m.entrega], ['Mensajes enviados', String(est.enviados)], ['Reintentos', String(est.reintentos)]];
    },
    inicio(s) { s.calor = {}; s.puertas = {}; s.cola = []; hopSim = HOP[sim.mac]; pPerdida = sim.canal === 'perdidas' ? 0.25 : 0; },
    paso(t, dt, s) {
      const per = sim.modo === 'periodico';
      const cae = per && sim.mac === 'tsch' && sim.canal === 'perdidas';
      hopSim = HOP[sim.mac];
      if (cae) colapsar(t, dt, s);
      else if (per) reportes(t, dt, PER, desfase, 'aviso', (x) => x.vivo && !s.cola.some((a) => a.id === x.n.id));
      else reportes(t, dt, 30000, (id) => (id * 2113) % 14000, 'latido');
      if (sim.mac === 'csma') Object.values(N).forEach((x) => { x.halo.material.opacity = 0.2 + 0.05 * Math.sin(t / 260 + x.n.id); x.halo.scale.setScalar(2.7); });
      else halosTsch(t, sim.mac === 'ralo' ? 2900 : 1100);
      if (sim.mac === 'ralo' && per && t >= 2600 && !s.caida) {
        s.caida = true;
        RALO.fuera.forEach((id) => { apagar(id); etiqueta(arriba(N[id].top, 3.5), 'Fuera del árbol', 'fuera', 5000); });
      }
      Object.keys(s.calor).forEach((id) => {
        const c = s.calor[id], e = t - c.t0;
        temperatura(id, 3 + 4.5 * suave(e / 2600) * (1 - suave((e - 9000) / 1800)));
        const caliente = CAM[id].temp >= 6;
        if (caliente && !c.aviso) { c.aviso = true; s.cola.push({ id: +id, cuando: per ? siguiente(+id, t) : t, c }); }
        c.et.el.textContent = fmtTemp(CAM[id].temp) + (caliente ? (c.enviado ? ' · avisó' : per ? ' · espera el reporte' : ' · avisa ya') : '');
        c.et.el.className = 'b3-et ' + (caliente ? 'b3-et--alerta' : 'b3-et--temp');
        if (e > 10800) { temperatura(id, 3); quitar(c.et); delete s.calor[id]; }
      });
      Object.keys(s.puertas).forEach((id) => { if (t - s.puertas[id].t0 > 3600) { PUERTA[id].meta = 0; delete s.puertas[id]; } });
      s.cola = s.cola.filter((a) => {
        if (t < a.cuando) return true;
        if (a.c) a.c.enviado = true;
        const m = medido();
        enviar(a.id, 'alerta', () => etiqueta(arriba(N[sinkId].top, 6), 'Alerta en el sink' + (m.ms != null ? ': ' + f('ms', m.ms) + (per ? ' después del evento' : '') : ''), 'alerta', 3800));
        return false;
      });
    }
  };

  /* ── Tomas del recorrido: una por lámina ───────────────── */
  // Cada toma dice dónde está la cámara (se mueve lento con el tiempo), cuánto se corre el centro de la imagen
  // para dejarle sitio al texto (desvio, en fracción de pantalla) y qué acto corre en la bodega.
  const aspecto = () => camara.aspect || 1.6;
  const lejos = (ancho, fraccion) => ancho / (fraccion * 0.728 * aspecto());
  const orbita = (a, r, h) => v3(Math.sin(a) * r, h, Math.cos(a) * r + 6);
  const TOMA = {
    _: { desvio: [0, 0], actos: [EXTRA.flujo], cam: (t) => ({ pos: orbita(-0.9 + t * 0.00004, 128, 96), mira: v3(0, 0, 2) }) },
    portada: { desvio: [0.2, 0.02], actos: [EXTRA.flujo], cam: (t) => ({ pos: orbita(-0.7 + t * 0.00004, lejos(118, 0.6), 70), mira: v3(0, 0, 0) }) },
    problema: { desvio: [0.21, 0], actos: [ESC[1]], cam: (t) => ({ pos: v3(70 + 6 * Math.sin(t / 6000), 46, 40), mira: v3(20, 2, -14) }) },
    'hipotesis-inicial': { desvio: [0, -0.07], actos: [ESC[2]], cam: (t) => ({ pos: v3(-46 + 6 * Math.sin(t / 7000), 12, -1), mira: v3(36, 3, -10) }) },
    red: { desvio: [0.2, 0], actos: [EXTRA.arbol], cam: () => ({ pos: v3(0, lejos(138, 0.58), 16), mira: v3(0, 0, 1) }) },
    bodega: { desvio: [0.19, 0], actos: [EXTRA.bodega], cam: (t) => ({ pos: orbita(-1.0 + t * 0.00005, lejos(150, 0.6) * 0.7, 76), mira: v3(2, 0, 3) }) },
    modos: { desvio: [0, -0.03], actos: [ESC[1], ESC[2]], rotulos: ['Modo periódico: reporta cada 30 s', 'Modo por evento: calla hasta que algo cambia'],
      cam: (t) => ({ pos: v3(-96, 38, 34 + 6 * Math.sin(t / 8000)), mira: v3(6, 0, -6) }) },
    radio: { desvio: [0.19, 0], actos: [ESC[3]], cam: (t) => ({ pos: v3(-8 + 10 * Math.sin(t / 9000), lejos(138, 0.6) * 0.92, 58), mira: v3(2, 0, -1) }) },
    producto: { desvio: [0.21, -0.13], actos: [EXTRA.producto], cam: (t) => ({ pos: v3(52 + 8 * Math.sin(t / 9000), 40, 92), mira: v3(0, 0, -6) }) },
    cierre: { desvio: [0.14, 0], actos: [EXTRA.flujo], cam: (t) => ({ pos: orbita(0.6 + t * 0.00004, lejos(150, 0.6) * 1.12, 104), mira: v3(0, 0, 0) }) }
  };
  TOMA.canal = { desvio: [0.19, 0], actos: [EXTRA.canalPer, EXTRA.canalEv], rotulos: ['Canal con pérdidas · reporte periódico', 'Canal con pérdidas · reporte por evento'],
    cam: (t) => ({ pos: orbita(-0.9 + 0.08 * Math.sin(t / 9000), lejos(150, 0.6) * 0.72, 82), mira: v3(4, 0, 2) }) };
  TOMA.impacto = { desvio: [0.2, 0], actos: [EXTRA.impacto], cam: (t) => ({ pos: v3(46 + 5 * Math.sin(t / 8000), 46, 60), mira: v3(10, 0, -12) }) };
  TOMA.demo = { desvio: [0.19, 0], actos: [SIM], sim: true, cam: (t) => ({ pos: orbita(-0.95 + 0.1 * Math.sin(t / 9000), lejos(150, 0.6) * 0.7, 78), mira: v3(2, 0, 3) }) };
  // Las láminas de datos: la cámara se planta frente a su objeto hasta que su superficie llena la pantalla.
  Object.keys(DESTINO).forEach((id) => {
    const d = DESTINO[id];
    TOMA[id] = { desvio: [0, 0], actos: [EXTRA.flujo], pizarra: true, cam: () => {
      const lejos2 = Math.min(d.alto / 0.728, d.ancho / (0.728 * aspecto())) * 0.9;
      const pos = d.centro.clone().addScaledVector(d.normal, lejos2);
      if (d.normal.y > 0.9) pos.z += lejos2 * 0.02;
      return { pos, mira: d.centro };
    } };
  });
  // «Por qué»: un acercamiento a la radio de un nodo, que con TSCH solo se enciende en sus ranuras.
  if (N[5]) TOMA.mac = { desvio: [0, 0], actos: [EXTRA.tsch], pizarra: true, cam: () => ({ pos: N[5].top.clone().add(v3(2.3, 0.9, 3.3)), mira: N[5].top }) };

  /* ── Panel: título, texto, métricas y botones ──────────── */
  const leerPanel = (raiz) => {
    const q = (k) => (raiz ? raiz.querySelector('[data-b3="' + k + '"]') : null);
    return { titulo: q('titulo'), texto: q('texto'), metricas: q('metricas'), escenas: q('escenas') };
  };
  let panel = leerPanel(historia ? null : document);
  const chips = historia ? [] : ESC.map((e, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'b3-chip';
    b.setAttribute('role', 'tab');
    b.textContent = e.chip;
    b.addEventListener('click', () => { irTour(i); if (quieto) pintar(); });
    if (panel.escenas) panel.escenas.appendChild(b);
    return b;
  });
  const reloj = document.querySelector('[data-sim="reloj"]');
  const dos = (n) => String(n).padStart(2, '0');
  function metricas() {
    // En la simulación 3 s de pantalla son 30 s de bodega.
    if (reloj && esc === SIM) { const seg = Math.floor(tEsc / 100); reloj.textContent = 'Tiempo simulado ' + dos(Math.floor(seg / 60)) + ':' + dos(seg % 60); }
    if (!panel.metricas || !esc.metricas) return;
    panel.metricas.innerHTML = esc.metricas(estado).map((m) => '<div class="b3-met' + (m[2] ? ' b3-met--alerta' : '') + '"><b>' + m[1] + '</b><span>' + m[0] + '</span></div>').join('');
  }

  /* ── Bucle ─────────────────────────────────────────────── */
  let actual = 0, esc = ESC[0], tEsc = 0, estado = {}, camDesde = null, camT = 0, pausa = false;
  let toma = TOMA._, tToma = 0, iActo = 0;
  const camPos = new THREE.Vector3(), camMira = new THREE.Vector3(), desv = { x: 0, y: 0 };
  const VUELO = historia ? 2000 : 1800;

  function reiniciar() {
    paquetes.forEach((p) => borrar(p.m)); paquetes = [];
    ondas.forEach((o) => borrar(o.m)); ondas = [];
    etiquetas.filter((e) => !e.fija).forEach(quitar);
    Object.keys(CAM).forEach((id) => temperatura(id, 3));
    Object.values(PUERTA).forEach((p) => { p.a = 0; p.meta = 0; });
    Object.values(N).forEach((x) => { x.vivo = true; x.escanea = false; x.bolaMat.color.copy(x.base); x.g.scale.setScalar(1); x.halo.material.opacity = 0; x.halo.material.color.copy(ACENTO); });
    Object.values(aristas).forEach((l) => { l.material.color.copy(TINTA); l.material.opacity = 0.35; });
    alcance.material.opacity = 0.25;
    est = { enviados: 0, entregados: 0, perdidos: 0, reintentos: 0 };
    hopSim = null; pPerdida = 0; tiraEn = null;
    verCola(0, false);
  }
  function ir(e) {
    reiniciar();
    esc = e; tEsc = 0; estado = {};
    if (e.inicio) e.inicio(estado);
    if (panel.titulo && e.titulo) panel.titulo.textContent = e.titulo;
    if (panel.texto && e.texto) panel.texto.textContent = e.texto;
    if (historia && toma.rotulos) etiqueta(W(51, 44, 9), toma.rotulos[iActo], 'modo').fija = false;
    metricas();
  }
  function guardarCamara() {
    camDesde = camPos.lengthSq() > 0 ? { pos: camPos.clone(), mira: camMira.clone(), x: desv.x, y: desv.y } : null;
    camT = 0;
  }
  function irTour(i) {
    guardarCamara();
    actual = i;
    ir(ESC[i]);
    chips.forEach((b, j) => { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.style.setProperty('--p', 0); });
  }
  // Recorrido: al entrar a una lámina, la cámara vuela a su toma y la bodega cambia de acto.
  function entrar(lamina) {
    guardarCamara();
    toma = TOMA[lamina.id] || TOMA._;
    tToma = 0; iActo = 0;
    panel = leerPanel(lamina);
    cont.dataset.capa = lamina.getAttribute('data-capa') || '';
    cont.dataset.oscura = lamina.classList.contains('lamina--oscura') ? '1' : '';
    cont.dataset.sim = toma.sim ? '1' : '';
    pausa = !!toma.sim;
    ir(toma.actos[0]);
    pintarSim();
    if (!activo) { activo = true; ultimo = null; tamano(); requestAnimationFrame(cuadro); }
  }
  function ponerCamara(dt) {
    let obj, dx = 0, dy = 0;
    if (historia) { obj = toma.cam(tToma); dx = toma.desvio[0]; dy = toma.desvio[1]; }
    else obj = esc.cam(lim(tEsc / esc.dur));
    camT += dt;
    if (camDesde && camT < VUELO) {
      const u = ease(camT / VUELO);
      camPos.lerpVectors(camDesde.pos, obj.pos, u);
      camMira.lerpVectors(camDesde.mira, obj.mira, u);
      // Entre dos tomas bajas (de un objeto a otro, o desde el pasillo) la cámara no va en línea recta: sube, se
      // aleja de la bodega y la mira de pasada antes de bajar a la toma siguiente.
      if (historia && camDesde.pos.y < 40 && obj.pos.y < 40) {
        const arco = Math.sin(Math.PI * u), d = camDesde.pos.distanceTo(obj.pos);
        const fuera = v3(camPos.x, 0, camPos.z).normalize();
        camPos.addScaledVector(fuera, arco * Math.min(34, d * 0.5));
        camPos.y += arco * Math.max(20, Math.min(44, d * 0.5));
        camMira.lerp(v3(0, 2, 0), 0.6 * arco);
      }
      desv.x = camDesde.x + (dx - camDesde.x) * u;
      desv.y = camDesde.y + (dy - camDesde.y) * u;
    } else { camPos.copy(obj.pos); camMira.copy(obj.mira); desv.x = dx; desv.y = dy; }
    camara.position.copy(camPos);
    camara.lookAt(camMira);
    if (historia) {
      const w = cont.clientWidth, h = cont.clientHeight;
      if (w && h) camara.setViewOffset(w, h, -desv.x * w, -desv.y * h, w, h);
    }
  }
  function ubicarEtiquetas(dt) {
    const w = cont.clientWidth, h = cont.clientHeight;
    etiquetas.slice().forEach((e) => {
      e.t += dt;
      if (e.t > e.vida) { quitar(e); return; }
      const v = e.pos.clone().project(camara);
      e.el.style.left = ((v.x + 1) / 2 * w).toFixed(1) + 'px';
      e.el.style.top = ((1 - v.y) / 2 * h).toFixed(1) + 'px';
      e.el.style.opacity = v.z < 1 ? Math.min(1, (e.vida - e.t) / 400) : 0;
    });
  }
  function tamano() {
    const w = cont.clientWidth, h = cont.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
  }
  function pintar() {
    if (quieto && actual === 0) ESC[0].paso(ESC[0].dur, 0, estado);
    ponerCamara(quieto ? 99999 : 0);
    renderer.render(escena, camara);
    ubicarEtiquetas(0);
  }

  let activo = false, ultimo = null, tMet = 0;
  function cuadro(ahora) {
    if (!activo) return;
    const dt = ultimo == null ? 16 : Math.min(50, ahora - ultimo);
    ultimo = ahora;
    avanzar(dt);
    requestAnimationFrame(cuadro);
  }
  function avanzar(dt) {
    // Con la pizarra ya en pantalla, la lámina tapa el escenario: no hace falta pintarlo.
    if (historia && toma.pizarra && camT > VUELO + 900) return;
    if (!pausa) {
      tEsc += dt; tToma += dt;
      esc.paso(tEsc, dt, estado);
      moverPaquetes(dt);
      Object.values(PUERTA).forEach((p) => {
        p.a += (p.meta - p.a) * Math.min(1, dt / 220);
        p.panel.position.y = 2.3 + 3.4 * p.a;
        p.panel.scale.y = 1 - 0.75 * p.a;
      });
      if (chips[actual]) chips[actual].style.setProperty('--p', lim(tEsc / esc.dur));
      tMet += dt;
      if (tMet > 120) { tMet = 0; metricas(); }
      vida(dt);
      if (tEsc >= esc.dur) {
        if (historia) { iActo = (iActo + 1) % toma.actos.length; ir(toma.actos[iActo]); }
        else irTour((actual + 1) % ESC.length);
      }
    }
    ponerCamara(historia ? dt : pausa ? 0 : dt);
    renderer.render(escena, camara);
    ubicarEtiquetas(pausa ? 0 : dt);
  }

  /* ── Controles de la simulación ────────────────────────── */
  const demo = historia ? document.getElementById('demo') : null;
  function pintarSim() {
    if (!demo) return;
    const play = demo.querySelector('[data-sim-accion="play"]');
    play.textContent = pausa ? '▶ Play' : '❚❚ Pausa';
    play.setAttribute('aria-pressed', pausa ? 'false' : 'true');
    demo.querySelectorAll('[data-sim] [data-v]').forEach((b) => b.setAttribute('aria-pressed', sim[b.parentNode.getAttribute('data-sim')] === b.getAttribute('data-v') ? 'true' : 'false'));
  }
  function provocar(tipo, id) {
    if (esc !== SIM) return;
    const s = estado, azar = (l) => l[Math.floor(Math.random() * l.length)];
    if (tipo === 'calentar') {
      if (id == null) id = azar(Object.keys(CAM).filter((k) => !s.calor[k]));
      if (id == null || s.calor[id]) return;
      s.calor[id] = { t0: tEsc, et: etiqueta(arriba(N[id].top, 4.5), '', 'temp') };
    } else if (tipo === 'puerta') {
      if (id == null) id = azar(Object.keys(PUERTA).filter((k) => !s.puertas[k]));
      if (id == null || s.puertas[id]) return;
      s.puertas[id] = { t0: tEsc };
      PUERTA[id].meta = 1;
      etiqueta(arriba(N[id].top, 4), 'Puerta abierta', 'alerta', 3200);
      s.cola.push({ id: +id, cuando: sim.modo === 'periodico' ? siguiente(+id, tEsc) : tEsc });
    }
    pausa = false;
    pintarSim();
  }
  if (demo) {
    demo.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b || esc !== SIM) return;
      b.blur();
      const accion = b.getAttribute('data-sim-accion'), grupo = b.parentNode.getAttribute('data-sim');
      if (accion === 'play') pausa = !pausa;
      else if (accion === 'reiniciar') ir(SIM);
      else if (accion) provocar(accion);
      else if (grupo) {
        sim[grupo] = b.getAttribute('data-v');
        if (grupo === 'mac' && sim.mac === 'ralo') sim.canal = 'ideal';
        if (grupo === 'canal' && sim.canal === 'perdidas' && sim.mac === 'ralo') sim.mac = 'tsch';
        ir(SIM);
      }
      pintarSim();
    });
    // Clic en la bodega: calentar la cámara o abrir la puerta que se toca.
    const rayo = new THREE.Raycaster(), punto = new THREE.Vector2();
    const blancos = Object.values(CAM).map((c) => c.me).concat(Object.values(PUERTA).map((p) => p.panel));
    cont.addEventListener('click', (ev) => {
      if (esc !== SIM) return;
      const r = cont.getBoundingClientRect();
      punto.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      rayo.setFromCamera(punto, camara);
      const toques = rayo.intersectObjects(blancos, false);
      const t = toques.find((h) => h.object.userData.tipo === 'puerta') || toques[0];
      if (t) provocar(t.object.userData.tipo, t.object.userData.id);
    });
  }

  tamano();
  new ResizeObserver(() => { tamano(); if (!activo) pintar(); }).observe(cont);
  if (historia) {
    document.querySelectorAll('.lamina').forEach((l) => l.addEventListener('lamina:entra', () => entrar(l)));
    const ya = document.querySelector('.lamina.activa');
    if (ya) entrar(ya);
    return;
  }
  irTour(0);
  pintar();
  window.addEventListener('beforeprint', () => { tamano(); pintar(); });
  if (quieto) return;
  // ?grabar: el tiempo lo da quien graba, cuadro a cuadro, para que el video salga sin saltos.
  if (/[?&]grabar(=|&|$)/.test(location.search)) {
    window.BODEGA3D = { avanzar, ir: irTour, duracion: ESC.reduce((a, e) => a + e.dur, 0) };
    return;
  }

  cont.addEventListener('click', () => { pausa = !pausa; cont.classList.toggle('en-pausa', pausa); });
  BC.alVisible(cont, () => { if (!activo) { activo = true; ultimo = null; tamano(); requestAnimationFrame(cuadro); } }, () => { activo = false; });
  if (BC.escena && cont.closest('.lamina').classList.contains('activa')) { activo = true; requestAnimationFrame(cuadro); }
}
