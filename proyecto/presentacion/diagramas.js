/* Diagramas animados del deck: la topología con avisos viajando al sink, la línea de tiempo periódico frente a evento
   y el mapa de radio encendida. Usa window.BAJO_CERO y window.BC (resultados.js). Cada animación corre solo mientras
   su lámina está a la vista; con movimiento reducido, en ?guion o al imprimir queda el cuadro final. */
(function () {
  'use strict';
  var D = window.BAJO_CERO, BC = window.BC;
  if (!BC) return;
  var V = BC.V, FMT = BC.FMT, color = BC.color, quieto = BC.quieto;
  var NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, padre, texto) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (texto != null) e.textContent = texto;
    if (padre) padre.appendChild(e);
    return e;
  }

  // Llama cuadro(ms) en cada frame mientras la lámina está a la vista; el tiempo se pausa fuera de ella.
  function enBucle(cont, cuadro) {
    var activo = false, id = 0, ultimo = null, t = 0;
    function paso(ahora) {
      if (!activo) return;
      if (ultimo != null) t += Math.min(64, ahora - ultimo);
      ultimo = ahora;
      cuadro(t);
      id = requestAnimationFrame(paso);
    }
    BC.alVisible(cont, function () { if (!activo) { activo = true; ultimo = null; id = requestAnimationFrame(paso); } },
      function () { activo = false; cancelAnimationFrame(id); });
  }

  /* ── Topología ───────────────────────────────────────────────────────────── */
  var ROL = { sink: ['Sink', 'brand'], camara: ['Cámara', 'serie-1'], puerta: ['Puerta', 'serie-2'], anden: ['Andén', 'serie-3'] };
  var ALCANCE = 30;
  function topologia(cont) {
    var nodos = D.nodos;
    var oscuro = cont.getAttribute('data-topologia') === 'oscuro';
    var dist = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); };
    var xs = nodos.map(function (n) { return n.x; }), ys = nodos.map(function (n) { return n.y; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var W = 660, H = 380, P = 46;
    var sx = function (x) { return P + (x - x0) / (x1 - x0 || 1) * (W - 2 * P); };
    var sy = function (y) { return P + (y - y0) / (y1 - y0 || 1) * (H - 2 * P); };
    var porId = {};
    nodos.forEach(function (n) { porId[n.id] = n; });

    // Padre de cada nodo: el vecino al alcance de radio con un salto menos, el más cercano.
    var padre = {};
    nodos.forEach(function (n) {
      if (n.rol === 'sink') return;
      var cerca = function (f) { return nodos.filter(function (m) { return m !== n && dist(m, n) <= ALCANCE + 1e-6 && f(m); }).sort(function (a, b) { return dist(a, n) - dist(b, n); })[0]; };
      var p = cerca(function (m) { return m.saltos === n.saltos - 1; }) || cerca(function (m) { return m.saltos < n.saltos; });
      if (p) padre[n.id] = p.id;
    });
    var ruta = function (n) { var r = [n.id], g = 0; while (padre[r[r.length - 1]] && g++ < 20) r.push(padre[r[r.length - 1]]); return r; };

    var tinta = oscuro ? color('on-deep') : color('ink');
    var tenue = oscuro ? color('on-deep-muted') : color('muted');
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, xmlns: NS });
    var gR = el('g', {}, svg), gA = el('g', {}, svg), gP = el('g', {}, svg), gN = el('g', {}, svg);
    for (var i = 0; i < nodos.length; i++) for (var j = i + 1; j < nodos.length; j++) {
      if (dist(nodos[i], nodos[j]) <= ALCANCE) el('line', { x1: sx(nodos[i].x), y1: sy(nodos[i].y), x2: sx(nodos[j].x), y2: sy(nodos[j].y),
        stroke: tenue, 'stroke-opacity': oscuro ? 0.22 : 0.3, 'stroke-width': 1.5, 'stroke-dasharray': '3 6' }, gR);
    }
    Object.keys(padre).forEach(function (id) {
      var a = porId[id], b = porId[padre[id]];
      el('line', { x1: sx(a.x), y1: sy(a.y), x2: sx(b.x), y2: sy(b.y), stroke: tenue, 'stroke-opacity': oscuro ? 0.6 : 0.55, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, gA);
    });
    var sink = nodos.filter(function (n) { return n.rol === 'sink'; })[0];
    nodos.forEach(function (n) {
      var esSink = n.rol === 'sink';
      var relleno = esSink && oscuro ? color('on-deep') : color((ROL[n.rol] || ['', 'muted'])[1]);
      var letra = esSink && oscuro ? color('deep') : color('paper');
      var g = el('g', { class: 't-nodo', style: '--i:' + (n.saltos || 0) }, gN);
      el('circle', { cx: sx(n.x), cy: sy(n.y), r: esSink ? 23 : 17, fill: relleno }, g);
      el('text', { x: sx(n.x), y: sy(n.y) + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: letra }, g, esSink ? 'S' : n.id);
      if (esSink) el('text', { x: sx(n.x), y: sy(n.y) + 44, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: tinta }, g, 'Sink');
      else if (cont.hasAttribute('data-leyenda')) el('text', { x: sx(n.x) + 20, y: sy(n.y) - 14, 'font-size': 14, fill: tenue }, g, n.saltos + 's');
    });
    cont.innerHTML = '';
    cont.appendChild(svg);

    if (cont.hasAttribute('data-leyenda')) {
      var ley = document.createElement('div');
      ley.className = 'topologia__leyenda';
      ley.innerHTML = Object.keys(ROL).map(function (k) { return '<span><i style="background:' + color(ROL[k][1]) + '"></i>' + ROL[k][0] + '</span>'; }).join('') +
        '<span><i class="ley-aviso"></i>Aviso en camino</span><span>«2s» = 2 saltos con CSMA · punteado = alcance de radio de 30 m</span>';
      cont.parentNode.appendChild(ley);
    }

    if (quieto || !cont.hasAttribute('data-flujo') || !sink) return;
    var SALTO = 460, CADA = 620;
    var fuentes = nodos.filter(function (n) { return n.rol !== 'sink' && padre[n.id]; });
    var vivos = [], pulsos = [], proximo = 0, k = 0;
    var aviso = color('accent');
    enBucle(cont, function (t) {
      while (t >= proximo) {
        var n = fuentes[(k * 7 + 3) % fuentes.length]; k++;
        var c = el('circle', { r: 7, fill: aviso, stroke: oscuro ? color('deep') : color('paper'), 'stroke-width': 2.5 }, gP);
        vivos.push({ r: ruta(n), t0: proximo, c: c });
        proximo += CADA;
      }
      vivos = vivos.filter(function (p) {
        var avance = (t - p.t0) / SALTO, h = Math.floor(avance);
        if (h >= p.r.length - 1) {
          p.c.remove();
          pulsos.push({ t0: t, c: el('circle', { cx: sx(sink.x), cy: sy(sink.y), r: 23, fill: 'none', stroke: aviso, 'stroke-width': 3 }, gP) });
          return false;
        }
        var a = porId[p.r[h]], b = porId[p.r[h + 1]], f = avance - h;
        f = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        p.c.setAttribute('cx', sx(a.x + (b.x - a.x) * f));
        p.c.setAttribute('cy', sy(a.y + (b.y - a.y) * f));
        return true;
      });
      pulsos = pulsos.filter(function (p) {
        var u = (t - p.t0) / 800;
        if (u >= 1) { p.c.remove(); return false; }
        p.c.setAttribute('r', 23 + 26 * u);
        p.c.setAttribute('stroke-opacity', 1 - u);
        return true;
      });
    });
  }
  if (D && D.nodos && D.nodos.length) document.querySelectorAll('[data-topologia]').forEach(topologia);

  /* ── Línea de tiempo: periódico frente a evento ──────────────────────────── */
  (function () {
    var cont = document.getElementById('linea-tiempo');
    if (!cont) return;
    var W = 1200, H = 372, X0 = 200, X1 = 1176, T = 300;
    var tx = function (t) { return X0 + t / T * (X1 - X0); };
    var ty = function (g) { return 128 - (g - 1) / 7.5 * 112; };
    var suave = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
    var temp = function (t) { return 3 + 0.12 * Math.sin(t / 11) * (1 - suave((t - 140) / 30)) + 4.5 * suave((t - 140) / 100); };
    var cruce = 140;
    while (temp(cruce) < 6 && cruce < T) cruce += 0.5;
    var REPORTE = 30, PRIMERO = 10;
    var reportes = [];
    for (var r = PRIMERO; r <= T; r += REPORTE) reportes.push(r);
    var alertaP = reportes.filter(function (r) { return r >= cruce; })[0];
    var eventos = [PRIMERO, cruce];
    var Y_P = 214, Y_E = 300;

    var tinta = color('ink'), tenue = color('muted'), linea = color('line');
    var cAlerta = color('serie-2'), cMarca = color('brand'), cAcento = color('accent');
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, xmlns: NS });
    var id = 'lt-clip-' + Math.random().toString(36).slice(2, 7);
    var clip = el('rect', { x: X0, y: 0, width: 0, height: 140 }, el('clipPath', { id: id }, el('defs', {}, svg)));

    el('text', { x: 0, y: 64, 'font-size': 19, 'font-weight': 600, fill: tinta }, svg, 'Temperatura');
    el('text', { x: 0, y: 90, 'font-size': 16, fill: tenue }, svg, 'de una cámara');
    el('line', { x1: X0, y1: ty(6), x2: X1, y2: ty(6), stroke: cAlerta, 'stroke-width': 2, 'stroke-dasharray': '6 6' }, svg);
    el('text', { x: X1, y: ty(6) - 10, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 600, fill: cAlerta }, svg, 'umbral 6 °C');
    el('text', { x: X0 + 6, y: ty(3) - 12, 'font-size': 16, fill: tenue }, svg, '3 °C');
    var d = '';
    for (var s = 0; s <= T; s += 2) d += (s ? 'L' : 'M') + tx(s).toFixed(1) + ' ' + ty(temp(s)).toFixed(1);
    el('path', { d: d, fill: 'none', stroke: tinta, 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'clip-path': 'url(#' + id + ')' }, svg);

    var marca = el('g', { class: 'lt-aparece' }, svg);
    el('line', { x1: tx(cruce), y1: ty(6), x2: tx(cruce), y2: Y_E + 20, stroke: cAlerta, 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, marca);
    el('circle', { cx: tx(cruce), cy: ty(6), r: 7, fill: cAlerta }, marca);
    el('text', { x: tx(cruce) - 14, y: ty(6) - 12, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 600, fill: cAlerta }, marca, 'cruza 6 °C');

    function carril(y, titulo, sub) {
      el('line', { x1: X0, y1: y, x2: X1, y2: y, stroke: linea, 'stroke-width': 2 }, svg);
      el('text', { x: 0, y: y - 4, 'font-size': 19, 'font-weight': 600, fill: tinta }, svg, titulo);
      return el('text', { x: 0, y: y + 22, 'font-size': 16, fill: tenue }, svg, sub);
    }
    var cuentaP = carril(Y_P, 'Periódico', '0 mensajes');
    var cuentaE = carril(Y_E, 'Por evento', '0 mensajes');

    var puntos = [];
    function punto(t, y, r, relleno, borde) {
      var c = el('circle', { cx: tx(t), cy: y, r: r, fill: relleno, stroke: borde || 'none', 'stroke-width': 3, class: 'lt-punto' }, svg);
      puntos.push({ t: t, el: c });
    }
    reportes.forEach(function (r) { punto(r, Y_P, r === alertaP ? 12 : 8, r === alertaP ? cAlerta : cAcento); });
    punto(PRIMERO, Y_E, 8, color('paper'), cMarca);
    punto(cruce, Y_E, 12, cAlerta);

    var espera = el('g', { class: 'lt-aparece' }, svg);
    var yb = Y_P - 30;
    el('path', { d: 'M' + tx(cruce) + ' ' + (yb + 8) + 'V' + yb + 'H' + tx(alertaP) + 'V' + (yb + 8), fill: 'none', stroke: cAlerta, 'stroke-width': 2 }, espera);
    var latP = V['latp.tsch.mediana'], latE = V['lat.tsch.mediana'];
    el('text', { x: tx(alertaP) + 18, y: yb + 2, 'font-size': 16, 'font-weight': 600, fill: cAlerta }, espera,
      'espera al próximo reporte' + (latP ? ': ' + FMT.ms(latP) + ' en la mediana' : ''));
    var aviso = el('g', { class: 'lt-aparece' }, svg);
    el('text', { x: tx(cruce) + 20, y: Y_E + 6, 'font-size': 16, 'font-weight': 600, fill: cAlerta }, aviso,
      'avisa al cruzar' + (latE ? ': ' + FMT.ms(latE) : ''));
    el('text', { x: tx(PRIMERO) + 16, y: Y_E + 28, 'font-size': 15, fill: tenue }, svg, 'latido, cada 5 min');

    for (var m = 0; m <= 5; m++) {
      el('line', { x1: tx(m * 60), y1: H - 30, x2: tx(m * 60), y2: H - 22, stroke: tenue }, svg);
      el('text', { x: tx(m * 60), y: H - 2, 'text-anchor': 'middle', 'font-size': 15, fill: tenue }, svg, m + ' min');
    }
    var cabezal = el('line', { x1: X0, y1: 8, x2: X0, y2: H - 30, stroke: tinta, 'stroke-width': 1.5, 'stroke-opacity': 0.35 }, svg);
    cont.appendChild(svg);

    function dibujar(t) {
      clip.setAttribute('width', Math.max(0, tx(t) - X0));
      cabezal.setAttribute('x1', tx(t)); cabezal.setAttribute('x2', tx(t));
      cabezal.style.opacity = t >= T ? 0 : 1;
      puntos.forEach(function (p) { p.el.classList.toggle('on', t >= p.t); });
      marca.classList.toggle('on', t >= cruce);
      espera.classList.toggle('on', t >= alertaP);
      aviso.classList.toggle('on', t >= cruce);
      var nP = reportes.filter(function (r) { return r <= t; }).length, nE = eventos.filter(function (r) { return r <= t; }).length;
      cuentaP.textContent = nP + (nP === 1 ? ' mensaje' : ' mensajes');
      cuentaE.textContent = nE + (nE === 1 ? ' mensaje' : ' mensajes');
    }
    if (quieto) { dibujar(T); return; }
    dibujar(0);
    window.addEventListener('beforeprint', function () { dibujar(T); });
    var BARRIDO = 8000, PAUSA = 3500;
    enBucle(cont, function (ms) {
      var c = ms % (BARRIDO + PAUSA);
      dibujar(Math.min(T, c / BARRIDO * T));
    });
  })();

  /* ── Radio encendida: mil cuadros por capa MAC ───────────────────────────── */
  (function () {
    var cont = document.getElementById('waffle');
    if (!cont) return;
    var filas = [['csma', 'CSMA'], ['tsch', 'TSCH']].filter(function (f) { return V['duty.' + f[0] + '.periodico'] != null; });
    if (!filas.length) return;
    var COL = 40, FIL = 25, N = COL * FIL, L = 10;
    cont.innerHTML = filas.map(function (f) {
      var duty = V['duty.' + f[0] + '.periodico'];
      var encendidos = Math.round(duty / 100 * N);
      var lit = {};
      for (var k = 0; k < encendidos; k++) lit[Math.min(N - 1, Math.floor((k + 0.5) * N / encendidos))] = true;
      var celdas = '';
      for (var i = 0; i < N; i++) {
        var c = i % COL, r = Math.floor(i / COL);
        celdas += '<rect x="' + c * L + '" y="' + r * L + '" width="' + (L - 2) + '" height="' + (L - 2) + '" rx="1.5"' +
          (lit[i] ? ' class="w-on" style="--d:' + (c * 28 + r * 3) + 'ms"' : '') + '/>';
      }
      return '<figure class="waffle"><svg viewBox="0 0 ' + (COL * L - 2) + ' ' + (FIL * L - 2) + '" xmlns="' + NS + '">' + celdas + '</svg>' +
        '<figcaption><b>' + f[1] + '</b> ' + FMT.pct1(duty) + ' encendida</figcaption></figure>';
    }).join('');
    BC.alVer(cont, function (animar) { cont.classList.add(animar ? 'waffles--vivo' : 'waffles--fin'); });
  })();

  /* ── Video de la demo: un archivo en assets/ (data-src) o un video de YouTube (data-youtube con el id) ── */
  (function () {
    var cont = document.getElementById('video');
    if (!cont) return;
    var yt = cont.getAttribute('data-youtube');
    if (yt) {
      cont.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt) +
        '?rel=0" title="Video demostrativo de Bajo Cero" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>';
      cont.classList.add('video--listo');
      return;
    }
    var v = cont.querySelector('video');
    if (!v) return;
    v.addEventListener('loadedmetadata', function () { cont.classList.add('video--listo'); });
    v.src = cont.getAttribute('data-src') || 'assets/demo.mp4';
  })();
})();
