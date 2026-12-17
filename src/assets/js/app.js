/*
 * Speciely Sampler — renders the album page and error view, then starts the app.
 * Load this file after core.js, config.js, player.js, and player-events.js.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  function renderError(error) {
    document.body.classList.remove('has-player');
    S.app.setAttribute('aria-busy', 'false');
    S.app.innerHTML = '';

    const box = S.el('section', 'state state--error');
    box.setAttribute('role', 'alert');
    box.innerHTML = `<span class="state-icon">${S.icon('alert')}</span><h1 class="state-title">Could not load the album</h1><p class="state-message"></p><p class="state-hint">Check <code>src/content/album.yml</code> and the track files, then reload the page. Help is in <code>src/README.md</code> and <code>SUPPORT.md</code>.</p>`;
    box.querySelector('.state-message').textContent = error && error.message ? error.message : 'An unknown error occurred.';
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
      toggle.textContent = expanded ? 'Less' : 'More…';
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
    document.title = `${album.title} – ${album.artist}`;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', album.description || `Listen to ${album.title} by ${album.artist} directly on this page.`);
    }

    const hasTracks = tracks.length > 0;
    S.app.setAttribute('aria-busy', 'false');
    S.app.innerHTML = `
      <section class="hero" aria-labelledby="album-title">
        <div class="hero-inner">
          <div class="hero-cover"><img id="hero-cover-img" decoding="async" width="800" height="800" alt=""></div>
          <div class="hero-info">
            <p class="eyebrow">Album</p>
            <h1 class="hero-title" id="album-title"></h1>
            <p class="hero-artist" id="album-artist"></p>
            <div class="hero-desc-wrap" id="album-desc-wrap" hidden>
              <p class="hero-desc" id="album-desc"></p>
              <button class="desc-toggle" id="desc-toggle" type="button" aria-expanded="false" aria-controls="album-desc" hidden>More…</button>
            </div>
            <div class="hero-actions" id="hero-actions">
              <button class="play-circle" id="hero-play" type="button" aria-label="Play album" title="Play album">${S.icon('play')}</button>
            </div>
          </div>
        </div>
      </section>
      <section class="tracklist-panel" aria-label="Tracks">
        <div class="tracklist-head" aria-hidden="true">
          <span>#</span><span>Title</span><span>${S.icon('clock')}</span>
        </div>
        <ol class="tracklist" id="tracklist"></ol>
      </section>
    `;

    document.getElementById('album-title').textContent = album.title;
    S.applyCover(document.getElementById('hero-cover-img'), album.cover, `${album.title} cover`);

    const artistLine = document.getElementById('album-artist');
    const metaParts = [];
    if (album.year !== null) metaParts.push(String(album.year));
    metaParts.push(hasTracks ? `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}` : 'No tracks yet');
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
      list.append(S.el('li', 'tracklist-empty', 'No tracks yet. Add track files to the "tracks" list in content/album.yml.'));
      return;
    }

    tracks.forEach((track, index) => {
      const item = S.el('li', 'track');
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
      item.append(button);
      list.append(item);
    });

    const player = S.initPlayer(album, tracks);
    S.bindPlayerEvents(player);
    player.loadDurations();
  }

  async function main() {
    try {
      const { album, tracks } = await S.loadAlbum();
      renderApp(album, tracks);
    } catch (error) {
      console.error('[Sampler]', error);
      renderError(error);
    }
  }

  main();
})();
