/*
 * Speciely Sampler — wires DOM events, audio events, swipe gestures, keyboard
 * shortcuts, Media Session handlers, and layout observation to a player API.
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

    /* --- Swipe gestures (touch and pen only, mouse clicks stay unchanged) --- */
    let suppressExpandClick = false;
    let miniPointer = null;
    let miniStartX = 0;
    let miniStartY = 0;
    let miniDx = 0;
    let miniDy = 0;

    els.btnExpand.addEventListener('click', () => {
      if (suppressExpandClick) {
        suppressExpandClick = false;
        return;
      }
      player.openFullscreen();
    });
    els.btnExpand.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') return;
      miniPointer = event.pointerId;
      miniStartX = event.clientX;
      miniStartY = event.clientY;
      miniDx = 0;
      miniDy = 0;
    });
    els.btnExpand.addEventListener('pointermove', (event) => {
      if (miniPointer === null || event.pointerId !== miniPointer) return;
      miniDx = event.clientX - miniStartX;
      miniDy = event.clientY - miniStartY;
    });
    function endMiniSwipe(event) {
      if (miniPointer === null || event.pointerId !== miniPointer) return;
      miniPointer = null;
      const dx = miniDx;
      const dy = miniDy;
      miniDx = 0;
      miniDy = 0;
      if (event.type === 'pointercancel') return;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (absX < 48 && absY < 44) return;
      suppressExpandClick = true;
      window.setTimeout(() => {
        suppressExpandClick = false;
      }, 80);
      if (absY >= absX && dy < 0) {
        player.openFullscreen();
        return;
      }
      if (absX > absY && tracks.length > 1) {
        if (dx < 0) player.nextTrack();
        else player.prevTrack();
      }
    }
    els.btnExpand.addEventListener('pointerup', endMiniSwipe);
    els.btnExpand.addEventListener('pointercancel', endMiniSwipe);

    let fsPointer = null;
    let fsStartX = 0;
    let fsStartY = 0;
    let fsDx = 0;
    let fsDy = 0;
    let fsAxis = null;
    let fsDragging = false;

    els.fsEl.addEventListener('pointerdown', (event) => {
      if (!state.isFullscreenOpen || event.pointerType === 'mouse') return;
      if (event.target instanceof Element && event.target.closest('button, input, a, select, textarea')) return;
      fsPointer = event.pointerId;
      fsStartX = event.clientX;
      fsStartY = event.clientY;
      fsDx = 0;
      fsDy = 0;
      fsAxis = null;
      fsDragging = false;
    });
    els.fsEl.addEventListener('pointermove', (event) => {
      if (fsPointer === null || event.pointerId !== fsPointer) return;
      fsDx = event.clientX - fsStartX;
      fsDy = event.clientY - fsStartY;
      if (!fsAxis) {
        if (Math.abs(fsDx) < 10 && Math.abs(fsDy) < 10) return;
        fsAxis = Math.abs(fsDx) > Math.abs(fsDy) ? 'x' : 'y';
        if (fsAxis === 'y' && fsDy > 0) {
          fsDragging = true;
          els.fsEl.classList.add('fs-dragging');
        }
      }
      if (fsAxis === 'y' && fsDy > 0) {
        const offset = Math.min(fsDy * 0.85, window.innerHeight * 0.5);
        els.fsInner.style.transform = `translate3d(0, ${offset}px, 0)`;
        els.fsEl.style.opacity = String(Math.max(0.35, 1 - fsDy / (window.innerHeight * 0.8)));
      }
    });
    function endFsSwipe(event) {
      if (fsPointer === null || event.pointerId !== fsPointer) return;
      fsPointer = null;
      const dx = fsDx;
      const dy = fsDy;
      const axis = fsAxis;
      const wasDragging = fsDragging;
      fsAxis = null;
      fsDx = 0;
      fsDy = 0;
      fsDragging = false;
      if (wasDragging) {
        els.fsInner.style.transform = '';
        els.fsEl.style.opacity = '';
        els.fsEl.classList.remove('fs-dragging');
      }
      if (event.type === 'pointercancel' || !axis) return;
      if (axis === 'y' && dy > 64) {
        player.closeFullscreen();
        return;
      }
      if (axis === 'x' && Math.abs(dx) > 64 && tracks.length > 1) {
        if (dx < 0) player.nextTrack();
        else player.prevTrack();
      }
    }
    els.fsEl.addEventListener('pointerup', endFsSwipe);
    els.fsEl.addEventListener('pointercancel', endFsSwipe);

    /* --- Buttons --- */
    els.heroPlay.addEventListener('click', player.togglePlay);
    if (els.heroShare) els.heroShare.addEventListener('click', player.share);
    els.fsShare.addEventListener('click', player.share);
    els.btnToggle.addEventListener('click', player.togglePlay);
    els.btnPrev.addEventListener('click', player.prevTrack);
    els.btnNext.addEventListener('click', player.nextTrack);
    els.btnShuffle.addEventListener('click', player.toggleShuffle);
    els.btnRepeat.addEventListener('click', player.cycleRepeat);
    els.fsToggle.addEventListener('click', player.togglePlay);
    els.fsPrev.addEventListener('click', player.prevTrack);
    els.fsNext.addEventListener('click', player.nextTrack);
    els.fsShuffle.addEventListener('click', player.toggleShuffle);
    els.fsRepeat.addEventListener('click', player.cycleRepeat);
    els.fsClose.addEventListener('click', player.closeFullscreen);
    trackButtons.forEach((button, index) => {
      button.addEventListener('click', () => player.selectTrack(index));
    });

    function bindSeek(input) {
      input.addEventListener('input', () => {
        state.isSeeking = true;
        const other = input === els.seek ? els.fsSeek : els.seek;
        other.value = input.value;
        player.paintRange(input);
        player.paintRange(other);
        const duration = player.playerDuration();
        const label = S.formatTime((Number(input.value) / 1000) * duration);
        els.timeCurrent.textContent = label;
        els.fsTimeCurrent.textContent = label;
      });
      input.addEventListener('change', () => {
        const duration = player.playerDuration();
        if (duration) audio.currentTime = (Number(input.value) / 1000) * duration;
        state.isSeeking = false;
        player.paintTimeline();
      });
      input.addEventListener('pointercancel', () => {
        state.isSeeking = false;
        player.paintTimeline();
      });
    }
    bindSeek(els.seek);
    bindSeek(els.fsSeek);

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

    /* --- Audio events --- */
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
      els.fsSeek.disabled = false;
      els.timeTotal.textContent = S.formatTime(duration);
      els.fsTimeTotal.textContent = S.formatTime(duration);
      player.setTrackDuration(state.currentIndex, duration);
      player.paintTimeline();
    });
    audio.addEventListener('timeupdate', () => {
      if (!state.isSeeking) player.paintTimeline();
    });
    audio.addEventListener('ended', () => {
      if (player.advance()) return;
      audio.pause();
      state.isPlaying = false;
      audio.currentTime = 0;
      [els.seek, els.fsSeek].forEach((input) => {
        input.value = '0';
        player.paintRange(input);
      });
      els.timeCurrent.textContent = '0:00';
      els.fsTimeCurrent.textContent = '0:00';
      player.syncPlayState();
    });
    audio.addEventListener('error', () => {
      state.isPlaying = false;
      player.syncPlayState();
      S.showToast(S.t('trackToastError', { title: tracks[state.currentIndex].title }));
    });

    /* --- Keyboard: focus trap in the dialog, Escape, Space --- */
    document.addEventListener('keydown', (event) => {
      if (state.isFullscreenOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          player.closeFullscreen();
          return;
        }
        if (event.key === 'Tab') {
          const focusables = Array.from(els.fsEl.querySelectorAll('button, input, a[href], [tabindex]:not([tabindex="-1"])'))
            .filter((node) => !node.disabled && node.getClientRects().length > 0);
          if (!focusables.length) {
            event.preventDefault();
            return;
          }
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const active = document.activeElement;
          if (!els.fsEl.contains(active)) {
            event.preventDefault();
            first.focus();
          } else if (event.shiftKey && active === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
          }
          return;
        }
      }
      if (event.code !== 'Space' && event.key !== ' ') return;
      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return;
      event.preventDefault();
      player.togglePlay();
    });

    /* --- Media Session --- */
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
    setMediaHandler('seekbackward', (details) => {
      const offset = details && details.seekOffset ? details.seekOffset : 10;
      audio.currentTime = Math.max(0, audio.currentTime - offset);
    });
    setMediaHandler('seekforward', (details) => {
      const duration = player.playerDuration();
      const offset = details && details.seekOffset ? details.seekOffset : 10;
      if (duration) audio.currentTime = Math.min(duration, audio.currentTime + offset);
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
    player.paintRange(els.fsSeek);
    player.syncMuteButton();
    player.syncModeButtons();
    player.loadTrack(0, false);
  };
})();
