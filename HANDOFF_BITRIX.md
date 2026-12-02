# Инструкция по переносу в 1С-Битрикс (Handoff)

## 1. Рекомендуемый подход

Не накладывать новые стили поверх текущего `/local/templates/webcat/` (в нём склеиваются 12+ конфликтующих CSS-файлов `site-polish-v*`, `vw`-вёрстка и 704 КБ `app.bundle.js`).

Создать новый чистый шаблон, например `/local/templates/webcat_2026/`, и перенести в него:
- `assets/fonts/*` — локальный вариативный шрифт Onest (`.woff2`, SIL OFL);
- `assets/css/{tokens,base,layout,components}.css` — 4 модульных CSS-файла в указанном порядке;
- `assets/js/{config,main,form,ai-assistant,cases-filter,site-audit}.js`;
- `assets/img/*` — оптимизированные обложки и `favicon.svg`.

## 2. Раскладка HTML по шаблону Битрикса

- **`header.php`:** от `<!DOCTYPE html>` до `<main id="main-content">` (включая прелоадер, шапку, мобильное меню и открытие `.page-shell` / `.page-main`).
- **`footer.php`:** закрытие `</main>`, `<footer>`, правая колонка `<aside id="wc-assistant">` (ИИ-ассистент), баннер cookie и подключение скриптов.
- **Инфоблок кейсов:** добавить/сверить свойства `DIRECTION` (множественное: `craft`, `ai`), `CLIENT`, `YEAR`, `TASK`, `CONTRIBUTION`, `AI_ROLE`, `RESULT`, `SHOW_ON_MAIN`. Если у кейса выбраны оба направления, выводить одну карточку и одну детальную страницу.

## 3. Подключение боевых эндпоинтов (`assets/js/config.js`)

Достаточно заполнить один конфигурационный файл — UI-скрипты автоматически переключатся из демо-режима GitHub Pages на боевые эндпоинты:

```js
window.WEBCAT_CONFIG = {
  formEndpoint: "/local/ajax/lead.php",
  aiChatEndpoint: "/local/ajax/ai-chat.php",
  siteAuditEndpoint: "/local/ajax/site-audit.php",
  altchaEnabled: true
};
```

### Контракт единой формы (`POST formEndpoint`)
JSON-тело запроса:
- `name` — имя пользователя;
- `contact` — телефон, Telegram или e-mail;
- `task` — описание задачи;
- `direction` — `""` (главная/общие страницы), `"craft"` или `"ai"`;
- `direction_label` — человекочитаемое название направления;
- `source_page` — `window.location.pathname`.

Слот для антиспама Altcha уже зарезервирован в разметке: `<div class="altcha-slot" data-altcha-slot>`.

## 4. Заготовка карты URL и 301-редиректов (согласовать перед релизом)

| Текущий URL на `web2cat.ru` | Предлагаемое решение | Целевой URL |
| --- | --- | --- |
| `/` | Обновить по новому шаблону | `/` |
| `/services/` | 301-редирект (или оставить как основной URL крафтового направления вместо `/development/`) | `/development/` |
| `/services/websites/` | 301-редирект | `/development/` |
| `/services/ecommerce/` | 301-редирект | `/development/` |
| `/services/bitrix24/` | 301-редирект | `/development/` |
| `/services/crm/` | 301-редирект | `/development/` |
| `/services/design/` | 301-редирект | `/development/` |
| `/services/support/` | 301-редирект | `/development/` |
| `/ai/` | Обновить (два блока на одной странице) | `/ai/` |
| `/cases/` и `/cases/<slug>/` | Обновить каталог и утверждённые проекты; снятые кейсы — 301 на `/cases/` | `/cases/` |
| `/about/` | Обновить | `/about/` |
| `/contacts/` | Новая страница (или якорь) | `/contacts/` |
| `/site-audit/` | Обновить в новой дизайн-системе | `/site-audit/` |
| `/privacy/` | Сверить юридическую редакцию | `/privacy/` |
| `/careers/`, `/presentation.pdf` | Согласовать с WebCat: обновить или снять | — |

## 5. Чек-лист перед публикацией на бою

1. Подключить счётчик Яндекс.Метрики (`42820714`) в `header.php`.
2. Подключить боевой `altcha.min.js` в `.altcha-slot` и проверить 3 тестовые заявки (с главной, из крафтовой разработки и из ИИ-направления).
3. Проверить 301-редиректы без цепочек, `robots.txt` (`Host` и `Sitemap` с `https://`) и обновлённый `sitemap.xml`.
