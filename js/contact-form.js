/* ==========================================================================
   CONTACT FORM  (the "Prefer to leave a message instead?" card)
   - the "I'd prefer a phone call" switch turns on/off when clicked
   - "Send message" opens the visitor's email app with the message filled in,
     addressed to the studio inbox (same behaviour as the contact page)
   ========================================================================== */
(function () {
  'use strict';

  var form = document.querySelector('.contact__form');
  if (!form) return;

  var TO = 'theabidchaudhary@gmail.com';
  var toggleRow = form.querySelector('.contact__form-toggle-row');

  if (toggleRow) {
    toggleRow.setAttribute('role', 'switch');
    toggleRow.setAttribute('aria-checked', 'false');
    toggleRow.setAttribute('tabindex', '0');
    var flip = function () {
      var on = toggleRow.classList.toggle('is-on');
      toggleRow.setAttribute('aria-checked', on ? 'true' : 'false');
    };
    toggleRow.addEventListener('click', flip);
    toggleRow.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    if (f.website && f.website.value) return;                 // spam trap
    if (!form.reportValidity()) return;

    var body = [
      'Name: ' + f.name.value,
      'Email: ' + f.email.value,
      'Video type: ' + (f.websiteType.value || '-'),
      'Prefers a phone call: ' + (toggleRow && toggleRow.classList.contains('is-on') ? 'yes' : 'no'),
      '',
      f.message.value
    ].join('\n');

    window.location.href = 'mailto:' + TO +
      '?subject=' + encodeURIComponent('New project enquiry from ' + f.name.value) +
      '&body=' + encodeURIComponent(body);
  });
})();
