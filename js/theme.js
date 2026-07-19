/* ==========================================================================
   GLOBAL INC MEDIA SOLUTIONS — theme.js
   Dark / light theme switcher.
   Loaded WITHOUT `defer` in <head> so the saved theme is applied
   before first paint (prevents a white flash in dark mode).
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_KEY = "gim-theme";

  /* ----- 1. Apply saved (or system-preferred) theme immediately ----- */
  function getPreferredTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      /* localStorage may be unavailable (private mode) — fall through */
    }
    if (saved === "dark" || saved === "light") return saved;

    // Respect operating system preference when nothing is saved
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }

  applyTheme(getPreferredTheme());

  /* ----- 2. Wire up the toggle button once the DOM is ready ----- */
  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.getElementById("themeToggle");
    if (!toggle) return;

    toggle.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme");
      var next = current === "dark" ? "light" : "dark";

      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
        /* ignore storage errors */
      }
    });
  });
})();
