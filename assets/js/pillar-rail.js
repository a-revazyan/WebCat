/* ==========================================================================
   WebCat Service & AI Pillar Rail (MarkAge360 Layout + Native Scroll & Drag)
   - ZERO unwanted auto-jumping (fully user-controlled!)
   - Native horizontal trackpad/touch scroll + smooth mouse click-and-drag
   - Prev / Next arrow buttons + clickable progress segments synced to scroll
   - Smooth 3D tilt parallax on studio 3D renders / future <video> loops
   ========================================================================== */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rails = Array.prototype.slice.call(document.querySelectorAll("[data-pillar-rail]"));
  if (!rails.length) return;

  rails.forEach(function (railEl) {
    var section = railEl.closest("section") || railEl;
    var viewport = railEl.querySelector(".pillar-rail__viewport");
    var cards = Array.prototype.slice.call(railEl.querySelectorAll(".pillar-card"));
    var segments = Array.prototype.slice.call(railEl.querySelectorAll("[data-pillar-seg]"));
    var prevBtn = section.querySelector("[data-pillar-prev]");
    var nextBtn = section.querySelector("[data-pillar-next]");

    if (!viewport || !cards.length) return;

    cards.forEach(function (card) {
      card.querySelectorAll("img").forEach(function (img) {
        img.setAttribute("draggable", "false");
      });
      card.addEventListener("dragstart", function (e) { e.preventDefault(); });
    });

    function getPitch() {
      if (cards.length < 2) return cards[0].getBoundingClientRect().width + 24;
      return cards[1].offsetLeft - cards[0].offsetLeft;
    }

    function syncActiveFromScroll() {
      var pitch = Math.max(1, getPitch());
      var maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      var idx = Math.round(viewport.scrollLeft / pitch);
      if (maxScroll > 0 && viewport.scrollLeft >= maxScroll - 8) {
        idx = cards.length - 1;
      }
      idx = Math.max(0, Math.min(cards.length - 1, idx));

      cards.forEach(function (card, i) {
        card.classList.toggle("is-active", i === idx);
      });
      segments.forEach(function (seg, i) {
        seg.classList.toggle("is-active", i === idx);
        seg.setAttribute("aria-pressed", i === idx ? "true" : "false");
      });
      if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = viewport.scrollLeft >= maxScroll - 2;
    }

    function scrollToIndex(idx) {
      var clamped = Math.max(0, Math.min(cards.length - 1, idx));
      viewport.scrollTo({
        left: clamped * getPitch(),
        behavior: "smooth"
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        viewport.scrollBy({ left: -getPitch(), behavior: "smooth" });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        viewport.scrollBy({ left: getPitch(), behavior: "smooth" });
      });
    }

    segments.forEach(function (seg, i) {
      seg.addEventListener("click", function () {
        scrollToIndex(i);
      });
    });

    // Smooth mouse click-and-drag scrolling
    var isDown = false;
    var didDrag = false;
    var startX = 0;
    var startScroll = 0;

    viewport.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "touch" || event.button !== 0) return;
      if (event.target.closest("summary, a, button, input")) return;
      isDown = true;
      didDrag = false;
      startX = event.clientX;
      startScroll = viewport.scrollLeft;
      viewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", function (event) {
      if (!isDown) return;
      var dx = event.clientX - startX;
      if (Math.abs(dx) > 5) didDrag = true;
      viewport.scrollLeft = startScroll - dx * 1.15;
    });

    window.addEventListener("pointerup", function () {
      if (!isDown) return;
      isDown = false;
      viewport.classList.remove("is-dragging");
    });

    viewport.addEventListener("click", function (event) {
      if (didDrag) {
        event.preventDefault();
        didDrag = false;
      }
    }, true);

    // Shift + wheel horizontal scrolling (trackpad horizontal swipe works natively)
    viewport.addEventListener("wheel", function (event) {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (event.shiftKey) {
        event.preventDefault();
        viewport.scrollLeft += event.deltaY;
      }
    }, { passive: false });

    // Subtle 3D tilt parallax on studio 3D visual frames
    if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      cards.forEach(function (card) {
        var stage = card.querySelector(".pillar-card__stage");
        var media = stage ? stage.querySelector("img, video") : null;
        if (!stage || !media) return;

        card.addEventListener("pointermove", function (event) {
          var rect = stage.getBoundingClientRect();
          var nx = (event.clientX - rect.left) / rect.width - 0.5;
          var ny = (event.clientY - rect.top) / rect.height - 0.5;
          stage.style.transform =
            "perspective(900px) rotateX(" + (-ny * 6).toFixed(2) + "deg) rotateY(" + (nx * 6).toFixed(2) + "deg)";
          media.style.transform =
            "scale(1.06) translate3d(" + (-nx * 10).toFixed(1) + "px, " + (-ny * 8).toFixed(1) + "px, 0)";
        });

        card.addEventListener("pointerleave", function () {
          stage.style.transform = "";
          media.style.transform = "";
        });
      });
    }

    viewport.addEventListener("scroll", syncActiveFromScroll, { passive: true });
    window.addEventListener("resize", syncActiveFromScroll);
    syncActiveFromScroll();
  });
})();
