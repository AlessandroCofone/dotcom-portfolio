/**
 * MINI GAME — settings and extra falling models.
 * ---------------------------------------------------------------------------
 * By default every project with `inGame: true` (see projects.js) can fall.
 * Add here models that should fall but are NOT projects (props, assets…).
 * Same `model` format as projects.js. All values are demo content.
 */
export const extraGameModels = [
  // Example:
  // {
  //   id: 'asset-01',
  //   title: 'Asset 01',
  //   description: 'Optional note shown in the game-over popup.',
  //   model: { src: 'models/asset-01.glb', placeholder: 'torus' },
  // },
];

/** Gameplay tuning. Units are "world units": the play area is 10 units wide. */
export const gameSettings = {
  playerSpeed: 8,          // units per second
  startSpawnEvery: 1.1,    // seconds between falling models at start
  minSpawnEvery: 0.38,     // fastest spawn rate
  spawnRamp: 0.025,        // how fast the spawn rate increases (per second played)
  startFallSpeed: 2.2,     // units per second
  maxExtraFallSpeed: 5,    // extra speed reached over time
  fallRamp: 0.12,
  // Real-world scale. Each model falls at its true size (`realSize` in
  // projects.js, longest side in meters) compared with the character.
  characterHeightMeters: 1.7, // how tall the character is meant to be
  characterUnits: 2,          // character height on screen (play area = 10 units wide)
  defaultRealSize: 0.8,       // meters, for models without `realSize`
  propScale: 2.6,             // makes every falling model bigger, keeping their proportions
  minFallingSize: 1.0,        // units: tiny props are never drawn smaller than this
  maxFallingSize: 3.0,        // units: long props are never drawn bigger than this
  sizeJitter: 0.05,           // ±5% random variation
  hitboxScale: 0.3,           // collision radius = longest side × this
  pointsPerSecond: 10,
  pointsPerDodge: 5,
  gameOverDelayMs: 900,    // pause on the GAME OVER screen before the popup opens
};
