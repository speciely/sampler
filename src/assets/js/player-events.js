/*
 * Speciely Sampler — wires DOM events, audio events, the keyboard shortcut,
 * Media Session handlers, and layout observation to a player API object.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  S.bindPlayerEvents = function bindPlayerEvents(player) {
    const { tracks, audio, els, state, trackButtons } = player;

    function setMediaHandler(action, handler) {
      if (!('mediaSession' in navigator)) return;
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch (_) {
        /* This action is not supported by the browser. */
      }
    }

    els.heroPlay.addEventListener('click', player.togglePlay);
    els.btnToggle.addEventListener('click', player.togglePlay);
    els.btnPrev.addEventListener('click', player.prevTrack);
    els.btnNext.addEventListener('click', player.nextTrack);
    trackButtons.forEach((button, index) => {
      button.addEventListener('click', () => player.selectTrack(index));
    });

    els.seek.addEventListener('input', () => {
      state.isSeeking = true;
      player.paintRange(els.seek);
      const duration = player.playerDuration();
      els.timeCurrent.textContent = S.formatTime((Number(els.seek.value) / 1000) * duration);
    });
    els.seek.addEventListener('change', () => {
      const duration = player.playerDuration();
      if (duration) audio.currentTime = (Number(els.seek.value) / 1000) * duration;
      state.isSeeking = false;
      player.paintRange(els.seek);
    });
    els.seek.addEventListener('pointercancel', () => {
      state.isSeeking = false;
      player.paintTimeline();
    });

    els.volume.addEventListener('input', () => player.applyVolume(Number(els.volume.value)));
    els.btnMute.addEventListener('click', () => {
      if (audio.muted || audio.volume === 0) {
        player.applyVolume(state.lastVolume || 0.8);
      } else {
        state.lastVolume = audio.volume;
        audio.muted = true;
        player.syncMuteButton();
      }
    });

    audio.addEventListener('play', () => {
      state.isPlaying = true;
      player.syncPlayState();
    });
    audio.addEventListener('pause', () => {
      state.isPlaying = false;
      player.syncPlayState();
    });
    audio.addEventListener('loadedmetadata', () => {
      const duration = player.playerDuration();
      if (!duration) return;
      els.seek.disabled = false;
      els.timeTotal.textContent = S.formatTime(duration);
      if (tracks[state.currentIndex].duration === null) {
        const durationCell = trackButtons[state.currentIndex].querySelector('.track-duration');
        if (durationCell) durationCell.textContent = S.formatTime(duration);
      }
      player.paintTimeline();
    });
    audio.addEventListener('timeupdate', () => {
      if (!state.isSeeking) player.paintTimeline();
    });
    audio.addEventListener('ended', () => {
      if (state.currentIndex < tracks.length - 1) {
        player.loadTrack(state.currentIndex + 1, true);
        return;
      }
      audio.pause();
      state.isPlaying = false;
      audio.currentTime = 0;
      els.seek.value = '0';
      player.paintRange(els.seek);
      els.timeCurrent.textContent = '0:00';
      player.syncPlayState();
    });
    audio.addEventListener('error', () => {
      state.isPlaying = false;
      player.syncPlayState();
      S.showToast(`Could not play "${tracks[state.currentIndex].title}". Check the path in its YAML file.`);
    });

    document.addEventListener('keydown', (event) => {
      if (event.code !== 'Space' && event.key !== ' ') return;
      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return;
      event.preventDefault();
      player.togglePlay();
    });

    setMediaHandler('play', () => {
      if (audio.paused) player.playAudio();
    });
    setMediaHandler('pause', () => audio.pause());
    setMediaHandler('previoustrack', player.prevTrack);
    setMediaHandler('nexttrack', player.nextTrack);
    setMediaHandler('seekto', (details) => {
      if (details && typeof details.seekTime === 'number' && player.playerDuration()) {
        audio.currentTime = details.seekTime;
      }
    });

    const updatePlayerHeight = () => {
      document.documentElement.style.setProperty('--player-height', `${Math.ceil(els.playerEl.getBoundingClientRect().height)}px`);
    };
    if ('ResizeObserver' in window) {
      new ResizeObserver(updatePlayerHeight).observe(els.playerEl);
    } else {
      window.addEventListener('resize', updatePlayerHeight);
    }
    updatePlayerHeight();

    player.paintRange(els.volume);
    player.paintRange(els.seek);
    player.syncMuteButton();
    player.loadTrack(0, false);
  };
})();
