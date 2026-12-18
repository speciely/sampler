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
    share: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>`,
    shuffle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.8-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>`,
    repeat: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
    repeatOne: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/></svg>`,
    alert: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
    more: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>`,
    listPlus: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><path d="M11 12H3"/><path d="M16 6H3"/><path d="M16 18H3"/><path d="M18 9v6"/><path d="M21 12h-6"/></svg>`,
    plusSquare: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>`,
    info: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
    heart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    user: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    disc: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE_SVG}><circle cx="12" cy="12" r="10"/><path d="M6 12c0-1.7.7-3.2 2-4.2"/><circle cx="12" cy="12" r="2"/><path d="M18 12c0 1.7-.7 3.2-2 4.2"/></svg>`,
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

  let announceTimer = 0;

  S.announce = function announce(message) {
    const region = document.getElementById('sr-announcer');
    if (!region) return;
    region.textContent = '';
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => {
      region.textContent = message;
    }, 40);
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
    const min = S.t ? S.t('minuteShort') : 'min';
    const hr = S.t ? S.t('hourShort') : 'hr';
    if (minutes < 60) return `${minutes} ${min}`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} ${hr} ${rest} ${min}` : `${hours} ${hr}`;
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

  /* Colour helpers: readable button text and readable accent text on dark. */
  function parseHex(hex) {
    const clean = String(hex || '').trim().replace(/^#/, '');
    let r;
    let g;
    let b;
    if (clean.length === 3 || clean.length === 4) {
      r = parseInt(clean[0] + clean[0], 16);
      g = parseInt(clean[1] + clean[1], 16);
      b = parseInt(clean[2] + clean[2], 16);
    } else if (clean.length === 6 || clean.length === 8) {
      r = parseInt(clean.slice(0, 2), 16);
      g = parseInt(clean.slice(2, 4), 16);
      b = parseInt(clean.slice(4, 6), 16);
    } else {
      return null;
    }
    if (![r, g, b].every(Number.isFinite)) return null;
    return { r, g, b };
  }

  function channelLum(value) {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }

  function luminance(rgb) {
    return 0.2126 * channelLum(rgb.r) + 0.7152 * channelLum(rgb.g) + 0.0722 * channelLum(rgb.b);
  }

  function contrast(a, b) {
    const hi = Math.max(a, b);
    const lo = Math.min(a, b);
    return (hi + 0.05) / (lo + 0.05);
  }

  function toHex(rgb) {
    return `#${[rgb.r, rgb.g, rgb.b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
  }

  S.contrastInk = function contrastInk(hex) {
    const rgb = parseHex(hex) || parseHex(S.DEFAULT_ACCENT);
    const lum = luminance(rgb);
    return contrast(lum, 0) >= contrast(lum, 1) ? '#000000' : '#ffffff';
  };

  S.readableAccent = function readableAccent(hex) {
    const rgb = parseHex(hex) || parseHex(S.DEFAULT_ACCENT);
    const panelLum = luminance({ r: 18, g: 18, b: 18 });
    if (contrast(luminance(rgb), panelLum) >= 4.5) return toHex(rgb);
    for (let step = 1; step <= 20; step++) {
      const t = step / 20;
      const mixed = {
        r: rgb.r + (255 - rgb.r) * t,
        g: rgb.g + (255 - rgb.g) * t,
        b: rgb.b + (255 - rgb.b) * t,
      };
      if (contrast(luminance(mixed), panelLum) >= 4.5) return toHex(mixed);
    }
    return '#ffffff';
  };

  /* Share sheet when available, clipboard copy otherwise. */
  S.shareUrl = async function shareUrl(url, title, text) {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return 'shared';
      } catch (error) {
        if (error && error.name === 'AbortError') return 'cancelled';
      }
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(url);
        return 'copied';
      }
    } catch (_) {
      /* Fall back to a temporary text area below. */
    }
    try {
      const area = document.createElement('textarea');
      area.value = url;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok ? 'copied' : 'failed';
    } catch (_) {
      return 'failed';
    }
  };
})();
