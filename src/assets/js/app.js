/*
 * Speciely Sampler — renders the album page and error view, then starts the app.
 * Load this file after core.js, i18n.js, config.js, player.js, player-extras.js,
 * player-events.js, and track-menu.js.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  function renderError(error) {
    document.body.classList.remove('has-player');
    S.app.setAttribute('aria-busy', 'false');
    S.app.innerHTML = '';

    /* Fall back to English text when even en.json could not be loaded. */
    function label(key, fallback) {
      const value = S.t(key);
      return value === key ? fallback : value;
    }

    const box = S.el('section', 'state state--error');
    box.setAttribute('role', 'alert');
    box.innerHTML = `<span class="state-icon">${S.icon('alert')}</span><h1 class="state-title"></h1><p class="state-message"></p><p class="state-hint">${label('errorHint', 'Check <code>src/README.md</code> and <code>SUPPORT.md</code> for help, then reload the page.')}</p>`;
    box.querySelector('.state-title').textContent = label('errorTitle', 'Could not load the album');
    box.querySelector('.state-message').textContent = error && error.message ? error.message : label('errorUnknown', 'An unknown error occurred.');
    S.app.append(box);
  }

  function setupExpandableDescription(wrap, desc, toggle) {
    let expanded = false;
    let resizeTimer = 0;

    function measure() {
      if (expanded) wrap.classList.remove('is-expanded');
      const overflows = desc.scrollHeight > desc.clientHeight + 2;
      if (expanded) wrap.classList.add('is-expanded');
      toggle.hidden = !overflows;
    }

    toggle.addEventListener('click', () => {
      expanded = !expanded;
      wrap.classList.toggle('is-expanded', expanded);
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = S.t(expanded ? 'less' : 'more');
      measure();
    });

    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 120);
    });

    measure();
  }

  function renderApp(album, tracks) {
    document.documentElement.style.setProperty('--accent', album.accent);
    document.documentElement.style.setProperty('--accent-ink', S.contrastInk(album.accent));
    document.documentElement.style.setProperty('--accent-text', S.readableAccent(album.accent));
    document.title = `${album.title} – ${album.artist}`;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', album.description || S.t('metaDescription', { title: album.title, artist: album.artist }));
    }

    const hasTracks = tracks.length > 0;
    S.app.setAttribute('aria-busy', 'false');
    S.app.innerHTML = `
      <section class="hero" aria-labelledby="album-title">
        <div class="hero-inner">
          <div class="hero-cover"><img id="hero-cover-img" decoding="async" fetchpriority="high" width="800" height="800" alt=""></div>
          <div class="hero-info">
            <p class="eyebrow">${S.t('eyebrow')}</p>
            <h1 class="hero-title" id="album-title"></h1>
            <p class="hero-artist" id="album-artist"></p>
            <div class="hero-desc-wrap" id="album-desc-wrap" hidden>
              <p class="hero-desc" id="album-desc"></p>
              <button class="desc-toggle" id="desc-toggle" type="button" aria-expanded="false" aria-controls="album-desc" hidden>${S.t('more')}</button>
            </div>
            <div class="hero-actions" id="hero-actions">
              <button class="play-circle" id="hero-play" type="button" aria-label="${S.t('playAlbum')}" title="${S.t('playAlbum')}">${S.icon('play')}</button>
              <button class="pill-link pill-share" id="btn-share" type="button" aria-label="${S.t('share')}" title="${S.t('share')}">${S.icon('share')}<span>${S.t('share')}</span></button>
            </div>
          </div>
        </div>
      </section>
      <section class="tracklist-panel" aria-label="${S.t('tracksLabel')}">
        <div class="tracklist-head" aria-hidden="true">
          <span>#</span><span>${S.t('titleColumn')}</span><span>${S.icon('clock')}</span>
        </div>
        <ol class="tracklist" id="tracklist"></ol>
      </section>
    `;

    document.getElementById('album-title').textContent = album.title;
    S.applyCover(document.getElementById('hero-cover-img'), album.cover, S.t('albumCoverAlt', { title: album.title }));

    const artistLine = document.getElementById('album-artist');
    const metaParts = [];
    if (album.year !== null) metaParts.push(String(album.year));
    metaParts.push(hasTracks ? S.t(tracks.length === 1 ? 'trackCountOne' : 'trackCountMany', { count: tracks.length }) : S.t('noTracks'));
    artistLine.append(S.el('span', 'artist-name', album.artist));
    metaParts.forEach((part) => {
      const dot = S.el('span', 'dot', '•');
      dot.setAttribute('aria-hidden', 'true');
      artistLine.append(dot, S.el('span', 'meta-item', part));
    });
    const totalDot = S.el('span', 'dot', '•');
    totalDot.id = 'hero-total-dot';
    totalDot.setAttribute('aria-hidden', 'true');
    totalDot.hidden = true;
    const totalEl = S.el('span', 'meta-item');
    totalEl.id = 'hero-total';
    totalEl.hidden = true;
    artistLine.append(totalDot, totalEl);

    if (album.description) {
      const descWrap = document.getElementById('album-desc-wrap');
      const descEl = document.getElementById('album-desc');
      const descToggle = document.getElementById('desc-toggle');
      descEl.textContent = album.description;
      descWrap.hidden = false;
      setupExpandableDescription(descWrap, descEl, descToggle);
    }

    const heroPlay = document.getElementById('hero-play');
    const heroActions = document.getElementById('hero-actions');
    if (!hasTracks) heroPlay.disabled = true;
    album.links.forEach((link) => {
      const anchor = S.el('a', 'pill-link');
      anchor.href = link.url;
      if (/^https?:/i.test(link.url)) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      }
      anchor.innerHTML = S.icon('link');
      anchor.append(S.el('span', '', link.label));
      heroActions.append(anchor);
    });

    const list = document.getElementById('tracklist');
    if (!hasTracks) {
      list.append(S.el('li', 'tracklist-empty', S.t('emptyList')));
      return;
    }

    tracks.forEach((track, index) => {
      const item = S.el('li', 'track');
      item.style.setProperty('--i', String(Math.min(index, 8)));
      const button = S.el('button', 'track-btn');
      button.type = 'button';
      button.innerHTML = `
        <span class="track-index">
          <span class="track-num">${index + 1}</span>
          <span class="track-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        </span>
        <span class="track-main">
          <span class="track-title"></span>
          <span class="track-artist"></span>
        </span>
        <span class="track-duration"></span>
      `;
      button.querySelector('.track-title').textContent = track.title;
      button.querySelector('.track-artist').textContent = track.artist;
      button.querySelector('.track-duration').textContent = track.duration !== null ? S.formatTime(track.duration) : '';
      const menuButton = S.el('button', 'icon-btn track-menu-btn');
      menuButton.type = 'button';
      menuButton.setAttribute('aria-label', S.t('trackOptionsFor', { title: track.title }));
      menuButton.setAttribute('aria-haspopup', 'menu');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-controls', 'track-menu');
      menuButton.innerHTML = S.icon('more');
      item.append(button, menuButton);
      list.append(item);
    });

    const player = S.initPlayer(album, tracks);
    S.initTrackMenu();
    S.extendPlayer(player);
    S.bindPlayerEvents(player);
    player.loadDurations();
  }

  async function main() {
    try {
      await S.setLanguage('en');
      const { album, tracks } = await S.loadAlbum();
      await S.setLanguage(album.language);
      renderApp(album, tracks);
    } catch (error) {
      console.error('[Sampler]', error);
      renderError(error);
    }
  }

  main();
})();
