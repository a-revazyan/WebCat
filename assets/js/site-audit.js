/* ==========================================================================
   WebCat Site Audit (/site-audit/)
   - Works in demo preview mode on GitHub Pages
   - Connects to live audit API when window.WEBCAT_CONFIG.siteAuditEndpoint is set
   ========================================================================== */
(function () {
  "use strict";

  var form = document.getElementById("wc-audit-form");
  var input = document.getElementById("wc-audit-url");
  var errorEl = document.getElementById("wc-audit-error");
  var submitBtn = document.getElementById("wc-audit-submit");
  var resultBox = document.getElementById("audit-result");
  var domainEl = document.getElementById("wc-audit-domain");
  var scoreEl = document.getElementById("wc-audit-score");
  var summaryEl = document.getElementById("wc-audit-summary");
  var findingsEl = document.getElementById("wc-audit-findings");
  var ctaBtn = document.getElementById("wc-audit-to-lead");

  if (!form || !input || !resultBox) return;

  function normalizeDomain(raw) {
    var trimmed = raw.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
    if (!trimmed || trimmed.indexOf(".") === -1 || /\s/.test(trimmed)) return "";
    return trimmed.toLowerCase();
  }

  function renderResult(data) {
    if (domainEl) domainEl.textContent = data.domain;
    if (scoreEl) scoreEl.textContent = data.score;
    if (summaryEl) summaryEl.textContent = data.summary;
    if (findingsEl) {
      findingsEl.innerHTML = "";
      (data.findings || []).forEach(function (item) {
        var col = document.createElement("div");
        col.className = "col-4";
        col.innerHTML =
          '<article class="card">' +
            '<h3>' + item.title + '</h3>' +
            '<p class="card__value">' + item.text + '</p>' +
          '</article>';
        findingsEl.appendChild(col);
      });
    }
    if (ctaBtn) {
      ctaBtn.onclick = function () {
        var taskField = document.querySelector('#contact-form textarea[name="task"]');
        if (taskField) {
          taskField.value = "Обсудить результаты разбора сайта " + data.domain + " и план улучшений.";
        }
      };
    }
    resultBox.hidden = false;
    resultBox.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function buildDemoAudit(domain) {
    if (domain === "web2cat.ru") {
      return {
        domain: domain,
        score: "68 / 100",
        summary: "Демо-разбор: структура услуг перегружена, на странице ИИ смешаны форматы работы, а каскад стилей замедляет развитие. Переход на два явных направления и чистый шаблон закрывает основные потери.",
        findings: [
          { title: "Первый экран и навигация", text: "Пользователю нужно сразу видеть два направления — крафтовую разработку и ИИ — без переключения вкладок и длинной прокрутки." },
          { title: "Кейсы и подтверждение опыта", text: "Убрать шаблонные заглушки и показать задачу клиента, вклад команды и фактический результат по каждому проекту." },
          { title: "Форма и скорость", text: "Оставить одну понятную форму с передачей направления и убрать тяжёлый 3D-бандл, сохранив лёгкие CSS-переходы." }
        ]
      };
    }

    return {
      domain: domain,
      score: "74 / 100",
      summary: "Демо-разбор (GitHub Pages): показан шаблон отчёта. На боевом сервере WebCat анализ выполняется по живой HTML-странице указанного домена.",
      findings: [
        { title: "Ясность предложения", text: "Проверить, отвечает ли первый экран за 5 секунд на вопросы «что вы делаете», «для кого» и «какой следующий шаг»." },
        { title: "Путь до заявки", text: "Сократить количество полей в форме до имени, одного способа связи и описания задачи, добавить понятные состояния отправки." },
        { title: "Адаптив и скорость", text: "Проверить переносы заголовков на мобильном экране, видимый фокус с клавиатуры и вес подключаемых скриптов и шрифтов." }
      ]
    };
  }

  document.querySelectorAll("[data-audit-example]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      input.value = btn.getAttribute("data-audit-example") || "";
      if (errorEl) errorEl.textContent = "";
      input.focus();
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var domain = normalizeDomain(input.value);
    if (!domain) {
      if (errorEl) errorEl.textContent = "Введите корректный адрес сайта, например web2cat.ru";
      input.focus();
      return;
    }
    if (errorEl) errorEl.textContent = "";

    var origText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Проверяем…";
    }

    var cfg = window.WEBCAT_CONFIG || {};
    if (cfg.siteAuditEndpoint) {
      window.fetch(cfg.siteAuditEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ url: "https://" + domain })
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (data) {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }
          renderResult(data);
        })
        .catch(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }
          if (errorEl) errorEl.textContent = "Не удалось получить ответ от сервиса аудита. Попробуйте чуть позже.";
        });
      return;
    }

    window.setTimeout(function () {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = origText;
      }
      renderResult(buildDemoAudit(domain));
    }, 520);
  });
})();
