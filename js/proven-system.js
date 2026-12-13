/* ==========================================================================
   PROVEN SYSTEM  ·  #system  (2×2 quadrant board)
   Desktop: a 3D-tilting board with four quadrants. Once the board scrolls in
   it builds itself up (axis labels, cross lines, dot sweep, quadrants, centre
   dot) and then highlights one quadrant after another every 5 s. Hovering a
   quadrant takes over. Each active quadrant shows a small looping animation.
   Mobile: the same four items as an accordion (one open at a time).
   ========================================================================== */
(function () {
  'use strict';

  var lib = window.OrwyxLib, h = lib.h;
  var section = document.getElementById('system');
  if (!section) return;

  /* ------------------------------------------------------------------------
     1. DATA
     ------------------------------------------------------------------------ */
  var ITEMS = {
    tl: { accent: '#3b82f6', soft: 'rgba(59,130,246,0.5)',  grad: 'js-gradient-blue',    gradLight: 'js-gradient-blue-light' },
    tr: { accent: '#ec4899', soft: 'rgba(236,72,153,0.5)',  grad: 'js-gradient-pink',    gradLight: 'js-gradient-pink-light' },
    bl: { accent: '#f97316', soft: 'rgba(249,115,22,0.5)',  grad: 'js-gradient-amber',   gradLight: 'js-gradient-amber-light' },
    br: { accent: '#10b981', soft: 'rgba(16,185,129,0.5)',  grad: 'js-gradient-emerald', gradLight: 'js-gradient-emerald-light' }
  };
  var QUAD_ORDER = ['tl', 'tr', 'bl', 'br'];          // DOM order
  var AUTO_ORDER = ['tl', 'tr', 'br', 'bl'];          // highlight order
  var EASE_EXPO = 'cubic-bezier(0.22, 1, 0.36, 1)';

  /* ------------------------------------------------------------------------
     2. DOM REFERENCES
     ------------------------------------------------------------------------ */
  var GRADIENTS = ['js-gradient-blue','js-gradient-pink','js-gradient-amber','js-gradient-emerald','js-gradient-blue-light','js-gradient-pink-light','js-gradient-amber-light','js-gradient-emerald-light'];
  function setGradient(el, cls) { GRADIENTS.forEach(function (g) { el.classList.remove(g); }); if (cls) el.classList.add(cls); }

  var stage = section.querySelector('[data-js~="system-stage"]');     // desktop wrapper
  var tiltEl = stage.firstElementChild;
  var cells = tiltEl.firstElementChild.children;                           // 3×3 grid cells
  var axisTop = cells[1], axisLeft = cells[3], board = cells[4], axisRight = cells[5], axisBottom = cells[7];
  var lineH = board.children[0], lineV = board.children[1], dots = board.children[2];
  var quadWrap = board.children[3].children;                               // 4 wrappers
  var centre = board.children[4].firstElementChild;                        // scale-in container
  var quads = QUAD_ORDER.map(function (pos, i) {
    var btn = quadWrap[i].firstElementChild;
    return {
      pos: pos, it: ITEMS[pos], wrap: quadWrap[i], btn: btn,
      glow: btn.children[0], dotsLayer: btn.children[1], halo: btn.children[2],
      iconBox: btn.querySelector('[data-js~="system-icon-box"]'),
      label: btn.querySelector('[data-js~="system-label"]'),
      hl: btn.querySelector('[data-js~="system-hl"]'),
      host: null
    };
  });

  /* ------------------------------------------------------------------------
     3. THE FOUR QUADRANT ANIMATIONS (looping, shown while a quadrant is active)
     ------------------------------------------------------------------------ */
  function loop(el, frames, opts) {
    frames.forEach(function (f) { if (!f.easing) f.easing = 'ease-in-out'; });
    return el.animate(frames, Object.assign({ iterations: Infinity, fill: 'both' }, opts));
  }

  // tl — three bars that breathe
  function animBars(t) {
    var box = h('div', {
      className: 'system-js__anim-bars-box',
      style: { borderColor: t + '55', backgroundColor: t + '1a' }
    });
    [0, 1, 2].forEach(function (i) {
      var bar = h('div', { className: 'system-js__anim-bars-bar', style: { backgroundColor: i === 0 ? t : t + '80', width: '35%' } });
      loop(bar, [{ width: '35%' }, { width: '90%' }, { width: '35%' }], { duration: 2200, delay: 200 * i });
      box.appendChild(bar);
    });
    return { el: box, from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0px)' } };
  }

  // tr — radar sweep with a ping on one blip
  function animRadar(t) {
    var a = 65 / 360;
    var bx = 24 * Math.sin(65 * Math.PI / 180), by = -24 * Math.cos(65 * Math.PI / 180);
    var box = h('div', { className: 'system-js__anim-radar-box' });
    box.appendChild(h('div', { className: 'system-js__anim-radar-box-2', style: { borderColor: t + '55' } }));
    box.appendChild(h('div', { className: 'system-js__anim-radar-box-3', style: { borderColor: t + '30' } }));
    box.appendChild(h('div', { className: 'system-js__anim-radar-box-4', style: { background: t + '22' } }));
    box.appendChild(h('div', { className: 'system-js__anim-radar-box-5', style: { background: t + '22' } }));
    var sweep = h('div', {
      className: 'system-js__anim-radar-sweep',
      style: { background: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 285deg, ' + t + '55 360deg)' },
      children: h('div', { className: 'system-js__anim-radar-part', style: { background: t, boxShadow: '0 0 6px ' + t } })
    });
    loop(sweep, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 2400, easing: 'linear' });
    box.appendChild(sweep);
    box.appendChild(h('div', { className: 'system-js__anim-radar-box-6', style: { transform: 'translate(-50%, -50%)', backgroundColor: t, boxShadow: '0 0 4px ' + t } }));
    var blip = h('div', { className: 'system-js__anim-radar-blip', style: { top: 'calc(50% + ' + by + 'px)', left: 'calc(50% + ' + bx + 'px)', transform: 'translate(-50%, -50%)' } });
    var ring = h('div', { className: 'system-js__anim-radar-ring', style: { border: '1px solid ' + t } });
    var tp = Math.min(a + 0.45, 0.95);
    ring.animate([
      { transform: 'scale(1)', opacity: 0, offset: 0, easing: 'ease-out' },
      { transform: 'scale(1)', opacity: 0.7, offset: a, easing: 'ease-out' },
      { transform: 'scale(4.5)', opacity: 0, offset: tp, easing: 'ease-out' },
      { transform: 'scale(4.5)', opacity: 0, offset: 1 }
    ], { duration: 2400, iterations: Infinity, fill: 'both' });
    var core = h('div', { className: 'system-js__anim-radar-core', style: { backgroundColor: t, boxShadow: '0 0 8px ' + t } });
    core.animate([
      { transform: 'scale(1)', opacity: 0.45, offset: 0, easing: 'ease-out' },
      { transform: 'scale(1)', opacity: 0.45, offset: Math.max(a - 0.04, 0.01), easing: 'ease-out' },
      { transform: 'scale(1.6)', opacity: 1, offset: a, easing: 'ease-out' },
      { transform: 'scale(1)', opacity: 0.45, offset: Math.min(a + 0.18, 0.95), easing: 'ease-out' },
      { transform: 'scale(1)', opacity: 0.45, offset: 1 }
    ], { duration: 2400, iterations: Infinity, fill: 'both' });
    blip.appendChild(ring); blip.appendChild(core); box.appendChild(blip);
    return { el: box, from: { opacity: 0, transform: 'scale(0.85)' }, to: { opacity: 1, transform: 'scale(1)' } };
  }

  // bl — equaliser bars
  function animEq(t) {
    var heights = [10, 14, 18, 26];
    var box = h('div', { className: 'system-js__anim-eq-box' });
    heights.forEach(function (e, i) {
      var last = i === heights.length - 1;
      var bar = h('div', { className: 'system-js__anim-eq-bar', style: { backgroundColor: last ? t : t + '80', boxShadow: last ? '0 0 8px ' + t : 'none', height: 0.35 * e + 'px' } });
      loop(bar, [{ height: 0.35 * e + 'px' }, { height: e + 'px' }, { height: 0.35 * e + 'px' }], { duration: 2000, delay: 150 * i });
      box.appendChild(bar);
    });
    return { el: box, from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0px)' } };
  }

  // br — spinning progress ring with a bolt
  function animRing(t) {
    var box = h('div', { className: 'system-js__anim-ring-box' });
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 36 36'); svg.setAttribute('class', 'w-full h-full');
    svg.innerHTML =
      '<circle cx="18" cy="18" r="14" fill="none" stroke="' + t + '33" stroke-width="3.5"></circle>' +
      '<g style="transform-origin:18px 18px"><circle cx="18" cy="18" r="14" fill="none" stroke="' + t + '" stroke-width="3.5" stroke-linecap="round" transform="rotate(-90 18 18)" style="filter:drop-shadow(0 0 4px ' + t + 'aa)"></circle></g>';
    var g = svg.querySelector('g'), arc = svg.querySelectorAll('circle')[1];
    var C = 2 * Math.PI * 14;
    function dash(p) { return (C * p) + ' ' + C; }
    arc.setAttribute('pathLength', '1');
    arc.style.strokeDasharray = '0.3 1';
    g.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1500, iterations: Infinity });
    arc.animate([{ strokeDasharray: '0.25 1', easing: 'ease-in-out' }, { strokeDasharray: '0.4 1', easing: 'ease-in-out' }, { strokeDasharray: '0.25 1' }],
      { duration: 2400, iterations: Infinity, fill: 'both' });
    box.appendChild(svg);
    var bolt = h('div', { className: 'system-js__dash-bolt' });
    bolt.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="' + t + '" stroke="none"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>';
    box.appendChild(bolt);
    return { el: box, from: { opacity: 0, transform: 'scale(0.85)' }, to: { opacity: 1, transform: 'scale(1)' } };
  }
  var ANIMS = { tl: animBars, tr: animRadar, bl: animEq, br: animRing };

  // fade a quadrant animation in / out (0.3 s)
  function mountAnim(parent, pos, fixedWrapper) {
    var made = ANIMS[pos](ITEMS[pos].accent);
    var node = made.el;
    node.animate([made.from, made.to], { duration: 300, easing: 'ease-out', fill: 'both' });
    parent.appendChild(node);
    return node;
  }
  function unmountAnim(node, from) {
    if (!node) return;
    var a = node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = function () { node.remove(); };
  }

  /* ------------------------------------------------------------------------
     4. DESKTOP STATE: hovered quadrant (t) / auto-cycled quadrant (m)
     ------------------------------------------------------------------------ */
  var hovered = null, auto = null;

  // translateZ lift of the active quadrant (spring)
  quads.forEach(function (q) {
    q.z = lib.Spring(0, { stiffness: 200, damping: 22, mass: 1 }, function (v) {
      q.btn.style.transform = 'translateZ(' + v + 'px)';
    });
  });

  function applyQuad(q) {
    var active = (hovered || auto) === q.pos;
    var cur = hovered || auto;
    var dimmed = cur !== null && cur !== q.pos;
    var a = q.it.accent;
    q.btn.style.opacity = dimmed ? '0.32' : '1';
    q.btn.style.boxShadow = active ? '0 30px 60px -10px ' + a + '60, inset 0 0 0 1px ' + a + '50' : 'none';
    q.btn.style.setProperty('--accent-soft', q.it.soft);
    q.glow.style.opacity = active ? '1.4' : '1';
    q.dotsLayer.style.opacity = active ? '1' : '0';
    q.halo.style.background = 'radial-gradient(circle at center, ' + a + '55, transparent 70%)';
    q.halo.style.opacity = active ? '1' : '0';
    q.iconBox.style.backgroundColor = active ? a + '33' : a + '1a';
    q.iconBox.style.borderColor = active ? a + '80' : a + '40';
    var icon = q.iconBox.firstElementChild; if (icon) icon.style.color = active ? a : a + 'cc';
    q.label.style.color = active ? a : a + 'cc';
    if (q.hl) setGradient(q.hl, active ? q.it.gradLight : null);
    q.z.set(active ? 40 : 0);
    if (active && !q.host) {
      q.host = h('div', { className: 'system-js__apply-quad-part' });
      q.btn.insertBefore(q.host, q.btn.children[3]);
      q.node = mountAnim(q.host, q.pos);
    } else if (!active && q.host) {
      var host = q.host, node = q.node; q.host = q.node = null;
      unmountAnim(node); setTimeout(function () { host.remove(); }, 320);
    }
  }
  function applyAll() { quads.forEach(applyQuad); }

  // reset to a clean (nothing active) state before anything runs
  quads.forEach(function (q) { var old = q.btn.querySelector(':scope > [data-js~="system-old-host"]'); if (old) old.remove(); });
  applyAll();

  /* ---- mouse tilt (springs) ---------------------------------------------- */
  var px = 0, py = 0;                                    // pointer position −0.5 … 0.5
  var tiltOpts = { stiffness: 120, damping: 20, mass: 0.4 };
  var rx = 0, ry = 0;
  function paintTilt() { tiltEl.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)'; }
  var springX = lib.Spring(0, tiltOpts, function (v) { rx = v; paintTilt(); });
  var springY = lib.Spring(0, tiltOpts, function (v) { ry = v; paintTilt(); });
  function setPointer(x, y) {
    px = x; py = y;
    springX.set(7 + (py + 0.5) * -14);                   // map −0.5…0.5 → 7…−7
    springY.set(-7 + (px + 0.5) * 14);                   // map −0.5…0.5 → −7…7
  }
  function cornerOf(pos) { return [pos === 'tl' || pos === 'bl' ? -0.5 : 0.5, pos === 'tl' || pos === 'tr' ? -0.5 : 0.5]; }

  tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
  tiltEl.addEventListener('mousemove', function (e) {
    var r = tiltEl.getBoundingClientRect();
    setPointer((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
  });
  tiltEl.addEventListener('mouseleave', function () {
    hovered = null; applyAll();
    if (auto) { var c = cornerOf(auto); setPointer(c[0], c[1]); } else setPointer(0, 0);
  });
  quads.forEach(function (q) {
    function enter() { hovered = q.pos; applyAll(); }
    function leave() { hovered = null; applyAll(); }
    q.btn.addEventListener('mouseenter', enter);
    q.btn.addEventListener('mouseleave', leave);
    q.btn.addEventListener('focus', enter);
    q.btn.addEventListener('blur', leave);
  });

  /* ------------------------------------------------------------------------
     5. ENTRANCE SEQUENCE (plays once when the board is 120 px inside the viewport)
     ------------------------------------------------------------------------ */
  function fadeIn(el, from, delay, dur, easing) {
    el.removeAttribute('data-reveal');
    el.style.opacity = '0';
    el.animate([Object.assign({ opacity: 0 }, from || {}), { opacity: 1, transform: 'none' }],
      { duration: dur, delay: delay, easing: easing || 'ease-out', fill: 'both' });
  }
  // initial hidden states
  [axisTop, axisLeft, axisRight, axisBottom, centre].concat(quads.map(function (q) { return q.wrap; })).forEach(function (el) {
    el.removeAttribute('data-reveal'); el.removeAttribute('data-offset');
  });
  axisTop.style.cssText += ';opacity:0;transform:translateY(-6px)';
  axisLeft.style.cssText += ';opacity:0;transform:translateX(-6px)';
  axisRight.style.cssText += ';opacity:0;transform:translateX(6px)';
  axisBottom.style.cssText += ';opacity:0;transform:translateY(6px)';
  lineH.style.transform = 'scaleX(0)'; lineV.style.transform = 'scaleY(0)';
  centre.style.opacity = '0'; centre.style.transform = 'scale(0)';
  quads.forEach(function (q) { q.wrap.style.opacity = '0'; });
  var MASK_FROM = '100% 0%';
  dots.style.maskPosition = dots.style.webkitMaskPosition = MASK_FROM;

  function entrance() {
    function slide(el, from, delay, dur) {
      el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'translate(0px,0px)' }],
        { duration: dur || 500, delay: delay, easing: 'ease-out', fill: 'both' });
    }
    slide(axisTop, 'translateY(-6px)', 750);
    slide(axisLeft, 'translateX(-6px)', 700);
    slide(axisRight, 'translateX(6px)', 700);
    slide(axisBottom, 'translateY(6px)', 750);
    lineH.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 550, easing: EASE_EXPO, fill: 'both' });
    lineV.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 550, delay: 350, easing: EASE_EXPO, fill: 'both' });
    dots.animate([{ maskPosition: '100% 0%', webkitMaskPosition: '100% 0%' }, { maskPosition: '0% 0%', webkitMaskPosition: '0% 0%' }],
      { duration: 1350, delay: 100, easing: 'cubic-bezier(0.4, 0, 0.4, 1)', fill: 'both' });
    quads.forEach(function (q, i) {
      q.wrap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 1450 + 60 * i, easing: 'ease-out', fill: 'both' });
    });
    centre.animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 400, delay: 1350, easing: EASE_EXPO, fill: 'both' });
    var pulse = centre.firstElementChild;                // pulsing ring behind the dot
    if (pulse) pulse.animate([{ transform: 'scale(1)', opacity: 0.5 }, { transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.5 }],
      { duration: 2400, iterations: Infinity, easing: 'ease-in-out' });

    // start auto-cycling after everything has appeared
    var idx = 0;
    function tick() {
      auto = AUTO_ORDER[idx]; idx = (idx + 1) % AUTO_ORDER.length;
      if (hovered === null) { var c = cornerOf(auto); setPointer(c[0], c[1]); }
      applyAll();
    }
    var firstDelay = 1000 * (1.45 + (AUTO_ORDER.length - 1) * 0.06 + 0.5) + 200;
    setTimeout(function () { tick(); setInterval(tick, 5000); }, firstDelay);
  }

  var seen = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { seen.disconnect(); entrance(); }
  }, { rootMargin: '-120px' });
  seen.observe(stage);

  /* ------------------------------------------------------------------------
     6. MOBILE ACCORDION (< md): one item open at a time, first open by default
     ------------------------------------------------------------------------ */
  (function mobile() {
    var list = section.querySelector('[data-js~="system-mobile-list"]');
    if (!list) return;
    var rows = [].slice.call(list.children);
    var descs = {};
    quads.forEach(function (q) { var p = q.btn.querySelector('p'); descs[q.pos] = p ? p.textContent : ''; });
    var open = 'tl';
    var state = rows.map(function (row, i) {
      var pos = QUAD_ORDER[i];
      return {
        pos: pos, row: row, it: ITEMS[pos],
        glow: row.children[0], noise: row.children[1], chev: row.children[2], head: row.children[3],
        hl: row.querySelector('[data-js~="system-hl"]'), content: null, anim: null
      };
    });
    // clear anything captured in the static copy
    state.forEach(function (s) {
      [].slice.call(s.row.children).slice(4).forEach(function (n) { n.remove(); });
    });

    function paint(s, isOpen, instant) {
      var a = s.it.accent;
      s.row.style.border = '1px solid ' + a + (isOpen ? '55' : '33');
      s.row.style.boxShadow = isOpen
        ? '0 0 0 1px ' + a + '20, 0 22px 48px -18px ' + a + '80, inset 0 0 28px -10px ' + a + '40'
        : '0 0 0 1px ' + a + '10, 0 18px 40px -16px ' + a + '55, inset 0 0 24px -12px ' + a + '30';
      s.row.style.transition = 'border-color 0.3s, box-shadow 0.3s';
      s.row.setAttribute('aria-expanded', isOpen);
      s.noise.style.opacity = isOpen ? '0.05' : '0.03';
      s.head.classList.toggle('js-head-open', isOpen);
      if (s.hl) setGradient(s.hl, isOpen ? s.it.grad : null);
      var glowFrom = isOpen ? { opacity: 0, transform: 'scale(0.6)' } : { opacity: 1, transform: 'scale(1)' };
      var glowTo = isOpen ? { opacity: 1, transform: 'scale(1)' } : { opacity: 0, transform: 'scale(0.6)' };
      s.glow.animate([glowFrom, glowTo], { duration: instant ? 0 : 500, easing: EASE_EXPO, fill: 'both' });
      s.chev.animate([{ transform: isOpen ? 'rotate(0deg)' : 'rotate(180deg)' }, { transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }],
        { duration: instant ? 0 : 300, fill: 'both' });
      if (isOpen && !s.content) {
        s.content = h('div', {
          className: 'system-js__paint-part',
          children: h('div', { className: 'system-js__paint-part-2', children: h('p', { className: 'system-js__paint-part-3', children: descs[s.pos] }) })
        });
        s.row.appendChild(s.content);
        var full = s.content.scrollHeight;
        if (!instant) s.content.animate([{ height: '0px', opacity: 0 }, { height: full + 'px', opacity: 1 }], { duration: 300, easing: EASE_EXPO });
        s.anim = h('div', { className: 'system-js__paint-part-4' });
        s.anim.appendChild(ANIMS[s.pos](s.it.accent).el);
        s.row.appendChild(s.anim);
        if (!instant) s.anim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      } else if (!isOpen && s.content) {
        var c = s.content, an = s.anim; s.content = s.anim = null;
        var ca = c.animate([{ height: c.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: EASE_EXPO, fill: 'forwards' });
        ca.onfinish = function () { c.remove(); };
        var aa = an.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
        aa.onfinish = function () { an.remove(); };
      }
    }
    function set(pos) {
      open = open === pos ? null : pos;
      state.forEach(function (s) { paint(s, open === s.pos); });
    }
    state.forEach(function (s) {
      s.row.addEventListener('click', function () { set(s.pos); });
      s.row.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(s.pos); } });
      paint(s, open === s.pos, true);
    });
  })();
})();
