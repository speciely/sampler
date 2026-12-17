/*
 * Speciely Sampler — extends the player API from player.js with shuffle and
 * repeat modes, sharing, and automatic track duration probing.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});
  const REPEAT_MODES = ['off', 'all', 'one'];

  S.extendPlayer = function extendPlayer(player) {
    const { album, tracks, audio, els, state, trackButtons } = player;
    const t = S.t;

    function shuffleCopy(list) {
      const arr = list.slice();
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    function resetQueue(startIndex, wrap) {
      const rest = shuffleCopy(tracks.map((_, i) => i).filter((i) => i !== startIndex));
      state.order = wrap ? rest : [startIndex, ...rest];
      state.queuePos = 0;
    }

    function nextInOrder(manual) {
      if (!tracks.length) return -1;
      if (state.shuffle) {
        if (!state.order.length) resetQueue(state.currentIndex, false);
        if (state.queuePos < state.order.length - 1) {
          state.queuePos += 1;
          return state.order[state.queuePos];
        }
        if (manual || state.repeat === 'all') {
          resetQueue(state.currentIndex, true);
          if (!state.order.length) return -1;
          state.queuePos = 0;
          return state.order[0];
        }
        return -1;
      }
      if (state.currentIndex < tracks.length - 1) return state.currentIndex + 1;
      if (manual || state.repeat === 'all') return 0;
      return -1;
    }

    function nextTrack() {
      if (tracks.length < 2) {
        audio.currentTime = 0;
        return;
      }
      const next = nextInOrder(true);
      if (next !== -1 && next !== state.currentIndex) player.loadTrack(next, true);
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
      if (state.shuffle) {
        if (!state.order.length) resetQueue(state.currentIndex, false);
        if (state.queuePos > 0) {
          state.queuePos -= 1;
          player.loadTrack(state.order[state.queuePos], true);
          return;
        }
        if (state.repeat === 'all') {
          state.queuePos = state.order.length - 1;
          player.loadTrack(state.order[state.queuePos], true);
          return;
        }
        audio.currentTime = 0;
        return;
      }
      player.loadTrack((state.currentIndex - 1 + tracks.length) % tracks.length, true);
    }

    function selectTrack(index) {
      if (index === state.currentIndex) {
        player.togglePlay();
        return;
      }
      if (state.shuffle) resetQueue(index, false);
      player.loadTrack(index, true);
    }

    function advance() {
      if (!tracks.length) return false;
      if (state.repeat === 'one') {
        audio.currentTime = 0;
        player.playAudio();
        return true;
      }
      if (tracks.length < 2) {
        if (state.repeat === 'all') {
          audio.currentTime = 0;
          player.playAudio();
          return true;
        }
        return false;
      }
      const next = nextInOrder(false);
      if (next === -1 || next === state.currentIndex) return false;
      player.loadTrack(next, true);
      return true;
    }

    function toggleShuffle() {
      if (tracks.length < 2) return;
      state.shuffle = !state.shuffle;
      if (state.shuffle) resetQueue(state.currentIndex, false);
      else {
        state.order = [];
        state.queuePos = 0;
      }
      syncModeButtons();
      S.announce(t(state.shuffle ? 'shuffleOnNotice' : 'shuffleOffNotice'));
    }

    function cycleRepeat() {
      state.repeat = REPEAT_MODES[(REPEAT_MODES.indexOf(state.repeat) + 1) % REPEAT_MODES.length];
      syncModeButtons();
      S.announce(t(state.repeat === 'off' ? 'repeatOffNotice' : state.repeat === 'all' ? 'repeatAllNotice' : 'repeatOneNotice'));
    }

    function syncModeButtons() {
      const shuffleLabel = t(state.shuffle ? 'shuffleOnLabel' : 'shuffleOffLabel');
      [els.btnShuffle, els.fsShuffle].forEach((button) => {
        if (!button) return;
        button.classList.toggle('is-active', state.shuffle);
        button.setAttribute('aria-pressed', String(state.shuffle));
        button.setAttribute('aria-label', shuffleLabel);
        button.setAttribute('title', shuffleLabel);
      });
      const repeatLabel = t(state.repeat === 'off' ? 'repeatOffLabel' : state.repeat === 'all' ? 'repeatAllLabel' : 'repeatOneLabel');
      const repeatIcon = S.icon(state.repeat === 'one' ? 'repeatOne' : 'repeat');
      [els.btnRepeat, els.fsRepeat].forEach((button) => {
        if (!button) return;
        button.classList.toggle('is-active', state.repeat !== 'off');
        button.dataset.state = state.repeat;
        button.innerHTML = repeatIcon;
        button.setAttribute('aria-label', repeatLabel);
        button.setAttribute('title', repeatLabel);
      });
    }

    async function share() {
      const url = window.location.href;
      const result = await S.shareUrl(url, `${album.title} – ${album.artist}`, t('shareText', { title: album.title, artist: album.artist }));
      if (result === 'copied') S.showToast(t('shareCopied'));
      else if (result === 'failed') S.showToast(t('shareFailed'));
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

    Object.assign(player, {
      resetQueue,
      nextTrack,
      prevTrack,
      selectTrack,
      toggleShuffle,
      cycleRepeat,
      syncModeButtons,
      advance,
      share,
      refreshTotal,
      setTrackDuration,
      loadDurations,
    });
  };
})();
