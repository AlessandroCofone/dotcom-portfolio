import { useEffect, useRef, useState } from 'react';
import { useButtons, useInput } from '../input/InputProvider.jsx';
import ModelView from '../three/ModelView.jsx';
import { useModelStatus } from '../three/Model.jsx';
import { rendering } from '../config.js';
import { sfx } from '../lib/sound.js';
import { ui } from '../content/ui.js';

/**
 * Popup with a large, rotatable 3D view of one model.
 * mode 'gameover' → Retry / Menu / View project
 * mode 'inspect'  → Close
 */
export default function ModelInspector({ mode, entry, score, best, onRetry, onMenu, onClose, onViewProject }) {
  const { held } = useInput();
  const [lcd, setLcd] = useState(rendering.inspectorDefault === 'lcd');
  const dialog = useRef(null);
  const firstBtn = useRef(null);
  const status = useModelStatus(entry?.model?.src);
  const isOver = mode === 'gameover';

  useEffect(() => {
    const prev = document.activeElement;
    firstBtn.current?.focus({ preventScroll: true });
    return () => prev?.focus?.({ preventScroll: true });
  }, []);

  // Keep Tab focus inside the dialog
  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    const nodes = dialog.current.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  useButtons((btn) => {
    if (btn === 'select') {
      setLcd((v) => !v);
      sfx.move();
    } else if (isOver && (btn === 'a' || btn === 'start')) {
      sfx.start();
      onRetry();
    } else if (btn === 'b') {
      sfx.back();
      isOver ? onMenu() : onClose();
    } else if (!isOver && btn === 'a') {
      sfx.back();
      onClose();
    }
  });

  const title = entry?.title || 'Model';
  // No local .glb/.gltf yet but the project is on Sketchfab: show Sketchfab's own viewer
  const useEmbed = !lcd && entry?.embedUrl && (status === 'none' || status === 'missing');
  const missing = rendering.showMissingModelHints && !useEmbed && entry?.model?.src && status === 'missing';

  return (
    <div className="modal" onKeyDown={onKeyDown}>
      <div
        ref={dialog}
        className="modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inspector-title"
        aria-describedby="inspector-help"
      >
        <header className="modal__head">
          <p className="modal__kicker">{isOver ? ui.inspector.gameOver : ui.inspector.inspect}</p>
          <h2 id="inspector-title" className="modal__title">
            {isOver && <span className="modal__hitby">{ui.inspector.hitBy} </span>}
            {title}
          </h2>
          {isOver && (
            <p className="modal__score">
              SCORE {String(score).padStart(5, '0')} · BEST {String(best).padStart(5, '0')}
            </p>
          )}
        </header>

        <div className={`modal__view ${lcd ? 'is-lcd' : ''}`}>
          {useEmbed ? (
            <iframe
              className="modal__embed"
              title={`${ui.inspector.sketchfabViewer}: ${title}`}
              src={`${entry.embedUrl}?autostart=1&ui_theme=dark&ui_infos=0&ui_watermark_link=0`}
              allow="autoplay; fullscreen; xr-spatial-tracking"
              allowFullScreen
            />
          ) : (
          <ModelView
            key={lcd ? 'lcd' : 'orig'}
            entry={entry}
            palette={lcd}
            pixels={rendering.inspectorPixels}
            interactive
            fill={0.78}
            heldRef={held}
            label={`Interactive 3D model: ${title}`}
          />
          )}
          <button type="button" className="modal__toggle" onClick={() => setLcd((v) => !v)} aria-pressed={lcd}>
            {lcd ? ui.inspector.original : ui.inspector.lcd} <kbd>SELECT</kbd>
          </button>
        </div>

        <p id="inspector-help" className="modal__help">
          {ui.inspector.help}
        </p>
        {entry?.description && <p className="modal__desc">{entry.description}</p>}
        {missing && (
          <p className="modal__missing">
            {ui.inspector.placeholderNote} <code>public/{entry.model.src}</code>
          </p>
        )}

        <div className="modal__actions">
          {isOver ? (
            <>
              <button ref={firstBtn} type="button" className="action action--a" onClick={onRetry}>
                <kbd>A</kbd> {ui.inspector.retry}
              </button>
              <button type="button" className="action action--b" onClick={onMenu}>
                <kbd>B</kbd> {ui.inspector.menu}
              </button>
              {entry?.projectId && (
                <button type="button" className="action" onClick={() => onViewProject(entry.projectId)}>
                  {ui.inspector.viewProject} ▶
                </button>
              )}
            </>
          ) : (
            <button ref={firstBtn} type="button" className="action action--b" onClick={onClose}>
              <kbd>B</kbd> {ui.inspector.close}
            </button>
          )}
          {['live', 'artstation', 'sketchfab']
            .filter((k) => entry?.links?.[k])
            .map((k) => (
              <a key={k} className="action" href={entry.links[k]} target="_blank" rel="noopener noreferrer">
                {ui.inspector.links[k]} ↗
              </a>
            ))}
        </div>
      </div>
    </div>
  );
}
