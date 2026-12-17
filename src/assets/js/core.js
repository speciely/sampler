/*
 * Speciely Sampler — shared constants, DOM references, icons, and helpers.
 * Every script attaches its exports to window.Sampler.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  S.CONTENT_BASE = new URL('content/', document.baseURI);
  S.PLACEHOLDER_COVER = new URL('assets/img/cover-placeholder.svg', document.baseURI).href;
  S.DEFAULT_ACCENT = '#1ed760';
  S.HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
  S.SAFE_LINK = /^(?:https?:\/\/|mailto:)/i;
  S.YAML_CDN_SOURCES = [
    { src: 'https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js', integrity: 'sha384-+pxiN6T7yvpryuJmE1gM9PX7yQit15auDb+ZwwvJOd/4be2Cie5/IuVXgQb/S9du' },
    { src: 'https://unpkg.com/js-yaml@4.1.0/dist/js-yaml.min.js', integrity: 'sha384-+pxiN6T7yvpryuJmE1gM9PX7yQit15auDb+ZwwvJOd/4be2Cie5/IuVXgQb/S9du' },
  ];

  S.app = document.getElementById('app');
  S.playerRoot = document.getElementById('player-root');
  S.toastEl = document.getElementById('toast');

  /* Icons: Lucide (https://lucide.dev, ISC License), inlined as SVG. */
  const STROKE_SVG = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
  const ICONS = {
    play: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true" focusable="false"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    pause: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    prev: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><polygon points="19 20 9 12 19 4 19 20" fill="currentColor" stroke="none"/><line x1="5" x2="5" y1="19" y2="5"/></svg>`,
    next: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" x2="19" y1="5" y2="19"/></svg>`,
    volume: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    mute: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`,
    chevronUp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><polyline points="18 15 12 9 6 15"/></svg>`,
    chevronDown: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><polyline points="6 9 12 15 18 9"/></svg>`,
    clock: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    link: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    alert: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
  };

  S.icon = function icon(name) {
    return `<span class="icon" aria-hidden="true">${ICONS[name]}</span>`;
  };

  S.el = function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  let toastTimer = 0;

  S.showToast = function showToast(message) {
    S.toastEl.textContent = message;
    S.toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      S.toastEl.hidden = true;
    }, 6000);
  };

  S.applyCover = function applyCover(img, src, alt) {
    img.alt = alt || '';
    img.onerror = () => {
      if (img.src !== S.PLACEHOLDER_COVER) img.src = S.PLACEHOLDER_COVER;
    };
    img.src = src || S.PLACEHOLDER_COVER;
  };

  S.formatTime = function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const total = Math.floor(seconds);
    const s = total % 60;
    const m = Math.floor(total / 60) % 60;
    const h = Math.floor(total / 3600);
    const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
    return `${h > 0 ? `${h}:` : ''}${mm}:${String(s).padStart(2, '0')}`;
  };

  S.formatTotal = function formatTotal(seconds) {
    const minutes = Math.max(1, Math.round(seconds / 60));
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
  };

  S.parseDuration = function parseDuration(value) {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
    const text = String(value).trim();
    if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
    const match = /^(?:(\d+):)?(\d{1,2}):(\d{1,2})$/.exec(text);
    if (!match) return null;
    const hours = match[1] ? Number(match[1]) : 0;
    const minutes = Number(match[2]);
    const seconds = Number(match[3]);
    if (minutes > 59 || seconds > 59) return null;
    return hours * 3600 + minutes * 60 + seconds;
  };

  S.resolvePath = function resolvePath(value, label) {
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`${label} must be a non-empty file path or URL.`);
    }
    const raw = value.trim();
    if (/^(?:https?:\/\/|data:)/i.test(raw)) return raw;
    try {
      return new URL(raw, S.CONTENT_BASE).href;
    } catch (_) {
      throw new Error(`${label} is not a valid path: "${raw}".`);
    }
  };

  S.resolveAsset = function resolveAsset(value, label) {
    if (value === null || value === undefined || value === '') return '';
    return S.resolvePath(value, label);
  };
})();
