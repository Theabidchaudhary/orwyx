/* ==========================================================================
   LINKS & BUTTONS
   - any button with  data-href="contact.html"  opens that page when clicked
     (edit the data-href in index.html to change where a button goes)
   - a #section address in the URL (e.g. /#preis) scrolls smoothly to it
   ========================================================================== */
(function () {
  'use strict';

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-href]');
    if (!el) return;
    e.preventDefault();
    var href = el.getAttribute('data-href');
    if (e.ctrlKey || e.metaKey) window.open(href, '_blank');
    else window.location.href = href;
  });

  if (location.hash) {
    var id = location.hash.slice(1), tries = 0;
    var iv = setInterval(function () {
      var el = document.getElementById(id);
      if (el || ++tries > 40) {
        clearInterval(iv);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }
})();
