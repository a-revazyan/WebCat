/* ==========================================================================
   WebCat Slide-Over Lead Modal ("Обсудить проект")
   - Opens from any [data-open-lead-modal] trigger across all pages
   - Supports file upload label update, validation, submission states & Escape
   ========================================================================== */
(function () {
  "use strict";

  var modal = document.getElementById("wc-lead-modal");
  var backdrop = document.getElementById("wc-lead-modal-backdrop");
  var closeBtn = document.getElementById("wc-lead-modal-close");
  var triggers = document.querySelectorAll("[data-open-lead-modal]");
  if (!modal || !triggers.length) return;

  var form = modal.querySelector("[data-lead-modal-form]");
  var nameInput = modal.querySelector('input[name="name"]');
  var fileInput = modal.querySelector('input[type="file"]');
  var fileNameEl = modal.querySelector("[data-file-name]");
  var statusBox = modal.querySelector("[data-modal-status]");
  var lastTrigger = null;

  function setOpen(open) {
    modal.setAttribute("aria-hidden", open ? "false" : "true");
    if (backdrop) backdrop.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("is-lead-modal-open", open);

    if (open && nameInput) {
      window.setTimeout(function () {
        nameInput.focus({ preventScroll: true });
      }, 200);
    } else if (!open && lastTrigger) {
      lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    }
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      lastTrigger = trigger;

      // Close mobile menu if open
      var burger = document.getElementById("wc-burger");
      var mobileMenu = document.getElementById("wc-mobile-menu");
      if (burger && mobileMenu && mobileMenu.classList.contains("is-open")) {
        burger.setAttribute("aria-expanded", "false");
        mobileMenu.classList.remove("is-open");
        mobileMenu.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
      }

      // Transfer optional direction metadata if clicked from a thematic page/trigger
      if (form) {
        var dir = trigger.getAttribute("data-lead-direction") || document.documentElement.dataset.direction || "";
        var dirLabel = trigger.getAttribute("data-lead-direction-label") || document.documentElement.dataset.directionLabel || "";
        var dirInput = form.querySelector('input[name="direction"]');
        var dirLabelInput = form.querySelector('input[name="direction_label"]');
        var sourceInput = form.querySelector('input[name="source_page"]');
        if (dirInput) dirInput.value = dir;
        if (dirLabelInput) dirLabelInput.value = dirLabel;
        if (sourceInput) sourceInput.value = window.location.pathname;
      }

      setOpen(true);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      setOpen(false);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal.getAttribute("aria-hidden") === "false") {
      setOpen(false);
    }
  });

  if (fileInput && fileNameEl) {
    fileInput.addEventListener("change", function () {
      if (fileInput.files && fileInput.files.length) {
        fileNameEl.textContent = fileInput.files[0].name;
        fileNameEl.classList.add("has-file");
      } else {
        fileNameEl.textContent = "Ваш файл для нас";
        fileNameEl.classList.remove("has-file");
      }
    });
  }

  if (form) {
    var phoneInput = form.querySelector('input[name="phone"]');
    var emailInput = form.querySelector('input[name="email"]');
    var companyInput = form.querySelector('input[name="company"]');
    var taskInput = form.querySelector('input[name="task"], textarea[name="task"]');

    function setLineError(inputEl, message) {
      if (!inputEl) return;
      var wrap = inputEl.closest(".modal-field");
      var err = wrap ? wrap.querySelector(".modal-field__error") : null;
      if (wrap) wrap.classList.toggle("is-invalid", Boolean(message));
      if (err) err.textContent = message || "";
    }

    [nameInput, phoneInput, emailInput, companyInput, taskInput].forEach(function (el) {
      if (!el) return;
      el.addEventListener("input", function () {
        setLineError(el, "");
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.className = "form-status";
        statusBox.textContent = "";
      }

      var valid = true;
      var firstBad = null;

      if (!nameInput || nameInput.value.trim().length < 2) {
        setLineError(nameInput, "Укажите имя");
        valid = false;
        firstBad = firstBad || nameInput;
      }

      if (!phoneInput || phoneInput.value.trim().length < 5) {
        setLineError(phoneInput, "Укажите номер телефона");
        valid = false;
        firstBad = firstBad || phoneInput;
      }

      if (!valid) {
        if (firstBad) firstBad.focus();
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"]');
      var origLabel = submitBtn ? submitBtn.textContent : "Отправить";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправляем…";
      }

      var formData = new FormData(form);
      var dirLabelVal = String(formData.get("direction_label") || "").trim();
      var sourceVal = String(formData.get("source_page") || window.location.pathname);
      var cfg = window.WEBCAT_CONFIG || {};

      function showOk(msg) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = "form-status form-status--success";
          statusBox.textContent = msg;
        }
        form.reset();
        if (fileNameEl) {
          fileNameEl.textContent = "Ваш файл для нас";
          fileNameEl.classList.remove("has-file");
        }
      }

      function showErr(msg) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = "form-status form-status--error";
          statusBox.textContent = msg;
        }
      }

      if (cfg.formEndpoint) {
        window.fetch(cfg.formEndpoint, {
          method: "POST",
          body: formData
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            showOk("Заявка отправлена. Менеджер свяжется с вами в ближайшее время.");
          })
          .catch(function () {
            showErr("Не удалось отправить заявку. Попробуйте ещё раз или напишите на info@web2cat.ru.");
          });
        return;
      }

      window.setTimeout(function () {
        var taskVal = taskInput ? taskInput.value.toLowerCase() : "";
        if (taskVal.indexOf("ошибка") !== -1) {
          showErr("Демо-проверка ошибки: данные сохранены, попробуйте отправить ещё раз.");
          return;
        }
        var dirInfo = dirLabelVal ? " Направление: «" + dirLabelVal + "»." : "";
        showOk("Заявка принята (демо GitHub Pages)." + dirInfo + " Страница: " + sourceVal + ".");
      }, 420);
    });
  }
})();
