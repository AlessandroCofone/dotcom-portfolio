import { useMemo, useRef, useState } from 'react';
import { useAnnounce, useButtons, useInput } from '../input/InputProvider.jsx';
import GameScene from '../three/GameScene.jsx';
import { gameEntries, storage } from '../lib/assets.js';
import { gameSettings } from '../content/game.js';
import { rendering } from '../config.js';
import { isSoundOn, setSound, sfx } from '../lib/sound.js';
import { ui } from '../content/ui.js';

/**
 * Mini game: dodge the falling 3D models.
 * States: intro → playing ⇄ paused → over (then the inspector popup opens).
 */
export default function Play({ autoStart, onExit, onGameOver }) {
  const { held } = useInput();
  const entries = useMemo(gameEntries, []);
  const [state, setStateRaw] = useState(autoStart ? 'playing' : 'intro');
  const stateRef = useRef(state);
  const hudRef = useRef(null);
  const [final, setFinal] = useState(null);
  const best = storage.get('mp-best', 0);

  const setState = (s) => {
    stateRef.current = s;
    setStateRaw(s);
  };

  const handleHit = (entry, score) => {
    sfx.hit();
    const newBest = Math.max(best, score);
    storage.set('mp-best', newBest);
    setFinal({ score, best: newBest, entry });
    setState('over');
    setTimeout(() => onGameOver({ entry, score, best: newBest }), gameSettings.gameOverDelayMs);
  };

  useButtons((btn) => {
    const s = stateRef.current;
    if (btn === 'select') return setSound(!isSoundOn());
    if (s === 'intro') {
      if (btn === 'a' || btn === 'start') {
        sfx.start();
        setState('playing');
      } else if (btn === 'b') {
        sfx.back();
        onExit();
      }
    } else if (s === 'playing') {
      if (btn === 'start' || btn === 'b') {
        sfx.pause();
        setState('paused');
      }
    } else if (s === 'paused') {
      if (btn === 'start' || btn === 'a') {
        sfx.pause();
        setState('playing');
      } else if (btn === 'b') {
        sfx.back();
        onExit();
      }
    }
  });

  const live = {
    intro: `${ui.play.title}. ${ui.play.intro} ${ui.play.start}`,
    playing: 'Game started',
    paused: ui.play.paused,
    over: final ? `${ui.play.gameOver}. ${ui.play.score} ${final.score}` : ui.play.gameOver,
  }[state];
  useAnnounce(live);

  return (
    <section className={`scr play play--${state}`} aria-label={ui.play.title}>
      <GameScene
        pixels={rendering.gamePixels || rendering.screenPixels}
        entries={entries}
        stateRef={stateRef}
        heldRef={held}
        hudRef={hudRef}
        onHit={handleHit}
      />
      <div className="play__hud" aria-hidden="true">
        <span>
          {ui.play.score} <b ref={hudRef}>00000</b>
        </span>
        <span>
          {ui.play.best} {String(best).padStart(5, '0')}
        </span>
      </div>

      {state === 'intro' && (
        <div className="play__overlay">
          <h2 className="play__title">{ui.play.title}</h2>
          <p>{ui.play.intro}</p>
          <p className="play__keys">{ui.play.controls}</p>
          <button type="button" className="boot__start blink" onClick={() => setState('playing')}>
            {ui.play.start}
          </button>
        </div>
      )}
      {state === 'paused' && (
        <div className="play__overlay">
          <h2 className="play__title">{ui.play.paused}</h2>
          <p className="play__keys">{ui.play.pausedHint}</p>
          <div className="play__btns">
            <button type="button" className="chip-btn" onClick={() => setState('playing')}>
              ▶ PLAY
            </button>
            <button type="button" className="chip-btn" onClick={onExit}>
              MENU
            </button>
          </div>
        </div>
      )}
      {state === 'over' && final && (
        <div className="play__overlay play__overlay--over">
          <h2 className="play__title">{ui.play.gameOver}</h2>
          <p>
            {ui.play.score} {String(final.score).padStart(5, '0')}
          </p>
        </div>
      )}
      {state === 'playing' && (
        <button
          type="button"
          className="play__pause"
          aria-label="Pause"
          onClick={() => {
            sfx.pause();
            setState('paused');
          }}
        >
          II
        </button>
      )}
    </section>
  );
}
