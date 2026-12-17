/*
 * Speciely Sampler — player bar markup, playback state, and actions.
 * S.initPlayer(album, tracks) returns an API object used by player-events.js.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  S.initPlayer = function initPlayer(album, tracks) {
    document.body.classList.add('has-player');

    S.playerRoot.innerHTML = `
      <footer class="player" id="player" aria-label="Player">
        <div class="player-inner">
          <div class="player-now">
            <div class="player-cover-wrap"><img class="player-cover" id="player-cover" width="54" height="54" alt=""></div>
            <div class="player-meta">
              <span class="player-title" id="player-title"></span>
              <span class="player-artist" id="player-artist"></span>
            </div>
          </div>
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
    };
    const trackItems = Array.from(document.querySelectorAll('.track'));
    const trackButtons = trackItems.map((item) => item.querySelector('.track-btn'));

    const state = { currentIndex: 0, isPlaying: false, isSeeking: false, lastVolume: 1 };
    if (tracks.length < 2) {
      els.btnPrev.disabled = true;
      els.btnNext.disabled = true;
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
      els.seek.value = String(Math.round((current / d) * 1000));
      paintRange(els.seek);
      els.timeCurrent.textContent = S.formatTime(current);
    }

    function updatePlayButtons() {
      const albumLabel = state.isPlaying ? 'Pause album' : 'Play album';
      els.heroPlay.innerHTML = S.icon(state.isPlaying ? 'pause' : 'play');
      els.heroPlay.setAttribute('aria-label', albumLabel);
      els.heroPlay.setAttribute('title', albumLabel);

      const label = state.isPlaying ? 'Pause' : 'Play';
      els.btnToggle.innerHTML = S.icon(state.isPlaying ? 'pause' : 'play');
      els.btnToggle.setAttribute('aria-label', label);
      els.btnToggle.setAttribute('title', label);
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
      S.applyCover(els.playerCover, track.cover || album.cover, '');
      els.seek.value = '0';
      els.seek.disabled = true;
      paintRange(els.seek);
      els.timeCurrent.textContent = '0:00';
      els.timeTotal.textContent = track.duration !== null ? S.formatTime(track.duration) : '0:00';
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
    };
  };
})();
