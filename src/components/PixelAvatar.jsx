import { frames } from '../three/sprite.js';
import { palette } from '../config.js';

/** The game character drawn as crisp SVG pixels (used as default avatar). */
export default function PixelAvatar({ className = '', frame = 'idle' }) {
  const rects = [];
  frames[frame].forEach((row, y) => {
    for (let x = 0; x < 16; x++) {
      const c = row[x];
      if (c && c !== '.') rects.push(<rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={palette[Number(c)]} />);
    }
  });
  return (
    <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {rects}
    </svg>
  );
}
