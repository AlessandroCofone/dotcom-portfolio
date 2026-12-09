import sketchfabProjects from './sketchfab-projects.json';

/**
 * PROJECTS — edit this file to add, remove or reorder Dotcom's projects.
 * ---------------------------------------------------------------------------
 * Projects come from two places:
 *  1. Sketchfab — `npm run sync` imports every model of the profile set in
 *     sketchfab.config.json into sketchfab-projects.json (don't edit that file:
 *     it is regenerated). Add missing info with `overrides` below.
 *  2. `manualProjects` below — anything that is not on Sketchfab.
 * While nothing is imported yet, the demo placeholders are shown.
 * ---------------------------------------------------------------------------
 * Every field below is DEMO CONTENT: replace it with the real data.
 *
 * model.src        Path of the 3D file inside /public (e.g. 'models/my-model.glb').
 *                  Supports .glb and .gltf (a .gltf must keep its .bin/textures
 *                  next to it). Leave '' to use the placeholder shape.
 *                  If the file is missing or broken the site shows the
 *                  placeholder instead of crashing.
 * model.placeholder Shape used until the real model exists:
 *                  'torusKnot' | 'icosahedron' | 'box' | 'cone' | 'torus' |
 *                  'octahedron' | 'cylinder' | 'dodecahedron' | 'capsule'
 * model.rotation   Optional [x, y, z] rotation in radians, to fix orientation.
 * model.scale      Optional size multiplier (models are auto-fitted first).
 * inGame           false = this model never falls in the mini game.
 * realSize         Real length of the object's longest side, in meters. The mini game
 *                  drops every model at its true size next to the character.
 */
const demoProjects = [
  {
    id: 'project-01',
    title: 'Project 01',
    subtitle: '[Placeholder subtitle]',
    year: '[Year]',
    role: '[Role on the project]',
    tools: ['[Tool A]', '[Tool B]', '[Tool C]'],
    description:
      '[Short project description. Replace this text in src/content/projects.js — two or three sentences about the brief, what Dotcom made and the result.]',
    model: { src: 'models/project-01.glb', placeholder: 'torusKnot' },
    inGame: true,
  },
  {
    id: 'project-02',
    title: 'Project 02',
    subtitle: '[Placeholder subtitle]',
    year: '[Year]',
    role: '[Role on the project]',
    tools: ['[Tool A]', '[Tool B]'],
    description:
      '[Short project description. Replace this text in src/content/projects.js.]',
    model: { src: 'models/project-02.glb', placeholder: 'icosahedron' },
    inGame: true,
  },
  {
    id: 'project-03',
    title: 'Project 03',
    subtitle: '[Placeholder subtitle]',
    year: '[Year]',
    role: '[Role on the project]',
    tools: ['[Tool A]', '[Tool B]', '[Tool C]', '[Tool D]'],
    description:
      '[Short project description. Replace this text in src/content/projects.js.]',
    model: { src: 'models/project-03.gltf', placeholder: 'box' },
    inGame: true,
  },
  {
    id: 'project-04',
    title: 'Project 04',
    subtitle: '[Placeholder subtitle]',
    year: '[Year]',
    role: '[Role on the project]',
    tools: ['[Tool A]'],
    description:
      '[Short project description. Replace this text in src/content/projects.js.]',
    model: { src: 'models/project-04.glb', placeholder: 'cone' },
    inGame: true,
  },
];

/**
 * Projects you add by hand (same fields as above).
 * Give one the Sketchfab `uid` and it is merged with the imported model
 * (fields written here win), so nothing is duplicated after `npm run sync`.
 */
const manualProjects = [
  {
    id: 'security-camera',
    uid: 'c38ba8945694458bb08d58270a0f4021', // Sketchfab: Hero Prop - Security Camera
    title: 'Hero Prop - Security Camera',
    subtitle: 'Game-ready hero prop',
    year: '',
    role: '3D Artist — modeling, baking, texturing',
    tools: ['Blender', 'Substance 3D Painter'],
    description:
      'Security camera hero prop: low-poly mesh with baked PBR textures, made for real-time use in Unreal Engine 5 and Unity.',
    model: { src: 'models/telecamerafinita.glb', placeholder: 'box' },
    realSize: 0.4, // meters — estimate, edit if needed
    links: {
      artstation: 'https://www.artstation.com/artwork/kwG41n',
      sketchfab: 'https://sketchfab.com/3d-models/c38ba8945694458bb08d58270a0f4021',
    },
    inGame: true,
  },
  {
    id: 'fire-extinguisher',
    title: 'Fire Extinguisher',
    subtitle: 'Game-ready prop',
    year: '',
    role: '3D Artist — modeling, baking, texturing',
    tools: ['Blender', 'Substance 3D Painter'],
    description:
      'Worn fire extinguisher prop for real-time use: a low-poly mesh of about 15k triangles with PBR textures in a single texture set, from chipped red paint to safety labels and stickers.',
    // EDIT: replace with the artwork's own ArtStation page
    links: { artstation: 'https://www.artstation.com/michdotcom' },
    model: { src: 'models/estintorefinale.glb', placeholder: 'cylinder' },
    realSize: 0.6, // meters — estimate, edit if needed
    inGame: true,
  },
  {
    id: 'flamethrower',
    title: 'Flamethrower',
    subtitle: 'Hard-surface game prop',
    year: '',
    role: '3D Artist — modeling, baking, texturing',
    tools: ['Blender', 'Substance 3D Painter'],
    description:
      'Hard-surface flamethrower built for real-time engines: a low-poly mesh of about 27k triangles baked from a high-poly model, with worn PBR textures on the fuel canister, pressure gauge, hose and red grip.',
    // EDIT: replace with the artwork's own ArtStation page
    links: { artstation: 'https://www.artstation.com/michdotcom' },
    model: { src: 'models/lancciafiamme.glb', placeholder: 'capsule' },
    realSize: 1.2, // meters — estimate, edit if needed
    inGame: true,
  },
  {
    id: 'airpods-max-viewer',
    title: 'AirPods Max Viewer',
    subtitle: 'Dopamine Studio Lab · 3D product visualization',
    year: '',
    role: '3D Artist — modeling, baking, texturing', // EDIT: confirm
    tools: ['Blender', 'Three.js'],
    description:
      'Lab experiment by Dopamine Studio: a real-time product viewer for AirPods Max. A colour picker swaps the baked textures live across six finishes, with clearcoat on the glossy shell and a soft, perforated fabric on the cushions.',
    model: { src: 'models/airpods-max.glb', placeholder: 'torus' },
    links: { live: 'https://www.dopaminestudio.io/lab#3d-product-visualization' },
    realSize: 0.19, // meters
    inGame: true,
  },
];

/**
 * Extra info for imported Sketchfab projects, keyed by model uid
 * (the last part of the Sketchfab URL). Any field here wins over Sketchfab's.
 * hidden: true removes a model from the portfolio.
 */
const overrides = {
  // c38ba8945694458bb08d58270a0f4021: { role: '[Role]', inGame: true },
};

const byUid = new Map(manualProjects.filter((p) => p.uid).map((p) => [p.uid, p]));
const merge = (base, extra = {}) => ({
  ...base,
  ...extra,
  model: { ...base.model, ...(extra.model || {}) },
  links: { ...(base.links || {}), ...(extra.links || {}) },
});

const imported = sketchfabProjects
  .map((p) => merge(merge(p, byUid.get(p.uid)), overrides[p.uid]))
  .filter((p) => !p.hidden);
const importedUids = new Set(imported.map((p) => p.uid));
const manual = manualProjects.filter((p) => !p.uid || !importedUids.has(p.uid)).filter((p) => !p.hidden);

export const projects = imported.length || manual.length ? [...imported, ...manual] : demoProjects;
