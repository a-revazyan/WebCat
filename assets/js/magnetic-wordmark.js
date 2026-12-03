/* ==========================================================================
   WebCat Magnetic Display Wordmark ("WEB CAT STUDIO")
   - Starts 100% assembled on load
   - 1 second after load, the 4 chamfered segments of E (top & bottom bars),
     C (left stem), and U (bottom bar) slide smoothly outward into the
     deconstructed state
   - Moving the cursor near any detached piece (or dragging it with the mouse)
     magnetically pulls and snaps it back into its exact socket
   ========================================================================== */
(function () {
  "use strict";

  var svg = document.getElementById("wc-wordmark");
  if (!svg) return;

  var parts = Array.prototype.slice.call(svg.querySelectorAll("[data-mag-part]"));
  if (!parts.length) return;

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  var items = parts.map(function (el) {
    return {
      el: el,
      openX: parseFloat(el.getAttribute("data-open-x")) || 0,
      openY: parseFloat(el.getAttribute("data-open-y")) || 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      snapped: false,
      dragging: false
    };
  });

  var splitActive = false;
  var pointer = { active: false, x: 0, y: 0 };
  var activeDrag = null;
  var dragStart = { px: 0, py: 0, ix: 0, iy: 0 };
  var rafId = null;

  function toSvgPoint(clientX, clientY) {
    var rect = svg.getBoundingClientRect();
    var vb = svg.viewBox.baseVal;
    return {
      x: ((clientX - rect.left) / rect.width) * vb.width,
      y: ((clientY - rect.top) / rect.height) * vb.height
    };
  }

  // Trigger split-apart exactly 1s after load (or 1s after preloader hides)
  function scheduleSplit() {
    window.setTimeout(function () {
      splitActive = true;
      startLoop();
    }, 1000);
  }

  var preloader = document.getElementById("wc-preloader");
  if (!preloader || document.documentElement.classList.contains("wc-returning")) {
    scheduleSplit();
  } else {
    window.setTimeout(scheduleSplit, 600);
  }

  // Pointer proximity magnetic attraction across the wordmark
  svg.addEventListener("pointermove", function (event) {
    var pt = toSvgPoint(event.clientX, event.clientY);
    pointer.active = true;
    pointer.x = pt.x;
    pointer.y = pt.y;

    if (activeDrag) {
      var nx = dragStart.ix + (pt.x - dragStart.px);
      var ny = dragStart.iy + (pt.y - dragStart.py);
      // Constrain along the piece's natural mechanical axis with subtle play
      if (Math.abs(activeDrag.openX) > 0) {
        activeDrag.x = Math.max(activeDrag.openX * 1.4, Math.min(8, nx));
        activeDrag.y = Math.max(-10, Math.min(10, ny * 0.3));
      } else {
        var minY = Math.min(0, activeDrag.openY * 1.4);
        var maxY = Math.max(0, activeDrag.openY * 1.4);
        activeDrag.y = Math.max(minY, Math.min(maxY, ny));
        activeDrag.x = Math.max(-10, Math.min(10, nx * 0.3));
      }
      if (Math.hypot(activeDrag.x, activeDrag.y) < 12) {
        activeDrag.snapped = true;
        activeDrag.dragging = false;
        activeDrag = null;
      }
    }
    startLoop();
  });

  svg.addEventListener("pointerleave", function () {
    pointer.active = false;
    if (activeDrag) {
      activeDrag.dragging = false;
      activeDrag = null;
    }
  });

  // Direct grab-and-drag magnetic pull on each detached bar
  items.forEach(function (item) {
    item.el.addEventListener("pointerdown", function (event) {
      if (!splitActive) return;
      var pt = toSvgPoint(event.clientX, event.clientY);
      activeDrag = item;
      item.dragging = true;
      item.snapped = false;
      dragStart = { px: pt.x, py: pt.y, ix: item.x, iy: item.y };
      if (item.el.setPointerCapture) {
        try { item.el.setPointerCapture(event.pointerId); } catch (e) {}
      }
      startLoop();
    });
  });

  window.addEventListener("pointerup", function () {
    if (activeDrag) {
      if (Math.hypot(activeDrag.x, activeDrag.y) < 16) {
        activeDrag.snapped = true;
      }
      activeDrag.dragging = false;
      activeDrag = null;
      startLoop();
    }
  });

  // Click anywhere on wordmark to snap all back (or release again if already assembled)
  svg.addEventListener("click", function (event) {
    if (!splitActive || event.target.closest("[data-mag-part]")) return;
    var allSnapped = items.every(function (i) { return i.snapped; });
    items.forEach(function (i) { i.snapped = !allSnapped; });
    startLoop();
  });

  function step() {
    var moving = false;

    items.forEach(function (item) {
      if (item.dragging) {
        item.el.setAttribute("transform", "translate(" + item.x.toFixed(2) + " " + item.y.toFixed(2) + ")");
        moving = true;
        return;
      }

      var targetX = splitActive && !item.snapped ? item.openX : 0;
      var targetY = splitActive && !item.snapped ? item.openY : 0;

      // Magnetic cursor pull toward assembled socket (0, 0)
      if (pointer.active && splitActive && !item.snapped) {
        var cx = parseFloat(item.el.getAttribute("data-cx")) || 0;
        var cy = parseFloat(item.el.getAttribute("data-cy")) || 0;
        var dist = Math.hypot(pointer.x - (cx + item.x), pointer.y - (cy + item.y));
        var radius = 175;
        if (dist < radius) {
          var pull = 1 - dist / radius;
          var ease = pull * pull;
          targetX = targetX * (1 - ease);
          targetY = targetY * (1 - ease);
          if (dist < 62) {
            item.snapped = true;
          }
        }
      }

      var stiffness = 0.12;
      var damping = 0.76;
      item.vx = (item.vx + (targetX - item.x) * stiffness) * damping;
      item.vy = (item.vy + (targetY - item.y) * stiffness) * damping;
      item.x += item.vx;
      item.y += item.vy;

      if (
        Math.abs(targetX - item.x) > 0.08 ||
        Math.abs(targetY - item.y) > 0.08 ||
        Math.abs(item.vx) > 0.05 ||
        Math.abs(item.vy) > 0.05
      ) {
        moving = true;
      } else {
        item.x = targetX;
        item.y = targetY;
      }

      item.el.setAttribute("transform", "translate(" + item.x.toFixed(2) + " " + item.y.toFixed(2) + ")");
    });

    if (moving || pointer.active) {
      rafId = window.requestAnimationFrame(step);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (!rafId) rafId = window.requestAnimationFrame(step);
  }
})();
