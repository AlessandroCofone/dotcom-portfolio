# Dotcom — 3D Game Visualizer · Portfolio

Portfolio interattivo a forma di console portatile retrò (palette LCD a 4 toni, pixel art).
Vite + React + Three.js (@react-three/fiber). Sito statico, pronto per GitHub Pages.

## Avvio in locale

Serve Node.js 20 o superiore.

```bash
npm install
npm run dev        # sviluppo → http://localhost:5173
npm run build      # crea la cartella dist/
npm run preview    # prova la build → http://localhost:4173
npm run sync       # importa i progetti da Sketchfab (vedi sotto)
```

## Pubblicazione su GitHub Pages

> Per inserirlo in un sito **Webflow** segui [WEBFLOW.md](WEBFLOW.md).

1. Crea un repository su GitHub e fai push di questo progetto sul branch `main`.
2. Su GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Ogni push su `main` avvia `.github/workflows/deploy.yml`, che fa la build e pubblica.
   L'indirizzo appare in **Actions** e in **Settings → Pages**.

La GitHub Action passa alla build l'indirizzo di GitHub Pages (`PUBLIC_BASE`), così
tutti i percorsi sono assoluti e la stessa build funziona anche caricata da Webflow.
Le build locali usano percorsi relativi. I file principali hanno nomi fissi
(`portfolio.js`, `portfolio.css`). Il file `public/.nojekyll` evita che GitHub ignori alcune cartelle.

## Progetti automatici da Sketchfab

I progetti si importano dal profilo Sketchfab indicato in `sketchfab.config.json`
(ora `michelapotena1`), tramite l'API ufficiale. ArtStation non ha un'API e non contiene
i file .glb: i modelli che ArtStation mostra in 3D sono embed Sketchfab, quindi la fonte è quella.

```bash
npm run sync                                  # solo titoli, descrizioni, tag, miniature
SKETCHFAB_TOKEN=xxxx npm run sync             # + scarica i modelli in public/models/sketchfab/
```

- Il token si trova su sketchfab.com → Settings → Password & API. Non metterlo mai nei file:
  usalo come variabile d'ambiente o come secret `SKETCHFAB_TOKEN` su GitHub.
- Il download funziona solo per i modelli che l'account può scaricare: con un account Free
  il modello va reso "Downloadable"; con Pro si scaricano tutti i propri modelli.
- Senza file 3D il sito mostra la forma segnaposto; nel popup, con "Original colors",
  compare il viewer Sketchfab.
- Lo script crea `src/content/sketchfab-projects.json` (non modificarlo a mano).
  Ruolo, modifiche o modelli da nascondere: `overrides` in `src/content/projects.js`.
  Software riconosciuti dai tag: `toolTags` in `sketchfab.config.json`.
- La GitHub Action esegue il sync a ogni push e ogni lunedì, quindi un nuovo modello
  pubblicato su Sketchfab compare sul sito da solo.

## Dove modificare i contenuti

Tutti i testi attuali sono **segnaposto** da sostituire.

| Cosa | File |
| --- | --- |
| Progetti manuali, override dei progetti Sketchfab | `src/content/projects.js` |
| Profilo Sketchfab e mappa tag → software | `sketchfab.config.json` |
| Presentazione di Michela, skill, foto | `src/content/about.js` |
| Contatti di Michela e di Dopamine Studio | `src/content/contacts.js` |
| Modelli extra del mini gioco, difficoltà | `src/content/game.js` |
| Tutte le etichette dell'interfaccia (traducibili) | `src/content/ui.js` |
| Palette LCD, risoluzione, tasti della tastiera | `src/config.js` |
| Colori della scocca, pulsanti | variabili in cima a `src/styles/global.css` |
| Titolo e descrizione della pagina | `index.html` |
| Personaggio in pixel art (gioco e avatar) | `src/three/sprite.js` |

### Modelli 3D (.glb / .gltf)

1. Copia i file in `public/models/` (es. `public/models/project-01.glb`).
2. In `projects.js` imposta `model.src: 'models/project-01.glb'`.
3. Fatto: il modello viene centrato e scalato da solo, appare nella scheda progetto,
   cade nel mini gioco e si apre nel popup di ispezione.

Se un file manca o non si carica, il sito mostra la forma segnaposto (`model.placeholder`)
e continua a funzionare. Durante `npm run dev` il popup segnala quale file manca.
Opzioni: `rotation: [x, y, z]` per correggere l'orientamento, `scale` per ingrandire,
`inGame: false` per escludere un progetto dal gioco. Dettagli in `public/models/README.md`.

### Ottimizzare i modelli (consigliato)

Gli export da Blender con texture 4K pesano decine di MB: troppo per il web.

```bash
# metti gli export originali in models-src/ (cartella esclusa da git)
npm run optimize                    # → public/models/<nome>.glb
TEXTURE_SIZE=2048 npm run optimize  # texture più nitide (file ~3-4 volte più pesanti)
```

Lo script tiene solo la scena principale del file (scarta scene di lavoro, high-poly e copie),
elimina dati inutilizzati, porta le texture a 1024 px in WebP e comprime la geometria (meshopt).
I triangoli non vengono toccati. Esempio: estintore 34 MB → 0,6 MB, telecamera 72 MB → 0,45 MB.

### Immagini

Ritratto per About: `public/images/avatar.png` (percorso in `about.js`). L'immagine viene sempre ridisegnata con la palette LCD a 4 toni.
Senza file viene mostrato l'avatar in pixel art.

## Controlli

| Azione | Tastiera | Console / touch |
| --- | --- | --- |
| Muoversi / navigare | Frecce o WASD | D-pad (si può far scorrere il dito tra le direzioni) |
| Confermare | Invio, X | A |
| Indietro | Esc, Backspace, Z | B |
| Avvio / pausa | Spazio | Start |
| Suono on/off · colori LCD/originali nel popup | Shift, Q | Select |

Mouse e touch funzionano anche direttamente sulle voci dentro lo schermo.
Tab sposta il focus tra gli elementi; Invio/Spazio su un elemento a fuoco lo attivano.
Durante il gioco frecce e spazio non fanno scorrere la pagina.
Il popup si ruota trascinando, si zooma con rotella/pinch e si gira con le frecce.

## Struttura

```
src/
  content/      testi e dati modificabili
  config.js     palette, risoluzione, tasti
  input/        sistema unico tastiera + pulsanti + touch
  console/      scocca, D-pad, A/B, Start/Select
  screens/      Boot, Menu, Projects, About, Play, Contact
  three/        viewer 3D, caricamento modelli con fallback, shader LCD, gioco
  components/   popup di ispezione, cornici, avatar
  styles/       CSS
public/
  models/       file .glb / .gltf
  images/       ritratto
```

Nota: l'estetica si ispira alle console portatili anni '90 ma non usa loghi o marchi registrati.
