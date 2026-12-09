import { useCallback, useEffect, useState } from 'react';
import { preloadModels } from './three/preload.js';
import { InputProvider, useButtons } from './input/InputProvider.jsx';
import Console from './console/Console.jsx';
import Boot from './screens/Boot.jsx';
import Menu, { MENU_ITEMS } from './screens/Menu.jsx';
import Projects from './screens/Projects.jsx';
import About from './screens/About.jsx';
import Contact from './screens/Contact.jsx';
import Play from './screens/Play.jsx';
import ModelInspector from './components/ModelInspector.jsx';
import { projects } from './content/projects.js';
import { keyLegend } from './config.js';
import { sfx } from './lib/sound.js';

/** Screen shown while the console is switched off: any button turns it on. */
function Off({ onPowerOn }) {
  useButtons(() => onPowerOn());
  return <div className="off" aria-label="Console off. Press any button to switch on." />;
}

function Portfolio() {
  const [powered, setPowered] = useState(true);
  const [screen, setScreen] = useState('boot');
  const [menuIndex, setMenuIndex] = useState(0);
  const [projectIndex, setProjectIndex] = useState(0);
  const [playRun, setPlayRun] = useState({ key: 0, autoStart: false });
  const [modal, setModal] = useState(null);

  // download the 3D models in the background while the console boots
  useEffect(() => {
    preloadModels();
  }, []);

  const toMenu = useCallback(() => {
    setModal(null);
    setScreen('menu');
  }, []);

  const openFromMenu = (id) => {
    setMenuIndex(MENU_ITEMS.indexOf(id));
    if (id === 'play') setPlayRun((r) => ({ key: r.key + 1, autoStart: false }));
    setScreen(id);
  };

  const power = () => {
    setModal(null);
    if (powered) {
      setPowered(false);
      setScreen('off');
    } else {
      setPowered(true);
      setScreen('boot');
    }
  };

  let content;
  switch (screen) {
    case 'off':
      content = <Off onPowerOn={power} />;
      break;
    case 'boot':
      content = <Boot onDone={() => setScreen('menu')} />;
      break;
    case 'projects':
      content = (
        <Projects
          index={projectIndex}
          setIndex={setProjectIndex}
          onBack={toMenu}
          onInspect={(entry) => setModal({ mode: 'inspect', entry })}
        />
      );
      break;
    case 'about':
      content = <About onBack={toMenu} />;
      break;
    case 'contact':
      content = <Contact onBack={toMenu} />;
      break;
    case 'play':
      content = (
        <Play
          key={playRun.key}
          autoStart={playRun.autoStart}
          onExit={toMenu}
          onGameOver={(info) => setModal({ mode: 'gameover', ...info })}
        />
      );
      break;
    default:
      content = <Menu index={menuIndex} setIndex={setMenuIndex} onOpen={openFromMenu} />;
  }

  return (
    <>
      <main className="stage">
        <h1 className="sr-only">Dotcom — 3D Game Visualizer · Portfolio</h1>
        <Console powered={powered} onPower={power}>
          <div className="screen__content" key={screen}>
            {content}
          </div>
        </Console>
        <aside className="legend" aria-label="Keyboard controls">
          <h2>Controls</h2>
          <dl>
            {keyLegend.map(([what, keys]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{keys}</dd>
              </div>
            ))}
          </dl>
          <p>Mouse, touch and the console buttons work too.</p>
        </aside>
      </main>

      {modal && (
        <ModelInspector
          {...modal}
          onClose={() => setModal(null)}
          onMenu={toMenu}
          onRetry={() => {
            setModal(null);
            setPlayRun((r) => ({ key: r.key + 1, autoStart: true }));
            setScreen('play');
          }}
          onViewProject={(id) => {
            const i = projects.findIndex((p) => p.id === id);
            if (i >= 0) setProjectIndex(i);
            setModal(null);
            sfx.select();
            setMenuIndex(MENU_ITEMS.indexOf('projects'));
            setScreen('projects');
          }}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <InputProvider>
      <Portfolio />
    </InputProvider>
  );
}
