/* ==========================================================================
   USE CASES  ·  #anwendungen  (four big feature cards)
   - the picture inside each card drifts slowly while you scroll past
     (parallax: -8% → +8% of its own height)
   - hovering a card lifts it 4 px and lights its edge in the card's accent
     colour (the glow/zoom effects themselves are pure CSS in index.css)
   Card entrance animations are handled by reveal.js.
   ========================================================================== */
(function () {
  'use strict';

  var section = document.getElementById('anwendungen');
  if (!section) return;

  var ACCENTS = ['#3b82f6', '#a855f7', '#10b981', '#f97316'];
  var EXPO = 'cubic-bezier(0.22, 1, 0.36, 1)';
  var SHADOW_IDLE = '0 0 0 1px rgba(255,255,255,0.04), 0 24px 60px rgba(0,0,0,0.5)';

  var cards = [].slice.call(section.querySelectorAll('[data-js~="use-cases-card"]')).map(function (card, i) {
    return { card: card, wrap: card.parentElement, drift: card.querySelector('[data-js~="use-cases-drift"]'), accent: ACCENTS[i], lift: null };
  });

  /* ---- hover: lift + accent edge ----------------------------------------- */
  cards.forEach(function (c) {
    function lift(to) {
      var from = getComputedStyle(c.card).transform;
      if (c.lift) c.lift.cancel();
      c.lift = c.card.animate([{ transform: from === 'none' ? 'translateY(0px)' : from }, { transform: 'translateY(' + to + 'px)' }],
        { duration: 900, easing: EXPO, fill: 'forwards' });
    }
    c.card.addEventListener('mouseenter', function () {
      c.card.style.boxShadow = '0 0 0 1px ' + c.accent + '33, 0 30px 70px -10px ' + c.accent + '30, 0 24px 60px rgba(0,0,0,0.5)';
      lift(-4);
    });
    c.card.addEventListener('mouseleave', function () {
      c.card.style.boxShadow = SHADOW_IDLE;
      lift(0);
    });
  });

  /* ---- scroll parallax of the picture ------------------------------------ */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update() {
    var vh = window.innerHeight;
    cards.forEach(function (c) {
      if (!c.drift || reduce) return;
      var r = c.wrap.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));   // 0 when it enters, 1 when it leaves
      c.drift.style.transform = 'translateY(' + (-8 + 16 * p) + '%)';
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
