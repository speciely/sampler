/*
 * Speciely Sampler — loads the YAML parser (js-yaml 4.1.0) and the album config.
 * The parser comes from a pinned CDN source with SRI. The loader is skipped
 * when window.jsyaml already exists (self-hosted copy).
 */
(() => {
  'use strict';

  const S = (window.Sampler = window.Sampler || {});
  let yamlLoaderPromise = null;

  async function fetchText(relativePath) {
    const clean = String(relativePath).replace(/^\.?\//, '');
    let response;
    try {
      response = await fetch(new URL(clean, S.CONTENT_BASE), { cache: 'no-cache' });
    } catch (_) {
      throw new Error(`Could not load content/${clean}. Open the site through a web server (not file://) and check that the file exists.`);
    }
    if (!response.ok) {
      throw new Error(`Could not load content/${clean} (HTTP ${response.status}).`);
    }
    return response.text();
  }

  function parseYaml(text, filePath) {
    const yaml = window.jsyaml;
    try {
      return yaml.load(text);
    } catch (error) {
      const line = error && error.mark && typeof error.mark.line === 'number' ? ` on line ${error.mark.line + 1}` : '';
      const reason = error && (error.reason || error.message) ? (error.reason || error.message) : 'unknown error';
      throw new Error(`content/${filePath} has invalid YAML${line}: ${reason}.`);
    }
  }

  function loadScript(source) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = source.src;
      script.integrity = source.integrity;
      script.crossOrigin = 'anonymous';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        reject(new Error(`Could not load ${source.src}`));
      };
      document.head.append(script);
    });
  }

  async function ensureYamlParser() {
    if (window.jsyaml) return;
    if (!yamlLoaderPromise) {
      yamlLoaderPromise = (async () => {
        for (const source of S.YAML_CDN_SOURCES) {
          try {
            await loadScript(source);
            if (window.jsyaml) return;
          } catch (_) {
            /* Try the next source. */
          }
        }
        throw new Error('The YAML parser (js-yaml 4.1.0) could not be loaded. Check your internet connection and reload the page, or self-host js-yaml as described in src/README.md.');
      })();
    }
    await yamlLoaderPromise;
  }

  async function loadAlbum() {
    await ensureYamlParser();

    const albumRaw = parseYaml(await fetchText('album.yml'), 'album.yml');
    if (!albumRaw || typeof albumRaw !== 'object' || Array.isArray(albumRaw)) {
      throw new Error('content/album.yml must contain album fields such as title and artist.');
    }
    if (typeof albumRaw.title !== 'string' || !albumRaw.title.trim()) {
      throw new Error('content/album.yml is missing a "title".');
    }
    if (typeof albumRaw.artist !== 'string' || !albumRaw.artist.trim()) {
      throw new Error('content/album.yml is missing an "artist".');
    }

    let year = null;
    if (albumRaw.year !== null && albumRaw.year !== undefined && albumRaw.year !== '') {
      const parsedYear = Number(albumRaw.year);
      if (!Number.isFinite(parsedYear)) throw new Error('"year" in content/album.yml must be a number such as 2026.');
      year = Math.trunc(parsedYear);
    }

    let accent = S.DEFAULT_ACCENT;
    if (albumRaw.accent !== null && albumRaw.accent !== undefined && albumRaw.accent !== '') {
      if (typeof albumRaw.accent !== 'string' || !S.HEX_COLOR.test(albumRaw.accent.trim())) {
        throw new Error('"accent" in content/album.yml must be a hex colour such as "#1ed760".');
      }
      accent = albumRaw.accent.trim();
    }

    let language = 'en';
    if (albumRaw.language !== null && albumRaw.language !== undefined && albumRaw.language !== '') {
      if (typeof albumRaw.language !== 'string' || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(albumRaw.language.trim())) {
        throw new Error('"language" in content/album.yml must be a language code such as "en" or "de".');
      }
      language = albumRaw.language.trim();
    }

    const links = [];
    if (albumRaw.links !== null && albumRaw.links !== undefined) {
      if (!Array.isArray(albumRaw.links)) {
        throw new Error('"links" in content/album.yml must be a list of label and url entries.');
      }
      albumRaw.links.forEach((link, index) => {
        const label = link && typeof link.label === 'string' ? link.label.trim() : '';
        const url = link && typeof link.url === 'string' ? link.url.trim() : '';
        if (!label || !S.SAFE_LINK.test(url)) {
          throw new Error(`Link ${index + 1} in content/album.yml needs a "label" and an "url" that starts with http://, https:// or mailto:.`);
        }
        links.push({ label, url });
      });
    }

    if (albumRaw.tracks !== null && albumRaw.tracks !== undefined && !Array.isArray(albumRaw.tracks)) {
      throw new Error('"tracks" in content/album.yml must be a list of track files.');
    }
    const trackFiles = albumRaw.tracks || [];
    const albumArtist = albumRaw.artist.trim();

    const tracks = await Promise.all(trackFiles.map(async (file, index) => {
      if (typeof file !== 'string' || !file.trim()) {
        throw new Error(`Track entry ${index + 1} in content/album.yml must be a file path.`);
      }
      const clean = file.trim();
      const data = parseYaml(await fetchText(clean), clean);
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error(`content/${clean} must contain track fields such as title and audio.`);
      }
      if (typeof data.title !== 'string' || !data.title.trim()) {
        throw new Error(`content/${clean} is missing a "title".`);
      }
      if (typeof data.audio !== 'string' || !data.audio.trim()) {
        throw new Error(`content/${clean} is missing an "audio" file path.`);
      }
      let duration = null;
      if (data.duration !== null && data.duration !== undefined && data.duration !== '') {
        duration = S.parseDuration(data.duration);
        if (duration === null) {
          throw new Error(`"duration" in content/${clean} must look like "3:42" or be a number of seconds.`);
        }
      }
      const artist = typeof data.artist === 'string' && data.artist.trim() ? data.artist.trim() : albumArtist;
      return {
        title: data.title.trim(),
        artist,
        audio: S.resolvePath(data.audio, `"audio" in content/${clean}`),
        cover: S.resolveAsset(data.cover, `"cover" in content/${clean}`),
        duration,
      };
    }));

    const album = {
      title: albumRaw.title.trim(),
      artist: albumArtist,
      year,
      description: typeof albumRaw.description === 'string' ? albumRaw.description.trim() : '',
      cover: S.resolveAsset(albumRaw.cover, '"cover" in content/album.yml'),
      accent,
      language,
      links,
    };

    return { album, tracks };
  }

  S.loadAlbum = loadAlbum;
})();
