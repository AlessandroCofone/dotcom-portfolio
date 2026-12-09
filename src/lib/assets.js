import { projects } from '../content/projects.js';
import { extraGameModels } from '../content/game.js';

/** Turns a path relative to /public into a URL that works on GitHub Pages. */
export function assetUrl(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return import.meta.env.BASE_URL + path.replace(/^\.?\//, '');
}

/**
 * URL of a 3D model. VITE_MODEL_SUFFIX lets a special build ask for e.g.
 * "model.glb.json" (used only for hosts that can't serve .glb). Normally empty.
 */
export function modelUrl(path) {
  const url = assetUrl(path);
  return url && /\.(glb|gltf)$/i.test(path) ? url + (import.meta.env.VITE_MODEL_SUFFIX || '') : url;
}

const cache = new Map();
const known = new Map();

/** true / false once a check has finished, undefined before. */
export function knownAsset(url) {
  return known.get(url);
}

/**
 * Resolves to true if a model file really exists. Missing files resolve to
 * false (never throws), so the UI can fall back to a placeholder.
 * Dev servers answer unknown paths with index.html, so HTML responses count as missing.
 */
export function checkAsset(url) {
  if (!url) return Promise.resolve(false);
  if (!cache.has(url)) {
    const probe = fetch(url, { method: 'HEAD', cache: 'no-cache' })
      .then((r) => r.ok && !(r.headers.get('content-type') || '').includes('text/html'))
      .catch(() => false)
      .then((ok) => {
        known.set(url, ok);
        return ok;
      });
    cache.set(url, probe);
  }
  return cache.get(url);
}

/** Everything that can fall in the mini game. */
export function gameEntries() {
  return [
    ...projects.filter((p) => p.inGame !== false).map((p) => ({ ...p, projectId: p.id })),
    ...extraGameModels,
  ];
}

export const storage = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable: ignore */
    }
  },
};
