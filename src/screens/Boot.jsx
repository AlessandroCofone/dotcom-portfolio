import { useEffect, useState } from 'react';
import { useAnnounce, useButtons } from '../input/InputProvider.jsx';
import { sfx } from '../lib/sound.js';
import { ui } from '../content/ui.js';

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Power-on sequence: the logo scrolls down, a "ding", then PRESS START. */
export default function Boot({ onDone }) {
  const [phase, setPhase] = useState(() => (reducedMotion() ? 'title' : 'scroll'));

  useEffect(() => {
    if (phase !== 'scroll') return undefined;
    const t = setTimeout(() => {
      sfx.boot();
      setPhase('title');
    }, 1900);
    return () => clearTimeout(t);
  }, [phase]);

  useAnnounce(phase === 'title' ? `${ui.boot.logo}, ${ui.boot.subtitle}. ${ui.boot.pressStart}` : '');

  useButtons((btn) => {
    if (btn === 'a' || btn === 'start') {
      sfx.start();
      onDone();
    }
  });

  return (
    <div className={`boot boot--${phase}`}>
      <div className="boot__logo">{ui.boot.logo}</div>
      <div className="boot__sub">{ui.boot.subtitle}</div>
      <button type="button" className="boot__start blink" onClick={onDone}>
        {ui.boot.pressStart}
      </button>
      <div className="boot__with">{ui.boot.with}</div>
    </div>
  );
}
