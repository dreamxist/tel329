/* deck.js · navegación del deck. Sin dependencias: si este archivo no carga, el deck se lee igual con scroll.
   Modo escena (por defecto en pantallas de 761 px o más): una lámina a la vez, como una landing que se transforma.
   Si además <html> lleva «historia», la bodega 3D queda fija detrás y cada lámina mueve la cámara (bodega3d.js);
   si no, el fondo funde de una lámina a otra. El contenido sale y entra escalonado. Se avanza con ← → / espacio /
   Re Pág / Av Pág / Inicio / Fin, con la rueda o el trackpad y deslizando en pantallas táctiles.
   Cada lámina recibe los eventos «lamina:entra» y «lamina:sale» para que sus animaciones corran solo mientras se ve.
   Con ?scroll vuelve al deck de scroll, con ?guion muestra solo los títulos y con ?estatico va sin movimiento
   (para exportar a PDF). Al imprimir, siempre una lámina por página. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var historia = raiz.classList.contains('historia');
  var videoDemo = raiz.classList.contains('video-demo');
  // data-solo="historia": la lámina existe solo en el recorrido con la bodega 3D de fondo; "respaldo": solo fuera de él.
  var laminas = Array.prototype.slice.call(document.querySelectorAll('.lamina')).filter(function (l) {
    var solo = l.getAttribute('data-solo');
    if (videoDemo && (l.id === 'demo' || l.id === 'demo-video')) return l.id === 'demo-video';
    return !solo || solo === (historia ? 'historia' : 'respaldo');
  });
  var total = laminas.length;
  if (!total) return;

  var busqueda = location.search;
  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]estatico(=|&|$)/.test(busqueda);
  var escena = raiz.classList.contains('escena');
  var actual = -1;

  if (/[?&]guion(=|&|$)/.test(busqueda)) raiz.classList.add('guion');

  var barra = document.createElement('div');
  barra.className = 'barra';
  barra.setAttribute('aria-hidden', 'true');
  document.body.appendChild(barra);
  laminas.forEach(function (lamina, i) {
    if (!lamina.id) lamina.id = 'lamina-' + (i + 1);
    lamina.setAttribute('data-num', (i + 1) + ' / ' + total);
  });

  function emitir(lamina, nombre) {
    var ev;
    try { ev = new CustomEvent(nombre); } catch (e) { ev = document.createEvent('Event'); ev.initEvent(nombre, false, false); }
    lamina.dispatchEvent(ev);
  }
  function guardarHash(i) {
    if (window.history.replaceState) window.history.replaceState(null, '', '#' + laminas[i].id);
  }
  function indicePorHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return -1;
    for (var i = 0; i < total; i++) if (laminas[i].id === id) return i;
    return -1;
  }

  /* ── Modo escena ─────────────────────────────────────────── */
  if (escena) {
    if (!sinMovimiento) raiz.classList.add('anima');
    var bloqueoHasta = 0;
    var mostrar = function (i) {
      i = Math.max(0, Math.min(total - 1, i));
      if (i === actual) return;
      var previa = laminas[actual];
      if (previa) {
        previa.classList.remove('activa', 'entrando');
        previa.classList.add('saliendo');
        previa.setAttribute('aria-hidden', 'true');
        setTimeout(function () { previa.classList.remove('saliendo'); }, 950);
        emitir(previa, 'lamina:sale');
      }
      var l = laminas[i];
      void l.offsetWidth;
      l.classList.add('activa', 'entrando');
      l.removeAttribute('aria-hidden');
      raiz.classList.toggle('escena--oscura', /\blamina--(marca|oscura)\b/.test(l.className));
      actual = i;
      barra.style.width = ((i + 1) / total * 100) + '%';
      guardarHash(i);
      emitir(l, 'lamina:entra');
    };
    var paso = function (d) {
      if (Date.now() < bloqueoHasta) return;
      bloqueoHasta = Date.now() + (sinMovimiento ? 150 : historia ? 1000 : 750);
      mostrar(actual + d);
    };
    laminas.forEach(function (l) { l.setAttribute('aria-hidden', 'true'); });

    window.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|VIDEO|IFRAME)$/.test(t.tagName))) return;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': e.preventDefault(); paso(1); break;
        case 'ArrowLeft': case 'ArrowUp': case 'PageUp': e.preventDefault(); paso(-1); break;
        case 'Home': e.preventDefault(); mostrar(0); break;
        case 'End': e.preventDefault(); mostrar(total - 1); break;
      }
    });
    // Rueda y trackpad: un paso por gesto. La inercia del trackpad sigue mandando eventos, así que se acumula
    // y se descarta lo que llega mientras dura la transición.
    var acumulado = 0, ultimaRueda = 0;
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey) return;
      e.preventDefault();
      var ahora = Date.now();
      if (ahora - ultimaRueda > 220) acumulado = 0;
      ultimaRueda = ahora;
      if (ahora < bloqueoHasta) { bloqueoHasta = Math.max(bloqueoHasta, ahora + 260); return; }
      acumulado += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(acumulado) > 40) { paso(acumulado > 0 ? 1 : -1); acumulado = 0; }
    }, { passive: false });
    var toqueX = null, toqueY = null;
    window.addEventListener('touchstart', function (e) { toqueX = e.touches[0].clientX; toqueY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchend', function (e) {
      if (toqueX == null) return;
      var dx = e.changedTouches[0].clientX - toqueX, dy = e.changedTouches[0].clientY - toqueY;
      var d = Math.abs(dx) > Math.abs(dy) ? -dx : -dy;
      if (Math.abs(d) > 50) paso(d > 0 ? 1 : -1);
      toqueX = toqueY = null;
    }, { passive: true });
    window.addEventListener('hashchange', function () { var i = indicePorHash(); if (i >= 0) mostrar(i); });
    window.deckIr = mostrar;

    // Al imprimir se ven todas; al volver, la misma lámina.
    window.addEventListener('beforeprint', function () { laminas.forEach(function (l) { emitir(l, 'lamina:entra'); }); });

    // Las animaciones de los otros scripts (incluido el módulo 3D) se registran antes de DOMContentLoaded.
    var arrancar = function () { mostrar(Math.max(0, indicePorHash())); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
    else setTimeout(arrancar, 0);
  } else {
    /* ── Modo scroll ─────────────────────────────────────────── */
    var bloqueo = 0;
    var indiceEnPantalla = function () {
      if (window.innerHeight + window.scrollY >= raiz.scrollHeight - 2) return total - 1;
      var corte = window.innerHeight * 0.4, idx = 0;
      for (var i = 0; i < total; i++) if (laminas[i].getBoundingClientRect().top <= corte) idx = i;
      return idx;
    };
    var marcar = function (i, hash) {
      if (i === actual) return;
      actual = i;
      barra.style.width = ((i + 1) / total * 100) + '%';
      if (hash !== false) guardarHash(i);
    };
    var ir = function (i, suave) {
      i = Math.max(0, Math.min(total - 1, i));
      var animar = suave && !sinMovimiento;
      window.scrollTo({ top: laminas[i].getBoundingClientRect().top + window.scrollY, behavior: animar ? 'smooth' : 'instant' });
      marcar(i);
      if (animar) { bloqueo = Date.now() + 900; setTimeout(function () { marcar(indiceEnPantalla()); }, 950); }
    };
    var pendiente = false;
    window.addEventListener('scroll', function () {
      if (pendiente) return;
      pendiente = true;
      window.requestAnimationFrame(function () { pendiente = false; if (Date.now() >= bloqueo) marcar(indiceEnPantalla()); });
    }, { passive: true });
    window.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      var d;
      switch (e.key) {
        case 'ArrowRight': case 'PageDown': d = actual + 1; break;
        case 'ArrowLeft': case 'PageUp': d = actual - 1; break;
        case 'Home': d = 0; break;
        case 'End': d = total - 1; break;
        default: return;
      }
      e.preventDefault();
      ir(d, true);
    });
    var inicial = indicePorHash();
    if (inicial >= 0) ir(inicial, false); else marcar(indiceEnPantalla(), false);
    window.addEventListener('load', function () { if (inicial >= 0 && actual === inicial) ir(inicial, false); });
    window.addEventListener('hashchange', function () { var i = indicePorHash(); if (i >= 0 && i !== actual) ir(i, true); });
    window.deckIr = function (i) { ir(i, true); };

    if (!sinMovimiento && 'IntersectionObserver' in window && !raiz.classList.contains('guion')) {
      raiz.classList.add('anima');
      var obs = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (x.isIntersecting) { x.target.classList.add('entrando'); obs.unobserve(x.target); }
        });
      }, { rootMargin: '0px 0px -2px 0px', threshold: 0 });
      laminas.forEach(function (l) { obs.observe(l); });
    }
  }

  // Chart.js en el deck: textos de 16 px y sin animación por defecto (los gráficos que crecen la piden al crearse).
  if (window.Chart) {
    var Chart = window.Chart;
    Chart.defaults.font.size = 16;
    Chart.defaults.plugins.legend.labels.font = { size: 16 };
    Chart.defaults.plugins.tooltip.titleFont = { size: 16, weight: '700' };
    Chart.defaults.plugins.tooltip.bodyFont = { size: 16 };
    Chart.defaults.animation = false;
    var redibujar = function () { Object.keys(Chart.instances).forEach(function (k) { Chart.instances[k].resize(); }); };
    window.addEventListener('beforeprint', redibujar);
    window.addEventListener('afterprint', redibujar);
  }
})();
