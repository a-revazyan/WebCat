/* ==========================================================================
   WebCat Unified Lead Form
   - Minimal fields: name, contact (phone / Telegram / e-mail), task
   - Hidden metadata: direction (on thematic pages), source_page
   - States: validation, submitting, success, error (preserving input)
   - Ready for Bitrix endpoint + Altcha slot via window.WEBCAT_CONFIG
   ========================================================================== */
(function () {
  "use strict";

  var forms = document.querySelectorAll("[data-lead-form]");
  if (!forms.length) return;

  function setFieldError(fieldWrap, message) {
    if (!fieldWrap) return;
    var input = fieldWrap.querySelector("input, textarea");
    var err = fieldWrap.querySelector(".field__error");
    var invalid = Boolean(message);
    fieldWrap.classList.toggle("is-invalid", invalid);
    if (input) input.setAttribute("aria-invalid", invalid ? "true" : "false");
    if (err) err.textContent = message || "";
  }

  function validateForm(form) {
    var firstInvalid = null;
    var nameWrap = form.querySelector('[data-field="name"]');
    var contactWrap = form.querySelector('[data-field="contact"]');
    var taskWrap = form.querySelector('[data-field="task"]');

    var nameVal = nameWrap ? nameWrap.querySelector("input").value.trim() : "";
    var contactVal = contactWrap ? contactWrap.querySelector("input").value.trim() : "";
    var taskVal = taskWrap ? taskWrap.querySelector("textarea").value.trim() : "";

    if (nameVal.length < 2) {
      setFieldError(nameWrap, "Укажите, как к вам обращаться");
      firstInvalid = firstInvalid || nameWrap.querySelector("input");
    } else {
      setFieldError(nameWrap, "");
    }

    if (contactVal.length < 4) {
      setFieldError(contactWrap, "Укажите телефон, Telegram или e-mail для ответа");
      firstInvalid = firstInvalid || contactWrap.querySelector("input");
    } else {
      setFieldError(contactWrap, "");
    }

    if (taskVal.length < 5) {
      setFieldError(taskWrap, "Коротко опишите задачу (хотя бы в одном предложении)");
      firstInvalid = firstInvalid || taskWrap.querySelector("textarea");
    } else {
      setFieldError(taskWrap, "");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  forms.forEach(function (form) {
    var sourceInput = form.querySelector('input[name="source_page"]');
    if (sourceInput) {
      sourceInput.value = window.location.pathname;
    }

    form.querySelectorAll(".field input, .field textarea").forEach(function (control) {
      control.addEventListener("input", function () {
        setFieldError(control.closest(".field"), "");
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var statusBox = form.querySelector("[data-form-status]");
      var submitBtn = form.querySelector('button[type="submit"]');
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.className = "form-status";
        statusBox.textContent = "";
      }

      if (!validateForm(form)) return;

      var formData = new FormData(form);
      var payload = {
        name: String(formData.get("name") || "").trim(),
        contact: String(formData.get("contact") || "").trim(),
        task: String(formData.get("task") || "").trim(),
        direction: String(formData.get("direction") || "").trim(),
        direction_label: String(formData.get("direction_label") || "").trim(),
        source_page: String(formData.get("source_page") || window.location.pathname)
      };

      var originalBtnText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправляем…";
      }

      var cfg = window.WEBCAT_CONFIG || {};

      function showSuccess(message) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = "form-status form-status--success";
          statusBox.textContent = message;
        }
        form.reset();
        if (sourceInput) sourceInput.value = window.location.pathname;
      }

      function showError(message) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = "form-status form-status--error";
          statusBox.textContent = message;
        }
      }

      // Live Bitrix endpoint mode
      if (cfg.formEndpoint) {
        window.fetch(cfg.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json().catch(function () { return {}; });
          })
          .then(function () {
            var dirNote = payload.direction_label
              ? " Направление: «" + payload.direction_label + "»."
              : "";
            showSuccess("Заявка отправлена." + dirNote + " Свяжемся с вами в рабочее время.");
          })
          .catch(function () {
            showError("Не удалось отправить заявку. Ваши данные сохранены — попробуйте ещё раз или напишите на info@web2cat.ru.");
          });
        return;
      }

      // GitHub Pages interactive demo mode
      window.setTimeout(function () {
        if (payload.task.toLowerCase().indexOf("ошибка") !== -1) {
          showError("Демо-проверка ошибки: сервер временно не ответил. Введённые данные сохранены — можно исправить текст и отправить повторно.");
          return;
        }
        var dirText = payload.direction_label
          ? " Передано направление «" + payload.direction_label + "» и адрес страницы (" + payload.source_page + ")."
          : " Общая заявка без привязки к направлению (страница: " + payload.source_page + ").";
        showSuccess("Заявка принята (демо-режим GitHub Pages)." + dirText + " На боевом сайте данные уйдут в обработчик Битрикс.");
      }, 480);
    });
  });
})();
