import { useGLTF } from '@react-three/drei';
import { checkAsset, modelUrl } from '../lib/assets.js';
import { projects } from '../content/projects.js';
import { gameEntries } from '../lib/assets.js';

/**
 * Starts downloading every model in the background (called at power-on),
 * so Projects, the inspector and the mini game show them without waiting.
 */
export function preloadModels() {
  const seen = new Set();
  for (const entry of [...projects, ...gameEntries()]) {
    const url = modelUrl(entry?.model?.src);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    checkAsset(url).then((ok) => {
      if (ok) {
        try {
          useGLTF.preload(url);
        } catch {
          /* a broken file is handled when it is shown */
        }
      }
    });
  }
}
