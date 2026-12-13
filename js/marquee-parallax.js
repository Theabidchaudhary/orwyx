/* ==========================================================================
   LOGO-MARQUEE PARALLAX
   The white "Industries we've cut great things for" strip is translated
   vertically as the page scrolls:
     y = -(1 - enter) * H * 0.18  +  leave * H * 0.18
   enter: 0 → 1 while the strip's top travels from viewport bottom to top
   leave: 0 → 1 while the strip's bottom travels from viewport bottom to top
   H is the window height at load. Before the first scroll it rests at -144px.
   ========================================================================== */
(function () {
  'use strict';

  var section = document.getElementById('logo-marquee');
  if (!section) return;

  var wrap = section.parentElement;
  var H = window.innerHeight;
  var y = -144;
  wrap.style.transform = 'translateY(-144px)';

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }

  function update() {
    var r = section.getBoundingClientRect();
    var top = r.top + window.scrollY - y;            // un-transformed document position
    var bottom = top + r.height;
    var vh = window.innerHeight;
    var enter = clamp01((window.scrollY - (top - vh)) / vh);
    var leave = clamp01((window.scrollY - (bottom - vh)) / vh);
    y = -((1 - enter) * H * 0.18) + leave * H * 0.18;
    wrap.style.transform = 'translateY(' + Math.round(y * 100) / 100 + 'px)';
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();
