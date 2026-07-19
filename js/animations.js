/* ==========================================================================
   GLOBAL INC MEDIA SOLUTIONS — animations.js
   Scroll-reveal (IntersectionObserver) only. Custom cursor, typing effect,
   parallax and button ripple were removed as part of the corporate
   design refresh — kept animation is limited to fade/scale entrances.
   ========================================================================== */

(function () {
  "use strict";

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- SCROLL REVEAL ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");

  if (revealEls.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      // Show everything immediately when animation isn't wanted/supported
      revealEls.forEach(function (el) { el.classList.add("revealed"); });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            var el = entry.target;
            var delay = parseInt(el.dataset.delay, 10) || 0;

            setTimeout(function () { el.classList.add("revealed"); }, delay);
            observer.unobserve(el); // animate once
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
      );

      revealEls.forEach(function (el) { revealObserver.observe(el); });
    }
  }
})();
