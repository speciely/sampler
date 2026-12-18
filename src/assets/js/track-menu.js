/*
 * Speciely Sampler — per-track "•••" menu and the "only in Speciely" notice.
 * The menu entries are placeholders: each one opens a notice that these
 * features exist only in the real Speciely, not in Sampler.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  const MENU_GROUPS = [
    [
      { key: 'playNext', icon: 'next' },
      { key: 'addToQueue', icon: 'listPlus' },
    ],
    [
      { key: 'addToPlaylist', icon: 'plusSquare' },
      { key: 'saveToLibrary', icon: 'heart' },
    ],
    [
      { key: 'goToArtist', icon: 'user' },
      { key: 'goToAlbum', icon: 'disc' },
      { key: 'share', icon: 'share' },
    ],
    [
      { key: 'showCredits', icon: 'info' },
    ],
  ];

  S.initTrackMenu = function initTrackMenu() {
    const list = document.getElementById('tracklist');
    if (!list) return;

    const menu = S.el('div', 'track-menu');
    menu.id = 'track-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', S.t('trackOptions'));
    menu.hidden = true;

    const items = [];
    MENU_GROUPS.forEach((group, groupIndex) => {
      if (groupIndex > 0) {
        const separator = S.el('div', 'track-menu-sep');
        separator.setAttribute('role', 'separator');
        menu.append(separator);
      }
      group.forEach((entry) => {
        const item = S.el('button', 'track-menu-item');
        item.type = 'button';
        item.setAttribute('role', 'menuitem');
        item.setAttribute('tabindex', '-1');
        item.dataset.action = entry.key;
        item.innerHTML = `${S.icon(entry.icon)}<span class="track-menu-label"></span>`;
        item.querySelector('.track-menu-label').textContent = S.t(entry.key);
        menu.append(item);
        items.push(item);
      });
    });

    const backdrop = S.el('div', 'notice-backdrop');
    backdrop.id = 'feature-notice';
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <div class="notice" role="alertdialog" aria-modal="true" aria-labelledby="feature-notice-title" aria-describedby="feature-notice-text">
        <h2 class="notice-title" id="feature-notice-title"></h2>
        <p class="notice-text" id="feature-notice-text"></p>
        <button class="notice-btn" id="feature-notice-close" type="button"></button>
      </div>
    `;
    const noticeTitle = backdrop.querySelector('#feature-notice-title');
    const noticeText = backdrop.querySelector('#feature-notice-text');
    const noticeClose = backdrop.querySelector('#feature-notice-close');
    noticeTitle.textContent = S.t('unavailableTitle');
    noticeClose.textContent = S.t('unavailableClose');

    document.body.append(menu, backdrop);

    let openTrigger = null;
    let noticeTrigger = null;
    let noticeOpen = false;

    function setInert(active) {
      [
        document.querySelector('.skip-link'),
        document.querySelector('.topbar'),
        document.getElementById('main'),
        document.getElementById('player'),
      ]
        .filter(Boolean)
        .forEach((node) => {
          if (active) node.setAttribute('inert', '');
          else node.removeAttribute('inert');
        });
    }

    function menuIsOpen() {
      return !menu.hidden && openTrigger !== null;
    }

    function closeMenu(restoreFocus) {
      if (!menuIsOpen()) return;
      menu.hidden = true;
      const trigger = openTrigger;
      openTrigger = null;
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus && trigger) trigger.focus();
    }

    function positionMenu(trigger) {
      menu.style.left = '8px';
      menu.style.top = '8px';
      const rect = trigger.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const margin = 8;
      let left = rect.right - menuRect.width;
      if (left < margin) left = margin;
      if (left + menuRect.width > window.innerWidth - margin) left = Math.max(margin, window.innerWidth - margin - menuRect.width);
      let top = rect.bottom + 6;
      if (top + menuRect.height > window.innerHeight - margin) {
        top = rect.top - 6 - menuRect.height;
        if (top < margin) top = margin;
      }
      menu.style.left = `${Math.round(left)}px`;
      menu.style.top = `${Math.round(top)}px`;
    }

    function openMenu(trigger) {
      closeMenu(false);
      openTrigger = trigger;
      menu.hidden = false;
      positionMenu(trigger);
      trigger.setAttribute('aria-expanded', 'true');
      if (items[0]) items[0].focus();
    }

    function onDocumentPointerDown(event) {
      if (!menuIsOpen()) return;
      if (menu.contains(event.target) || openTrigger.contains(event.target)) return;
      closeMenu(false);
    }

    function onViewportChange(event) {
      if (!menuIsOpen()) return;
      /* Let the menu scroll itself on short screens. */
      if (event && event.type === 'scroll' && event.target instanceof Node && menu.contains(event.target)) return;
      closeMenu(false);
    }

    function onMenuKeydown(event) {
      if (!menuIsOpen()) return;
      const current = items.indexOf(document.activeElement);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[(current + 1 + items.length) % items.length].focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[(current - 1 + items.length) % items.length].focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0].focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (event.key === 'Escape' || event.key === 'Tab') {
        event.preventDefault();
        closeMenu(true);
      }
    }

    function openNotice(feature, trigger) {
      noticeText.textContent = S.t('unavailableMessage', { feature });
      noticeTrigger = trigger;
      noticeOpen = true;
      backdrop.hidden = false;
      setInert(true);
      noticeClose.focus();
    }

    function closeNotice() {
      if (!noticeOpen) return;
      noticeOpen = false;
      backdrop.hidden = true;
      setInert(false);
      const target = noticeTrigger && document.contains(noticeTrigger) ? noticeTrigger : null;
      noticeTrigger = null;
      if (target) target.focus();
    }

    function onDocumentKeydown(event) {
      if (!noticeOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeNotice();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        noticeClose.focus();
      }
    }

    list.addEventListener('click', (event) => {
      const trigger = event.target instanceof Element ? event.target.closest('.track-menu-btn') : null;
      if (!trigger) return;
      if (openTrigger === trigger && menuIsOpen()) {
        closeMenu(true);
        return;
      }
      openMenu(trigger);
    });

    menu.addEventListener('click', (event) => {
      const item = event.target instanceof Element ? event.target.closest('.track-menu-item') : null;
      if (!item) return;
      const trigger = openTrigger;
      closeMenu(false);
      openNotice(S.t(item.dataset.action), trigger);
    });

    menu.addEventListener('keydown', onMenuKeydown);
    document.addEventListener('pointerdown', onDocumentPointerDown, true);
    document.addEventListener('keydown', onDocumentKeydown);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) closeNotice();
    });
    noticeClose.addEventListener('click', closeNotice);
  };
})();
