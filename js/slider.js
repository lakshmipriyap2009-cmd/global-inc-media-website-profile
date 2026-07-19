/* ==========================================================================
   GLOBAL INC MEDIA SOLUTIONS — slider.js
   Reusable slider used for testimonials (and any element with .slider).
   Features: arrows, dots, autoplay, pause on hover, swipe on touch.
   ========================================================================== */

(function () {
  "use strict";

  var AUTOPLAY_DELAY = 6000;

  document.querySelectorAll(".slider").forEach(function (slider) {
    var track = slider.querySelector(".slider__track");
    var slides = slider.querySelectorAll(".slide");
    var dotsWrap = slider.querySelector(".slider__dots");
    var prevBtn = slider.querySelector('[data-slide="prev"]');
    var nextBtn = slider.querySelector('[data-slide="next"]');

    if (!track || slides.length === 0) return;

    var index = 0;
    var timer = null;

    /* ----- Build dot indicators ----- */
    var dots = [];
    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.className = "slider__dot" + (i === 0 ? " active" : "");
        dot.setAttribute("aria-label", "Go to slide " + (i + 1));
        dot.addEventListener("click", function () { goTo(i); });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    /* ----- Core navigation ----- */
    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach(function (dot, d) {
        dot.classList.toggle("active", d === index);
      });
      restartAutoplay();
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    if (nextBtn) nextBtn.addEventListener("click", next);
    if (prevBtn) prevBtn.addEventListener("click", prev);

    /* ----- Autoplay (paused while hovered) ----- */
    function restartAutoplay() {
      clearInterval(timer);
      timer = setInterval(next, AUTOPLAY_DELAY);
    }

    slider.addEventListener("mouseenter", function () { clearInterval(timer); });
    slider.addEventListener("mouseleave", restartAutoplay);
    restartAutoplay();

    /* ----- Touch swipe support ----- */
    var touchStartX = 0;

    slider.addEventListener(
      "touchstart",
      function (e) { touchStartX = e.changedTouches[0].clientX; },
      { passive: true }
    );

    slider.addEventListener(
      "touchend",
      function (e) {
        var diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 50) {
          if (diff < 0) next();
          else prev();
        }
      },
      { passive: true }
    );

    /* ----- Keyboard support when slider is focused ----- */
    slider.setAttribute("tabindex", "0");
    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    });
  });
})();
