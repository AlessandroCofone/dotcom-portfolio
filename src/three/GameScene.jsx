import { Suspense, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { DoubleSide } from 'three';
import { Model } from './Model.jsx';
import WebGLBoundary from '../components/WebGLBoundary.jsx';
import { spriteTexture } from './sprite.js';
import { gameSettings as G } from '../content/game.js';
import { palette, rendering } from '../config.js';

const WORLD_W = 10; // play area is always 10 units wide


function Faller({ item }) {
  const ref = useRef();
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    g.position.set(item.x, item.y, 0);
    g.rotation.set(item.rx, item.ry, 0);
  });
  return (
    <group ref={ref} position={[item.x, item.y, 0]}>
      <Model entry={item.entry} palette size={item.size} dither={rendering.gameDither} />
    </group>
  );
}

function World({ entries, stateRef, heldRef, onHit, hudRef }) {
  const { size, camera } = useThree();
  const halfW = WORLD_W / 2;
  const halfH = ((size.height / size.width) * WORLD_W) / 2;
  const groundH = 0.35;
  const P = G.characterUnits; // character height in units
  const unitsPerMeter = P / G.characterHeightMeters;
  const playerY = -halfH + groundH + P / 2;
  const hitHalfW = P * 0.25;

  useLayoutEffect(() => {
    camera.zoom = size.width / WORLD_W;
    camera.updateProjectionMatrix();
  }, [size, camera]);

  const player = useRef();
  const mat = useRef();
  const sim = useRef({ x: 0, t: 0, spawnIn: 0.6, walk: 0, dodged: 0, items: [], nextId: 1 });
  const [items, setItems] = useState([]);

  useFrame((_, rawDt) => {
    if (stateRef.current !== 'playing') return;
    const dt = Math.min(rawDt, 0.05);
    const s = sim.current;
    const held = heldRef.current;
    s.t += dt;

    // --- player ---
    const dir = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    s.x = Math.max(-halfW + P * 0.4, Math.min(halfW - P * 0.4, s.x + dir * G.playerSpeed * dt));
    s.walk = dir ? s.walk + dt : 0;
    if (player.current) {
      player.current.position.x = s.x;
      if (dir) player.current.scale.x = dir * P;
      const frame = !dir ? 'idle' : Math.floor(s.walk * 8) % 2 ? 'walkA' : 'walkB';
      const tex = spriteTexture(frame);
      if (mat.current && mat.current.map !== tex) {
        mat.current.map = tex;
        mat.current.needsUpdate = true;
      }
    }

    // --- spawn ---
    let changed = false;
    s.spawnIn -= dt;
    if (s.spawnIn <= 0 && entries.length) {
      const entry = entries[Math.floor(Math.random() * entries.length)];
      const real = (entry.realSize || G.defaultRealSize) * unitsPerMeter * (G.propScale || 1);
      const sz = Math.min(G.maxFallingSize || Infinity, Math.max(G.minFallingSize, real)) * (1 + (Math.random() * 2 - 1) * G.sizeJitter);
      s.items.push({
        id: s.nextId++,
        entry,
        size: sz,
        x: -halfW + sz / 2 + Math.random() * (WORLD_W - sz),
        y: halfH + sz,
        vy: G.startFallSpeed + Math.min(s.t * G.fallRamp, G.maxExtraFallSpeed) + Math.random() * 0.8,
        // mostly turning around the vertical axis, so the side profile shows;
        // a small tilt keeps it lively
        tilt: (Math.random() - 0.5) * 0.7,
        rx: 0,
        ry: Math.random() * Math.PI * 2,
        vr: (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 0.8),
        phase: Math.random() * 6,
      });
      s.spawnIn = Math.max(G.minSpawnEvery, G.startSpawnEvery - s.t * G.spawnRamp);
      changed = true;
    }

    // --- move, collide, remove ---
    const score = Math.floor(s.t * G.pointsPerSecond) + s.dodged * G.pointsPerDodge;
    for (const it of s.items) {
      it.y -= it.vy * dt;
      it.ry += it.vr * dt;
      it.rx = it.tilt + Math.sin(s.t * 2 + it.phase) * 0.15;
      // circle (model) vs box (player)
      const r = it.size * G.hitboxScale;
      const cx = Math.max(s.x - hitHalfW, Math.min(it.x, s.x + hitHalfW));
      const cy = Math.max(playerY - P * 0.45, Math.min(it.y, playerY + P * 0.38));
      if (Math.hypot(it.x - cx, it.y - cy) < r) {
        stateRef.current = 'over';
        onHit(it.entry, score);
        return;
      }
    }
    const before = s.items.length;
    s.items = s.items.filter((it) => it.y > -halfH - it.size);
    if (s.items.length !== before) {
      s.dodged += before - s.items.length;
      changed = true;
    }
    if (changed) setItems([...s.items]);
    if (hudRef.current) hudRef.current.textContent = String(score).padStart(5, '0');
  });

  return (
    <>
      <mesh position={[0, -halfH + groundH / 2, -1]}>
        <planeGeometry args={[WORLD_W + 2, groundH]} />
        <meshBasicMaterial color={palette[1]} toneMapped={false} />
      </mesh>
      <mesh position={[0, -halfH + groundH + 0.02, -1]}>
        <planeGeometry args={[WORLD_W + 2, 0.06]} />
        <meshBasicMaterial color={palette[0]} toneMapped={false} />
      </mesh>
      <mesh ref={player} position={[0, playerY, 1]} scale={[P, P, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={mat} map={spriteTexture('idle')} transparent alphaTest={0.5} side={DoubleSide} toneMapped={false} />
      </mesh>
      <Suspense fallback={null}>
        {items.map((it) => (
          <Faller key={it.id} item={it} />
        ))}
      </Suspense>
    </>
  );
}

export default function GameScene({ pixels = 160, ...props }) {
  const wrap = useRef(null);
  const [dpr, setDpr] = useState(1);
  useLayoutEffect(() => {
    const el = wrap.current;
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width;
      if (w) setDpr(Math.min(2, Math.max(0.15, pixels / w)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [pixels]);

  return (
    <div ref={wrap} className="game-canvas">
      <WebGLBoundary>
      <Canvas
        orthographic
        dpr={dpr}
        camera={{ position: [0, 0, 10], zoom: 30, near: 0.1, far: 50 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        style={{ imageRendering: 'pixelated' }}
      >
        <World {...props} />
      </Canvas>
      </WebGLBoundary>
    </div>
  );
}
