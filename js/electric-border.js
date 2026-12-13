/* ==========================================================================
   ELECTRIC BORDER  ·  pricing card
   A hand-drawn-looking "electric arc" is drawn on a canvas around every
   element that carries --electric-border-color (the highlighted price card).
   The outline of a rounded rectangle is displaced by fractal noise that
   drifts over time, redrawn every frame.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- noise helpers ----------------------------------------------------- */
  function hash(e) { return 43758.5453 * Math.sin(12.9898 * e) % 1; }
  function noise(e, t) {
    var a = Math.floor(e), i = Math.floor(t), r = e - a, s = t - i,
        n = hash(a + 57 * i), l = hash(a + 1 + 57 * i),
        o = hash(a + (i + 1) * 57), d = hash(a + 1 + (i + 1) * 57),
        c = r * r * (3 - 2 * r), m = s * s * (3 - 2 * s);
    return n * (1 - c) * (1 - m) + l * c * (1 - m) + o * (1 - c) * m + d * c * m;
  }
  function fbm(e, octaves, lacunarity, gain, amp, freq, time, chan, firstScale) {
    var d = 0, c = amp, m = freq;
    for (var r = 0; r < octaves; r++) {
      var t = c; if (r === 0) t *= firstScale;
      d += t * noise(m * e + 100 * chan, time * m * 0.3);
      m *= lacunarity; c *= gain;
    }
    return d;
  }
  function arcPt(cx, cy, radius, startAngle, sweep, t) {
    var n = startAngle + sweep * t;
    return { x: cx + radius * Math.cos(n), y: cy + radius * Math.sin(n) };
  }
  function roundRectPt(t, x, y, w, h, r) {
    var n = h - 2 * r, l = w - 2 * r, o = Math.PI * r / 2,
        total = t * (2 * n + 2 * l + 4 * o), c = 0;
    if (total <= (c) + l)       return { x: x + r + (total - c) / l * l, y: y };
    if (total <= (c += l) + o)  return arcPt(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2, (total - c) / o);
    if (total <= (c += o) + n)  return { x: x + w, y: y + r + (total - c) / n * n };
    if (total <= (c += n) + o)  return arcPt(x + w - r, y + h - r, r, 0, Math.PI / 2, (total - c) / o);
    if (total <= (c += o) + l)  return { x: x + w - r - (total - c) / l * l, y: y + h };
    if (total <= (c += l) + o)  return arcPt(x + r, y + h - r, r, Math.PI / 2, Math.PI / 2, (total - c) / o);
    if (total <= (c += o) + n)  return { x: x, y: y + h - r - (total - c) / n * n };
    return arcPt(x + r, y + r, r, Math.PI, Math.PI / 2, (total - (c += n)) / o);
  }

  /* ---- draw loop for every electric-border container --------------------- */
  document.querySelectorAll('[data-js~="electric-border"]').forEach(function (container) {
    var canvas = container.querySelector('canvas');
    if (!canvas) return;
    var color = getComputedStyle(container).getPropertyValue('--electric-border-color').trim() || '#3b82f6';
    var speed = 1, chaos = 0.12, borderRadius = 24;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var progress = 0, lastTime = 0, rafId;

    function resize() {
      var rect = container.getBoundingClientRect();
      var pw = rect.width + 120, ph = rect.height + 120;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = pw * dpr; canvas.height = ph * dpr;
      canvas.style.width = pw + 'px'; canvas.style.height = ph + 'px';
      ctx.scale(dpr, dpr);
      return { width: pw, height: ph };
    }

    var size = resize();
    var W = size.width, H = size.height;

    function draw(ts) {
      var dt = (ts - lastTime) / 1000;
      progress += dt * speed; lastTime = ts;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var cw = W - 120, ch = H - 120;
      var r = Math.min(borderRadius, Math.min(cw, ch) / 2);
      var steps = Math.floor((2 * (cw + ch) + 2 * Math.PI * r) / 2);
      ctx.beginPath();
      for (var e = 0; e <= steps; e++) {
        var tVal = e / steps;
        var pt = roundRectPt(tVal, 60, 60, cw, ch, r);
        var nx = fbm(8 * tVal, 10, 1.6, 0.7, chaos, 10, progress, 0, 0);
        var ny = fbm(8 * tVal, 10, 1.6, 0.7, chaos, 10, progress, 1, 0);
        var lx = pt.x + 60 * nx, ly = pt.y + 60 * ny;
        if (e === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
      }
      ctx.closePath(); ctx.stroke();
      rafId = requestAnimationFrame(draw);
    }

    var ro = new ResizeObserver(function () { var s = resize(); W = s.width; H = s.height; });
    ro.observe(container);
    rafId = requestAnimationFrame(draw);
  });
})();
