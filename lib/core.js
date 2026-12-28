'use strict';
/**
 * Ядро скилла «Холодная рассылка RU» (Node.js, без зависимостей).
 * Три варианта письма на русском, проверка CTA, стоп-фраз, выдуманных фактов.
 */
const fs = require('fs');
const path = require('path');

const VERSION = '0.1.0';
const TEMPLATES = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'templates.json'), 'utf8')
);

const FIELD_LABELS = {
  name: 'имя получателя',
  company: 'компания получателя',
  sender: 'имя отправителя',
  sender_company: 'компания отправителя',
  product: 'название продукта',
  value: 'суть предложения',
  case: 'повод для письма',
  cta: 'призыв к действию'
};

const STOP_PHRASES = [
  'уважаемый клиент', 'уважаемый', 'уважаемая', 'всем привет',
  'здравствуйте, коллеги', 'кто в выигрыше', 'успейте', 'только сегодня',
  'последний шанс', 'бесплатно', 'акция', 'скидк', 'пирамид', 'доход',
  'заработок', 'крипт', 'быстрые деньги', 'вложи', 'гарантируем',
  'лучшее решение', 'уникальное предложение', 'уникальная возможность',
  'мы рады предложить вам', 'работает и приносит', 'без риска', '100%'
];

const CTA_ACTION_WORDS = [
  'ответьте', 'ответим', 'напишите', 'пишите', 'позвоните', 'перезоните',
  'дайте знать', 'скажите', 'обсудим', 'обсудите', 'выберете', 'выбрать',
  'ознакомьтесь', 'посмотрите', 'пришлите', 'запросите', 'подскажите',
  'выберите время', 'свяжитесь'
];
const CONTEXT_WORDS = ['ответ', 'пиш', 'звон', 'обсуд', 'встреч', 'созвон', 'вопрос',
  'дайте знать', 'ознаком', 'посмотр', 'пришл', 'запрос', 'выбер'];

const MAX_CTA_LEN = 220;
const MAX_BODY = { short: 700, medium: 1400, soft: 1200 };
const MAX_CAPS_WORD = 4;
const PLACEHOLDER_RE = /\[УТОЧНИТЬ: [^\]]+\]/g;

function clean(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value);
  return String(value).trim();
}

function placeholder(key) {
  return `[УТОЧНИТЬ: ${FIELD_LABELS[key] || key}]`;
}

function collectValues(payload) {
  payload = payload || {};
  const recipient = payload.recipient && typeof payload.recipient === 'object' ? payload.recipient : {};
  const sender = payload.sender && typeof payload.sender === 'object' ? payload.sender : {};
  const product = payload.product && typeof payload.product === 'object' ? payload.product : {};
  return {
    name: clean(recipient.name || payload.name),
    company: clean(recipient.company || payload.company),
    sender: clean(sender.name || payload.sender),
    sender_company: clean(sender.company || payload.sender_company),
    product: clean(product.name || payload.product),
    value: clean(product.value || payload.value),
    case: clean(payload.case || product.case),
    cta: clean(payload.cta)
  };
}

function render(variantKey, values) {
  const tpl = TEMPLATES.variants[variantKey];
  const missing = Object.keys(values).filter((k) => !values[k]);
  const sub = (text) => text.replace(/\{(\w+)\}/g, (m, key) => {
    const v = values[key];
    return v ? v : placeholder(key);
  });
  return {
    variant: variantKey,
    label: tpl.label,
    subject: sub(tpl.subject),
    body: tpl.body.map(sub).join('\n'),
    placeholders: missing.map(placeholder),
    missing_fields: missing
  };
}

function checkCta(cta) {
  const issues = [];
  cta = clean(cta);
  if (!cta) {
    issues.push({ level: 'error', code: 'cta_missing',
      message: 'CTA не задан — призыв к действию обязателен' });
    return issues;
  }
  const low = cta.toLowerCase();
  if (cta.length < 15) {
    issues.push({ level: 'warn', code: 'cta_short',
      message: 'CTA слишком короткий, получателю может быть непонятно, что делать' });
  }
  if (cta.length > MAX_CTA_LEN) {
    issues.push({ level: 'warn', code: 'cta_long',
      message: `CTA длиннее ${MAX_CTA_LEN} символов — сократите до одного действия` });
  }
  if (!CTA_ACTION_WORDS.some((w) => low.includes(w))) {
    issues.push({ level: 'error', code: 'cta_no_action',
      message: 'В CTA нет глагола действия (ответьте, позвоните, пришлите…)' });
  }
  if (!CONTEXT_WORDS.some((w) => low.includes(w))) {
    issues.push({ level: 'warn', code: 'cta_no_context',
      message: 'CTA не объясняет, что делать дальше (ответить, созвониться, посмотреть)' });
  }
  if ((low.match(/\?/g) || []).length > 1) {
    issues.push({ level: 'warn', code: 'cta_many_questions',
      message: 'Больше одного вопроса в CTA — оставьте один' });
  }
  if ((low.match(/!/g) || []).length > 1) {
    issues.push({ level: 'warn', code: 'cta_exclamation',
      message: 'Несколько восклицательных знаков — выглядит как спам' });
  }
  return issues;
}

function checkStopPhrases(text) {
  const issues = [];
  const low = (text || '').toLowerCase();
  const reported = [];
  for (const phrase of STOP_PHRASES) {
    if (reported.some((p) => p.includes(phrase) || phrase.includes(p))) continue;
    if (low.includes(phrase)) {
      reported.push(phrase);
      issues.push({ level: 'error', code: 'stop_phrase',
        message: `Стоп-фраза «${phrase}» — уберите или переформулируйте` });
    }
  }
  const caps = ((text || '').replace(/\[УТОЧНИТЬ[^\]]*\]/g, '')).match(/[А-ЯЁA-Z]{4,}/g) || [];
  for (const word of caps) {
    issues.push({ level: 'warn', code: 'caps',
      message: `Слово капсом «${word}» — замените на обычный регистр` });
  }
  if ((text || '').split('!').length - 1 > 1) {
    issues.push({ level: 'warn', code: 'exclamation',
      message: 'Больше одного восклицательного знака' });
  }
  if (/[🔥🚀💰🎁✅⭐️]/.test(text || '')) {
    issues.push({ level: 'warn', code: 'emoji',
      message: 'Эмодзи в деловом письме выглядят несерьёзно' });
  }
  return issues;
}

function flatten(value, out) {
  out = out || [];
  if (Array.isArray(value)) value.forEach((v) => flatten(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => flatten(v, out));
  else if (value !== null && value !== undefined) out.push(String(value));
  return out;
}

function checkInventedFacts(text, payload) {
  const known = new Set();
  flatten(payload, []).forEach((v) => (v.match(/\d+/g) || []).forEach((d) => known.add(d)));
  const issues = [];
  const nums = (text || '').match(/\d[\d\s.,%₽$€]*/g) || [];
  for (const num of nums) {
    const digits = num.match(/\d+/g) || [];
    if (digits.length && !digits.some((d) => known.has(d))) {
      issues.push({ level: 'error', code: 'invented_fact',
        message: `Число «${num.trim()}» отсутствует во входных данных — уберите или подставьте плейсхолдер` });
    }
  }
  return issues;
}

function checkBodyLength(text, variantKey) {
  const limit = MAX_BODY[variantKey] || MAX_BODY.medium;
  const issues = [];
  if ((text || '').length > limit) {
    issues.push({ level: 'warn', code: 'body_long',
      message: `Письмо длиннее ${limit} символов для варианта «${variantKey}»` });
  }
  if ((text || '').length < 120) {
    issues.push({ level: 'warn', code: 'body_short',
      message: 'Письмо короче 120 символов — добавьте суть предложения' });
  }
  return issues;
}

function generateAll(payload) {
  const values = collectValues(payload);
  const variants = ['short', 'medium', 'soft'].map((k) => {
    const v = render(k, values);
    const full = v.subject + '\n' + v.body;
    v.issues = checkCta(values.cta)
      .concat(checkStopPhrases(full))
      .concat(checkInventedFacts(full, payload))
      .concat(checkBodyLength(v.body, v.variant));
    v.ok = !v.issues.some((i) => i.level === 'error');
    return v;
  });
  return {
    version: VERSION,
    input_fields: values,
    variants,
    placeholders: Array.from(new Set(variants.flatMap((v) => v.placeholders))).sort(),
    cta_issues: checkCta(values.cta),
    ok: variants.every((v) => v.ok)
  };
}

function runCheck(payload) {
  const result = generateAll(payload);
  const all = result.variants.flatMap((v) => v.issues);
  const errors = all.filter((i) => i.level === 'error').length;
  const warnings = all.filter((i) => i.level === 'warn').length;
  result.summary = {
    variants: result.variants.length,
    errors,
    warnings,
    placeholders: result.placeholders.length,
    verdict: errors === 0 ? 'готово к отправке' : 'нужны правки'
  };
  return result;
}

module.exports = {
  VERSION, TEMPLATES, FIELD_LABELS, STOP_PHRASES, CTA_ACTION_WORDS,
  collectValues, render, checkCta, checkStopPhrases, checkInventedFacts,
  checkBodyLength, generateAll, runCheck
};
