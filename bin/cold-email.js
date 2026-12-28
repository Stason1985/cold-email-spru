#!/usr/bin/env node
'use strict';
/**
 * cold-email-spru — генератор и проверка холодных писем на русском.
 *
 *   cold-email --check [--input file.json | --input -]   реальная проверка черновика
 *   cold-email --generate [--input file.json]            три варианта письма
 *   cold-email --demo                                      готовый пример
 *   cold-email --version | --help
 *
 * Вход — JSON со структурой:
 * {
 *   "recipient": {"name": "...", "company": "..."},
 *   "sender":    {"name": "...", "company": "..."},
 *   "product":   {"name": "...", "value": "..."},
 *   "case": "повод для письма",
 *   "cta": "Ответьте «да» — покажу пример."
 * }
 */
const fs = require('fs');
const path = require('path');
const core = require('../lib/core');

const DEMO = {
  recipient: { name: 'Иван', company: 'Ромашка' },
  sender: { name: 'Пётр', company: 'ТД-Нова' },
  product: { name: 'лендинг под запуск', value: 'Делаем страницу за 5 дней' },
  case: 'Видел ваш профиль в Instagram',
  cta: 'Ответьте «да» — покажу один пример похожей страницы.'
};

function usage() {
  console.log(`cold-email-spru ${core.VERSION}

Холодные письма на русском: три варианта (короткое, среднее, мягкий CTA),
проверка CTA и стоп-фраз, плейсхолдеры вместо выдуманных фактов.

Использование:
  cold-email --check [--input <file.json>|-]   разбор и проверка черновика (JSON на входе)
  cold-email --generate [--input <file.json>]  три готовых варианта письма
  cold-email --demo                            пример с реальным разбором
  cold-email --version | --help

Поля входа: recipient.name, recipient.company, sender.name, sender.company,
product.name, product.value, case, cta.`);
}

function readInput(inputArg) {
  if (!inputArg) return { ...DEMO };
  let raw;
  if (inputArg === '-') {
    raw = fs.readFileSync(0, 'utf8');
  } else {
    raw = fs.readFileSync(path.resolve(inputArg), 'utf8');
  }
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Вход должен быть JSON-объектом');
  }
  return parsed;
}

function printCheck(result) {
  const s = result.summary;
  console.log(`Проверка письма (cold-email-spru ${core.VERSION})`);
  console.log(`Вариантов: ${s.variants} | ошибок: ${s.errors} | предупреждений: ${s.warnings} | плейсхолдеров: ${s.placeholders}`);
  console.log(`Вердикт: ${s.verdict}`);
  if (result.placeholders.length) {
    console.log(`\nНезаполненные факты (подставлены плейсхолдеры): ${result.placeholders.join(', ')}`);
  }
  for (const v of result.variants) {
    console.log(`\n— ${v.label} (${v.variant}) —`);
    if (!v.issues.length) console.log('  замечаний нет');
    for (const i of v.issues) console.log(`  [${i.level}] ${i.message}`);
  }
  console.log('\n' + JSON.stringify({ summary: s, ok: result.ok }, null, 2));
}

function printGenerate(result) {
  for (const v of result.variants) {
    console.log(`\n===== ${v.label} =====`);
    console.log(`Тема: ${v.subject}`);
    console.log(v.body);
    if (v.issues.length) {
      console.log(`Замечания: ${v.issues.map((i) => `[${i.level}] ${i.message}`).join('; ')}`);
    }
  }
}

function main(argv) {
  const args = argv.slice(2);
  if (!args.length || args.includes('--help') || args.includes('-h')) {
    usage();
    return 0;
  }
  if (args.includes('--version') || args.includes('-v')) {
    console.log(core.VERSION);
    return 0;
  }
  const inputIdx = args.indexOf('--input');
  const input = inputIdx >= 0 ? args[inputIdx + 1] : null;
  let payload;
  try {
    payload = args.includes('--demo') ? DEMO : readInput(input);
  } catch (err) {
    console.error(`Ошибка ввода: ${err.message}`);
    return 2;
  }
  if (args.includes('--check')) {
    const result = core.runCheck(payload);
    printCheck(result);
    return result.ok ? 0 : 1;
  }
  if (args.includes('--generate')) {
    printGenerate(core.generateAll(payload));
    return 0;
  }
  usage();
  return 0;
}

if (require.main === module) {
  process.exit(main(process.argv));
}

module.exports = { main, DEMO };
