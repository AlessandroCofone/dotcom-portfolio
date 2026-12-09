import { Component, Suspense, useEffect, useMemo, useState } from 'react';

/** Calls onReady once when mounted (used to hide the LOADING label). */
function Ready({ onReady, children }) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return children;
}
import { useGLTF } from '@react-three/drei';
import {
  DefaultLoadingManager,
  Box3,
  BoxGeometry,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Group,
  IcosahedronGeometry,
  OctahedronGeometry,
  TorusGeometry,
  TorusKnotGeometry,
  Vector3,
} from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { checkAsset, knownAsset, modelUrl } from '../lib/assets.js';
import { getPaletteMaterial } from './paletteMaterial.js';

/*
 * Some hosts (e.g. sandboxed previews) refuse fetch() of data: URIs, which
 * self-contained .gltf files use for buffers and textures. Hand the loaders
 * an equivalent blob: URL instead. Other URLs are untouched.
 */
const blobUrls = new Map();
DefaultLoadingManager.setURLModifier((url) => {
  if (!url.startsWith('data:')) return url;
  if (!blobUrls.has(url)) {
    try {
      const comma = url.indexOf(',');
      const meta = url.slice(5, comma);
      const isBase64 = meta.endsWith(';base64');
      const mime = meta.replace(/;base64$/, '') || 'application/octet-stream';
      const body = url.slice(comma + 1);
      let bytes;
      if (isBase64) {
        const bin = atob(body);
        bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      } else {
        bytes = new TextEncoder().encode(decodeURIComponent(body));
      }
      blobUrls.set(url, URL.createObjectURL(new Blob([bytes], { type: mime })));
    } catch {
      return url;
    }
  }
  return blobUrls.get(url);
});

/* ---------- Placeholder shapes (used until the real .glb/.gltf exists) ---------- */

const geometries = {};
const makers = {
  torusKnot: () => new TorusKnotGeometry(0.34, 0.12, 64, 10),
  icosahedron: () => new IcosahedronGeometry(0.5, 0),
  box: () => new BoxGeometry(0.72, 0.72, 0.72),
  cone: () => new ConeGeometry(0.45, 0.9, 6),
  torus: () => new TorusGeometry(0.36, 0.15, 10, 20),
  octahedron: () => new OctahedronGeometry(0.52, 0),
  cylinder: () => new CylinderGeometry(0.36, 0.36, 0.8, 8),
  dodecahedron: () => new DodecahedronGeometry(0.5, 0),
  capsule: () => new CapsuleGeometry(0.28, 0.5, 4, 8),
};

function geometryFor(shape) {
  const key = makers[shape] ? shape : 'icosahedron';
  if (!geometries[key]) geometries[key] = makers[key]();
  return geometries[key];
}

export function Placeholder({ shape, palette, size = 1, dither }) {
  return (
    <mesh geometry={geometryFor(shape)} scale={size} material={palette ? getPaletteMaterial(dither) : undefined}>
      {!palette && <meshStandardMaterial color="#b9b6c9" roughness={0.55} metalness={0.1} flatShading />}
    </mesh>
  );
}

/* ---------- Real model loader with automatic fallback ---------- */

class ModelErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    console.warn('[portfolio] model failed to load, using placeholder:', err?.message || err);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function LoadedModel({ url, palette, size, fit, scale = 1, rotation, dither }) {
  const gltf = useGLTF(url);
  const object = useMemo(() => {
    const root = cloneSkinned(gltf.scene);
    if (rotation) root.rotation.set(rotation[0] || 0, rotation[1] || 0, rotation[2] || 0);
    root.updateMatrixWorld(true);
    let box = new Box3().setFromObject(root, true); // precise: exact fit even for rotated meshes
    let dims = box.getSize(new Vector3());
    // Long objects pointing at the camera look tiny: turn them sideways
    // (skipped when the project sets its own `rotation`).
    if (!rotation && dims.z > dims.x * 1.2) {
      root.rotation.y += Math.PI / 2;
      root.updateMatrixWorld(true);
      box = new Box3().setFromObject(root, true);
      dims = box.getSize(new Vector3());
    }
    const center = box.getCenter(new Vector3());
    // fit: [width, height] of the visible area — the model fills it at any turn
    // of its vertical-axis rotation. Otherwise: longest side = size.
    const k = fit
      ? Math.min(fit[0] / (Math.hypot(dims.x, dims.z) || 1), fit[1] / (dims.y || 1)) * scale
      : (size * scale) / (Math.max(dims.x, dims.y, dims.z) || 1);
    root.position.sub(center);
    if (palette) {
      root.traverse((o) => {
        if (o.isMesh) o.material = getPaletteMaterial(dither);
      });
    }
    const wrapper = new Group();
    wrapper.add(root);
    wrapper.scale.setScalar(k);
    return wrapper;
  }, [gltf, palette, size, fit, scale, rotation, dither]);
  return <primitive object={object} />;
}

/** Returns 'none' (no path), 'checking', 'ok' or 'missing' for a model path. */
export function useModelStatus(src) {
  const url = modelUrl(src);
  const initial = () => (!url ? 'none' : knownAsset(url) === undefined ? 'checking' : knownAsset(url) ? 'ok' : 'missing');
  const [status, setStatus] = useState(initial);
  useEffect(() => {
    if (!url) {
      setStatus('none');
      return undefined;
    }
    let alive = true;
    setStatus(initial());
    checkAsset(url).then((ok) => alive && setStatus(ok ? 'ok' : 'missing'));
    return () => {
      alive = false;
    };
  }, [url]);
  return status;
}

/**
 * Renders the entry's .glb/.gltf, auto-centred and scaled to `size`.
 * While the file is being checked or downloaded nothing is drawn (the viewer
 * shows LOADING); only a missing or broken file shows the placeholder shape.
 */
export function Model({ entry, palette = true, size = 1.6, fit, dither, onReady }) {
  const m = entry?.model || {};
  const status = useModelStatus(m.src);
  const finalSize = (fit ? Math.min(fit[0], fit[1]) * 0.8 : size) * (m.scale || 1);
  const fallback = (
    <Ready onReady={onReady}>
      <Placeholder shape={m.placeholder} palette={palette} size={finalSize} dither={dither} />
    </Ready>
  );
  if (status === 'checking') return null;
  if (status !== 'ok') return fallback;
  return (
    <ModelErrorBoundary key={m.src} fallback={fallback}>
      <Suspense fallback={null}>
        <Ready onReady={onReady}>
          <LoadedModel url={modelUrl(m.src)} palette={palette} size={size} fit={fit} scale={m.scale || 1} rotation={m.rotation} dither={dither} />
        </Ready>
      </Suspense>
    </ModelErrorBoundary>
  );
}
