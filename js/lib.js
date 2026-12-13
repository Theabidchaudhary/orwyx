/* ==========================================================================
   SHARED HELPERS  (window.OrwyxLib)
   - h()       tiny DOM builder used by the animated mock-ups
   - tween()   animates any CSS value string, e.g. gradients, number by number
   - Spring    damped spring used for mouse-follow tilt / scroll smoothing
   - ease      named easing curves used across the page
   ========================================================================== */
(function () {
  'use strict';

  /* ---- easing curves ---------------------------------------------------- */
  function bezier(x1, y1, x2, y2) {
    // cubic-bezier solver (Newton + bisection)
    function A(a, b) { return 1 - 3 * b + 3 * a; }
    function B(a, b) { return 3 * b - 6 * a; }
    function C(a) { return 3 * a; }
    function calc(t, a, b) { return ((A(a, b) * t + B(a, b)) * t + C(a)) * t; }
    function slope(t, a, b) { return 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a); }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var t = x;
      for (var i = 0; i < 8; i++) {
        var d = slope(t, x1, x2);
        if (Math.abs(d) < 1e-6) break;
        t -= (calc(t, x1, x2) - x) / d;
      }
      return calc(t, y1, y2);
    };
  }
  var ease = {
    linear: function (x) { return x; },
    easeOut: bezier(0, 0, 0.58, 1),
    easeInOut: bezier(0.42, 0, 0.58, 1),
    expo: bezier(0.22, 1, 0.36, 1),
    bezier: bezier
  };

  /* ---- DOM builder ------------------------------------------------------ */
  function setStyle(el, style) {
    for (var k in style) {
      if (k.indexOf('--') === 0) el.style.setProperty(k, style[k]);
      else el.style[k] = style[k];
    }
  }
  function append(el, child) {
    if (child == null || child === false || child === true) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(el, c); }); return; }
    el.appendChild(typeof child === 'object' ? child : document.createTextNode(String(child)));
  }
  function h(tag, props) {
    props = props || {};
    var el = document.createElement(tag);
    for (var k in props) {
      var v = props[k];
      if (k === 'children') append(el, v);
      else if (k === 'className') el.className = v;
      else if (k === 'style') setStyle(el, v);
      else if (v !== undefined && v !== false) el.setAttribute(k, v === true ? '' : v);
    }
    return el;
  }

  /* ---- value tween (numbers inside strings, e.g. gradients) -------------- */
  var TOKEN = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|rgba?\([^)]*\)|-?\d*\.?\d+/g;
  function parseColor(tok) {
    if (tok.charAt(0) === '#') {
      var n = tok.slice(1), a = 1;
      var r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
      if (n.length === 8) a = parseInt(n.slice(6, 8), 16) / 255;
      return [r, g, b, a];
    }
    var m = tok.match(/[\d.]+/g).map(Number);
    return [m[0], m[1], m[2], m.length > 3 ? m[3] : 1];
  }
  function isColor(t) { return t.charAt(0) === '#' || t.indexOf('rgb') === 0; }
  function split(str) {
    var toks = str.match(TOKEN) || [], parts = str.split(TOKEN);
    return { toks: toks, parts: parts };
  }
  function mixString(from, to, p) {
    var f = split(from), t = split(to);
    if (f.toks.length !== t.toks.length) return p < 1 ? from : to;
    var out = t.parts[0];
    for (var i = 0; i < t.toks.length; i++) {
      var a = f.toks[i], b = t.toks[i], v;
      if (isColor(b) && isColor(a)) {
        var ca = parseColor(a), cb = parseColor(b), c = [];
        for (var j = 0; j < 4; j++) c.push(ca[j] + (cb[j] - ca[j]) * p);
        v = 'rgba(' + Math.round(c[0]) + ', ' + Math.round(c[1]) + ', ' + Math.round(c[2]) + ', ' + +c[3].toFixed(4) + ')';
      } else {
        var na = parseFloat(a), nb = parseFloat(b);
        v = String(+(na + (nb - na) * p).toFixed(4));
      }
      out += v + t.parts[i + 1];
    }
    return out;
  }
  function tween(el, prop, to, duration, easing) {
    // Resolve the "from" value (inline style first, else computed)
    var from = el.style[prop] || getComputedStyle(el)[prop];
    if (!from || from === 'none' || from === to || !duration) { el.style[prop] = to; return; }
    if (el.__tw && el.__tw[prop]) cancelAnimationFrame(el.__tw[prop]);
    el.__tw = el.__tw || {};
    var fn = easing || ease.easeOut, t0 = performance.now();
    function step(now) {
      var p = Math.min(1, (now - t0) / duration);
      el.style[prop] = p >= 1 ? to : mixString(from, to, fn(p));
      if (p < 1) el.__tw[prop] = requestAnimationFrame(step);
    }
    el.__tw[prop] = requestAnimationFrame(step);
  }

  /* ---- damped spring ------------------------------------------------------ */
  function Spring(value, opts, onUpdate) {
    opts = opts || {};
    var k = opts.stiffness || 100, c = opts.damping || 10, m = opts.mass || 1, rest = opts.restDelta || 0.01;
    var x = value, v = 0, target = value, raf = 0, last = 0;
    function frame(now) {
      var dt = Math.min(0.25, (now - last) / 1000); last = now;
      var steps = Math.max(1, Math.ceil(dt / (1 / 240))), sdt = dt / steps;
      for (var i = 0; i < steps; i++) {
        var a = (-k * (x - target) - c * v) / m;
        v += a * sdt; x += v * sdt;
      }
      onUpdate(x);
      if (Math.abs(v) < rest && Math.abs(x - target) < rest) { x = target; onUpdate(x); raf = 0; return; }
      raf = requestAnimationFrame(frame);
    }
    return {
      set: function (t) { target = t; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
      jump: function (t) { x = target = t; v = 0; onUpdate(x); },
      get: function () { return x; }
    };
  }

  /* ---- idle helper (requestIdleCallback with timeout fallback) ------------- */
  function idle(fn, timeout) {
    if (window.requestIdleCallback) return window.requestIdleCallback(fn, { timeout: timeout || 200 });
    return setTimeout(fn, timeout || 200);
  }

  window.OrwyxLib = { h: h, tween: tween, Spring: Spring, ease: ease, idle: idle };
})();
