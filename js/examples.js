/* ==========================================================================
   EXAMPLES / CASE STUDIES  ·  #beispiele  (white section with project cards)
   - the whole white panel slides over the section above (parallax y)
   - its content fades/scales in while the panel enters and out as it leaves
   - on phones/tablets (< 1024 px) a card "hovers" by itself (data-active)
     once it reaches the middle of the screen
   Hover swaps (logo → website screenshot) are pure CSS in index.css.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.getElementById('beispiele');
  if (!root) return;
  var panel = root.querySelector('[data-js~="examples-panel"]');
  var section = panel && panel.querySelector('section');
  var content = section && section.querySelector('[data-js~="examples-content"]');
  if (!section) return;

  var H = window.innerHeight;                       // height measured once, as the original does
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var map = function (v, a, b, c, d) { return c + (d - c) * clamp((v - a) / (b - a)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function update() {
    if (reduce) return;
    var vh = window.innerHeight;
    var r = section.getBoundingClientRect();
    var enter = clamp((vh - r.top) / vh);           // "start end"  → "start start"
    var leave = clamp((vh - r.bottom) / vh);        // "end end"    → "end start"
    panel.style.transform = 'translateY(' + (-((1 - enter) * H * 0.18) + leave * H * 0.18) + 'px)';
    if (content) {
      content.style.opacity = map(enter, 0, 1, 0.92, 1) * map(leave, 0, 0.7, 1, 0.92);
      var s = Math.min(map(enter, 0.3, 1, 0.99, 1), map(leave, 0, 0.7, 1, 0.99));
      content.style.transform = 'scale(' + s + ')';
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  /* ---- touch devices: activate the card nearest the screen centre -------- */
  if (window.innerWidth < 1024 && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.setAttribute('data-active', 'true'); io.unobserve(e.target); }
      });
    }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
    [].forEach.call(document.querySelectorAll('[data-mockup-card]'), function (el) { io.observe(el); });
  }
})();
