/* ==========================================================================
   WebCat Case Sphere Cursor
   - On hover over any case card/tile ([data-sphere]), cursor becomes a
     colored dot + industry/sphere name in WebCat's Onest font
   ========================================================================== */
(function () {
  "use strict";

  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!finePointer) return;

  var targets = document.querySelectorAll("[data-sphere]");
  if (!targets.length) return;

  var cursor = document.createElement("div");
  cursor.className = "sphere-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = '<span class="sphere-cursor__dot"></span><span class="sphere-cursor__label"></span>';
  document.body.appendChild(cursor);

  var dotEl = cursor.querySelector(".sphere-cursor__dot");
  var labelEl = cursor.querySelector(".sphere-cursor__label");

  var x = -200;
  var y = -200;
  var tx = -200;
  var ty = -200;
  var visible = false;
  var rafId = null;

  function render() {
    x += (tx - x) * 0.24;
    y += (ty - y) * 0.24;
    var scale = visible ? 1 : 0.82;
    cursor.style.transform = "translate3d(" + (x + 14).toFixed(1) + "px, " + (y + 14).toFixed(1) + "px, 0) scale(" + scale + ")";

    if (visible || Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) {
      rafId = window.requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  function ensureLoop() {
    if (!rafId) rafId = window.requestAnimationFrame(render);
  }

  targets.forEach(function (el) {
    el.addEventListener("pointerenter", function (event) {
      var label = el.getAttribute("data-sphere") || "";
      var color = el.getAttribute("data-sphere-color") || "#1758FF";
      if (labelEl) labelEl.textContent = label;
      if (dotEl) dotEl.style.background = color;
      tx = event.clientX;
      ty = event.clientY;
      if (!visible) {
        x = tx;
        y = ty;
      }
      visible = true;
      cursor.classList.add("is-visible");
      ensureLoop();
    });

    el.addEventListener("pointermove", function (event) {
      tx = event.clientX;
      ty = event.clientY;
      ensureLoop();
    });

    el.addEventListener("pointerleave", function () {
      visible = false;
      cursor.classList.remove("is-visible");
    });
  });
})();
