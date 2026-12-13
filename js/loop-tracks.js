/* ==========================================================================
   LOOP TRACKS
   The two endless scrollers (logo strip and testimonial rows) are written in
   the HTML only ONCE. This script builds the repeats that make the CSS
   animation loop seamlessly:

     data-loop-repeat="N"   on a track = show its items N times in total
                            (so the HTML holds one copy, the page shows N)

   After that it adds one hidden duplicate of the whole track (aria-hidden)
   next to the original, which is what lets the animation wrap around.
   To add a logo or a testimonial, edit the HTML once - nothing else.
   ========================================================================== */
(function () {
  'use strict';

  var tracks = document.querySelectorAll('[data-loop-repeat]');

  Array.prototype.forEach.call(tracks, function (track) {
    var times = parseInt(track.getAttribute('data-loop-repeat'), 10) || 1;
    var originals = Array.prototype.slice.call(track.children);

    for (var n = 1; n < times; n++) {
      originals.forEach(function (item) {
        track.appendChild(item.cloneNode(true));
      });
    }

    var twin = track.cloneNode(true);
    twin.setAttribute('aria-hidden', 'true');
    track.parentNode.appendChild(twin);
  });
})();
