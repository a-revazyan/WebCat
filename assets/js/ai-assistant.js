/* ==========================================================================
   WebCat AI Assistant (AGIMA-style right column on desktop, drawer on mobile)
   - Works in interactive demo mode on GitHub Pages
   - Connects to live backend automatically via window.WEBCAT_CONFIG.aiChatEndpoint
   ========================================================================== */
(function () {
  "use strict";

  var assistant = document.getElementById("wc-assistant");
  var toggleBtns = document.querySelectorAll("[data-ai-toggle]");
  var closeBtn = document.getElementById("wc-assistant-close");
  var backdrop = document.getElementById("wc-assistant-backdrop");
  var messagesEl = document.getElementById("wc-assistant-messages");
  var form = document.getElementById("wc-assistant-form");
  var input = document.getElementById("wc-assistant-input");
  var promptBtns = document.querySelectorAll("[data-ai-prompt]");

  if (!assistant || !messagesEl) return;

  var base = document.documentElement.dataset.base || "./";
  var STATE_KEY = "webcat:ai-open:v1";
  var history = [];

  function setAssistantOpen(open, persist) {
    document.body.setAttribute("data-ai-open", open ? "true" : "false");
    assistant.setAttribute("aria-hidden", open ? "false" : "true");
    toggleBtns.forEach(function (btn) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    if (persist) {
      try {
        window.sessionStorage.setItem(STATE_KEY, open ? "1" : "0");
      } catch (e) {}
    }
  }

  // Initial state: AGIMA-like open right column on wide desktop (>= 1360px) unless user closed it
  var savedState = null;
  try {
    savedState = window.sessionStorage.getItem(STATE_KEY);
  } catch (e) {}

  if (savedState === "1") {
    setAssistantOpen(true, false);
  } else if (savedState === "0") {
    setAssistantOpen(false, false);
  } else {
    setAssistantOpen(window.innerWidth >= 1360, false);
  }

  toggleBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var isOpen = document.body.getAttribute("data-ai-open") === "true";
      setAssistantOpen(!isOpen, true);
      if (!isOpen && input) {
        window.setTimeout(function () { input.focus(); }, 120);
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      setAssistantOpen(false, true);
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      setAssistantOpen(false, true);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && window.innerWidth < 1024 && document.body.getAttribute("data-ai-open") === "true") {
      setAssistantOpen(false, true);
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
        if (item.prefillTask) {
          a.addEventListener("click", function () {
            var taskField = document.querySelector('#contact-form textarea[name="task"]');
            if (taskField && !taskField.value.trim()) {
              taskField.value = item.prefillTask;
            }
            if (window.innerWidth < 1024) setAssistantOpen(false, true);
          });
        }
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
        text: "Можем разобрать текущий сайт через инструмент «ИИ-аудит сайта»: посмотрим структуру, понятность предложения и точки потери заявок. А если нужен детальный разбор с командой — переходите к форме.",
        links: [
          { label: "Открыть ИИ-аудит сайта →", href: base + "site-audit/" },
          { label: "Обсудить с командой", href: "#contact-form", prefillTask: "Нужен разбор текущего сайта и рекомендации по обновлению." }
        ]
      };
    }

    if (q.indexOf("ии") !== -1 || q.indexOf("ai") !== -1 || q.indexOf("ассистент") !== -1 || q.indexOf("документ") !== -1 || q.indexOf("бот") !== -1) {
      return {
        text: "В ИИ-направлении работаем в двух форматах: ускоряем разработку (прототипы, фрагменты кода и тесты под контролем разработчика) и внедряем ИИ в продукты и процессы — ассистенты по базе знаний, обработка документов и работа с обращениями.",
        links: [
          { label: "ИИ-направление →", href: base + "ai/" },
          { label: "Кейс Alina’s Group", href: base + "cases/alinas-group/" },
          { label: "Оставить заявку", href: "#contact-form", prefillTask: "Интересует ИИ-направление: " + rawText }
        ]
      };
    }

    if (q.indexOf("сайт") !== -1 || q.indexOf("crm") !== -1 || q.indexOf("erp") !== -1 || q.indexOf("битрикс") !== -1 || q.indexOf("магазин") !== -1 || q.indexOf("крафт") !== -1 || q.indexOf("разработ") !== -1) {
      return {
        text: "Крафтовая разработка — когда команда сама проектирует архитектуру, интерфейсы, пишет код, тестирует и запускает продукт: корпоративные сайты, веб-сервисы, интернет-магазины, CRM/ERP и интеграции.",
        links: [
          { label: "Крафтовая разработка →", href: base + "development/" },
          { label: "Кейс «Управление маршрутами»", href: base + "cases/route-control/" },
          { label: "Обсудить проект", href: "#contact-form", prefillTask: "Интересует разработка: " + rawText }
        ]
      };
    }

    if (q.indexOf("кейс") !== -1 || q.indexOf("проект") !== -1 || q.indexOf("пример") !== -1) {
      return {
        text: "В обновлённом каталоге собраны проекты с разбором задачи, вклада WebCat и результата — например, логистическая система «Управление маршрутами», AI-ассистент для Alina’s Group, сервисные сценарии для Beeline и Finntrail.",
        links: [
          { label: "Открыть все кейсы →", href: base + "cases/" },
          { label: "Управление маршрутами", href: base + "cases/route-control/" },
          { label: "Alina’s Group (ИИ)", href: base + "cases/alinas-group/" }
        ]
      };
    }

    if (q.indexOf("цен") !== -1 || q.indexOf("стоим") !== -1 || q.indexOf("срок") !== -1 || q.indexOf("заявк") !== -1 || q.indexOf("контакт") !== -1) {
      return {
        text: "Сроки и бюджет считаем после короткого разбора задачи, чтобы не называть цифры «с потолка». Оставьте имя, удобный способ связи и пару строк о проекте — вернёмся с предварительной оценкой.",
        links: [
          { label: "Перейти к форме заявки ↓", href: "#contact-form", prefillTask: rawText },
          { label: "Контакты WebCat", href: base + "contacts/" }
        ]
      };
    }

    return {
      text: "Помогу сориентироваться по сайту WebCat: могу подсказать, какое направление подойдёт под вашу задачу (крафтовая разработка или ИИ), показать релевантные кейсы, открыть ИИ-аудит сайта или передать запрос команде.",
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
    }, 260);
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
