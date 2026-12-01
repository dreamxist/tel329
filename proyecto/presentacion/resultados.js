/* Llena el deck con window.BAJO_CERO (datos.js): cifras en [data-r], gráficos, medidores, tabla y comparaciones.
   Sin datos deja «pendiente» marcado, para que nunca se presente una cifra inventada.
   Movimiento: los gráficos crecen, las cifras con [data-contar] cuentan desde cero y los medidores se llenan
   cuando su lámina entra en pantalla. Con movimiento reducido, en ?guion, en ?estatico o al imprimir, todo aparece en su valor final.
   Expone window.BC (valores, formatos y alVer) para diagramas.js. */
(function () {
  'use strict';
  var D = window.BAJO_CERO;
  var raiz = document.documentElement;
  var css = getComputedStyle(raiz);
  var color = function (n) { return css.getPropertyValue('--' + n).trim(); };
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&](guion|estatico)(=|&|$)/.test(location.search);

  // Avisa cuando la lámina del elemento entra y sale de la vista. En modo escena lo dice deck.js con
  // «lamina:entra» y «lamina:sale»; en modo scroll, un IntersectionObserver.
  var escena = raiz.classList.contains('escena');
  function alVisible(el, entra, sale) {
    var lamina = el.closest('.lamina') || el;
    if (escena) {
      lamina.addEventListener('lamina:entra', entra);
      if (sale) lamina.addEventListener('lamina:sale', sale);
      return;
    }
    if (!('IntersectionObserver' in window)) { entra(); return; }
    var dentro = false;
    new IntersectionObserver(function (en) {
      var v = en[0].isIntersecting && en[0].intersectionRatio >= 0.3;
      if (v && !dentro) { dentro = true; entra(); } else if (!v && dentro) { dentro = false; if (sale) sale(); }
    }, { threshold: [0, 0.3, 0.6] }).observe(lamina);
  }

  // Corre fn(animar) una sola vez, cuando la lámina del elemento está a la vista. Al imprimir, sin animar.
  var porCorrer = [];
  function alVer(el, fn) {
    var hecho = false;
    var correr = function (animar) { if (hecho) return; hecho = true; fn(animar); };
    porCorrer.push(correr);
    if (quieto) { correr(false); return; }
    // En el recorrido, una pizarra aparece cuando la cámara termina de volar hasta ella: sus cifras esperan.
    var lamina = el.closest('.lamina');
    alVisible(el, function () {
      var vuelo = raiz.classList.contains('con-escenario') && lamina && lamina.getAttribute('data-capa') === 'pizarra';
      setTimeout(function () { correr(true); }, vuelo ? 2100 : escena ? 450 : 250);
    });
  }
  window.addEventListener('beforeprint', function () { porCorrer.forEach(function (c) { c(false); }); });

  var num = function (v, d) { return v.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var FMT = {
    pct0: function (v) { return num(v, 0) + '\u00a0%'; },
    pct1: function (v) { return num(v, 1) + '\u00a0%'; },
    num0: function (v) { return num(v, 0); },
    num1: function (v) { return num(v, 1); },
    ms: function (v) { return v < 1000 ? num(v, 0) + '\u00a0ms' : num(v / 1000, 1) + '\u00a0s'; },
    mj: function (v) { return num(v, 0) + '\u00a0mJ'; },
    grados: function (v) { return num(v, 0) + '\u00a0°C'; }
  };

  function contar(el, valor, fmt) {
    if (!quieto) el.textContent = fmt(0);
    alVer(el, function (animar) {
      if (!animar) { el.textContent = fmt(valor); return; }
      var t0 = performance.now(), dur = 1300;
      (function paso(t) {
        var p = Math.min(1, Math.max(0, (t - t0) / dur));
        el.textContent = fmt(valor * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(paso);
      })(t0);
    });
  }

  function marcarPendientes() {
    document.querySelectorAll('[data-r]').forEach(function (el) {
      var t = el.textContent.trim();
      if (t === 'pendiente' || t === '–') el.classList.add('pendiente');
    });
  }

  // Las cifras escritas a mano también cuentan.
  document.querySelectorAll('[data-contar]:not([data-r])').forEach(function (el) {
    var v = parseFloat(el.getAttribute('data-contar'));
    if (!isNaN(v)) contar(el, v, FMT[el.getAttribute('data-fmt')] || FMT.num0);
  });

  // Los hijos de cada pieza y de cada lista .escalonar entran uno tras otro.
  document.querySelectorAll('.pieza, .escalonar').forEach(function (c) {
    Array.prototype.forEach.call(c.children, function (h, i) { h.style.setProperty('--i', i); });
  });

  window.BC = { alVer: alVer, alVisible: alVisible, escena: escena, FMT: FMT, quieto: quieto, color: color, V: {} };
  if (!D) { marcarPendientes(); return; }

  var esc = function (mac, modo) {
    return (D.escenarios || []).filter(function (e) { return e.mac === mac && e.modo === modo; })[0];
  };
  var macs = ['csma', 'tsch'].filter(function (m) { return esc(m, 'periodico') || esc(m, 'evento'); });
  var red = D.reduccion_pct || {};
  var mejorMac = macs.slice().sort(function (a, b) { return (red[b] || -1e9) - (red[a] || -1e9); })[0];
  var MAC = { csma: 'CSMA', tsch: 'TSCH' };
  var MODO = { periodico: 'periódico', evento: 'evento' };

  var V = window.BC.V;
  var lat = function (mac) { var e = esc(mac, 'evento'); return e && e.latencia_alerta_ms; };
  macs.forEach(function (m) {
    if (red[m] != null) V['reduccion.' + m] = red[m];
    var l = lat(m);
    if (l) ['mediana', 'p95', 'max', 'n'].forEach(function (k) { V['lat.' + m + '.' + k] = l[k]; });
    ['periodico', 'evento'].forEach(function (modo) {
      var e = esc(m, modo);
      if (e) V['duty.' + m + '.' + modo] = e.duty_cycle_radio_pct;
    });
  });
  if (mejorMac) {
    if (red[mejorMac] != null) V['reduccion.mejor'] = red[mejorMac];
    V['reduccion.mejorMac'] = MAC[mejorMac];
    var pe = esc(mejorMac, 'evento'), pp = esc(mejorMac, 'periodico');
    if (pe) { V['pdr.evento'] = pe.pdr_pct; V['env.evento'] = pe.paquetes_enviados; }
    if (pp) { V['pdr.periodico'] = pp.pdr_pct; V['env.periodico'] = pp.paquetes_enviados; }
  }
  var X = window.BAJO_CERO_EXTRA || {};
  macs.forEach(function (m) {
    var p = esc(m, 'periodico');
    if (p && p.latencia_alerta_ms) V['latp.' + m + '.mediana'] = p.latencia_alerta_ms.mediana;
    ['periodico', 'evento'].forEach(function (modo) {
      var e = esc(m, modo);
      if (!e) return;
      V['radio.' + m + '.' + modo] = e.energia_radio_mj_prom;
      var tx = X.tx_mj && X.tx_mj[m] && X.tx_mj[m][modo];
      if (tx != null) { V['tx.' + m + '.' + modo] = 100 * tx / e.energia_radio_mj_prom; V['escucha.' + m + '.' + modo] = 100 - V['tx.' + m + '.' + modo]; }
    });
  });
  if (V['duty.tsch.evento'] != null) V['dormida.tsch.evento'] = 100 - V['duty.tsch.evento'];
  if (V['env.periodico'] && V['env.evento']) V['ratio.mensajes'] = V['env.periodico'] / V['env.evento'];
  if (V['radio.csma.periodico'] && V['radio.tsch.periodico']) V['ratio.mac'] = V['radio.csma.periodico'] / V['radio.tsch.periodico'];
  var pdrs = (D.escenarios || []).map(function (e) { return e.pdr_pct; });
  if (pdrs.length) V['pdr.minimo'] = Math.min.apply(null, pdrs);
  // Variantes (analizar.py): v.<mac>.<variante|base>.<modo>.<campo>, y por par de modos la reducción de energía de
  // radio del evento frente al periódico (v.<mac>.<variante>.reduccion) y cuántas veces gasta más el periódico (.veces).
  var VARS = D.variantes || [];
  VARS.forEach(function (x) {
    var k = 'v.' + x.mac + '.' + (x.variante || 'base') + '.' + x.modo + '.';
    var l = x.latencia_alerta_ms || {};
    V[k + 'radio'] = x.energia_radio_mj_prom; V[k + 'duty'] = x.duty_cycle_radio_pct; V[k + 'pdr'] = x.pdr_pct;
    V[k + 'perdidas'] = x.alertas_perdidas; V[k + 'alertas'] = x.alertas; V[k + 'lat'] = l.mediana; V[k + 'p95'] = l.p95; V[k + 'max'] = l.max;
    V[k + 'timeouts'] = x.timeouts_coap; V[k + 'dup'] = x.duplicados; V[k + 'semillas'] = (x.semillas || []).length;
  });
  VARS.forEach(function (x) {
    if (x.modo !== 'evento') return;
    var p = VARS.filter(function (y) { return y.mac === x.mac && y.variante === x.variante && y.modo === 'periodico'; })[0];
    if (!p || !p.energia_radio_mj_prom) return;
    var k = 'v.' + x.mac + '.' + (x.variante || 'base') + '.';
    V[k + 'reduccion'] = 100 * (1 - x.energia_radio_mj_prom / p.energia_radio_mj_prom);
    V[k + 'veces'] = p.energia_radio_mj_prom / x.energia_radio_mj_prom;
  });
  V['corridas.total'] = VARS.reduce(function (a, x) { return a + (x.semillas || []).length; }, 0) || null;
  (function () {
    var base = VARS.filter(function (x) { return x.mac === 'tsch' && x.variante === '' && x.modo === 'periodico'; })[0];
    var ralo = VARS.filter(function (x) { return x.mac === 'tsch' && x.variante === 'u101c10' && x.modo === 'evento'; })[0];
    if (base && ralo) V['horario.vsBase'] = 100 * (1 - ralo.energia_radio_mj_prom / base.energia_radio_mj_prom);
  })();
  var varEv = function (v) { return VARS.filter(function (x) { return x.modo === 'evento' && x.variante === v; }); };
  var VR = function (mac, v, modo) { return VARS.filter(function (x) { return x.mac === mac && x.variante === v && x.modo === modo; })[0]; };
  var maxes = macs.map(lat).filter(Boolean).map(function (l) { return l.max; });
  if (maxes.length) V['lat.peor.max'] = Math.max.apply(null, maxes);
  // La alerta más lenta del modo evento con el horario por defecto, con canal ideal o con pérdidas.
  var maxPerd = varEv('').concat(varEv('p85'), varEv('p70')).map(function (x) { return x.latencia_alerta_ms && x.latencia_alerta_ms.max; }).filter(function (v) { return v != null; });
  if (maxPerd.length) V['lat.peor.todas'] = Math.max.apply(null, maxPerd);
  var nAlertas = varEv('').concat(varEv('p85'), varEv('p70')).reduce(function (a, x) { return a + (x.alertas || 0); }, 0);
  if (nAlertas) V['lat.n.todas'] = nAlertas;
  if (D.nodos && D.nodos.length) {
    V['red.nodos'] = D.nodos.length;
    V['red.saltos'] = Math.max.apply(null, D.nodos.map(function (n) { return n.saltos || 0; }));
  }
  if (D.modelo_energia) V.modelo = D.modelo_energia;

  document.querySelectorAll('[data-r]').forEach(function (el) {
    var v = V[el.getAttribute('data-r')];
    if (v == null) return;
    var f = FMT[el.getAttribute('data-fmt')];
    if (typeof v !== 'number') { el.textContent = String(v); return; }
    if (el.hasAttribute('data-contar')) contar(el, v, f || FMT.num0);
    else el.textContent = f ? f(v) : num(v, 0);
  });
  marcarPendientes();

  // Barras horizontales simples (bloque de entrega).
  function comparar(id, filas, fmt) {
    var cont = document.getElementById(id);
    if (!cont) return;
    cont.innerHTML = filas.map(function (f) {
      return '<div class="comparar__fila' + (f.foco ? ' comparar__fila--foco' : '') + '"><span>' + f.l +
        '</span><span class="comparar__pista"><i style="--v:' + Math.max(0, Math.min(100, f.v)) + '%"></i></span><b>' + fmt(f.v) + '</b></div>';
    }).join('');
    alVer(cont, function () { cont.classList.add('comparar--vivo'); });
  }
  // Entrega en cada canal: sin pérdidas, 85 % y 70 % de éxito en el borde del alcance.
  var CANALES = [{ v: '', l: 'sin pérdidas' }, { v: 'p85', l: '85 %' }, { v: 'p70', l: '70 %' }];
  var filasPdr = [];
  macs.forEach(function (m) {
    CANALES.forEach(function (c) {
      ['periodico', 'evento'].forEach(function (modo) {
        var x = VR(m, c.v, modo);
        if (x) filasPdr.push({ l: MAC[m] + ' ' + MODO[modo] + ', ' + c.l + (x.alertas_perdidas ? ' · ' + x.alertas_perdidas + ' de ' + x.alertas + ' alertas perdidas' : ''),
          v: x.pdr_pct, foco: m === 'tsch' && c.v === 'p70' });
      });
    });
  });
  comparar('comparar-pdr', filasPdr, FMT.pct0);

  // Medidores del veredicto: resultado contra la meta, en la misma escala.
  var MED = {
    energia: { v: V['v.tsch.p70.reduccion'], max: 100, meta: 80, metaTxt: 'meta 80 %', estado: V['v.tsch.p70.reduccion'] > 80 ? 'si' : 'no' },
    'energia-ideal': { v: V['reduccion.tsch'], max: 100, meta: 80, metaTxt: 'meta 80 %', estado: 'no' },
    latencia: { v: V['lat.peor.todas'] || V['lat.peor.max'], max: 6000, meta: 5000, metaTxt: 'meta 5 s', estado: 'si' },
    entrega: { v: V['v.tsch.p70.evento.pdr'], max: 100, meta: V['v.tsch.p70.periodico.pdr'], metaTxt: 'periódico', estado: 'si' }
  };
  document.querySelectorAll('[data-medidor]').forEach(function (el) {
    var m = MED[el.getAttribute('data-medidor')];
    if (!m || m.v == null || m.meta == null) return;
    el.classList.add('medidor--' + m.estado);
    el.innerHTML = '<span class="medidor__pista"><i style="--v:' + (100 * m.v / m.max) + '%"></i>' +
      '<em style="--m:' + (100 * m.meta / m.max) + '%"><span>' + m.metaTxt + '</span></em></span>';
    alVer(el, function () { el.classList.add('medidor--vivo'); });
  });

  // Tabla de resultados completos (si la lámina existe).
  var tb = document.querySelector('#tabla-escenarios tbody');
  var NOMBRE_V = { '': 'canal ideal', p85: 'canal 85 %', p70: 'canal 70 %', u47c6: 'horario 47/97', u101c10: 'horario 101/199' };
  if (tb) {
    var filas = VARS.length ? VARS.filter(function (x) { return x.variante in NOMBRE_V; }).sort(function (a, b) {
      return (a.mac > b.mac ? 1 : a.mac < b.mac ? -1 : 0) || Object.keys(NOMBRE_V).indexOf(a.variante) - Object.keys(NOMBRE_V).indexOf(b.variante) || (a.modo > b.modo ? -1 : 1);
    }) : (D.escenarios || []);
    tb.innerHTML = filas.map(function (e) {
      var l = e.latencia_alerta_ms || {};
      return '<tr><td><b>' + MAC[e.mac] + ' ' + MODO[e.modo] + '</b>' + (e.variante != null ? ' · ' + NOMBRE_V[e.variante] : '') + '</td><td>' + FMT.mj(e.energia_radio_mj_prom) + '</td><td>' +
        FMT.pct1(e.duty_cycle_radio_pct) + '</td><td>' + FMT.pct1(e.pdr_pct) + '</td><td>' + (e.alertas_perdidas != null ? e.alertas_perdidas + ' de ' + e.alertas : '–') + '</td><td>' +
        (l.mediana != null ? FMT.ms(l.mediana) : '–') + '</td><td>' + (l.p95 != null ? FMT.ms(l.p95) : '–') + '</td></tr>';
    }).join('');
  }

  if (!window.Chart || !window.MARCA) return;
  var anim = function (animar) {
    return animar ? { duration: 1200, easing: 'easeOutQuart',
      delay: function (c) { return c.type === 'data' ? c.dataIndex * 140 + c.datasetIndex * 90 : 0; } } : false;
  };
  function grafico(id, config) {
    var el = document.getElementById(id);
    if (!el) return;
    alVer(el, function (animar) { config.options.animation = anim(animar); new Chart(el, config); });
  }
  var sinEjes = { x: MARCA.sinGrilla, y: { display: false, beginAtZero: true } };

  macs.forEach(function (m) {
    var p = esc(m, 'periodico'), e = esc(m, 'evento');
    if (!p || !e) return;
    grafico('g-energia-' + m, {
      type: 'bar',
      data: {
        labels: [['Periódico', num(p.paquetes_enviados, 0) + ' mensajes'], ['Por evento', num(e.paquetes_enviados, 0) + ' mensajes']],
        datasets: [{ data: [p.energia_radio_mj_prom, e.energia_radio_mj_prom], backgroundColor: [MARCA.accent, MARCA.brand], maxBarThickness: 130 }]
      },
      options: {
        plugins: { legend: { display: false }, etiquetas: { on: true, fmt: FMT.mj },
          tooltip: { callbacks: { label: function (c) { return num(c.raw, 1) + '\u00a0mJ'; } } } },
        scales: sinEjes, layout: { padding: { top: 32 } }
      }
    });
  });

  var filasTx = [];
  macs.forEach(function (m) {
    ['periodico', 'evento'].forEach(function (modo) {
      if (V['tx.' + m + '.' + modo] != null) filasTx.push({ l: MAC[m] + ' ' + MODO[modo], tx: V['tx.' + m + '.' + modo] });
    });
  });
  if (filasTx.length) grafico('g-escucha', {
    type: 'bar',
    data: {
      labels: filasTx.map(function (f) { return f.l; }),
      datasets: [
        { label: 'Transmitir', data: filasTx.map(function (f) { return f.tx; }), backgroundColor: color('serie-2'), barThickness: 26 },
        { label: 'Escuchar y recibir', data: filasTx.map(function (f) { return 100 - f.tx; }), backgroundColor: color('line'), barThickness: 26 }
      ]
    },
    options: {
      indexAxis: 'y',
      plugins: { tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + FMT.pct1(c.raw); } } } },
      scales: {
        x: { stacked: true, max: 100, grid: { display: false }, ticks: { callback: function (v) { return v + '\u00a0%'; } } },
        y: { stacked: true, grid: { display: false } }
      },
      layout: { padding: { right: 84 } }
    },
    plugins: [{
      id: 'cifraTransmitir',
      afterDatasetsDraw: function (chart) {
        var ctx = chart.ctx;
        chart.getDatasetMeta(1).data.forEach(function (el, i) {
          ctx.save();
          ctx.fillStyle = color('serie-2'); ctx.font = '700 16px ' + color('fuente');
          ctx.textBaseline = 'middle';
          ctx.fillText(FMT.pct1(filasTx[i].tx), el.x + 10, el.y);
          ctx.restore();
        });
      }
    }]
  });

  var porSaltos = (D.latencia_por_saltos || []).filter(function (r) { return r.modo === 'evento'; });
  if (porSaltos.length) {
    var saltos = porSaltos.map(function (r) { return r.saltos; }).filter(function (s, i, a) { return a.indexOf(s) === i; }).sort();
    var series = { csma: color('serie-1'), tsch: color('serie-2') };
    grafico('g-latencia', {
      type: 'bar',
      data: {
        labels: saltos.map(function (s) { return s + (s === 1 ? ' salto' : ' saltos'); }),
        datasets: macs.map(function (m) {
          return { label: MAC[m], backgroundColor: series[m], maxBarThickness: 70,
            data: saltos.map(function (s) { var r = porSaltos.filter(function (x) { return x.mac === m && x.saltos === s; })[0]; return r ? r.mediana_ms : null; }) };
        })
      },
      options: {
        plugins: { etiquetas: { on: true, fmt: function (v) { return v == null ? '' : FMT.ms(v); } },
          tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + FMT.ms(c.raw); } } } },
        scales: sinEjes, layout: { padding: { top: 30 } }
      }
    });
  }

  // Canal con pérdidas: energía de radio y entrega de TSCH según la calidad del canal.
  var CANAL = [{ v: '', l: 'Sin pérdidas' }, { v: 'p85', l: ['85 % de éxito', 'en el borde'] }, { v: 'p70', l: ['70 % de éxito', 'en el borde'] }]
    .filter(function (c) { return VR('tsch', c.v, 'periodico') && VR('tsch', c.v, 'evento'); });
  var dosModos = function (campo) {
    return [
      { label: 'Periódico', backgroundColor: MARCA.accent, maxBarThickness: 64, data: CANAL.map(function (c) { return VR('tsch', c.v, 'periodico')[campo]; }) },
      { label: 'Por evento', backgroundColor: MARCA.brand, maxBarThickness: 64, data: CANAL.map(function (c) { return VR('tsch', c.v, 'evento')[campo]; }) }
    ];
  };
  if (CANAL.length > 1) {
    grafico('g-canal-energia', {
      type: 'bar',
      data: { labels: CANAL.map(function (c) { return c.l; }), datasets: dosModos('energia_radio_mj_prom') },
      options: {
        plugins: { etiquetas: { on: true, fmt: function (v) { return num(v / 1000, 1) + ' J'; } },
          tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + FMT.mj(c.raw); } } } },
        scales: sinEjes, layout: { padding: { top: 30 } }
      }
    });
    grafico('g-canal-pdr', {
      type: 'bar',
      data: { labels: CANAL.map(function (c) { return c.l; }), datasets: dosModos('pdr_pct') },
      options: {
        plugins: { etiquetas: { on: true, fmt: FMT.pct0 },
          tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + FMT.pct1(c.raw); } } } },
        scales: { x: MARCA.sinGrilla, y: { display: false, beginAtZero: true, max: 118 } }, layout: { padding: { top: 30 } }
      }
    });
  }

  // Horario TSCH: energía de radio de cada modo según el slotframe, con el timeout de CoAP ajustado.
  var HOR = [{ v: '', l: ['17/31', 'por defecto'] }, { v: 'u47c6', l: ['47/97', 'CoAP 6 s'] }, { v: 'u101c10', l: ['101/199', 'CoAP 10 s'] }]
    .filter(function (h) { return VR('tsch', h.v, 'periodico') && VR('tsch', h.v, 'evento'); });
  if (HOR.length > 1) {
    var cae = function (x) { return x.pdr_pct < 95; };
    grafico('g-horario', {
      type: 'bar',
      data: {
        labels: HOR.map(function (h) { return h.l; }),
        datasets: ['periodico', 'evento'].map(function (modo) {
          var xs = HOR.map(function (h) { return VR('tsch', h.v, modo); });
          return { label: MODO[modo] === 'evento' ? 'Por evento' : 'Periódico', maxBarThickness: 64,
            backgroundColor: xs.map(function (x) { return cae(x) ? color('line') : modo === 'evento' ? MARCA.brand : MARCA.accent; }),
            data: xs.map(function (x) { return x.energia_radio_mj_prom; }), pdr: xs.map(function (x) { return x.pdr_pct; }) };
        })
      },
      options: {
        plugins: { legend: { display: false },
          etiquetas: { on: true, fmt: function (v) { return num(v / 1000, 2) + ' J'; } },
          tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + FMT.mj(c.raw) + ', entrega ' + FMT.pct1(c.dataset.pdr[c.dataIndex]); } } } },
        scales: sinEjes, layout: { padding: { top: 52 } }
      },
      plugins: [{
        id: 'entregaBajo',
        afterDatasetsDraw: function (chart) {
          var ctx = chart.ctx;
          chart.data.datasets.forEach(function (ds, i) {
            chart.getDatasetMeta(i).data.forEach(function (el, j) {
              ctx.save();
              ctx.font = '600 13px ' + color('fuente'); ctx.textAlign = 'center';
              ctx.fillStyle = ds.pdr[j] < 95 ? color('serie-2') : color('muted');
              ctx.fillText(FMT.pct0(ds.pdr[j]), el.x, el.y - 30);
              ctx.restore();
            });
          });
        }
      }]
    });
  }

  // Lo que se juega frente a lo que cuesta el sensor: escala logarítmica en USD (caso-bodega.md).
  var VALOR = [
    { l: ['Si el evento gastara 20 % más', 'toda la red, al año'], v: 40, c: MARCA.brand },
    { l: ['Pilas y visitas', 'toda la red, al año, peor caso'], v: 200, c: MARCA.brand },
    { l: ['1 % de la energía de la bodega', 'al año'], v: 2300, c: color('serie-3') },
    { l: ['Un contenedor de cerezas', 'FOB'], v: 81000, c: color('serie-2') },
    { l: ['Un pallet de vacunas', 'hasta'], v: 500000, c: color('serie-2') }
  ];
  grafico('g-valor', {
    type: 'bar',
    data: { labels: VALOR.map(function (r) { return r.l; }), datasets: [{ data: VALOR.map(function (r) { return r.v; }), backgroundColor: VALOR.map(function (r) { return r.c; }), barThickness: 30 }] },
    options: {
      indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return 'USD ' + num(c.raw, 0); } } } },
      scales: { x: { type: 'logarithmic', min: 10, max: 20000000, grid: { color: color('line') }, ticks: { callback: function (v) { return [10, 100, 1000, 10000, 100000, 1000000].indexOf(v) >= 0 ? 'USD ' + num(v, 0) : ''; } } },
        y: { grid: { display: false } } },
      layout: { padding: { right: 20 } }
    },
    plugins: [{
      id: 'cifraValor',
      afterDatasetsDraw: function (chart) {
        var ctx = chart.ctx;
        chart.getDatasetMeta(0).data.forEach(function (el, i) {
          ctx.save();
          ctx.fillStyle = color('ink'); ctx.font = '700 16px ' + color('fuente'); ctx.textBaseline = 'middle';
          ctx.fillText((VALOR[i].v === 2300 ? '≈ USD 2.000 a 2.600' : 'USD ' + num(VALOR[i].v, 0)), el.x + 10, el.y);
          ctx.restore();
        });
      }
    }]
  });
})();
