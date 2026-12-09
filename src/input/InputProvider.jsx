import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { keymap } from '../config.js';

/**
 * One input system for keyboard, on-screen console buttons and touch.
 * Screens subscribe with `useButtons(handler)`; only the most recently
 * mounted subscriber (top of the stack — e.g. an open popup) receives presses.
 */
const InputContext = createContext(null);

const DIRS = new Set(['up', 'down', 'left', 'right']);
const codeToButton = {};
Object.entries(keymap).forEach(([btn, codes]) => codes.forEach((c) => (codeToButton[c] = btn)));

const REPEAT_DELAY = 380;
const REPEAT_EVERY = 110;

export function InputProvider({ children }) {
  const stack = useRef([]);
  const held = useRef(new Set());
  const timers = useRef({});
  const [pressed, setPressed] = useState(() => new Set());
  const [message, setMessage] = useState('');

  const dispatch = useCallback((btn, info = {}) => {
    const top = stack.current[stack.current.length - 1];
    if (top) top.current(btn, info);
  }, []);

  const markPressed = useCallback((btn, on) => {
    setPressed((prev) => {
      if (prev.has(btn) === on) return prev;
      const next = new Set(prev);
      if (on) next.add(btn);
      else next.delete(btn);
      return next;
    });
  }, []);

  /** Called by on-screen buttons (pointer/touch). Handles auto-repeat for the D-pad. */
  const buttonDown = useCallback(
    (btn) => {
      if (held.current.has(btn)) return;
      held.current.add(btn);
      markPressed(btn, true);
      dispatch(btn, { source: 'pointer' });
      if (navigator.vibrate) {
        try {
          navigator.vibrate(8);
        } catch {
          /* ignore */
        }
      }
      if (DIRS.has(btn)) {
        clearTimeout(timers.current[btn]);
        timers.current[btn] = setTimeout(function repeat() {
          if (!held.current.has(btn)) return;
          dispatch(btn, { source: 'pointer', repeat: true });
          timers.current[btn] = setTimeout(repeat, REPEAT_EVERY);
        }, REPEAT_DELAY);
      }
    },
    [dispatch, markPressed]
  );

  const buttonUp = useCallback(
    (btn) => {
      held.current.delete(btn);
      clearTimeout(timers.current[btn]);
      markPressed(btn, false);
    },
    [markPressed]
  );

  /** One-shot press (keyboard activation of an on-screen button). */
  const tap = useCallback(
    (btn) => {
      markPressed(btn, true);
      dispatch(btn, { source: 'keyboard-click' });
      setTimeout(() => markPressed(btn, false), 120);
    },
    [dispatch, markPressed]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const btn = codeToButton[e.code];
      if (!btn) return;
      // Enter/Space on a focused button or link keep their native behaviour
      // (activating that element) instead of being remapped.
      const t = e.target;
      const onControl = t instanceof Element && t.closest('button, a[href], [role="button"]');
      if (onControl && (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space')) return;
      e.preventDefault(); // stops arrows / space from scrolling the page
      if (e.repeat) {
        if (DIRS.has(btn)) dispatch(btn, { source: 'keyboard', repeat: true });
        return;
      }
      held.current.add(btn);
      markPressed(btn, true);
      dispatch(btn, { source: 'keyboard' });
    };
    const onKeyUp = (e) => {
      const btn = codeToButton[e.code];
      if (!btn) return;
      held.current.delete(btn);
      markPressed(btn, false);
    };
    const releaseAll = () => {
      held.current.forEach((b) => clearTimeout(timers.current[b]));
      held.current.clear();
      setPressed(new Set());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseAll);
    };
  }, [dispatch, markPressed]);

  const announce = useCallback((text) => {
    setMessage('');
    requestAnimationFrame(() => setMessage(text));
  }, []);

  const value = useMemo(
    () => ({ stack, held, pressed, buttonDown, buttonUp, tap, announce }),
    [pressed, buttonDown, buttonUp, tap, announce]
  );

  return (
    <InputContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {message}
      </div>
    </InputContext.Provider>
  );
}

export function useInput() {
  return useContext(InputContext);
}

/** Subscribe a screen to button presses while `active` is true. */
export function useButtons(handler, active = true) {
  const { stack } = useContext(InputContext);
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!active) return undefined;
    const entry = ref;
    stack.current.push(entry);
    return () => {
      stack.current = stack.current.filter((e) => e !== entry);
    };
  }, [active, stack]);
}

/** Speaks `text` to screen readers whenever it changes. */
export function useAnnounce(text) {
  const { announce } = useContext(InputContext);
  useEffect(() => {
    if (text) announce(text);
  }, [text, announce]);
}
