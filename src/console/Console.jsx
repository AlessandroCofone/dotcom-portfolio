import { useRef } from 'react';
import { useInput } from '../input/InputProvider.jsx';
import { ui } from '../content/ui.js';

/** A console button that works with mouse, touch, and keyboard activation. */
function PadButton({ btn, className, label, children }) {
  const { buttonDown, buttonUp, tap, pressed } = useInput();
  const release = () => buttonUp(btn);
  return (
    <button
      type="button"
      className={`${className} ${pressed.has(btn) ? 'is-pressed' : ''}`}
      aria-label={label}
      data-console-btn={btn}
      onMouseDown={(e) => e.preventDefault()} // keep focus where it is
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        buttonDown(btn);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={(e) => {
        if (e.detail === 0) tap(btn); // keyboard (Enter/Space on the focused button)
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** D-pad: one touch surface (slide your thumb between directions) + 4 accessible buttons. */
function DPad() {
  const { buttonDown, buttonUp, tap, pressed } = useInput();
  const current = useRef(null);
  const surface = useRef(null);

  const dirFromEvent = (e) => {
    const r = surface.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    if (Math.hypot(x, y) < 0.1) return current.current; // dead zone in the centre
    if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'left' : 'right';
    return y < 0 ? 'up' : 'down';
  };
  const setDir = (dir) => {
    if (dir === current.current) return;
    if (current.current) buttonUp(current.current);
    current.current = dir;
    if (dir) buttonDown(dir);
  };
  const end = () => setDir(null);

  const dirs = [
    ['up', 'Up', 'dpad__up'],
    ['left', 'Left', 'dpad__left'],
    ['right', 'Right', 'dpad__right'],
    ['down', 'Down', 'dpad__down'],
  ];

  return (
    <div
      ref={surface}
      className="dpad"
      role="group"
      aria-label="Direction pad"
      onPointerDown={(e) => {
        e.preventDefault();
        surface.current.setPointerCapture?.(e.pointerId);
        setDir(dirFromEvent(e));
      }}
      onPointerMove={(e) => {
        if (current.current) setDir(dirFromEvent(e));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="dpad__cross" aria-hidden="true" />
      <span className="dpad__center" aria-hidden="true" />
      {dirs.map(([dir, label, cls]) => (
        <button
          key={dir}
          type="button"
          className={`dpad__btn ${cls} ${pressed.has(dir) ? 'is-pressed' : ''}`}
          aria-label={label}
          data-console-btn={dir}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            if (e.detail === 0) tap(dir);
          }}
        >
          <span className="dpad__arrow" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

export default function Console({ powered, onPower, children }) {
  return (
    <div className="console" data-powered={powered ? 'on' : 'off'}>
      <div className="console__top">
        <button
          type="button"
          className="power"
          aria-pressed={powered}
          aria-label={`${ui.console.power} ${powered ? 'on' : 'off'}`}
          onClick={onPower}
        >
          <span className="power__track" aria-hidden="true">
            <span className="power__knob" />
          </span>
          <span className="power__label" aria-hidden="true">
            <span>◀</span>
            <span>OFF</span>
            <span>·</span>
            <span>ON</span>
            <span>▶</span>
          </span>
        </button>
        <span className="console__ridge" aria-hidden="true" />
      </div>

      <div className="bezel">
        <div className="bezel__line" aria-hidden="true">
          <span>{ui.console.bezelText}</span>
        </div>
        <div className="bezel__body">
          <div className="led" aria-hidden="true">
            <span className="led__dot" />
            <span className="led__label">POWER</span>
          </div>
          <div className="screen" role="region" aria-label="Console screen">
            {children}
          </div>
        </div>
      </div>

      <div className="brand" aria-hidden="true">
        <span className="brand__name">{ui.console.brand}</span>
        <span className="brand__sub">{ui.console.brandSub}</span>
      </div>

      <div className="controls">
        <DPad />
        <div className="ab">
          <div className="ab__item ab__item--b">
            <PadButton btn="b" className="round-btn" label="B button (back)">
              <span className="sr-only">B</span>
            </PadButton>
            <span className="ab__label" aria-hidden="true">B</span>
          </div>
          <div className="ab__item ab__item--a">
            <PadButton btn="a" className="round-btn" label="A button (confirm)">
              <span className="sr-only">A</span>
            </PadButton>
            <span className="ab__label" aria-hidden="true">A</span>
          </div>
        </div>
      </div>

      <div className="meta">
        <div className="meta__item">
          <PadButton btn="select" className="pill-btn" label="Select" />
          <span className="meta__label" aria-hidden="true">SELECT</span>
        </div>
        <div className="meta__item">
          <PadButton btn="start" className="pill-btn" label="Start" />
          <span className="meta__label" aria-hidden="true">START</span>
        </div>
      </div>

      <div className="speaker" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  );
}
