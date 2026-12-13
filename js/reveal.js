/* ==========================================================================
   SCROLL REVEAL
   Any element with data-reveal fades/slides in when it scrolls into view.
     data-from-x / data-from-y (px), data-from-scale   start position
     data-duration (ms)  data-delay (ms)  data-ease (css easing)
     data-offset (px)    how far into the screen it must be before playing;
                         leave it out to play immediately on page load
   ========================================================================== */
(function () {
  'use strict';

  var waiting = [];

  function play(el) {
    var d = el.dataset;
    var from = 'translate(' + (d.fromX || 0) + 'px,' + (d.fromY || 0) + 'px)' +
               (d.fromScale ? ' scale(' + d.fromScale + ')' : '');
    var anim = el.animate(
      [{ opacity: 0, transform: from }, { opacity: 1, transform: 'translate(0,0) scale(1)' }],
      { duration: +d.duration || 600, delay: +d.delay || 0, easing: d.ease || 'ease-out', fill: 'both' }
    );
    anim.finished.then(function () {
      el.style.opacity = '1';
      el.style.transform = 'none';
      anim.cancel();
    }).catch(function () {});
  }

  function check() {
    var vh = window.innerHeight;
    waiting = waiting.filter(function (el) {
      if (vh - el.getBoundingClientRect().top >= +el.dataset.offset) { play(el); return false; }
      return true;
    });
    if (!waiting.length) window.removeEventListener('scroll', onScroll);
  }
  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; check(); });
  }

  [].forEach.call(document.querySelectorAll('[data-reveal]'), function (el) {
    if (el.dataset.offset === undefined) play(el); else waiting.push(el);
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  check();
})();
