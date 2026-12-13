/* ==========================================================================
   SITE CHROME  ·  header + footer
   The header and footer are shared by every page. Their markup lives in
   js/layout.js and is dropped into the placeholders on this page:
     <div id="orwyx-header"></div>   <div id="orwyx-footer"></div>
   Also provides the mobile hamburger menu used by the header's inline onclick.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- 1. Inject header / footer ---------------------------------------- */
  function inject(id, part) {
    var el = document.getElementById(id);
    if (el && window.ORWYX_LAYOUT) el.outerHTML = window.ORWYX_LAYOUT[part];
  }
  inject('orwyx-header', 'header');
  inject('orwyx-footer', 'footer');

  /* ---- 2. Mobile hamburger menu (called from the header in layout.js) --------------- */
  window.orwyxToggleMenu = function () {
    var menu = document.getElementById('orwyx-mobile-menu');
    var btn = document.getElementById('orwyx-hamburger');
    if (!menu || !btn) return;
    var lines = btn.querySelectorAll('.ham-line');
    var isOpen = menu.getAttribute('data-open') === '1';

    if (isOpen) {
      // hamburger icon back to normal straight away
      lines[0].style.transform = '';
      lines[1].style.opacity = '1';
      lines[2].style.transform = '';
      document.body.style.overflow = '';
      // play the item exit animations first (≈0.44 s), then collapse the panel
      menu.classList.add('menu-closing');
      setTimeout(function () {
        menu.classList.remove('menu-closing');
        menu.style.willChange = 'clip-path';
        menu.style.clipPath = 'inset(0 0 100% 0 round 50px)';
        menu.style.pointerEvents = 'none';
        menu.setAttribute('data-open', '0');
        setTimeout(function () { menu.style.willChange = ''; }, 600);
      }, 450);
    } else {
      menu.style.willChange = 'clip-path';
      void menu.offsetHeight;                              // restart item animations cleanly
      menu.style.clipPath = 'inset(0 0 0% 0 round 50px)';
      menu.style.pointerEvents = 'auto';
      menu.setAttribute('data-open', '1');
      document.body.style.overflow = 'hidden';
      lines[0].style.transform = 'translateY(7px) rotate(45deg)';
      lines[1].style.opacity = '0';
      lines[2].style.transform = 'translateY(-7px) rotate(-45deg)';
      setTimeout(function () { menu.style.willChange = ''; }, 1300);
    }
  };
})();
