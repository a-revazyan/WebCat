/* ==========================================================================
   WebCat Cases Filter (/cases/) — Bento Mosaic + Filtered 2-Column Fallback
   ========================================================================== */
(function () {
  "use strict";

  var buttons = document.querySelectorAll("[data-case-filter]");
  var bento = document.querySelector(".cases-bento");
  var items = document.querySelectorAll("[data-case-directions]");
  if (!buttons.length || !items.length) return;

  function applyFilter(filter) {
    buttons.forEach(function (btn) {
      var active = btn.getAttribute("data-case-filter") === filter;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (bento) {
      bento.classList.toggle("is-filtered", filter !== "all");
    }

    items.forEach(function (item) {
      var dirs = (item.getAttribute("data-case-directions") || "").split(/\s+/);
      var show = filter === "all" || dirs.indexOf(filter) !== -1;
      item.hidden = !show;
    });
  }

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.getAttribute("data-case-filter") || "all");
    });
  });
})();
