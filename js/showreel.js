/* ==========================================================================
   SHOWREEL  ·  #portfolio  ("… and a feast for the eyes")
   - The tablet frame starts tilted back (rotateX 32°) and flattens to 0° as the
     section scrolls from the middle of the screen to the top (desktop only;
     phones, low-power devices and "reduce motion" get a flat frame).
   - The showreel (YouTube, muted, no controls) is only loaded once the frame
     is within 600 px of the viewport, and is restarted seamlessly when it ends.
   ========================================================================== */
(function () {
  'use strict';

  var section = document.getElementById('portfolio');
  if (!section) return;
  var tablet = section.querySelector('[data-js~="showreel-tablet"]');
  var frame = section.querySelector('iframe#orwyx-showreel-yt');
  if (!tablet) return;
  var stage = tablet.closest('[data-js~="showreel-stage"]') || tablet.parentElement;

  /* ---- 1. tilt-to-flat on scroll ----------------------------------------- */
  var SHADOW_FLAT = '0 20px 40px rgba(0,0,0,0.45)';
  var SHADOW_3D = '0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003';

  function reduceEffects() {
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    return mobile || reduce || lowPower;
  }

  function update() {
    if (reduceEffects()) {
      tablet.style.boxShadow = SHADOW_FLAT;
      tablet.style.transform = 'none';
      return;
    }
    var vh = window.innerHeight;
    var top = stage.getBoundingClientRect().top;
    var p = Math.min(1, Math.max(0, (vh / 2 - top) / (vh / 2)));     // 0 at "start center" → 1 at "start start"
    var deg = window.innerWidth <= 768 ? 0 : 32 * (1 - p);
    tablet.style.boxShadow = SHADOW_3D;
    tablet.style.transform = 'rotateX(' + deg + 'deg)';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  /* ---- 2. showreel: lazy load + seamless loop ------------------------------ */
  if (!frame) return;
  var src = frame.getAttribute('src');
  frame.removeAttribute('src');                       // load only when close to the viewport

  function startLoop() {
    new window.YT.Player(frame.id, {
      events: {
        onStateChange: function (e) {
          if (e.data === window.YT.PlayerState.ENDED) { e.target.seekTo(0); e.target.playVideo(); }
        }
      }
    });
  }
  function loadApi() {
    if (window.YT && window.YT.Player) { startLoop(); return; }
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); startLoop(); };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      var s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    }
  }

  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    frame.setAttribute('src', src);
    loadApi();
  }, { rootMargin: '600px 0px' });
  io.observe(stage);
})();
