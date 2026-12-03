/* ==========================================================================
   WebCat AI Assistant:
   - Default (closed): bottom-center mirror-frosted glass dock
   - Opened: expands as a parallel RIGHT SIDE PANEL so user can browse
     the site and chat simultaneously (drawer on mobile < 1024px)
   ========================================================================== */
(function () {
  "use strict";

  var dock = document.getElementById("wc-ai-dock");
  var panel = document.getElementById("wc-assistant");
  var closeBtn = document.getElementById("wc-assistant-close");
  var backdrop = document.getElementById("wc-assistant-backdrop");
  var messagesEl = document.getElementById("wc-assistant-messages");
  var form = document.getElementById("wc-assistant-form");
  var input = document.getElementById("wc-assistant-input");
  var promptBtns = document.querySelectorAll("[data-ai-prompt]");

  if (!panel || !messagesEl) return;

  var base = document.documentElement.dataset.base || "./";
  var history = [];

  function setAssistantOpen(open) {
    document.body.setAttribute("data-ai-open", open ? "true" : "false");
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    if (dock) {
      dock.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (open && input) {
      window.setTimeout(function () {
        input.focus({ preventScroll: true });
      }, 220);
    } else if (!open && dock) {
      dock.focus({ preventScroll: true });
    }
  }

  // Always start collapsed in the bottom-center frosted mirror dock
  document.body.setAttribute("data-ai-open", "false");

  if (dock) {
    dock.addEventListener("click", function () {
      setAssistantOpen(true);
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      setAssistantOpen(false);
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      setAssistantOpen(false);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && window.innerWidth < 1024 && document.body.getAttribute("data-ai-open") === "true") {
      setAssistantOpen(false);
    }
  });

  function appendMessage(role, text, links) {
    var msg = document.createElement("div");
    msg.className = "chat-msg chat-msg--" + role;
    msg.textContent = text;

    if (links && links.length) {
      var linksWrap = document.createElement("div");
      linksWrap.className = "chat-msg__links";
      links.forEach(function (item) {
        var a = document.createElement("a");
        a.className = "chat-msg__link";
        a.href = item.href;
        a.textContent = item.label;
        a.addEventListener("click", function () {
          if (item.prefillTask) {
            var taskField = document.querySelector('#contact-form textarea[name="task"]');
            if (taskField && !taskField.value.trim()) {
              taskField.value = item.prefillTask;
            }
          }
          if (window.innerWidth < 1024 && item.href.charAt(0) === "#") {
            setAssistantOpen(false);
          }
        });
        linksWrap.appendChild(a);
      });
      msg.appendChild(linksWrap);
    }

    messagesEl.appendChild(msg);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function getLocalReply(rawText) {
    var q = rawText.toLowerCase();

    if (q.indexOf("аудит") !== -1 || q.indexOf("провер") !== -1) {
      return {
        text: "Можем разобрать текущий сайт через «ИИ-аудит сайта»: посмотрим структуру, понятность предложения и точки потери заявок.",
        links: [
          { label: "Открыть ИИ-аудит →", href: base + "site-audit/" },
          { label: "Обсудить с командой", href: "#contact-form", prefillTask: "Нужен разбор текущего сайта и рекомендации по обновлению." }
        ]
      };
    }

    if (q.indexOf("ии") !== -1 || q.indexOf("ai") !== -1 || q.indexOf("ассистент") !== -1 || q.indexOf("документ") !== -1 || q.indexOf("бот") !== -1) {
      return {
        text: "В ИИ-направлении работаем в двух форматах: ускоряем разработку под контролем инженеров и внедряем ИИ в продукты и процессы — ассистенты по базе знаний, документы и обращения.",
        links: [
          { label: "ИИ-направление →", href: base + "ai/" },
          { label: "Кейс Alina’s Group", href: base + "cases/alinas-group/" },
          { label: "Оставить заявку", href: "#contact-form", prefillTask: "Интересует ИИ-направление: " + rawText }
        ]
      };
    }

    if (q.indexOf("сайт") !== -1 || q.indexOf("crm") !== -1 || q.indexOf("erp") !== -1 || q.indexOf("битрикс") !== -1 || q.indexOf("магазин") !== -1 || q.indexOf("крафт") !== -1 || q.indexOf("разработ") !== -1) {
      return {
        text: "Крафтовая разработка — когда команда сама проектирует архитектуру, интерфейсы, пишет код, тестирует и запускает продукт: сайты, веб-сервисы, магазины, CRM/ERP и интеграции.",
        links: [
          { label: "Крафтовая разработка →", href: base + "development/" },
          { label: "Кейс «Управление маршрутами»", href: base + "cases/route-control/" },
          { label: "Обсудить проект", href: "#contact-form", prefillTask: "Интересует разработка: " + rawText }
        ]
      };
    }

    if (q.indexOf("кейс") !== -1 || q.indexOf("проект") !== -1 || q.indexOf("пример") !== -1) {
      return {
        text: "В каталоге собраны проекты с разбором задачи, вклада WebCat и результата — например, «Управление маршрутами», AI-ассистент Alina’s Group, Beeline и Finntrail.",
        links: [
          { label: "Все кейсы →", href: base + "cases/" },
          { label: "Управление маршрутами", href: base + "cases/route-control/" }
        ]
      };
    }

    if (q.indexOf("цен") !== -1 || q.indexOf("стоим") !== -1 || q.indexOf("срок") !== -1 || q.indexOf("заявк") !== -1 || q.indexOf("контакт") !== -1) {
      return {
        text: "Сроки и бюджет считаем после короткого разбора задачи. Оставьте имя, контакт и пару строк о проекте — вернёмся с предварительной оценкой.",
        links: [
          { label: "К форме заявки ↓", href: "#contact-form", prefillTask: rawText },
          { label: "Контакты", href: base + "contacts/" }
        ]
      };
    }

    return {
      text: "Можете листать сайт параллельно, пока мы общаемся: подскажу, какое направление подойдёт под задачу, покажу кейсы или открою ИИ-аудит.",
      links: [
        { label: "Крафтовая разработка", href: base + "development/" },
        { label: "ИИ-направление", href: base + "ai/" },
        { label: "ИИ-аудит сайта", href: base + "site-audit/" },
        { label: "Оставить заявку", href: "#contact-form", prefillTask: rawText }
      ]
    };
  }

  function handleUserMessage(text) {
    var clean = text.trim();
    if (!clean) return;

    appendMessage("user", clean);
    history.push({ role: "user", text: clean });

    var cfg = window.WEBCAT_CONFIG || {};
    if (cfg.aiChatEndpoint) {
      window.fetch(cfg.aiChatEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          message: clean,
          page: window.location.pathname,
          history: history.slice(-6)
        })
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (data) {
          var replyText = data && data.reply ? data.reply : getLocalReply(clean).text;
          appendMessage("bot", replyText, data && data.links ? data.links : null);
          history.push({ role: "assistant", text: replyText });
        })
        .catch(function () {
          var fallback = getLocalReply(clean);
          appendMessage("bot", fallback.text, fallback.links);
        });
      return;
    }

    window.setTimeout(function () {
      var reply = getLocalReply(clean);
      appendMessage("bot", reply.text, reply.links);
      history.push({ role: "assistant", text: reply.text });
    }, 220);
  }

  if (form && input) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var val = input.value;
      input.value = "";
      handleUserMessage(val);
    });
  }

  promptBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      handleUserMessage(btn.getAttribute("data-ai-prompt") || btn.textContent);
    });
  });
})();
