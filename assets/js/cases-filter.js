/* ==========================================================================
   WebCat Cases Filter (/cases/)
   - Supports single-direction and hybrid projects without duplicate cards
   ========================================================================== */
(function () {
  "use strict";

  var buttons = document.querySelectorAll("[data-case-filter]");
  var items = document.querySelectorAll("[data-case-directions]");
  if (!buttons.length || !items.length) return;

  function applyFilter(filter) {
    buttons.forEach(function (btn) {
      var active = btn.getAttribute("data-case-filter") === filter;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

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
