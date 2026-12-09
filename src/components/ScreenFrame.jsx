import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

/** Standard screen layout: title bar, body, hint bar. */
export function ScreenFrame({ title, right, hint, children, className = '' }) {
  return (
    <section className={`scr ${className}`} aria-label={title}>
      {title && (
        <header className="scr__bar">
          <h2 className="scr__title">{title}</h2>
          {right && <span className="scr__right">{right}</span>}
        </header>
      )}
      <div className="scr__body">{children}</div>
      {hint && (
        <footer className="scr__hint" aria-hidden="true">
          {hint}
        </footer>
      )}
    </section>
  );
}

/**
 * Scrollable text area driven by the D-pad (▲▼) as well as wheel/touch.
 * Exposes `scroll(direction)` through its ref.
 */
export const ScrollBox = forwardRef(function ScrollBox({ children, className = '', label }, ref) {
  const el = useRef(null);
  const [more, setMore] = useState({ up: false, down: false });

  const update = () => {
    const e = el.current;
    if (!e) return;
    const up = e.scrollTop > 2;
    const down = e.scrollTop + e.clientHeight < e.scrollHeight - 2;
    setMore((m) => (m.up === up && m.down === down ? m : { up, down }));
  };

  useImperativeHandle(ref, () => ({
    scroll(dir) {
      const e = el.current;
      if (e) e.scrollBy({ top: dir * e.clientHeight * 0.45, behavior: 'smooth' });
    },
    reset() {
      if (el.current) el.current.scrollTop = 0;
    },
  }));

  useEffect(() => {
    update();
  }, [children]);

  useEffect(() => {
    const ro = new ResizeObserver(update);
    if (el.current) {
      ro.observe(el.current);
      if (el.current.firstElementChild) ro.observe(el.current.firstElementChild);
    }
    return () => ro.disconnect();
  }, []);

  return (
    <div className={`scrollbox ${className}`}>
      <div ref={el} className="scrollbox__inner" onScroll={update} tabIndex={0} aria-label={label}>
        {children}
      </div>
      {more.up && <span className="scrollbox__more scrollbox__more--up tri tri--up" aria-hidden="true" />}
      {more.down && <span className="scrollbox__more scrollbox__more--down tri tri--down" aria-hidden="true" />}
    </div>
  );
});
