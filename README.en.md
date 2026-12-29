# Cold Email RU (cold-email-spru)

<!-- skills.sh -->
[![skills.sh](https://skills.sh/Stason1985/cold-email-spru)](https://skills.sh/Stason1985/cold-email-spru) · [skills.sh listing](https://skills.sh/Stason1985/cold-email-spru) · [cold-email-spru on npm](https://www.npmjs.com/package/cold-email-spru)

## Install into an AI agent (skills.sh)

```bash
npx skills add Stason1985/cold-email-spru
```

### All 21 S.T. skills in one command

```bash
npx -y @szhmi/st-skills
```
npx -y @szhmi/st-skills

Or from GitHub (the same set of 21 skills):
```bash
npx -y skills add Stason1985/st-skills
```

Installs the whole line (21 skills) into `~/.agents/skills`: meeting notes, SQL, cold email, video,
design, landing pages, motion, brand, documents, leads, research, price tracking and checks.
Site: <https://st-skills.ru> · agent catalog: <https://spru-skills-mcp.spru.run/.well-known/ai-catalog.json>

Пишет и проверяет холодные письма на русском: три варианта, проверка CTA и стоп-фраз. Installing the skill is free.

The same skill as an npm package (npx, nothing to install in your project):

```bash
npx cold-email-spru --help
```


A skill and CLI for cold outreach emails in Russian: **three variants** of the same email (short, medium, soft CTA), **CTA and stop-phrase checks**, and **placeholders instead of invented facts**.

No API keys, no external models, no telemetry. Node.js 18+, zero dependencies.

## What it does

1. Builds the email from your input in three variants:
   - **short** — 4–6 lines, one single action;
   - **medium** — with the value proposition and a soft exit;
   - **soft CTA** — no pressure: “if this is not relevant, that is fine”.
2. Checks the draft: CTA, stop phrases, invented numbers, CAPS, emoji, length.
3. Invents nothing: unknown fields become `[УТОЧНИТЬ: ...]` placeholders.

## Install

```bash
npm i -g cold-email-spru        # or: npx cold-email-spru --help
```

## Usage

```bash
# check a draft (a real pass: builds the emails and runs every rule)
cold-email --check --input email.json

# three variants of the email
cold-email --generate --input email.json

# built-in example with a full report
cold-email --demo
```

Input is JSON:

```json
{
  "recipient": {"name": "Иван", "company": "Ромашка"},
  "sender": {"name": "Пётр", "company": "ТД-Нова"},
  "product": {"name": "лендинг под запуск", "value": "Собираем страницу под запуск за 5 дней"},
  "case": "Видел ваш профиль в Instagram — делаете лендинги для магазинов",
  "cta": "Ответьте «да» — покажу один пример похожей страницы."
}
```

`--check` exit codes: `0` ready to send, `1` needs edits, `2` bad input.

## What is checked

| Check | Error | Warning |
|---|---|---|
| CTA | no action verb | too short / too long, no action context, several questions |
| Stop phrases | “уважаемый клиент”, “успейте”, “гарантируем”, “100%”, “бесплатно”, “акция”, “доход”, “крипт” and 30 more markers | — |
| Invented facts | a number in the email that is not in the input | — |
| Placeholders | — | list of unfilled fields |
| Formatting | — | CAPS word, emoji, extra exclamation marks |
| Length | — | email longer/shorter than the variant allows |

## Examples

`examples/` holds 4 real inputs with the report for each:

```bash
cold-email --check --input examples/case-1.json
```

- `case-1.json` — clean email, no errors;
- `case-2.json` — email with a soft CTA;
- `case-3.json` — a draft with stop phrases and an invented number (caught);
- `case-4.json` — real estate, soft CTA.

## MCP

`mcp/server.py` (Python, MCP SDK) exposes two tools:

- `cold_email_generate` — three email variants from your fields;
- `cold_email_check` — draft check with a verdict.

Standalone (stdio):

```bash
pip install "mcp>=1.2"
python mcp/server.py
```

Inside the shared S.T. Skills app the endpoint is
`https://spru-skills-mcp.spru.run/mcp/cold-email/mcp` (streamable HTTP).

Client config:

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

## Skill for agents

`skills/cold-email/SKILL.md` carries explicit triggers, so an agent picks the skill
by itself when asked to write a cold email, an outreach or a follow-up, and before any bulk send.

Install into Claude Code / Cursor / Windsurf:

```bash
npx skills add Stason1985/cold-email-spru
```

## License

MIT. Copyright (c) 2026 S.T. (Stas Shakun)

### The full S.T. line (21 skills)

| Skill | npm | Repository |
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
| trust-check | `@szhmi/trust-check-spru` | pending |
| text-humanizer | `@szhmi/text-humanizer-spru` | pending |
| model-router | `@szhmi/model-router-spru` | pending |
| project-map | `@szhmi/project-map-spru` | pending |
| minimal-code | `@szhmi/minimal-code-spru` | pending |
| plan-verify | `@szhmi/plan-verify-spru` | pending |

Install everything with one command: `npx -y @szhmi/st-skills`
