'use strict';
/** Тесты ядра: node test/run.js */
const assert = require('assert');
const core = require('../lib/core');
const path = require('path');
const fs = require('fs');

let passed = 0;
function t(name, fn) {
  try { fn(); passed++; console.log('ok - ' + name); }
  catch (e) { console.error('FAIL - ' + name + ': ' + e.message); process.exitCode = 1; }
}

const good = {
  recipient: { name: 'Иван', company: 'Ромашка' },
  sender: { name: 'Пётр', company: 'ТД-Нова' },
  product: { name: 'лендинг под запуск', value: 'Собираем страницу за 5 дней' },
  case: 'Видел ваш профиль в Instagram',
  cta: 'Ответьте «да» — покажу один пример похожей страницы.'
};

t('три варианта генерируются', () => {
  const r = core.generateAll(good);
  assert.strictEqual(r.variants.length, 3);
  assert.deepStrictEqual(r.variants.map(v => v.variant), ['short', 'medium', 'soft']);
});

t('чистое письмо проходит проверку', () => {
  const r = core.runCheck(good);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.summary.errors, 0);
});

t('стоп-фраза ловится', () => {
  const r = core.runCheck({ ...good, cta: 'Уважаемый клиент, успейте!' });
  assert.strictEqual(r.ok, false);
  assert.ok(r.variants[0].issues.some(i => i.code === 'stop_phrase'));
});

t('отсутствие CTA — ошибка', () => {
  const r = core.runCheck({ ...good, cta: '' });
  assert.ok(r.cta_issues.some(i => i.code === 'cta_missing' && i.level === 'error'));
});

t('CTA без глагола действия — ошибка', () => {
  const r = core.runCheck({ ...good, cta: 'Просто интересно' });
  assert.ok(r.cta_issues.some(i => i.code === 'cta_no_action'));
});

t('выдуманная цифра ловится', () => {
  const r = core.runCheck({ ...good, product: { name: 'аудит', value: 'успех 100% гарантируем' } });
  assert.ok(r.variants[0].issues.some(i => i.code === 'stop_phrase' || i.code === 'invented_fact'));
});

t('пустые поля дают плейсхолдеры, а не выдумки', () => {
  const r = core.generateAll({ ...good, recipient: { name: '', company: '' } });
  assert.ok(r.placeholders.includes('[УТОЧНИТЬ: имя получателя]'));
  assert.ok(r.variants[0].body.includes('[УТОЧНИТЬ: имя получателя]'));
  assert.ok(!r.variants[0].body.includes('Иван'));
});

t('в письме нет цифр, которых не было во входе', () => {
  const r = core.generateAll(good);
  const text = r.variants.map(v => v.subject + v.body).join('\n');
  const nums = (text.match(/\d+/g) || []);
  assert.deepStrictEqual(Array.from(new Set(nums)), ['5']);
});

t('примеры в examples/ разбираются', () => {
  const dir = path.join(__dirname, '..', 'examples');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  assert.ok(files.length >= 4);
  files.forEach(f => {
    const payload = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const r = core.runCheck(payload);
    assert.ok(r.summary);
  });
});

t('case-3 ловится, case-1 чистый', () => {
  const dir = path.join(__dirname, '..', 'examples');
  const p3 = JSON.parse(fs.readFileSync(path.join(dir, 'case-3.json'), 'utf8'));
  assert.strictEqual(core.runCheck(p3).ok, false);
  const p1 = JSON.parse(fs.readFileSync(path.join(dir, 'case-1.json'), 'utf8'));
  assert.strictEqual(core.runCheck(p1).ok, true);
});

console.log(`\n${passed} тестов пройдено`);
