import { useCallback, useRef, useState } from 'react';
import { useAnnounce, useButtons } from '../input/InputProvider.jsx';
import { ScreenFrame, ScrollBox } from '../components/ScreenFrame.jsx';
import PixelAvatar from '../components/PixelAvatar.jsx';
import LcdImage from '../components/LcdImage.jsx';
import { about } from '../content/about.js';
import { assetUrl } from '../lib/assets.js';
import { sfx } from '../lib/sound.js';
import { ui } from '../content/ui.js';

export default function About({ onBack }) {
  const scroller = useRef(null);
  const [imgOk, setImgOk] = useState(Boolean(about.avatar));
  const onImgError = useCallback(() => setImgOk(false), []);

  useButtons((btn) => {
    if (btn === 'up') scroller.current?.scroll(-1);
    else if (btn === 'down') scroller.current?.scroll(1);
    else if (btn === 'b') {
      sfx.back();
      onBack();
    }
  });
  useAnnounce(`${ui.about.title}: ${about.name}, ${about.role}`);

  return (
    <ScreenFrame title={ui.about.title} hint={ui.about.hint} className="about">
      <ScrollBox ref={scroller} className="about__scroll" label={`About ${about.name}`}>
        <div className="about__card">
          <div className="about__avatar">
            {imgOk ? (
              <LcdImage src={assetUrl(about.avatar)} pixels={about.avatarPixels || 48} alt={`Portrait of ${about.name}`} onError={onImgError} />
            ) : (
              <PixelAvatar />
            )}
          </div>
          <div>
            <h3 className="about__name">{about.name}</h3>
            <p className="about__role">{about.role}</p>
            {about.location && <p className="about__studio">{about.location}</p>}
          </div>
        </div>
        {about.paragraphs.map((t, i) => (
          <p key={i} className="about__p">
            {t}
          </p>
        ))}
        {about.skills?.length > 0 && (
          <>
            <h4 className="about__label">SKILLS</h4>
            <ul className="chips about__skills">
              {about.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        )}
        {about.software?.length > 0 && (
          <>
            <h4 className="about__label">SOFTWARE</h4>
            <ul className="chips about__skills">
              {about.software.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        )}
      </ScrollBox>
    </ScreenFrame>
  );
}
