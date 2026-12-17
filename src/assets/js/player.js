/*
 * Speciely Sampler — player bar markup, fullscreen view, and playback actions.
 * S.initPlayer(album, tracks) returns an API object used by player-events.js.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  S.initPlayer = function initPlayer(album, tracks) {
    document.body.classList.add('has-player');

    S.playerRoot.innerHTML = `
      <div class="fullscreen-player" id="fullscreen-player" role="dialog" aria-modal="true" aria-label="Now playing" hidden>
        <div class="fs-inner">
          <div class="fs-top">
            <button class="icon-btn" id="fs-close" type="button" aria-label="Close full player" title="Close">${S.icon('chevronDown')}</button>
            <span class="fs-heading">Now playing</span>
            <span aria-hidden="true"></span>
          </div>
          <div class="fs-art">
            <div class="fs-cover-wrap"><img class="fs-cover" id="fs-cover" width="640" height="640" alt=""></div>
          </div>
          <div class="fs-meta">
            <span class="fs-title" id="fs-title"></span>
            <span class="fs-artist" id="fs-artist"></span>
          </div>
          <div class="fs-timeline">
            <input class="range" id="fs-seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek" disabled>
            <div class="fs-times">
              <span class="time" id="fs-time-current">0:00</span>
              <span class="time" id="fs-time-total">0:00</span>
            </div>
          </div>
          <div class="fs-controls">
            <button class="icon-btn" id="fs-btn-prev" type="button" aria-label="Previous track" title="Previous track">${S.icon('prev')}</button>
            <button class="player-toggle fs-toggle" id="fs-btn-toggle" type="button" aria-label="Play" title="Play">${S.icon('play')}</button>
            <button class="icon-btn" id="fs-btn-next" type="button" aria-label="Next track" title="Next track">${S.icon('next')}</button>
          </div>
        </div>
      </div>
      <footer class="player" id="player" aria-label="Player">
        <div class="player-inner">
          <button class="player-now" id="btn-expand" type="button" aria-label="Open full player" aria-expanded="false" aria-controls="fullscreen-player" aria-haspopup="dialog">
            <span class="player-cover-wrap"><img class="player-cover" id="player-cover" width="54" height="54" alt=""></span>
            <span class="player-meta">
              <span class="player-title" id="player-title"></span>
              <span class="player-artist" id="player-artist"></span>
            </span>
            <span class="player-expand" aria-hidden="true">${S.icon('chevronUp')}</span>
          </button>
          <div class="player-controls">
            <button class="icon-btn" id="btn-prev" type="button" aria-label="Previous track" title="Previous track">${S.icon('prev')}</button>
            <button class="player-toggle" id="btn-toggle" type="button" aria-label="Play" title="Play">${S.icon('play')}</button>
            <button class="icon-btn" id="btn-next" type="button" aria-label="Next track" title="Next track">${S.icon('next')}</button>
          </div>
          <div class="player-timeline">
            <span class="time" id="time-current">0:00</span>
            <input class="range" id="seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek" disabled>
            <span class="time" id="time-total">0:00</span>
          </div>
          <div class="player-right">
            <button class="icon-btn" id="btn-mute" type="button" aria-label="Mute" aria-pressed="false" title="Mute">${S.icon('volume')}</button>
            <input class="range range--volume" id="volume" type="range" min="0" max="1" step="0.01" value="1" aria-label="Volume">
          </div>
        </div>
      </footer>
    `;

    const audio = new Audio();
    audio.preload = 'metadata';

    const els = {
      heroPlay: document.getElementById('hero-play'),
      playerEl: document.getElementById('player'),
      btnExpand: document.getElementById('btn-expand'),
      playerCover: document.getElementById('player-cover'),
      playerTitle: document.getElementById('player-title'),
      playerArtist: document.getElementById('player-artist'),
      btnToggle: document.getElementById('btn-toggle'),
      btnPrev: document.getElementById('btn-prev'),
      btnNext: document.getElementById('btn-next'),
      btnMute: document.getElementById('btn-mute'),
      seek: document.getElementById('seek'),
      volume: document.getElementById('volume'),
      timeCurrent: document.getElementById('time-current'),
      timeTotal: document.getElementById('time-total'),
      fsEl: document.getElementById('fullscreen-player'),
      fsClose: document.getElementById('fs-close'),
      fsCover: document.getElementById('fs-cover'),
      fsTitle: document.getElementById('fs-title'),
      fsArtist: document.getElementById('fs-artist'),
      fsToggle: document.getElementById('fs-btn-toggle'),
      fsPrev: document.getElementById('fs-btn-prev'),
      fsNext: document.getElementById('fs-btn-next'),
      fsSeek: document.getElementById('fs-seek'),
      fsTimeCurrent: document.getElementById('fs-time-current'),
      fsTimeTotal: document.getElementById('fs-time-total'),
    };
    const trackItems = Array.from(document.querySelectorAll('.track'));
    const trackButtons = trackItems.map((item) => item.querySelector('.track-btn'));

    const state = { currentIndex: 0, isPlaying: false, isSeeking: false, isFullscreenOpen: false, lastVolume: 1 };
    if (tracks.length < 2) {
      els.btnPrev.disabled = true;
      els.btnNext.disabled = true;
      els.fsPrev.disabled = true;
      els.fsNext.disabled = true;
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
      const albumLabel = state.isPlaying ? 'Pause album' : 'Play album';
      els.heroPlay.innerHTML = S.icon(state.isPlaying ? 'pause' : 'play');
      els.heroPlay.setAttribute('aria-label', albumLabel);
      els.heroPlay.setAttribute('title', albumLabel);

      const label = state.isPlaying ? 'Pause' : 'Play';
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
        button.setAttribute('aria-label', `${active && state.isPlaying ? 'Pause' : 'Play'} ${track.title} by ${track.artist}`);
      });
    }

    function syncPlayState() {
      updatePlayButtons();
      syncTrackList();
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
            S.showToast(`Could not play "${tracks[state.currentIndex].title}". Check the path in its YAML file.`);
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

    function stepTrack(delta) {
      if (tracks.length < 2) {
        audio.currentTime = 0;
        return;
      }
      loadTrack((state.currentIndex + delta + tracks.length) % tracks.length, true);
    }

    function prevTrack() {
      if (tracks.length < 2) {
        audio.currentTime = 0;
        return;
      }
      if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
      }
      loadTrack((state.currentIndex - 1 + tracks.length) % tracks.length, true);
    }

    function nextTrack() {
      stepTrack(1);
    }

    function selectTrack(index) {
      if (index === state.currentIndex) togglePlay();
      else loadTrack(index, true);
    }

    function syncMuteButton() {
      const muted = audio.muted || audio.volume === 0;
      const label = muted ? 'Unmute' : 'Mute';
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
      state.isFullscreenOpen = true;
      els.fsEl.hidden = false;
      document.body.classList.add('has-fullscreen');
      els.btnExpand.setAttribute('aria-expanded', 'true');
      try {
        els.fsClose.focus({ preventScroll: true });
      } catch (_) {
        els.fsClose.focus();
      }
    }

    function closeFullscreen() {
      if (!state.isFullscreenOpen) return;
      state.isFullscreenOpen = false;
      els.fsEl.hidden = true;
      document.body.classList.remove('has-fullscreen');
      els.btnExpand.setAttribute('aria-expanded', 'false');
      try {
        els.btnExpand.focus({ preventScroll: true });
      } catch (_) {
        els.btnExpand.focus();
      }
    }

    function refreshTotal() {
      const totalEl = document.getElementById('hero-total');
      const totalDot = document.getElementById('hero-total-dot');
      if (!totalEl) return;
      const allKnown = tracks.length > 0 && tracks.every((track) => track.duration !== null);
      if (!allKnown) {
        totalEl.hidden = true;
        if (totalDot) totalDot.hidden = true;
        return;
      }
      totalEl.textContent = S.formatTotal(tracks.reduce((sum, track) => sum + track.duration, 0));
      totalEl.hidden = false;
      if (totalDot) totalDot.hidden = false;
    }

    function setTrackDuration(index, seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0) return;
      tracks[index].duration = seconds;
      const cell = trackButtons[index].querySelector('.track-duration');
      if (cell) cell.textContent = S.formatTime(seconds);
      refreshTotal();
    }

    function readDuration(track) {
      return new Promise((resolve) => {
        const probe = new Audio();
        let settled = false;
        const timer = window.setTimeout(() => finish(null), 8000);
        function finish(value) {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve(value);
        }
        probe.preload = 'metadata';
        probe.addEventListener('loadedmetadata', () => {
          finish(Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : null);
        }, { once: true });
        probe.addEventListener('error', () => finish(null), { once: true });
        probe.src = track.audio;
      });
    }

    async function loadDurations() {
      refreshTotal();
      for (let index = 0; index < tracks.length; index++) {
        const duration = await readDuration(tracks[index]);
        if (duration !== null) setTrackDuration(index, duration);
      }
      refreshTotal();
    }

    return {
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
      prevTrack,
      nextTrack,
      selectTrack,
      syncMuteButton,
      applyVolume,
      openFullscreen,
      closeFullscreen,
      refreshTotal,
      setTrackDuration,
      loadDurations,
    };
  };
})();
