/* ==========================================================================
   GLOBAL INC MEDIA SOLUTIONS — main.js
   Core UI behaviour shared by every page:
   preloader, sticky navbar, mobile menu, search popup, scroll progress,
   back-to-top, counters, FAQ accordion, cookie consent, newsletter popup,
   page transitions, footer year.
   Every feature checks that its elements exist, so this single file
   is safe to load on all pages.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 1. PRELOADER ---------- */
  var preloader = document.getElementById("preloader");
  if (preloader) {
    // Hide once everything (images included) has loaded,
    // with a safety timeout in case a resource stalls.
    var hidePreloader = function () {
      preloader.classList.add("done");
    };
    window.addEventListener("load", hidePreloader);
    setTimeout(hidePreloader, 3500);
  }

  /* ---------- 2. STICKY / TRANSPARENT NAVBAR ---------- */
  var header = document.getElementById("header");

  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  }

  /* ---------- 3. SCROLL PROGRESS BAR ---------- */
  var progressBar = document.getElementById("scrollProgress");

  function onScrollProgress() {
    if (!progressBar) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.width = pct + "%";
  }

  /* ---------- 4. BACK TO TOP ---------- */
  var backToTop = document.getElementById("backToTop");

  function onScrollTopBtn() {
    if (!backToTop) return;
    backToTop.classList.toggle("visible", window.scrollY > 500);
  }

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Single scroll listener drives all three behaviours (better performance)
  window.addEventListener(
    "scroll",
    function () {
      onScrollHeader();
      onScrollProgress();
      onScrollTopBtn();
    },
    { passive: true }
  );
  onScrollHeader();
  onScrollProgress();

  /* ---------- 5. MOBILE MENU ---------- */
  var hamburger = document.getElementById("hamburger");
  var nav = document.getElementById("nav");

  function closeMenu() {
    if (!hamburger || !nav) return;
    hamburger.classList.remove("open");
    nav.classList.remove("open");
    document.body.classList.remove("nav-open");
    hamburger.setAttribute("aria-expanded", "false");
  }

  if (hamburger && nav) {
    hamburger.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      hamburger.classList.toggle("open", isOpen);
      document.body.classList.toggle("nav-open", isOpen);
      hamburger.setAttribute("aria-expanded", String(isOpen));
    });

    // Close when a link is chosen or when tapping the scrim
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("click", function (e) {
      if (
        document.body.classList.contains("nav-open") &&
        !nav.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ---------- 6. SEARCH POPUP ---------- */
  var searchBtn = document.getElementById("searchBtn");
  var searchPopup = document.getElementById("searchPopup");
  var searchClose = document.getElementById("searchClose");
  var searchInput = document.getElementById("searchInput");

  function openSearch() {
    if (!searchPopup) return;
    searchPopup.classList.add("open");
    searchPopup.setAttribute("aria-hidden", "false");
    if (searchInput) setTimeout(function () { searchInput.focus(); }, 250);
  }

  function closeSearch() {
    if (!searchPopup) return;
    searchPopup.classList.remove("open");
    searchPopup.setAttribute("aria-hidden", "true");
  }

  if (searchBtn) searchBtn.addEventListener("click", openSearch);
  if (searchClose) searchClose.addEventListener("click", closeSearch);
  if (searchPopup) {
    searchPopup.addEventListener("click", function (e) {
      if (e.target === searchPopup) closeSearch();
    });
  }

  /* ---------- 7. GLOBAL ESCAPE KEY (closes any overlay) ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeSearch();
    closeMenu();
    document.querySelectorAll(".modal.open").forEach(function (m) {
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    });
  });

  /* ---------- 8. ANIMATED COUNTERS ---------- */
  var counters = document.querySelectorAll(".counter");

  function animateCounter(el) {
    var target = parseInt(el.dataset.target, 10) || 0;
    var duration = 1800;
    var start = performance.now();

    function tick(now) {
      var progress = Math.min((now - start) / duration, 1);
      // Ease-out curve so the count slows near the end
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (counters.length && "IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target); // count once only
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (c) { counterObserver.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.dataset.target; });
  }

  /* ---------- 9. FAQ ACCORDION ---------- */
  document.querySelectorAll(".accordion").forEach(function (accordion) {
    accordion.addEventListener("click", function (e) {
      var head = e.target.closest(".accordion__head");
      if (!head) return;

      var item = head.parentElement;
      var body = item.querySelector(".accordion__body");
      var isOpen = item.classList.contains("open");

      // Close siblings so only one item is open at a time
      accordion.querySelectorAll(".accordion__item.open").forEach(function (openItem) {
        openItem.classList.remove("open");
        openItem.querySelector(".accordion__body").style.maxHeight = null;
        openItem.querySelector(".accordion__head").setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("open");
        body.style.maxHeight = body.scrollHeight + "px";
        head.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- 10. COOKIE CONSENT ---------- */
  var cookieBanner = document.getElementById("cookieBanner");

  if (cookieBanner) {
    var consent = null;
    try { consent = localStorage.getItem("gim-cookie-consent"); } catch (e) {}

    if (!consent) {
      setTimeout(function () {
        cookieBanner.classList.add("show");
        cookieBanner.setAttribute("aria-hidden", "false");
      }, 1800);
    }

    function dismissCookies(value) {
      try { localStorage.setItem("gim-cookie-consent", value); } catch (e) {}
      cookieBanner.classList.remove("show");
      cookieBanner.setAttribute("aria-hidden", "true");
    }

    var acceptBtn = document.getElementById("cookieAccept");
    var declineBtn = document.getElementById("cookieDecline");
    if (acceptBtn) acceptBtn.addEventListener("click", function () { dismissCookies("accepted"); });
    if (declineBtn) declineBtn.addEventListener("click", function () { dismissCookies("declined"); });
  }

  /* ---------- 11. NEWSLETTER POPUP ---------- */
  var newsletterModal = document.getElementById("newsletterModal");

  if (newsletterModal) {
    var seen = null;
    try { seen = sessionStorage.getItem("gim-newsletter-seen"); } catch (e) {}

    if (!seen) {
      // Show once per browsing session, after the visitor has settled in
      setTimeout(function () {
        newsletterModal.classList.add("open");
        newsletterModal.setAttribute("aria-hidden", "false");
        try { sessionStorage.setItem("gim-newsletter-seen", "1"); } catch (e) {}
      }, 12000);
    }
  }

  // Generic modal close (any element with [data-close-modal], or backdrop click)
  document.querySelectorAll(".modal").forEach(function (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.closest("[data-close-modal]")) {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
      }
    });
  });

  /* ---------- 12. PAGE TRANSITIONS ---------- */
  // Fade the page out before following internal links for a smooth feel.
  document.addEventListener("click", function (e) {
    var link = e.target.closest("a");
    if (!link) return;

    var href = link.getAttribute("href");
    var isInternalPage =
      href &&
      !href.startsWith("#") &&
      !href.startsWith("http") &&
      !href.startsWith("mailto:") &&
      !href.startsWith("tel:") &&
      link.target !== "_blank";

    if (!isInternalPage) return;

    e.preventDefault();
    document.body.classList.add("page-exit");
    setTimeout(function () {
      window.location.href = href;
    }, 280);
  });

  /* ---------- 13. FOOTER YEAR ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 14. HIGHLIGHT TODAY IN WORKING HOURS (contact page) ---------- */
  var hoursRows = document.querySelectorAll(".hours-table tr[data-day]");
  if (hoursRows.length) {
    var today = new Date().getDay(); // 0 = Sunday
    hoursRows.forEach(function (row) {
      if (parseInt(row.dataset.day, 10) === today) row.classList.add("today");
    });
  }

  /* ---------- 15. ACTIVE NAV LINK (accessibility: aria-current) ---------- */
  // The current page's link already carries the "active" class server-side;
  // this reinforces it with aria-current for assistive tech and guards
  // against a mismatched/missing class on any single page.
  var currentPage = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav__link").forEach(function (link) {
    var linkPage = (link.getAttribute("href") || "").toLowerCase();
    if (linkPage === currentPage || (currentPage === "" && linkPage === "index.html")) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
})();
