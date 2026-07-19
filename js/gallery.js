/* ==========================================================================
   GLOBAL INC MEDIA SOLUTIONS — gallery.js
   Portfolio/gallery category filtering, shared lightbox with prev/next,
   lazy-load fallback and blog search + category filter.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 1. CATEGORY FILTERING (portfolio & gallery) ---------- */
  var filterBar = document.querySelector(".filter-bar");
  var items = Array.prototype.slice.call(document.querySelectorAll(".portfolio-item"));

  if (filterBar && items.length) {
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter-btn");
      if (!btn) return;

      // Toggle active state on buttons
      filterBar.querySelectorAll(".filter-btn").forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");

      var filter = btn.dataset.filter;

      items.forEach(function (item) {
        var show = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("hide", !show);
      });
    });
  }

  /* ---------- 2. LIGHTBOX ---------- */
  var lightbox = document.getElementById("lightbox");

  if (lightbox && items.length) {
    var lbImg = lightbox.querySelector("img");
    var lbCaption = lightbox.querySelector(".lightbox__caption strong");
    var lbCategory = lightbox.querySelector(".lightbox__caption small");
    var current = 0;

    // Only cycle through the items that are currently visible
    function visibleItems() {
      return items.filter(function (i) { return !i.classList.contains("hide"); });
    }

    function openLightbox(item) {
      var list = visibleItems();
      current = list.indexOf(item);
      renderLightbox(list);
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function renderLightbox(list) {
      var item = list[current];
      if (!item) return;
      var img = item.querySelector("img");
      var title = item.querySelector("h3");
      var cat = item.querySelector("p");

      lbImg.src = img.src;
      lbImg.alt = img.alt;
      if (lbCaption) lbCaption.textContent = title ? title.textContent : "";
      if (lbCategory) lbCategory.textContent = cat ? cat.textContent : "";
    }

    function closeLightbox() {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }

    function step(dir) {
      var list = visibleItems();
      current = (current + dir + list.length) % list.length;
      renderLightbox(list);
    }

    items.forEach(function (item) {
      item.addEventListener("click", function () { openLightbox(item); });
      // Keyboard accessibility
      item.setAttribute("tabindex", "0");
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(item);
        }
      });
    });

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox || e.target.closest(".lightbox__close")) closeLightbox();
      if (e.target.closest(".lightbox__nav--prev")) step(-1);
      if (e.target.closest(".lightbox__nav--next")) step(1);
    });

    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
  }

  /* ---------- 3. LAZY LOADING FALLBACK ----------
     Images use native loading="lazy"; this adds a soft fade-in
     as each image finishes loading. */
  document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
    if (img.complete) return;
    img.style.opacity = "0";
    img.style.transition = "opacity 0.6s ease";
    img.addEventListener("load", function () {
      img.style.opacity = "1";
    });
  });

  /* ---------- 4. BLOG SEARCH & CATEGORY FILTER ---------- */
  var blogSearch = document.getElementById("blogSearch");
  var blogCards = Array.prototype.slice.call(document.querySelectorAll("[data-blog-card]"));
  var catButtons = document.querySelectorAll(".cat-list button");
  var noResults = document.querySelector(".no-results");

  if (blogCards.length) {
    var activeCategory = "all";
    var query = "";

    function applyBlogFilter() {
      var visible = 0;

      blogCards.forEach(function (card) {
        var text = card.textContent.toLowerCase();
        var cat = card.dataset.blogCategory || "";
        var matchQuery = !query || text.indexOf(query) !== -1;
        var matchCat = activeCategory === "all" || cat === activeCategory;
        var show = matchQuery && matchCat;

        card.style.display = show ? "" : "none";
        if (show) visible++;
      });

      if (noResults) noResults.classList.toggle("show", visible === 0);
    }

    if (blogSearch) {
      blogSearch.addEventListener("input", function () {
        query = blogSearch.value.trim().toLowerCase();
        applyBlogFilter();
      });
      // Prevent form submission from reloading the page
      var searchForm = blogSearch.closest("form");
      if (searchForm) {
        searchForm.addEventListener("submit", function (e) {
          e.preventDefault();
          applyBlogFilter();
        });
      }
    }

    catButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        catButtons.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        activeCategory = btn.dataset.category || "all";
        applyBlogFilter();
      });
    });
  }

  /* ---------- 5. BLOG "READ ARTICLE" MODAL ---------- */
  var articleModal = document.getElementById("articleModal");

  if (articleModal && blogCards.length) {
    var artImg = articleModal.querySelector("img");
    var artTitle = articleModal.querySelector("h3");
    var artMeta = articleModal.querySelector(".blog-card__meta");
    var artBody = articleModal.querySelector(".article-body");

    document.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-read-article]");
      if (!trigger) return;
      e.preventDefault();

      var card = trigger.closest("[data-blog-card]");
      if (!card) return;

      var img = card.querySelector("img");
      var title = card.querySelector("h3");
      var meta = card.querySelector(".blog-card__meta");
      var fullText = card.querySelector(".blog-card__full");

      if (artImg && img) { artImg.src = img.src; artImg.alt = img.alt; }
      if (artTitle && title) artTitle.textContent = title.textContent;
      if (artMeta && meta) artMeta.textContent = meta.textContent;
      if (artBody) {
        artBody.innerHTML = fullText
          ? fullText.innerHTML
          : "<p>" + (card.querySelector("p") ? card.querySelector("p").textContent : "") + "</p>";
      }

      articleModal.classList.add("open");
      articleModal.setAttribute("aria-hidden", "false");
    });
  }
})();
