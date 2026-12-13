/* ==========================================================================
   FAQ ACCORDION  ·  #faq
   One answer open at a time (separately for the desktop and mobile list).
   Opening colours the card in that question's accent colour; hovering a closed
   card previews the same colour. The open/close slide is a CSS grid-rows
   transition (0fr ↔ 1fr), so only classes and colours are switched here.
   ========================================================================== */
(function () {
  'use strict';

  var faq = document.getElementById('faq');
  if (!faq) return;
  var accentMap = {
    'What types of videos do you edit?':                  '#f472b6',
    "What's your typical turnaround time?":               '#a855f7',
    'How do I send you my footage?':                      '#3b82f6',
    'Can I request changes after delivery?':              '#22d3ee',
    'Do you offer subscriptions or bulk packages?':       '#10b981',
    'Who owns the final files?':                          '#eab308',
    'Can you repurpose my long-form content into shorts?':'#f97316',
    'Do you match my existing editing style?':            '#f43f5e'
  };
  function accent(btn) {
    var s = btn.querySelector('span');
    return s ? (accentMap[s.textContent.trim()] || '#a855f7') : '#a855f7';
  }
  function openItem(btn, panel, ac) {
    panel.classList.add('is-open');
    btn.style.background = 'linear-gradient(155deg,' + ac + '14 0%,#0f0b0a 70%)';
    btn.style.borderColor = ac + '80';
    btn.style.boxShadow = '0 0 0 1px ' + ac + '33,0 20px 50px -16px ' + ac + '66';
    var icon = btn.querySelector('div');
    if (icon) { icon.style.background = ac + '26'; icon.style.color = ac; }
  }
  function closeItem(btn, panel) {
    panel.classList.remove('is-open');
    btn.style.background = '#0f0b0a';
    btn.style.borderColor = 'rgba(255,255,255,0.10)';
    btn.style.boxShadow = 'none';
    var icon = btn.querySelector('div');
    if (icon) { icon.style.background = 'rgba(255,255,255,0.05)'; icon.style.color = 'rgba(255,255,255,0.55)'; }
  }
  faq.querySelectorAll('[data-js~="faq-button"]').forEach(function (btn) {
    var panel = btn.nextElementSibling;
    if (!panel || !panel.matches('[data-js~="faq-panel"]')) return;
    var ac = accent(btn);
    btn.addEventListener('click', function () {
      var isOpen = panel.classList.contains('is-open');
      var section = btn.closest('[data-js~="faq-list"]');
      var scope = section || faq;
      scope.querySelectorAll('[data-js~="faq-button"]').forEach(function (b) {
        var p = b.nextElementSibling;
        if (p && p.matches('[data-js~="faq-panel"]')) closeItem(b, p);
      });
      if (!isOpen) openItem(btn, panel, ac);
    });
    btn.addEventListener('mouseenter', function () {
      if (!panel.classList.contains('is-open')) {
        btn.style.borderColor = ac + '5c';
        btn.style.boxShadow = '0 0 0 1px ' + ac + '1f,0 10px 30px -12px ' + ac + '40';
      }
    });
    btn.addEventListener('mouseleave', function () {
      if (!panel.classList.contains('is-open')) {
        btn.style.borderColor = 'rgba(255,255,255,0.10)';
        btn.style.boxShadow = 'none';
      }
    });
  });
})();
