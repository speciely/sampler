/*
 * Speciely Sampler — loads page-language tables from assets/i18n/<code>.json.
 * Set "language" in content/album.yml. Missing keys and missing files fall
 * back to English (assets/i18n/en.json).
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});
  const DEFAULT_LANG = 'en';
  const I18N_BASE = new URL('assets/i18n/', document.baseURI);
  const cache = {};
  let fallbackTable = {};

  function normalize(code) {
    return String(code || '')
      .trim()
      .toLowerCase()
      .split('-')[0]
      .replace(/[^a-z]/g, '');
  }

  async function loadTable(code) {
    if (Object.prototype.hasOwnProperty.call(cache, code)) return cache[code];
    const file = `assets/i18n/${code}.json`;
    let response;
    try {
      response = await fetch(new URL(`${code}.json`, I18N_BASE), { cache: 'no-cache' });
    } catch (_) {
      throw new Error(`Could not load ${file}. Open the site through a web server and check that the file exists.`);
    }
    if (!response.ok) throw new Error(`Could not load ${file} (HTTP ${response.status}).`);
    let data;
    try {
      data = await response.json();
    } catch (_) {
      throw new Error(`${file} is not valid JSON.`);
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error(`${file} must contain a JSON object with text strings.`);
    }
    Object.keys(data).forEach((key) => {
      if (typeof data[key] !== 'string') throw new Error(`${file}: "${key}" must be a text string.`);
    });
    cache[code] = data;
    return data;
  }

  S.lang = DEFAULT_LANG;
  S.translations = {};

  S.t = function t(key, vars) {
    let text = Object.prototype.hasOwnProperty.call(S.translations, key) ? S.translations[key] : null;
    if (text === null && Object.prototype.hasOwnProperty.call(fallbackTable, key)) text = fallbackTable[key];
    if (text === null) text = key;
    if (vars) {
      Object.keys(vars).forEach((name) => {
        text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), () => String(vars[name]));
      });
    }
    return text;
  };

  S.setLanguage = async function setLanguage(code) {
    const clean = String(code || DEFAULT_LANG).trim();
    const english = await loadTable(DEFAULT_LANG);
    fallbackTable = english;

    const base = normalize(clean) || DEFAULT_LANG;
    let table = english;
    let lang = DEFAULT_LANG;
    let supported = base === DEFAULT_LANG;

    if (!supported) {
      try {
        table = await loadTable(base);
        lang = base;
        supported = true;
      } catch (error) {
        console.warn(`[Sampler] ${error.message} Falling back to English.`);
      }
    }

    if (supported && lang !== DEFAULT_LANG) {
      const missing = Object.keys(english).filter((key) => !Object.prototype.hasOwnProperty.call(table, key));
      if (missing.length) console.warn(`[Sampler] assets/i18n/${lang}.json is missing keys: ${missing.join(', ')}`);
    }

    S.translations = table;
    S.lang = supported ? lang : DEFAULT_LANG;
    document.documentElement.lang = supported ? clean : DEFAULT_LANG;
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      const value = S.t(key);
      if (value !== key) node.textContent = value;
    });
  };
})();
