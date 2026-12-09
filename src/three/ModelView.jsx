import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Model } from './Model.jsx';
import WebGLBoundary from '../components/WebGLBoundary.jsx';

/** Measures an element's CSS size so we can render at a fixed pixel resolution. */
function useSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      const h = Math.round(e.contentRect.height);
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

const CAMERA_DISTANCE = 3.6;
const FOV = 38;
const VISIBLE_H = 2 * CAMERA_DISTANCE * Math.tan(((FOV / 2) * Math.PI) / 180);

const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Spinner({ autoRotate, heldRef, children }) {
  const g = useRef();
  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    const held = heldRef?.current;
    let manual = false;
    if (held) {
      if (held.has('left')) (g.current.rotation.y -= 2.2 * step), (manual = true);
      if (held.has('right')) (g.current.rotation.y += 2.2 * step), (manual = true);
      if (held.has('up')) (g.current.rotation.x -= 1.6 * step), (manual = true);
      if (held.has('down')) (g.current.rotation.x += 1.6 * step), (manual = true);
    }
    if (autoRotate && !manual && !reduceMotion) g.current.rotation.y += 0.6 * step;
  });
  return <group ref={g}>{children}</group>;
}

/**
 * A small 3D viewport for one portfolio entry.
 * palette=true  → LCD 4-tone look at `pixels` horizontal resolution.
 * palette=false → original materials at full resolution.
 */
export default function ModelView({
  entry,
  palette = true,
  pixels = 160,
  autoRotate = true,
  interactive = false,
  heldRef,
  className = '',
  label,
  modelSize = 1.6,
  fill = 0.8, // share of the view the model fills
}) {
  const wrap = useRef(null);
  const { w: width, h: height } = useSize(wrap);
  const [readyFor, setReadyFor] = useState(null);
  const entryKey = entry?.id || entry?.model?.src || '';
  const onReady = useCallback(() => setReadyFor(entryKey), [entryKey]);
  const loading = readyFor !== entryKey;
  const aspect = width && height ? width / height : 1;
  const fit = useMemo(
    () => [VISIBLE_H * aspect * fill, VISIBLE_H * fill],
    // rounded so tiny layout changes don't rebuild the model
    [Math.round(aspect * 20), fill] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const dpr = palette && width ? Math.min(2, Math.max(0.15, pixels / width)) : Math.min(window.devicePixelRatio || 1, 2);

  return (
    <div ref={wrap} className={`model-view ${palette ? 'is-lcd' : 'is-original'} ${className}`} role="img" aria-label={label}>
      {width > 0 && (
        <WebGLBoundary>
        <Canvas
          dpr={dpr}
          gl={{ antialias: !palette, alpha: true, powerPreference: 'low-power' }}
          camera={{ position: [0, 0.3, CAMERA_DISTANCE], fov: FOV }}
          onCreated={({ camera, gl, scene }) => {
            camera.lookAt(0, 0, 0);
            if (!palette) {
              // soft studio reflections (generated, no file to download) so metal,
              // gloss and clearcoat read as they do in the artist's renders
              const pmrem = new PMREMGenerator(gl);
              scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
              scene.environmentIntensity = 0.55;
              pmrem.dispose();
            }
          }}
          style={{ imageRendering: palette ? 'pixelated' : 'auto' }}
        >
          <ambientLight intensity={0.6} />
          <hemisphereLight args={['#ffffff', '#445', 0.8]} />
          <directionalLight position={[3, 4, 5]} intensity={1.8} />
          <directionalLight position={[-4, 1, -3]} intensity={0.6} />
          <Suspense fallback={null}>
            <Spinner autoRotate={autoRotate} heldRef={heldRef}>
              <Model entry={entry} palette={palette} size={modelSize} fit={fit} onReady={onReady} />
            </Spinner>
          </Suspense>
          {interactive && <OrbitControls enablePan={false} minDistance={1.6} maxDistance={7} makeDefault />}
        </Canvas>
        </WebGLBoundary>
      )}
      {loading && (
        <span className={`model-loading ${palette ? '' : 'is-dark'}`} aria-hidden="true">
          LOADING<span className="model-loading__dots" />
        </span>
      )}
    </div>
  );
}
