/**
 * GLOBAL SETTINGS — palette, rendering and keyboard mapping.
 */

/** 4-tone LCD palette, darkest → lightest. Used by CSS and by the 3D shader. */
export const palette = ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'];

export const rendering = {
  /** Internal horizontal resolution of the console screen (the original was 160px). */
  screenPixels: 160,
  /** Internal resolution of the mini game (higher = small props stay readable). */
  gamePixels: 320,
  /** Resolution of the popup inspector when "LCD colors" is on. */
  inspectorPixels: 320,
  /** Ordered dithering on 3D models (0 = off, 1 = full). */
  dither: 0.85,
  /** Dithering on the falling models of the mini game (lower = cleaner small shapes). */
  gameDither: 0.3,
  /** Colours shown first in the inspector popup: 'original' or 'lcd'. */
  inspectorDefault: 'original',
  /** Show "placeholder: file not found" hints. Default: only during `npm run dev`. */
  showMissingModelHints: import.meta.env.DEV,
};

/**
 * Keyboard → console button. Uses KeyboardEvent.code (physical key position),
 * so WASD works on any layout.
 */
export const keymap = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  a: ['Enter', 'NumpadEnter', 'KeyX', 'KeyK'],
  b: ['Escape', 'Backspace', 'KeyZ', 'KeyJ'],
  start: ['Space'],
  select: ['ShiftLeft', 'ShiftRight', 'KeyQ'],
};

/** Labels shown in the desktop controls legend. */
export const keyLegend = [
  ['Move', '← ↑ → ↓ / WASD'],
  ['A · confirm', 'Enter / X'],
  ['B · back', 'Esc / Z'],
  ['Start · play/pause', 'Space'],
  ['Select · sound / colours', 'Shift / Q'],
];
