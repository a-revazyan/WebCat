/* ==========================================================================
   WebCat Cases Showcase Interactions:
   1. Homepage Horizontal Portfolio Slider — native trackpad scroll + smooth
      mouse drag (no ghost link/img drag!) + prev/next arrows + 3D tilt
   2. /cases/ Bento Tile Subtle 3D Tilt on Mouse Move
   ========================================================================== */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Homepage & Subpage Horizontal Work Sliders */
  document.querySelectorAll("[data-work-slider]").forEach(function (slider) {
    var viewport = slider.querySelector(".work-slider__viewport");
    var track = slider.querySelector(".work-slider__track");
    var cards = Array.prototype.slice.call(slider.querySelectorAll(".work-card"));
    var prevBtn = slider.querySelector("[data-work-prev]");
    var nextBtn = slider.querySelector("[data-work-next]");

    if (!viewport || !track || !cards.length) return;

    // Prevent native ghost-drag on links & images so mouse dragging always works
    cards.forEach(function (card) {
      card.setAttribute("draggable", "false");
      card.querySelectorAll("img").forEach(function (img) {
        img.setAttribute("draggable", "false");
      });
    });

    function getCardPitch() {
      if (cards.length < 2) return cards[0].getBoundingClientRect().width + 24;
      return cards[1].offsetLeft - cards[0].offsetLeft;
    }

    function updateArrowState() {
      var maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = viewport.scrollLeft >= maxScroll - 2;
    }

    function updatePerspective() {
      updateArrowState();
      if (reducedMotion) return;
      var vpRect = viewport.getBoundingClientRect();
      var vpCenter = vpRect.left + vpRect.width / 2;
      cards.forEach(function (card) {
        var r = card.getBoundingClientRect();
        var norm = Math.max(-1, Math.min(1, (r.left + r.width / 2 - vpCenter) / (vpRect.width * 0.75)));
        var rotY = -norm * 4.5;
        var scale = 1 - Math.abs(norm) * 0.02;
        card.style.transform =
          "perspective(1200px) rotateY(" + rotY.toFixed(2) + "deg) scale(" + scale.toFixed(4) + ")";
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        viewport.scrollBy({ left: -getCardPitch(), behavior: "smooth" });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        viewport.scrollBy({ left: getCardPitch(), behavior: "smooth" });
      });
    }

    // Smooth click-and-drag scrolling with mouse
    var isDown = false;
    var didDrag = false;
    var startX = 0;
    var startScrollLeft = 0;

    viewport.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "touch") return; // Let touch scroll natively
      if (event.button !== 0) return;
      isDown = true;
      didDrag = false;
      startX = event.clientX;
      startScrollLeft = viewport.scrollLeft;
      viewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", function (event) {
      if (!isDown) return;
      var dx = event.clientX - startX;
      if (Math.abs(dx) > 5) didDrag = true;
      viewport.scrollLeft = startScrollLeft - dx * 1.15;
    });

    window.addEventListener("pointerup", function () {
      if (!isDown) return;
      isDown = false;
      viewport.classList.remove("is-dragging");
    });

    // Prevent click navigation immediately after dragging
    cards.forEach(function (card) {
      card.addEventListener("click", function (event) {
        if (didDrag) {
          event.preventDefault();
          didDrag = false;
        }
      });
      card.addEventListener("dragstart", function (event) {
        event.preventDefault();
      });
    });

    // Mouse wheel support: vertical wheel scrolls horizontally when slider has room & Shift held,
    // or native trackpad horizontal scroll works automatically
    viewport.addEventListener("wheel", function (event) {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // native horizontal swipe
      if (event.shiftKey) {
        event.preventDefault();
        viewport.scrollLeft += event.deltaY;
      }
    }, { passive: false });

    viewport.addEventListener("scroll", updatePerspective, { passive: true });
    window.addEventListener("resize", updatePerspective);
    updatePerspective();
  });

  /* 2. /cases/ Bento Tile Subtle 3D Tilt */
  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".bento-tile").forEach(function (tile) {
      tile.addEventListener("pointermove", function (event) {
        var rect = tile.getBoundingClientRect();
        var nx = (event.clientX - rect.left) / rect.width - 0.5;
        var ny = (event.clientY - rect.top) / rect.height - 0.5;
        tile.style.transform =
          "perspective(1100px) rotateX(" + (-ny * 4.5).toFixed(2) + "deg) rotateY(" + (nx * 4.5).toFixed(2) + "deg) translateY(-4px)";
      });
      tile.addEventListener("pointerleave", function () {
        tile.style.transform = "";
      });
    });
  }
})();
