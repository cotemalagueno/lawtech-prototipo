/* Lawtech · Inicio: píxeles animados en <canvas data-px="..."> (manual de marca:
   cuadros chicos que se disuelven desde un borde denso). Bucle a ~14 fps, se detiene
   con prefers-reduced-motion y cuando la pestaña no está visible. */
(function () {
  'use strict';
  var CFG = {
    hero: { cell: 13, pal: ['#E7FF41', '#E7FF41', '#CDE5EF', '#9CBCCE', '#003C31'], d: function (x, y) { return Math.max(0, 1.05 - Math.hypot(x - 0.25, y - 0.75) * 2.1); } },
    a0: { cell: 11, pal: ['#FAFAF8', '#E7FF41', '#CDE5EF', '#9CBCCE', '#003C31'], d: function (x) { return Math.max(0, (x - 0.62) * 2.8); } },
    a1: { cell: 11, pal: ['#FAFAF8', '#E7FF41', '#CDE5EF', '#9CBCCE', '#003C31'], d: function (x, y) { return Math.max(0, (y - 0.6) * 2.6); } },
    a2: { cell: 11, pal: ['#FAFAF8', '#E7FF41', '#CDE5EF', '#9CBCCE', '#003C31'], d: function (x) { return Math.max(0, (x - 0.62) * 2.8); } },
    aliado: { cell: 13, pal: ['#E7FF41', '#E7FF41', '#E7FF41', '#9CBCCE', '#CDE5EF'], d: function (x) { return Math.max(0, Math.min(1, (x - 0.1) * 1.5)); } },
    carol: { cell: 11, pal: ['#E7FF41', '#CDE5EF', '#9CBCCE', '#003C31'], d: function (x, y) { return Math.max(0, (y - 0.72) * 2.4 * (1.2 - x)); } },
    clients: { cell: 12, pal: ['#CDE5EF', '#CDE5EF', '#9CBCCE', '#E7FF41', '#003C31'], d: function (x, y) { return Math.max(0, (1 - y * 1.25) * (0.55 + 0.45 * Math.sin(x * 9.4 + 1.2) * Math.sin(x * 3.1))); } },
    cta: { cell: 12, pal: ['#E7FF41', '#9CBCCE', '#CDE5EF', '#2E6B5C'], d: function (x) { return Math.max(0, (x - 0.3) * 1.6); } }
  };
  var grids = new WeakMap();
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var t0 = performance.now(), raf = null, last = 0;
  function paint(now) {
    var t = (now - t0) / 1000;
    document.querySelectorAll('canvas[data-px]').forEach(function (cv) {
      var c = CFG[cv.getAttribute('data-px')]; if (!c) return;
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      var cols = Math.ceil(w / c.cell), rows = Math.ceil(h / c.cell);
      var g = grids.get(cv);
      if (!g || g.cols !== cols || g.rows !== rows) {
        g = { cols: cols, rows: rows, cells: [] };
        for (var i = 0; i < cols * rows; i++) g.cells.push({ r: Math.random(), p: Math.random() * 6.283, s: 0.6 + Math.random() * 1.6, c: Math.floor(Math.random() * c.pal.length) });
        grids.set(cv, g);
        cv.width = cols * c.cell; cv.height = rows * c.cell;
      }
      var ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var cell = g.cells[y * cols + x];
        var dens = c.d((x + 0.5) / cols, (y + 0.5) / rows);
        if (dens <= 0) continue;
        if (cell.r + 0.16 * Math.sin(t * cell.s + cell.p) < dens) { ctx.fillStyle = c.pal[cell.c]; ctx.fillRect(x * c.cell, y * c.cell, c.cell, c.cell); }
      }
    });
  }
  function loop(now) { raf = requestAnimationFrame(loop); if (now - last < 70) return; last = now; paint(now); }
  function start() { if (!raf) raf = requestAnimationFrame(loop); }
  function stop() { cancelAnimationFrame(raf); raf = null; paint(performance.now()); }
  function apply() { if (mq.matches || document.hidden) stop(); else start(); }
  // Manifiesto: el texto se revela solo al llegar a la sección (no depende del gesto)
  var mf = document.getElementById('manifiesto');
  if (mf && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { document.documentElement.classList.add('mf-on'); io.disconnect(); } }); }, { threshold: 0.45 });
    io.observe(mf);
  } else document.documentElement.classList.add('mf-on');
  // Escritorio sin soporte de animaciones por scroll (Firefox, Safari): mismo revelado con JS
  var desk = window.matchMedia('(min-width: 761px)');
  if (mf && !(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) && !mq.matches) {
    var root = document.documentElement, words = mf.querySelectorAll('.mfw'), n = words.length, tick = false;
    function mfScroll() {
      tick = false;
      if (!desk.matches) { root.classList.remove('mf-js'); words.forEach(function (w) { w.style.opacity = ''; }); return; }
      root.classList.add('mf-js');
      var r = mf.getBoundingClientRect(), span = r.height - innerHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) * 100 : 100;
      words.forEach(function (w, i) { var a = 8 + (i / n) * 72; var k = Math.min(1, Math.max(0, (p - a) / 6)); w.style.opacity = (0.14 + 0.86 * k).toFixed(3); });
    }
    function req() { if (!tick) { tick = true; requestAnimationFrame(mfScroll); } }
    window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req); mfScroll();
  }
  setTimeout(function () { paint(performance.now()); apply(); }, 150);
  if (mq.addEventListener) mq.addEventListener('change', apply);
  document.addEventListener('visibilitychange', apply);
  document.addEventListener('lt:state', function () { paint(performance.now()); });
  window.addEventListener('resize', function () { paint(performance.now()); });
})();
