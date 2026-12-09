import { CanvasTexture, NearestFilter, SRGBColorSpace } from 'three';
import { palette } from '../config.js';

/**
 * 16×16 pixel-art character, drawn after Dotcom's avatar: long hair with a
 * side part, big ears, closed eyes, cheeks, patterned top, belt, dark skirt.
 * '.' = transparent, 0–3 = palette index (dark → light).
 * Edit these rows to redraw the character (keep 16 characters per row).
 */
const body = [
  '....00000000....',
  '...0111111110...',
  '..011111111110..',
  '..011111331110..',
  '..011133333110..',
  '.00113333333100.',
  '0331300330031330',
  '0331233333321330',
  '.00133333333100.',
  '..011333333110..',
  '..011133331110..',
  '.01102233220110.',
  '.01022112112010.',
  '...0311331130...',
  '....01111110....',
];

export const frames = {
  idle: [...body, '.....00..00.....'],
  walkA: [...body, '....00....00....'],
  walkB: [...body, '......0000......'],
};

export function drawFrame(rows, ctx, scale = 1) {
  rows.forEach((row, y) => {
    for (let x = 0; x < 16; x++) {
      const c = row[x];
      if (c && c !== '.') {
        ctx.fillStyle = palette[Number(c)];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  });
}

const textures = {};
export function spriteTexture(name) {
  if (!textures[name]) {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    drawFrame(frames[name], canvas.getContext('2d'));
    const tex = new CanvasTexture(canvas);
    tex.magFilter = NearestFilter;
    tex.minFilter = NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = SRGBColorSpace;
    textures[name] = tex;
  }
  return textures[name];
}
