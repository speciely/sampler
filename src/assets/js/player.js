/*
 * Speciely Sampler — player bar markup, fullscreen view, playback modes, and actions.
 * S.initPlayer(album, tracks) returns an API object used by player-events.js.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  S.initPlayer = function initPlayer(album, tracks) {
    document.body.classList.add('has-player');
    const t = S.t;

    S.playerRoot.innerHTML = `
      <div class="fullscreen-player" id="fullscreen-player" role="dialog" aria-modal="true" aria-labelledby="fs-heading" hidden>
        <div class="fs-inner">
          <div class="fs-top">
            <button class="icon-btn" id="fs-close" type="button" aria-label="${t('closePlayer')}" title="${t('closePlayer')}">${S.icon('chevronDown')}</button>
            <span class="fs-heading" id="fs-heading">${t('nowPlaying')}</span>
            <button class="icon-btn" id="fs-share" type="button" aria-label="${t('share')}" title="${t('share')}">${S.icon('share')}</button>
          </div>
          <div class="fs-art">
            <div class="fs-cover-wrap"><img class="fs-cover" id="fs-cover" width="640" height="640" alt=""></div>
          </div>
          <div class="fs-meta">
            <span class="fs-title" id="fs-title"></span>
            <span class="fs-artist" id="fs-artist"></span>
          </div>
          <div class="fs-timeline">
            <input class="range" id="fs-seek" type="range" min="0" max="1000" step="1" value="0" aria-label="${t('seek')}" disabled>
            <div class="fs-times">
              <span class="time" id="fs-time-current">0:00</span>
              <span class="time" id="fs-time-total">0:00</span>
            </div>
          </div>
          <div class="fs-controls">
            <button class="icon-btn mode-btn" id="fs-btn-shuffle" type="button" aria-label="${t('shuffle')}" aria-pressed="false" title="${t('shuffle')}">${S.icon('shuffle')}</button>
            <button class="icon-btn" id="fs-btn-prev" type="button" aria-label="${t('previousTrack')}" title="${t('previousTrack')}">${S.icon('prev')}</button>
            <button class="player-toggle fs-toggle" id="fs-btn-toggle" type="button" aria-label="${t('play')}" title="${t('play')}">${S.icon('play')}</button>
            <button class="icon-btn" id="fs-btn-next" type="button" aria-label="${t('nextTrack')}" title="${t('nextTrack')}">${S.icon('next')}</button>
            <button class="icon-btn mode-btn" id="fs-btn-repeat" type="button" aria-label="${t('repeatOffLabel')}" title="${t('repeatOffLabel')}">${S.icon('repeat')}</button>
          </div>
        </div>
      </div>
      <footer class="player" id="player" aria-label="${t('playerLabel')}">
        <div class="player-inner">
          <button class="player-now" id="btn-expand" type="button" aria-label="${t('openPlayer')}" aria-expanded="false" aria-controls="fullscreen-player" aria-haspopup="dialog">
            <span class="player-cover-wrap"><img class="player-cover" id="player-cover" width="54" height="54" alt=""></span>
            <span class="player-meta">
              <span class="player-title" id="player-title"></span>
              <span class="player-artist" id="player-artist"></span>
            </span>
            <span class="player-expand" aria-hidden="true">${S.icon('chevronUp')}</span>
          </button>
          <div class="player-controls">
            <button class="icon-btn mode-btn" id="btn-shuffle" type="button" aria-label="${t('shuffle')}" aria-pressed="false" title="${t('shuffle')}">${S.icon('shuffle')}</button>
            <button class="icon-btn" id="btn-prev" type="button" aria-label="${t('previousTrack')}" title="${t('previousTrack')}">${S.icon('prev')}</button>
            <button class="player-toggle" id="btn-toggle" type="button" aria-label="${t('play')}" title="${t('play')}">${S.icon('play')}</button>
            <button class="icon-btn" id="btn-next" type="button" aria-label="${t('nextTrack')}" title="${t('nextTrack')}">${S.icon('next')}</button>
            <button class="icon-btn mode-btn" id="btn-repeat" type="button" aria-label="${t('repeatOffLabel')}" title="${t('repeatOffLabel')}">${S.icon('repeat')}</button>
          </div>
          <div class="player-timeline">
            <span class="time" id="time-current">0:00</span>
            <input class="range" id="seek" type="range" min="0" max="1000" step="1" value="0" aria-label="${t('seek')}" disabled>
            <span class="time" id="time-total">0:00</span>
          </div>
          <div class="player-right">
            <button class="icon-btn" id="btn-mute" type="button" aria-label="${t('mute')}" aria-pressed="false" title="${t('mute')}">${S.icon('volume')}</button>
            <input class="range range--volume" id="volume" type="range" min="0" max="1" step="0.01" value="1" aria-label="${t('volume')}">
          </div>
        </div>
      </footer>
    `;

    const audio = new Audio();
    audio.preload = 'metadata';

    const els = {
      heroPlay: document.getElementById('hero-play'),
      heroShare: document.getElementById('btn-share'),
      playerEl: document.getElementById('player'),
      btnExpand: document.getElementById('btn-expand'),
      playerCover: document.getElementById('player-cover'),
      playerTitle: document.getElementById('player-title'),
      playerArtist: document.getElementById('player-artist'),
      btnToggle: document.getElementById('btn-toggle'),
      btnPrev: document.getElementById('btn-prev'),
      btnNext: document.getElementById('btn-next'),
      btnShuffle: document.getElementById('btn-shuffle'),
      btnRepeat: document.getElementById('btn-repeat'),
      btnMute: document.getElementById('btn-mute'),
      seek: document.getElementById('seek'),
      volume: document.getElementById('volume'),
      timeCurrent: document.getElementById('time-current'),
      timeTotal: document.getElementById('time-total'),
      fsEl: document.getElementById('fullscreen-player'),
      fsInner: document.querySelector('#fullscreen-player .fs-inner'),
      fsClose: document.getElementById('fs-close'),
      fsShare: document.getElementById('fs-share'),
      fsCover: document.getElementById('fs-cover'),
      fsTitle: document.getElementById('fs-title'),
      fsArtist: document.getElementById('fs-artist'),
      fsToggle: document.getElementById('fs-btn-toggle'),
      fsPrev: document.getElementById('fs-btn-prev'),
      fsNext: document.getElementById('fs-btn-next'),
      fsShuffle: document.getElementById('fs-btn-shuffle'),
      fsRepeat: document.getElementById('fs-btn-repeat'),
      fsSeek: document.getElementById('fs-seek'),
      fsTimeCurrent: document.getElementById('fs-time-current'),
      fsTimeTotal: document.getElementById('fs-time-total'),
    };
    const trackItems = Array.from(document.querySelectorAll('.track'));
    const trackButtons = trackItems.map((item) => item.querySelector('.track-btn'));
    const inertTargets = [
      document.querySelector('.skip-link'),
      document.querySelector('.topbar'),
      document.getElementById('main'),
      els.playerEl,
    ].filter(Boolean);
    const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

    const state = {
      currentIndex: 0,
      isPlaying: false,
      isSeeking: false,
      isFullscreenOpen: false,
      lastVolume: 1,
      shuffle: false,
      repeat: 'off',
      order: [],
      queuePos: 0,
      announcedIndex: -1,
      lastFocused: null,
    };
    let fsCloseTimer = 0;

    if (tracks.length < 2) {
      els.btnPrev.disabled = true;
      els.btnNext.disabled = true;
      els.fsPrev.disabled = true;
      els.fsNext.disabled = true;
      if (els.btnShuffle) els.btnShuffle.disabled = true;
      if (els.fsShuffle) els.fsShuffle.disabled = true;
    }

    function focusEl(el) {
      try {
        el.focus({ preventScroll: true });
      } catch (_) {
        el.focus();
      }
    }

    function setBackgroundInert(active) {
      inertTargets.forEach((node) => {
        if (active) node.setAttribute('inert', '');
        else node.removeAttribute('inert');
      });
    }

    function playerDuration() {
      const d = audio.duration;
      return Number.isFinite(d) && d > 0 ? d : 0;
    }

    function paintRange(input) {
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      const value = Number(input.value);
      const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
      input.style.setProperty('--fill', `${Math.max(0, Math.min(100, pct))}%`);
    }

    function paintTimeline() {
      const d = playerDuration();
      if (!d) return;
      const current = Math.min(audio.currentTime || 0, d);
      const position = String(Math.round((current / d) * 1000));
      const label = S.formatTime(current);
      [els.seek, els.fsSeek].forEach((input) => {
        input.value = position;
        paintRange(input);
      });
      els.timeCurrent.textContent = label;
      els.fsTimeCurrent.textContent = label;
    }

    function updatePlayButtons() {
      const albumLabel = t(state.isPlaying ? 'pauseAlbum' : 'playAlbum');
      els.heroPlay.innerHTML = S.icon(state.isPlaying ? 'pause' : 'play');
      els.heroPlay.setAttribute('aria-label', albumLabel);
      els.heroPlay.setAttribute('title', albumLabel);

      const label = t(state.isPlaying ? 'pause' : 'play');
      const icon = S.icon(state.isPlaying ? 'pause' : 'play');
      [els.btnToggle, els.fsToggle].forEach((button) => {
        button.innerHTML = icon;
        button.setAttribute('aria-label', label);
        button.setAttribute('title', label);
      });
    }

    function syncTrackList() {
      trackButtons.forEach((button, index) => {
        const item = trackItems[index];
        const active = index === state.currentIndex;
        item.classList.toggle('is-active', active);
        item.classList.toggle('is-playing', active && state.isPlaying);
        if (active) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
        const track = tracks[index];
        button.setAttribute('aria-label', t(active && state.isPlaying ? 'pauseTrack' : 'playTrack', { title: track.title, artist: track.artist }));
      });
    }

    function syncPlayState() {
      updatePlayButtons();
      syncTrackList();
      if (state.isPlaying && tracks.length && state.announcedIndex !== state.currentIndex) {
        state.announcedIndex = state.currentIndex;
        const track = tracks[state.currentIndex];
        S.announce(t('announceTrack', { title: track.title, artist: track.artist }));
      }
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.playbackState = state.isPlaying ? 'playing' : 'paused';
        } catch (_) {
          /* Media Session is optional. */
        }
      }
    }

    function updateMediaSession(track) {
      if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
      try {
        const art = track.cover || album.cover;
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist,
          album: album.title,
          artwork: art ? [{ src: art }] : [],
        });
      } catch (_) {
        /* Media Session is optional. */
      }
    }

    function playAudio() {
      const promise = audio.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch((error) => {
          if (error && error.name === 'AbortError') return;
          if (audio.error) {
            S.showToast(t('trackToastError', { title: tracks[state.currentIndex].title }));
          }
        });
      }
    }

    function loadTrack(index, autoplay) {
      state.currentIndex = index;
      const track = tracks[index];
      audio.src = track.audio;
      els.playerTitle.textContent = track.title;
      els.playerArtist.textContent = track.artist;
      els.fsTitle.textContent = track.title;
      els.fsArtist.textContent = track.artist;
      S.applyCover(els.playerCover, track.cover || album.cover, '');
      S.applyCover(els.fsCover, track.cover || album.cover, '');
      [els.seek, els.fsSeek].forEach((input) => {
        input.value = '0';
        input.disabled = true;
        paintRange(input);
      });
      els.timeCurrent.textContent = '0:00';
      els.fsTimeCurrent.textContent = '0:00';
      const total = track.duration !== null ? S.formatTime(track.duration) : '0:00';
      els.timeTotal.textContent = total;
      els.fsTimeTotal.textContent = total;
      updateMediaSession(track);
      syncPlayState();
      audio.load();
      if (autoplay) playAudio();
    }

    function togglePlay() {
      if (!tracks.length) return;
      if (audio.paused) playAudio();
      else audio.pause();
    }

    function selectTrack(index) {
      if (index === state.currentIndex) togglePlay();
      else loadTrack(index, true);
    }

    function syncMuteButton() {
      const muted = audio.muted || audio.volume === 0;
      const label = t(muted ? 'unmute' : 'mute');
      els.btnMute.innerHTML = S.icon(muted ? 'mute' : 'volume');
      els.btnMute.setAttribute('aria-label', label);
      els.btnMute.setAttribute('title', label);
      els.btnMute.setAttribute('aria-pressed', String(muted));
    }

    function applyVolume(value) {
      const next = Math.max(0, Math.min(1, value));
      audio.muted = false;
      audio.volume = next;
      if (next > 0) state.lastVolume = next;
      els.volume.value = String(next);
      paintRange(els.volume);
      syncMuteButton();
    }

    function openFullscreen() {
      if (!tracks.length || state.isFullscreenOpen) return;
      window.clearTimeout(fsCloseTimer);
      state.isFullscreenOpen = true;
      state.lastFocused = document.activeElement && typeof document.activeElement.focus === 'function' ? document.activeElement : els.btnExpand;
      els.fsEl.hidden = false;
      els.fsEl.classList.remove('is-open', 'is-closing');
      setBackgroundInert(true);
      void els.fsEl.offsetWidth;
      els.fsEl.classList.add('is-open');
      document.body.classList.add('has-fullscreen');
      els.btnExpand.setAttribute('aria-expanded', 'true');
      focusEl(els.fsClose);
    }

    function closeFullscreen() {
      if (!state.isFullscreenOpen) return;
      state.isFullscreenOpen = false;
      els.fsEl.classList.remove('is-open', 'fs-dragging');
      els.fsEl.style.opacity = '';
      els.fsInner.style.transform = '';
      document.body.classList.remove('has-fullscreen');
      els.btnExpand.setAttribute('aria-expanded', 'false');
      window.clearTimeout(fsCloseTimer);
      const finish = () => {
        els.fsEl.hidden = true;
        els.fsEl.classList.remove('is-closing');
        setBackgroundInert(false);
        const target = state.lastFocused && document.contains(state.lastFocused) ? state.lastFocused : els.btnExpand;
        focusEl(target);
      };
      if (reduceMotion.matches) {
        finish();
        return;
      }
      els.fsEl.classList.add('is-closing');
      fsCloseTimer = window.setTimeout(finish, 280);
    }

    const api = {
      album,
      tracks,
      audio,
      els,
      state,
      trackButtons,
      playerDuration,
      paintRange,
      paintTimeline,
      syncPlayState,
      playAudio,
      loadTrack,
      togglePlay,
      selectTrack,
      syncMuteButton,
      applyVolume,
      openFullscreen,
      closeFullscreen,
    };
    return api;
  };
})();
