import { useEffect, useRef, useState } from 'react';
import { palette } from '../config.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rgb = palette.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));

/**
 * Draws any image with the 4-tone LCD palette ("green filter"):
 * downsamples to `pixels` × `pixels`, stretches contrast, quantizes with
 * ordered dithering. Calls onError if the image can't be loaded.
 */
export default function LcdImage({
  src,
  pixels = 48,
  alt,
  className = '',
  onError,
  bgTone = 3, // palette index for a flat background (null = no background detection)
  bgTolerance = 70,
  dither = 0.6,
  outline = true, // 1px dark contour around the subject
}) {
  const canvas = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous'; // the image may come from another domain (GitHub Pages)
    img.onload = () => {
      if (!alive || !canvas.current) return;
      const c = canvas.current;
      c.width = pixels;
      c.height = pixels;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      // cover-crop to a square
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - s) / 2;
      const sy = (img.naturalHeight - s) / 2;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(img, sx, sy, s, s, 0, 0, pixels, pixels);
      const data = ctx.getImageData(0, 0, pixels, pixels);
      const d = data.data;
      const N = pixels * pixels;
      // A flat background (sampled from the corners) becomes one flat tone,
      // so the subject stays readable even if it shares the background's brightness.
      const corners = [0, pixels - 1, N - pixels, N - 1];
      const bg = [0, 1, 2].map((k) => corners.reduce((sum, i) => sum + d[i * 4 + k], 0) / 4);
      const isBg = new Uint8Array(N);
      const lum = new Float32Array(N);
      let lo = 1;
      let hi = 0;
      for (let i = 0; i < N; i++) {
        const r = d[i * 4];
        const g = d[i * 4 + 1];
        const bl = d[i * 4 + 2];
        if (bgTone !== null && Math.hypot(r - bg[0], g - bg[1], bl - bg[2]) < bgTolerance) isBg[i] = 1;
        const l = (0.299 * r + 0.587 * g + 0.114 * bl) / 255;
        lum[i] = l;
        if (!isBg[i] && d[i * 4 + 3] > 10) {
          lo = Math.min(lo, l);
          hi = Math.max(hi, l);
        }
      }
      const range = Math.max(0.05, hi - lo);
      for (let i = 0; i < N; i++) {
        const x = i % pixels;
        const y = (i / pixels) | 0;
        const n = (lum[i] - lo) / range; // 0..1 after contrast stretch
        const b = BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.5;
        const top = bgTone === 3 ? 2 : 3; // keep the subject off the background tone
        let q = isBg[i] ? bgTone : Math.max(0, Math.min(top, Math.floor(n * top + 0.5 + b * dither)));
        if (outline && !isBg[i] && bgTone !== null) {
          const edge =
            (x > 0 && isBg[i - 1]) || (x < pixels - 1 && isBg[i + 1]) ||
            (y > 0 && isBg[i - pixels]) || (y < pixels - 1 && isBg[i + pixels]);
          if (edge) q = 0;
        }
        const [r, g, bl] = rgb[q];
        d[i * 4] = r;
        d[i * 4 + 1] = g;
        d[i * 4 + 2] = bl;
        d[i * 4 + 3] = 255;
      }
      ctx.putImageData(data, 0, 0);
      setReady(true);
    };
    img.onerror = () => alive && onError?.();
    img.src = src;
    return () => {
      alive = false;
    };
  }, [src, pixels, onError, bgTone, bgTolerance, dither, outline]);

  return (
    <canvas
      ref={canvas}
      className={`lcd-image ${ready ? 'is-ready' : ''} ${className}`}
      role="img"
      aria-label={alt}
    />
  );
}
