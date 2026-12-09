import { useEffect, useMemo, useRef, useState } from 'react';
import { useAnnounce, useButtons } from '../input/InputProvider.jsx';
import { ScreenFrame } from '../components/ScreenFrame.jsx';
import { contactGroups } from '../content/contacts.js';
import { sfx } from '../lib/sound.js';
import { ui } from '../content/ui.js';

function openLink(href) {
  if (!href) return;
  if (/^(mailto|tel):/.test(href)) window.location.href = href;
  else window.open(href, '_blank', 'noopener,noreferrer');
}

export default function Contact({ onBack }) {
  const flat = useMemo(
    () => contactGroups.flatMap((g) => g.links.map((l) => ({ ...l, group: g.title }))),
    []
  );
  const [sel, setSel] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    refs.current[sel]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [sel]);

  useButtons((btn) => {
    if (!flat.length) {
      if (btn === 'b') onBack();
      return;
    }
    if (btn === 'up' || btn === 'left') {
      setSel((i) => (i - 1 + flat.length) % flat.length);
      sfx.move();
    } else if (btn === 'down' || btn === 'right') {
      setSel((i) => (i + 1) % flat.length);
      sfx.move();
    } else if (btn === 'a' || btn === 'start') {
      sfx.select();
      openLink(flat[sel].href);
    } else if (btn === 'b') {
      sfx.back();
      onBack();
    }
  });

  const cur = flat[sel];
  useAnnounce(cur ? `${ui.contact.title}. ${cur.group}, ${cur.label}: ${cur.value}` : ui.contact.title);

  let k = -1;
  return (
    <ScreenFrame title={ui.contact.title} hint={ui.contact.hint} className="contact">
      <div className="contact__list">
        {contactGroups.map((g) => (
          <div key={g.id} className="contact__group">
            <h3 className="contact__title">{g.title}</h3>
            {g.note && <p className="contact__note">{g.note}</p>}
            <ul>
              {g.links.map((l) => {
                k += 1;
                const i = k;
                const cls = `contact__item ${i === sel ? 'is-selected' : ''}`;
                const inner = (
                  <>
                    <span className={`cursor ${i === sel ? 'is-on' : ''}`} aria-hidden="true" />
                    <span className="contact__label">{l.label}</span>
                    <span className="contact__value">{l.value}</span>
                  </>
                );
                return (
                  <li key={`${g.id}-${l.label}-${i}`}>
                    {l.href ? (
                      <a
                        ref={(el) => (refs.current[i] = el)}
                        className={cls}
                        href={l.href}
                        target={/^(mailto|tel):/.test(l.href) ? undefined : '_blank'}
                        rel="noopener noreferrer"
                        onMouseEnter={() => setSel(i)}
                        onFocus={() => setSel(i)}
                      >
                        {inner}
                      </a>
                    ) : (
                      <div ref={(el) => (refs.current[i] = el)} className={`${cls} is-static`} onMouseEnter={() => setSel(i)}>
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </ScreenFrame>
  );
}
