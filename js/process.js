/* ==========================================================================
   PROCESS  ·  scroll animation for "Here's how it works, in 4 steps"
   ONE shared script for index.html, services.html and work.html (quote button).
   Draws the line as you scroll, lights up each card, fills the mobile line.
   Styles: css/sections/04-process.css
   ========================================================================== */
(function () {
  "use strict";

  var spring = { val: 0, vel: 0, target: 0, rafId: null, lastTime: null };
  var SK = 70, SD = 22, SM = 0.7;

  function stepSpring(dt) {
    var force = -SK * (spring.val - spring.target) - SD * spring.vel;
    spring.vel += (force / SM) * dt;
    spring.val += spring.vel * dt;
    spring.val = Math.max(0, Math.min(1, spring.val));
  }

  function getScrollProgress(el) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    return Math.max(0, Math.min(1, (-r.top + vh * 0.8) / (r.height + vh * 0.3)));
  }

  function transformN(sp) {
    return sp <= 0.7 ? sp * (0.8 / 0.7) : 0.8 + (sp - 0.7) / 0.3 * 0.2;
  }

  function initPaths() {
    var path = document.querySelector(".proc-path-main");
    var proc = document.querySelector(".proc");
    if (!path || !proc) return;
    var len = path.getTotalLength ? path.getTotalLength() : 1800;
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;

    function tick(now) {
      if (spring.lastTime === null) spring.lastTime = now;
      var dt = Math.min((now - spring.lastTime) / 1000, 0.05);
      spring.lastTime = now;
      stepSpring(dt);
      path.style.strokeDashoffset = len * (1 - spring.val);
      var settled = Math.abs(spring.val - spring.target) < 0.0005 && Math.abs(spring.vel) < 0.0005;
      spring.rafId = settled ? null : requestAnimationFrame(tick);
    }

    function onScroll() {
      spring.target = transformN(getScrollProgress(proc));
      if (spring.rafId === null) { spring.lastTime = null; spring.rafId = requestAnimationFrame(tick); }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initDesktop() {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".proc-desktop .proc-card"));
    if (!cards.length) return;
    var thresholds = [0, 0.28, 0.55, 0.80];
    cards[0].classList.add("visible");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          cards.forEach(function (c, i) { if (i === 0) return; setTimeout(function () { c.classList.add("visible"); }, i * 200); });
          io.disconnect();
        }
      }, { threshold: 0.05 });
      var proc = document.querySelector(".proc");
      if (proc) io.observe(proc);
    }
    function updateActive() {
      cards.forEach(function (c, i) { c.classList.toggle("active", spring.val >= thresholds[i]); });
      requestAnimationFrame(updateActive);
    }
    requestAnimationFrame(updateActive);
  }

  function initMobile() {
    var mCards = Array.prototype.slice.call(document.querySelectorAll(".proc-mcard"));
    var vfill = document.querySelector(".proc-vfill");
    if (!mCards.length) return;
    var thresholds = [0, 0.28, 0.55, 0.80];
    if ("IntersectionObserver" in window) {
      var mio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); mio.unobserve(e.target); } });
      }, { threshold: 0.15 });
      mCards.forEach(function (c) { mio.observe(c); });
    } else {
      mCards.forEach(function (c) { c.classList.add("visible"); });
    }
    function onScroll() {
      var proc = document.querySelector(".proc");
      if (!proc) return;
      var progress = getScrollProgress(proc);
      mCards.forEach(function (c, i) { c.classList.toggle("active", spring.val >= thresholds[i]); });
      if (vfill) vfill.style.clipPath = "inset(0 0 " + Math.max(0, (1 - progress) * 100).toFixed(1) + "% 0)";
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initProcCta() {
    var btn = document.querySelector(".proc-cta-btn");
    if (!btn) return;
    var sweep = btn.querySelector(".proc-cta-sweep");
    if (!sweep) return;
    btn.addEventListener("mouseenter", function () {
      sweep.style.transition = "transform 0.8s ease-out";
      sweep.style.transform = "skewX(-20deg) translateX(320%)";
    });
    btn.addEventListener("mouseleave", function () {
      sweep.style.transition = "none";
      sweep.style.transform = "skewX(-20deg) translateX(0%)";
      setTimeout(function () { sweep.style.transition = ""; }, 50);
    });
  }

  function init() { initPaths(); initDesktop(); initMobile(); initProcCta(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
