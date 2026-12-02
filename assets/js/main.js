/* ==========================================================================
   WebCat Core Interactions: Preloader, Mobile Menu, Cookie Notice
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Lightweight CSS Preloader (runs once per session, skipped on reduced-motion) */
  var preloader = document.getElementById("wc-preloader");
  var percentEl = document.getElementById("wc-preloader-percent");
  var fillEl = document.getElementById("wc-preloader-fill");
  var LOADER_KEY = "webcat:loader-seen:v3";
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add("is-hidden");
    preloader.setAttribute("aria-hidden", "true");
    try {
      window.sessionStorage.setItem(LOADER_KEY, "1");
    } catch (e) {}
  }

  if (preloader) {
    var alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(LOADER_KEY) === "1";
    } catch (e) {}

    if (alreadySeen || reducedMotion) {
      document.documentElement.classList.add("wc-returning");
      hidePreloader();
    } else {
      var progress = 0;
      var done = false;
      var timer = window.setInterval(function () {
        if (done) return;
        progress = Math.min(92, progress + Math.floor(14 + Math.random() * 18));
        if (percentEl) percentEl.textContent = progress + "%";
        if (fillEl) fillEl.style.width = progress + "%";
      }, 90);

      function finishLoader() {
        if (done) return;
        done = true;
        window.clearInterval(timer);
        if (percentEl) percentEl.textContent = "100%";
        if (fillEl) fillEl.style.width = "100%";
        window.setTimeout(hidePreloader, 180);
      }

      if (document.readyState === "complete") {
        window.setTimeout(finishLoader, 240);
      } else {
        window.addEventListener("load", function () {
          window.setTimeout(finishLoader, 160);
        }, { once: true });
      }
      // Safety cap so preloader never blocks content
      window.setTimeout(finishLoader, 1400);
    }
  }

  /* 2. Mobile Menu Drawer */
  var burger = document.getElementById("wc-burger");
  var mobileMenu = document.getElementById("wc-mobile-menu");

  function setMenuOpen(open) {
    if (!burger || !mobileMenu) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      var isOpen = burger.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        burger.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1120 && burger.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
      }
    });
  }

  /* 3. Cookie Notice */
  var cookieNotice = document.getElementById("wc-cookie-notice");
  var cookieBtn = document.getElementById("wc-cookie-accept");
  var COOKIE_KEY = "webcat:cookie-accepted:v1";

  if (cookieNotice && cookieBtn) {
    var accepted = false;
    try {
      accepted = window.localStorage.getItem(COOKIE_KEY) === "1";
    } catch (e) {}

    if (!accepted) {
      cookieNotice.hidden = false;
    }

    cookieBtn.addEventListener("click", function () {
      try {
        window.localStorage.setItem(COOKIE_KEY, "1");
      } catch (e) {}
      cookieNotice.hidden = true;
    });
  }

  /* 4. Focus lead form when jumping via #contact-form CTA */
  document.querySelectorAll('a[href="#contact-form"]').forEach(function (anchor) {
    anchor.addEventListener("click", function () {
      window.setTimeout(function () {
        var nameInput = document.querySelector('#contact-form input[name="name"]');
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 360);
    });
  });
})();
