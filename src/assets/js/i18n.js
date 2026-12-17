/*
 * Speciely Sampler — page languages (English and German).
 * Set "language" in content/album.yml. Missing keys fall back to English.
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});

  const TRANSLATIONS = {
    en: {
      skipToContent: 'Skip to content',
      loading: 'Loading album…',
      errorTitle: 'Could not load the album',
      errorHint: 'Check <code>src/content/album.yml</code> and the track files, then reload the page. Help is in <code>src/README.md</code> and <code>SUPPORT.md</code>.',
      errorUnknown: 'An unknown error occurred.',
      eyebrow: 'Album',
      tracksLabel: 'Tracks',
      titleColumn: 'Title',
      trackCountOne: '{count} track',
      trackCountMany: '{count} tracks',
      noTracks: 'No tracks yet',
      emptyList: 'No tracks yet. Add track files to the "tracks" list in content/album.yml.',
      albumCoverAlt: '{title} cover',
      metaDescription: 'Listen to {title} by {artist} directly on this page.',
      playAlbum: 'Play album',
      pauseAlbum: 'Pause album',
      play: 'Play',
      pause: 'Pause',
      playTrack: 'Play {title} by {artist}',
      pauseTrack: 'Pause {title} by {artist}',
      previousTrack: 'Previous track',
      nextTrack: 'Next track',
      mute: 'Mute',
      unmute: 'Unmute',
      seek: 'Seek',
      volume: 'Volume',
      playerLabel: 'Player',
      nowPlaying: 'Now playing',
      openPlayer: 'Open full player',
      closePlayer: 'Close full player',
      share: 'Share',
      shareText: 'Listen to {title} by {artist}',
      shareCopied: 'Link copied to clipboard',
      shareFailed: 'Could not share the link.',
      more: 'More…',
      less: 'Less',
      shuffle: 'Shuffle',
      shuffleOnLabel: 'Turn shuffle off',
      shuffleOffLabel: 'Turn shuffle on',
      shuffleOnNotice: 'Shuffle on',
      shuffleOffNotice: 'Shuffle off',
      repeatOffLabel: 'Repeat: off',
      repeatAllLabel: 'Repeat: all tracks',
      repeatOneLabel: 'Repeat: current track',
      repeatOffNotice: 'Repeat off',
      repeatAllNotice: 'Repeat all',
      repeatOneNotice: 'Repeat one',
      trackToastError: 'Could not play "{title}". Check the path in its YAML file.',
      announceTrack: 'Now playing: {title} by {artist}',
      minuteShort: 'min',
      hourShort: 'hr',
    },
    de: {
      skipToContent: 'Zum Inhalt springen',
      loading: 'Album wird geladen…',
      errorTitle: 'Album konnte nicht geladen werden',
      errorHint: 'Prüfe <code>src/content/album.yml</code> und die Track-Dateien und lade die Seite dann neu. Hilfe findest du in <code>src/README.md</code> und <code>SUPPORT.md</code>.',
      errorUnknown: 'Ein unbekannter Fehler ist aufgetreten.',
      eyebrow: 'Album',
      tracksLabel: 'Titel',
      titleColumn: 'Titel',
      trackCountOne: '{count} Titel',
      trackCountMany: '{count} Titel',
      noTracks: 'Noch keine Titel',
      emptyList: 'Noch keine Titel. Füge Track-Dateien zur Liste „tracks“ in content/album.yml hinzu.',
      albumCoverAlt: 'Cover von {title}',
      metaDescription: 'Höre {title} von {artist} direkt auf dieser Seite.',
      playAlbum: 'Album abspielen',
      pauseAlbum: 'Album pausieren',
      play: 'Abspielen',
      pause: 'Pause',
      playTrack: '{title} von {artist} abspielen',
      pauseTrack: '{title} von {artist} pausieren',
      previousTrack: 'Vorheriger Titel',
      nextTrack: 'Nächster Titel',
      mute: 'Stummschalten',
      unmute: 'Ton einschalten',
      seek: 'Position im Titel',
      volume: 'Lautstärke',
      playerLabel: 'Player',
      nowPlaying: 'Läuft gerade',
      openPlayer: 'Großen Player öffnen',
      closePlayer: 'Großen Player schließen',
      share: 'Teilen',
      shareText: 'Hör rein: {title} von {artist}',
      shareCopied: 'Link in die Zwischenablage kopiert',
      shareFailed: 'Der Link konnte nicht geteilt werden.',
      more: 'Mehr…',
      less: 'Weniger',
      shuffle: 'Zufallsmodus',
      shuffleOnLabel: 'Zufallsmodus ausschalten',
      shuffleOffLabel: 'Zufallsmodus einschalten',
      shuffleOnNotice: 'Zufallsmodus an',
      shuffleOffNotice: 'Zufallsmodus aus',
      repeatOffLabel: 'Wiederholen: aus',
      repeatAllLabel: 'Wiederholen: alle Titel',
      repeatOneLabel: 'Wiederholen: aktueller Titel',
      repeatOffNotice: 'Wiederholen aus',
      repeatAllNotice: 'Alle Titel wiederholen',
      repeatOneNotice: 'Aktuellen Titel wiederholen',
      trackToastError: '„{title}“ konnte nicht abgespielt werden. Prüfe den Pfad in der YAML-Datei.',
      announceTrack: 'Läuft jetzt: {title} von {artist}',
      minuteShort: 'Min.',
      hourShort: 'Std.',
    },
  };

  S.lang = 'en';

  S.t = function t(key, vars) {
    const table = TRANSLATIONS[S.lang] || TRANSLATIONS.en;
    let text = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : (TRANSLATIONS.en[key] || key);
    if (vars) {
      Object.keys(vars).forEach((name) => {
        text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), () => String(vars[name]));
      });
    }
    return text;
  };

  S.setLanguage = function setLanguage(code) {
    const clean = String(code || 'en').trim();
    const base = clean.toLowerCase().split('-')[0];
    const supported = Object.prototype.hasOwnProperty.call(TRANSLATIONS, base);
    S.lang = supported ? base : 'en';
    document.documentElement.lang = supported ? clean : 'en';
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = S.t(node.getAttribute('data-i18n'));
    });
  };
})();
