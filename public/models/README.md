# Modelli 3D

Metti qui i file `.glb` o `.gltf` e collega il percorso in `src/content/projects.js`
(o `src/content/game.js` per i modelli extra del gioco), per esempio:

```js
model: { src: 'models/project-01.glb', placeholder: 'torusKnot' }
```

- I nomi dei file attesi dai contenuti demo sono `project-01.glb`, `project-02.glb`,
  `project-03.gltf`, `project-04.glb`, `asset-01.glb`, `asset-02.glb`.
  Puoi rinominarli: basta aggiornare `src`.
- Un `.gltf` deve avere accanto i suoi `.bin` e le texture (stessa cartella relativa).
  Il `.glb` è un file unico: preferibile.
- I modelli vengono centrati e scalati automaticamente. Se un modello appare ruotato
  male aggiungi `rotation: [x, y, z]` (radianti), se serve più grande `scale: 1.3`.
- Se un file manca o è corrotto, il sito mostra la forma segnaposto senza bloccarsi.
- Modelli compressi con Draco funzionano: il decoder viene scaricato da gstatic.com
  solo quando serve.
- Tieni i file leggeri (idealmente < 5 MB ciascuno): GitHub Pages ha un limite di
  100 MB per file e il gioco carica più modelli insieme.
