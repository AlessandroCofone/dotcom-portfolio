import { useEffect, useState } from 'react';
import { useAnnounce, useButtons } from '../input/InputProvider.jsx';
import { isSoundOn, onSoundChange, setSound, sfx } from '../lib/sound.js';
import { storage } from '../lib/assets.js';
import { ui } from '../content/ui.js';

export const MENU_ITEMS = ['projects', 'about', 'play', 'contact'];

export default function Menu({ index, setIndex, onOpen }) {
  const [sound, setSoundState] = useState(isSoundOn());
  useEffect(() => onSoundChange(setSoundState), []);
  const best = storage.get('mp-best', 0);

  const move = (d) => {
    setIndex((i) => (i + d + MENU_ITEMS.length) % MENU_ITEMS.length);
    sfx.move();
  };
  const open = (id) => {
    sfx.select();
    onOpen(id);
  };

  useButtons((btn) => {
    if (btn === 'up' || btn === 'left') move(-1);
    else if (btn === 'down' || btn === 'right') move(1);
    else if (btn === 'a' || btn === 'start') open(MENU_ITEMS[index]);
    else if (btn === 'select') setSound(!isSoundOn());
  });

  useAnnounce(`${ui.menu.title}: ${ui.menu.items[MENU_ITEMS[index]]}`);

  return (
    <section className="scr menu" aria-label={ui.menu.title}>
      <div className="menu__head">
        <span className="menu__logo">{ui.boot.logo}</span>
        <span className="menu__role">{ui.boot.subtitle}</span>
      </div>
      <ul className="menu__list" role="menu" aria-label={ui.menu.title}>
        {MENU_ITEMS.map((id, i) => (
          <li key={id} role="none">
            <button
              type="button"
              role="menuitem"
              className={`menu__item ${i === index ? 'is-selected' : ''}`}
              aria-current={i === index ? 'true' : undefined}
              onMouseEnter={() => setIndex(i)}
              onFocus={() => setIndex(i)}
              onClick={() => open(id)}
            >
              <span className={`cursor ${i === index ? 'is-on' : ''}`} aria-hidden="true" />
              {ui.menu.items[id]}
            </button>
          </li>
        ))}
      </ul>
      <footer className="scr__hint menu__foot">
        <button type="button" className="link-btn" onClick={() => setSound(!sound)}>
          {sound ? ui.menu.soundOn : ui.menu.soundOff}
        </button>
        {best > 0 && (
          <span aria-hidden="true">
            {ui.menu.best} {String(best).padStart(5, '0')}
          </span>
        )}
      </footer>
    </section>
  );
}
