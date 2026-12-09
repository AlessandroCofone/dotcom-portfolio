import { useRef } from 'react';
import { useAnnounce, useButtons } from '../input/InputProvider.jsx';
import { ScreenFrame, ScrollBox } from '../components/ScreenFrame.jsx';
import ModelView from '../three/ModelView.jsx';
import { projects } from '../content/projects.js';
import { rendering } from '../config.js';
import { sfx } from '../lib/sound.js';
import { ui } from '../content/ui.js';

export default function Projects({ index, setIndex, onBack, onInspect }) {
  const scroller = useRef(null);
  const total = projects.length;
  const p = projects[index] || projects[0];

  const go = (d) => {
    if (total < 2) return;
    setIndex((i) => (i + d + total) % total);
    scroller.current?.reset();
    sfx.move();
  };

  useButtons((btn) => {
    if (btn === 'left') go(-1);
    else if (btn === 'right') go(1);
    else if (btn === 'up') scroller.current?.scroll(-1);
    else if (btn === 'down') scroller.current?.scroll(1);
    else if (btn === 'a' || btn === 'start') {
      sfx.select();
      onInspect(p);
    } else if (btn === 'b') {
      sfx.back();
      onBack();
    }
  });

  useAnnounce(p ? `${ui.projects.title} ${index + 1} of ${total}: ${p.title}` : '');

  if (!p) {
    return <ScreenFrame title={ui.projects.title} hint="B BACK">No projects yet — add them in src/content/projects.js</ScreenFrame>;
  }

  const counter = `${String(index + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}`;

  return (
    <ScreenFrame title={ui.projects.title} right={counter} hint={ui.projects.hint} className="projects">
      <div className="projects__stage">
        <button type="button" className="arrow-btn" aria-label="Previous project" onClick={() => go(-1)}>
          <span className="tri tri--left" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="projects__view"
          onClick={() => {
            sfx.select();
            onInspect(p);
          }}
          aria-label={`Inspect the 3D model of ${p.title}`}
        >
          <ModelView key={p.id} entry={p} pixels={rendering.screenPixels} label={`3D model: ${p.title}`} />
        </button>
        <button type="button" className="arrow-btn" aria-label="Next project" onClick={() => go(1)}>
          <span className="tri tri--right" aria-hidden="true" />
        </button>
      </div>
      <ScrollBox ref={scroller} className="projects__info" label={`Details for ${p.title}`}>
        <h3 className="projects__name">{p.title}</h3>
        {(p.subtitle || p.year) && (
          <p className="projects__meta">
            {[p.subtitle, p.year].filter(Boolean).join(' · ')}
          </p>
        )}
        {(p.role || p.tools?.length > 0) && (
          <dl className="projects__dl">
            {p.role && (
              <>
                <dt>{ui.projects.role}</dt>
                <dd>{p.role}</dd>
              </>
            )}
            {p.tools?.length > 0 && (
              <>
                <dt>{ui.projects.tools}</dt>
                <dd>
                  <ul className="chips">
                    {p.tools.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </dd>
              </>
            )}
          </dl>
        )}
        {p.description && <p className="projects__desc">{p.description}</p>}
        {p.links && (
          <div className="projects__links">
            {['live', 'artstation', 'sketchfab'].filter((k) => p.links[k]).map((k) => (
              <a key={k} className="projects__link" href={p.links[k]} target="_blank" rel="noopener noreferrer">
                {ui.projects.links[k]} ↗
              </a>
            ))}
          </div>
        )}
      </ScrollBox>
    </ScreenFrame>
  );
}
