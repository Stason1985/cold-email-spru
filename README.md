# Холодная рассылка RU (cold-email-spru)

<!-- skills.sh -->
[![skills.sh](https://skills.sh/Stason1985/cold-email-spru)](https://skills.sh/Stason1985/cold-email-spru) · [каталог skills.sh](https://skills.sh/Stason1985/cold-email-spru) · [cold-email-spru на npm](https://www.npmjs.com/package/cold-email-spru)

## Установка в ИИ-агента (skills.sh)

```bash
npx skills add Stason1985/cold-email-spru
```

### Все 21 навык S.T. одной командой

```bash
npx -y @szhmi/st-skills
```
npx -y @szhmi/st-skills

Или из GitHub (тот же набор из 21 навыка):
```bash
npx -y skills add Stason1985/st-skills
```

Ставит всю линейку (21 навык) в `~/.agents/skills`: конспекты, SQL, рассылки, видео, дизайн,
лендинги, анимация, бренд, документы, лиды, исследования, цены и проверки.
Сайт линейки: <https://st-skills.ru> · каталог для агентов: <https://spru-skills-mcp.spru.run/.well-known/ai-catalog.json>

Пишет и проверяет холодные письма на русском: три варианта, проверка CTA и стоп-фраз. Установка скилла бесплатная.

Тот же скилл как npm-пакет (npx, без установки в проект):

```bash
npx cold-email-spru --help
```


Скилл и CLI для холодных писем на русском: **три варианта** одного письма (короткое, среднее, мягкий CTA), **проверка CTA и стоп-фраз**, **плейсхолдеры вместо выдуманных фактов**.

Без API-ключей, без внешних моделей, без телеметрии. Node.js 18+, ноль зависимостей.

## Что делает

1. Собирает письмо по входным данным в трёх вариантах:
   - **короткое** — 4–6 строк, одно действие;
   - **среднее** — с сутью предложения и мягким выходом;
   - **мягкий CTA** — без давления, «если тема не ваша — это нормально».
2. Проверяет черновик: CTA, стоп-фразы, выдуманные цифры, капс, эмодзи, длину.
3. Ничего не выдумывает: неизвестные поля заменяются на `[УТОЧНИТЬ: ...]`.

## Установка

```bash
npm i -g cold-email-spru        # или: npx cold-email-spru --help
```

## Использование

```bash
# проверка черновика (настоящий разбор: собирает письма и прогоняет все правила)
cold-email --check --input письмо.json

# три варианта письма
cold-email --generate --input письмо.json

# готовый пример с разбором
cold-email --demo
```

Вход — JSON:

```json
{
  "recipient": {"name": "Иван", "company": "Ромашка"},
  "sender": {"name": "Пётр", "company": "ТД-Нова"},
  "product": {"name": "лендинг под запуск", "value": "Собираем страницу под запуск за 5 дней"},
  "case": "Видел ваш профиль в Instagram — делаете лендинги для магазинов",
  "cta": "Ответьте «да» — покажу один пример похожей страницы."
}
```

Код возврата `--check`: `0` — «готово к отправке», `1` — «нужны правки», `2` — ошибка ввода.

## Что проверяется

| Проверка | Ошибка | Предупреждение |
|---|---|---|
| CTA | нет глагола действия | слишком короткий / длинный, нет контекста действия, много вопросов |
| Стоп-фразы | «уважаемый клиент», «успейте», «гарантируем», «100%», «бесплатно», «акция», «доход», «крипт» и другие 30 маркеров | — |
| Выдуманные факты | цифра в письме, которой нет во входных данных | — |
| Плейсхолдеры | — | перечень незаполненных полей |
| Оформление | — | слово капсом, эмодзи, лишние восклицательные знаки |
| Длина | — | письмо длиннее/короче нормы варианта |

## Примеры

В `examples/` — 4 реальных входа и разбор каждого:

```bash
cold-email --check --input examples/case-1.json
```

- `case-1.json` — чистое письмо, ошибок нет;
- `case-2.json` — письмо с мягким CTA;
- `case-3.json` — черновик со стоп-фразами и выдуманной цифрой (ловится);
- `case-4.json` — недвижимость, мягкий CTA.

## MCP

Модуль `mcp/server.py` (Python, MCP SDK) отдаёт два инструмента:

- `cold_email_generate` — три варианта письма по полям;
- `cold_email_check` — проверка черновика с вердиктом.

Запуск отдельно (stdio):

```bash
pip install "mcp>=1.2"
python mcp/server.py
```

В составе общего приложения S.T. Skills эндпоинт доступен по адресу
`https://spru-skills-mcp.spru.run/mcp/cold-email/mcp` (streamable HTTP).

Конфиг для клиентов:

```json
{
  "mcpServers": {
    "cold-email": {
      "type": "http",
      "url": "https://spru-skills-mcp.spru.run/mcp/cold-email/mcp"
    }
  }
}
```

## Скилл для агентов

`skills/cold-email/SKILL.md` — с явными триггерами: агент сам включает скилл,
когда просят написать холодное письмо, аутрич или follow-up, и перед отправкой рассылки.

Установка в Claude Code / Cursor / Windsurf:

```bash
npx skills add Stason1985/cold-email-spru
```

## Лицензия

MIT. Copyright (c) 2026 S.T. (Stas Shakun)

### Все навыки линейки S.T. (21)

| Навык | npm | Репозиторий |
|---|---|---|
| meeting-notes | `meeting-notes-spru` | github.com/Stason1985/meeting-notes |
| sql-assistant | `sql-assistant-spru` | github.com/Stason1985/sql-assistant-spru |
| cold-email | `cold-email-spru` | github.com/Stason1985/cold-email-spru |
| video-studio | `video-studio-spru` | github.com/Stason1985/video-studio-spru |
| design-audit | `design-audit-spru` | github.com/Stason1985/design-audit |
| landing-composer | `landing-composer-spru` | github.com/Stason1985/landing-composer |
| motion-rules | `motion-rules-spru` | github.com/Stason1985/motion-rules |
| brand-system | `brand-system-spru` | github.com/Stason1985/brand-system |
| page-anatomy | `@szhmi/page-anatomy-spru` | github.com/Stason1985/page-anatomy |
| doc-extract | `@szhmi/doc-extract-spru` | github.com/Stason1985/doc-extract |
| pdf-report | `@szhmi/pdf-report-spru` | github.com/Stason1985/pdf-report |
| spreadsheet-insights | `@szhmi/spreadsheet-insights-spru` | github.com/Stason1985/spreadsheet-insights |
| lead-qualifier | `@szhmi/lead-qualifier-spru` | github.com/Stason1985/lead-qualifier |
| research-brief | `@szhmi/research-brief-spru` | github.com/Stason1985/research-brief |
| price-tracker | `@szhmi/price-tracker-spru` | github.com/Stason1985/price-tracker |
| trust-check | `@szhmi/trust-check-spru` | готовится |
| text-humanizer | `@szhmi/text-humanizer-spru` | готовится |
| model-router | `@szhmi/model-router-spru` | готовится |
| project-map | `@szhmi/project-map-spru` | готовится |
| minimal-code | `@szhmi/minimal-code-spru` | готовится |
| plan-verify | `@szhmi/plan-verify-spru` | готовится |

Установить всё одной командой: `npx -y @szhmi/st-skills`
