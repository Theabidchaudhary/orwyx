/* ==========================================================================
   QUALITY PROMISES ORBIT  ·  #vorteile  (desktop ≥ 1024 px)
   Five cards circle the Orwyx "o" logo.
   - slow rotation (0.3° per 50 ms, 0.1° while a card is open), only while the
     section is on screen and the mouse is not over it
   - every 5 s a card opens by itself (starting 1.2 s after the section appears),
     shows its detail panel for 5 s, rests 5 s, then the next card follows
   - hover or click opens a card; the related cards' icons pulse
   - the same cards exist as a plain vertical list for phones (CSS only)
   ========================================================================== */
(function () {
  'use strict';

  /* tiny DOM builder: node(tag, {class, style, aria-hidden}, children) */
  function node(tag, attrs, kids) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    [].concat(kids || []).forEach(function (c) { el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  var host = document.querySelector('#vorteile [data-js~="orbit-host"]');
  if (!host) return;
  var stage = host.firstElementChild;                       // perspective wrapper
  var ring = stage.querySelector('[data-js~="orbit-ring"]');
  var glow = stage.querySelector('[data-js~="orbit-glow"]');
  var ping = stage.querySelector('[data-js~="orbit-ping"]');
  var cardEls = [].slice.call(stage.children).filter(function (el) { return el.matches('[data-js~="orbit-card"]'); });
  if (cardEls.length < 2) return;

  /* ---- data ---------------------------------------------------------------- */
  var ITEMS = [
    { id: 1, accent: '#3b82f6', related: [3],    category: 'Satisfaction guarantee', content: 'We only deliver once the result truly convinces you. So you take no risk at all.' },
    { id: 2, accent: '#10b981', related: [3],    category: 'Collaboration',          content: 'We refine the cut until it truly fits. Design tweaks are included, at no extra cost.' },
    { id: 3, accent: '#f97316', related: [1, 2], category: 'Transparency',           content: 'One quote before we start. Scope changes get a heads-up first — no surprise invoices.' },
    { id: 4, accent: '#a855f7', related: [5],    category: 'Guarantee',              content: 'No trainees learning on your account — every project is cut by a senior editor.' },
    { id: 5, accent: '#ec4899', related: [4],    category: 'No risk',                content: 'Full-resolution masters, exports for every platform, and organized project files — yours forever.' }
  ];
  var N = ITEMS.length, OPEN_MS = 5000, GAP_MS = 5000;

  ITEMS.forEach(function (it, i) {
    var el = cardEls[i];
    it.el = el;
    it.box = el.querySelector('[data-js~="orbit-face"]');                 // the card face
    it.wash = it.box.children[0];                                       // corner colour wash
    it.noise = it.box.children[1];
    it.pulse = it.box.children[2].firstElementChild;                    // icon glow
  });

  /* ---- state ---------------------------------------------------------------- */
  var angle = 0, radius = 240, openId = null, side = 'right', related = {};
  var hovered = false, visible = false, panel = null, panelId = null;

  function pos(i) {
    var t = ((((i / N) * 360 + angle) % 360) * Math.PI) / 180;
    return { x: radius * Math.cos(t), y: radius * Math.sin(t),
             z: Math.round(100 + 50 * Math.cos(t)),
             o: Math.max(0.5, Math.min(1, 0.5 + ((1 + Math.sin(t)) / 2) * 0.5)) };
  }

  /* ---- drawing ---------------------------------------------------------------- */
  function removePanel() {
    if (!panel) return;
    var old = panel; panel = null; panelId = null;
    var a = old.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.97)' }],
      { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    a.onfinish = function () { old.remove(); };
  }

  function showPanel(it) {
    if (panelId === it.id) return;
    if (panel) { panel.remove(); panel = null; }
    var right = side === 'right';
    panel = node('div', {
      class: (right ? 'orbit-js__panel-right' : 'orbit-js__panel-left')
    }, [
      node('div', {
        class: 'orbit-js__show-panel-part',
        style: 'border-color:' + it.accent + '55;background:rgba(11,13,24,0.92);box-shadow:0 0 0 1px ' + it.accent + '20, 0 22px 48px -18px ' + it.accent + '80, inset 0 0 28px -10px ' + it.accent + '40;'
      }, [
        node('div', { 'aria-hidden': 'true', class: 'orbit-js__show-panel-part-2',
          style: 'transform-origin:100% 0%;background:radial-gradient(circle at 100% 0%, ' + it.accent + '80 0%, ' + it.accent + '33 25%, transparent 58%);' }),
        node('div', { 'aria-hidden': 'true', class: "orbit-js__show-panel-part-3", style: 'opacity:0.05;' }),
        node('div', { class: 'orbit-js__show-panel-part-4' }, [
          node('span', { class: 'orbit-js__show-panel-part-5', style: 'color:' + it.accent + ';' }, it.category),
          node('p', { class: 'orbit-js__show-panel-part-6' }, it.content)
        ])
      ])
    ]);
    it.box.parentElement.appendChild(panel);
    panelId = it.id;
    panel.animate([{ opacity: 0, transform: 'translateX(' + (right ? -10 : 10) + 'px) scale(0.96)' },
                   { opacity: 1, transform: 'translateX(0) scale(1)' }],
      { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' });
  }

  function paintCard(it) {
    var on = openId === it.id, a = it.accent;
    it.box.style.borderColor = a + (on ? '55' : '33');
    it.box.style.transform = on ? 'scale(1.04)' : 'scale(1)';
    it.box.style.boxShadow = on
      ? '0 0 0 1px ' + a + '20, 0 22px 48px -18px ' + a + '80, inset 0 0 28px -10px ' + a + '40'
      : '0 0 0 1px ' + a + '10, 0 18px 40px -16px ' + a + '55, inset 0 0 24px -12px ' + a + '30';
    it.wash.style.opacity = on ? 1 : 0;
    it.wash.style.transform = on ? 'scale(1)' : 'scale(0.6)';
    it.noise.style.opacity = on ? 0.05 : 0.03;
    it.pulse.classList.toggle('js-pulse', !!related[it.id]);
  }

  function render() {
    ITEMS.forEach(function (it, i) {
      var p = pos(i), on = openId === it.id;
      it.el.style.transform = 'translate(calc(' + p.x + 'px - 50%), calc(' + p.y + 'px - 50%))';
      it.el.style.zIndex = on ? 200 : p.z;
      it.el.style.opacity = on ? 1 : p.o;
    });
  }

  function paintAll() {
    ITEMS.forEach(paintCard);
    var it = ITEMS.filter(function (x) { return x.id === openId; })[0];
    if (it) showPanel(it); else removePanel();
  }

  /* ---- open / close ------------------------------------------------------------ */
  function open(id, s) {
    side = s; openId = id; related = {};
    ITEMS.filter(function (x) { return x.id === id; })[0].related.forEach(function (r) { related[r] = true; });
    paintAll();
  }
  function close() { openId = null; related = {}; paintAll(); }
  function sideOf(i) { return pos(i).x >= 0 ? 'right' : 'left'; }

  ITEMS.forEach(function (it, i) {
    it.el.addEventListener('mouseenter', function () { hovered = true; open(it.id, sideOf(i)); });
    it.el.addEventListener('mouseleave', function () { close(); hovered = false; });
    it.el.addEventListener('click', function (e) {
      e.stopPropagation();
      if (openId === it.id) { close(); hovered = false; } else { hovered = true; open(it.id, sideOf(i)); }
    });
  });
  host.addEventListener('click', function (e) {
    if (e.target === host || e.target === stage) { close(); hovered = false; }
  });
  host.addEventListener('mouseleave', function () { hovered = false; });

  /* ---- centre glow: breathes while idle, steady while hovered -------------------- */
  var breathe = glow && glow.animate([{ opacity: 0.45 }, { opacity: 0.6 }, { opacity: 0.45 }],
    { duration: 5000, easing: 'ease-in-out', iterations: Infinity });
  function syncCentre() {
    if (breathe) { hovered ? breathe.pause() : breathe.play(); }
    if (glow && hovered) glow.style.opacity = 0.5;
    if (ping) ping.style.animationPlayState = hovered ? 'paused' : 'running';
  }

  /* ---- sizing + visibility ------------------------------------------------------- */
  function size() {
    radius = Math.max(120, Math.min(240, Math.floor(host.clientWidth / 2 - 90)));
    if (ring) { ring.style.width = ring.style.height = 2 * radius + 'px'; }
    render();
  }
  window.addEventListener('resize', size);
  size();
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { rootMargin: '0px' }).observe(host);

  /* ---- rotation: 20 fps ---------------------------------------------------------- */
  setInterval(function () {
    syncCentre();
    if (hovered || !visible) return;
    angle = Number(((angle + (openId !== null ? 0.1 : 0.3)) % 360).toFixed(3));
    render();
  }, 50);

  /* ---- automatic tour ---------------------------------------------------------------- */
  var cursor = -1, t1, t2;
  function cosOf(i) { return Math.cos((((i / N) * 360 + angle) * Math.PI) / 180); }
  function next() {
    if (hovered || !visible) { t1 = setTimeout(next, 500); return; }
    if (cursor < 0) {
      var best = 0, min = Infinity;
      ITEMS.forEach(function (it, i) { var c = cosOf(i); if (c < min) { min = c; best = i; } });
      cursor = best;
    } else cursor = (cursor + 1) % N;
    open(ITEMS[cursor].id, cosOf(cursor) >= 0 ? 'right' : 'left');
    t2 = setTimeout(function () { close(); t1 = setTimeout(next, GAP_MS); }, OPEN_MS);
  }
  t1 = setTimeout(next, 1200);
})();
