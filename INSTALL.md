# Установка «Холодной рассылки RU»

## 1. npm (рекомендуется)

```bash
npm i -g cold-email-spru
cold-email --demo
```

Или без установки:

```bash
npx cold-email-spru --check --input email.json
```

Требуется Node.js 18+. Зависимостей нет, ключей не нужно.

## 2. Скилл агента (Claude Code / Cursor / Windsurf / Codex)

```bash
npx skills add Stason1985/cold-email-spru
```

Скилл лежит в `skills/cold-email/SKILL.md` — агент включает его сам по триггерам.

Ручная установка: скопировать `skills/cold-email/` в `~/.claude/skills/cold-email/`.

## 3. MCP

Конфиг клиента:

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

Локальный запуск stdio-сервера из репозитория:

```bash
pip install "mcp>=1.2"
python mcp/server.py
```

## Проверка установки

```bash
cold-email --check --input examples/case-1.json   # ожидается «готово к отправке», код 0
cold-email --check --input examples/case-3.json   # ожидается «нужны правки», код 1
```

## Формат входа

```json
{
  "recipient": {"name": "Иван", "company": "Ромашка"},
  "sender": {"name": "Пётр", "company": "ТД-Нова"},
  "product": {"name": "лендинг под запуск", "value": "Собираем страницу под запуск за 5 дней"},
  "case": "Видел ваш профиль в Instagram",
  "cta": "Ответьте «да» — покажу один пример похожей страницы."
}
```

Незаполненные поля заменяются плейсхолдерами `[УТОЧНИТЬ: ...]` — скилл ничего не выдумывает.
