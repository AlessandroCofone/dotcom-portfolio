#!/usr/bin/env node
/**
 * Imports the portfolio projects from a Sketchfab profile (official Data API v3).
 *
 *   npm run sync
 *
 * - Reads sketchfab.config.json (username, options).
 * - Writes src/content/sketchfab-projects.json  (title, description, tags, thumbnail, links).
 * - With a SKETCHFAB_TOKEN env variable, also downloads each model as .glb / .gltf
 *   into public/models/sketchfab/. Without a token (or if a model can't be downloaded)
 *   the site shows the placeholder shape and, in the popup, the Sketchfab viewer.
 *
 * Token: sketchfab.com → Settings → Password & API → API token.
 * Never commit it: pass it as an env variable or a GitHub Actions secret.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const API = (process.env.SKETCHFAB_API || 'https://api.sketchfab.com/v3').replace(/\/$/, '');
const TOKEN = process.env.SKETCHFAB_TOKEN || '';
const PLACEHOLDERS = ['torusKnot', 'icosahedron', 'box', 'cone', 'torus', 'octahedron', 'dodecahedron', 'capsule'];

const config = JSON.parse(await readFile(join(root, 'sketchfab.config.json'), 'utf8'));
if (!config.username) {
  console.error('sketchfab.config.json: set "username".');
  process.exit(1);
}

async function getJson(url, auth = false) {
  const headers = { Accept: 'application/json' };
  if (auth && TOKEN) headers.Authorization = `Token ${TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const err = new Error(`${res.status} ${res.statusText} — ${url}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function listModels(username) {
  const out = [];
  let url = `${API}/models?user=${encodeURIComponent(username)}&sort_by=-publishedAt&count=24`;
  while (url) {
    const page = await getJson(url);
    out.push(...(page.results || []));
    url = page.next || null;
  }
  return out;
}

function toolsFromTags(tags) {
  const map = config.toolTags || {};
  const seen = new Set();
  for (const t of tags || []) {
    const key = (t.slug || t.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (map[key] && !seen.has(map[key])) seen.add(map[key]);
  }
  return [...seen];
}

function bestThumb(model) {
  const imgs = model.thumbnails?.images || [];
  const fit = imgs.filter((i) => i.width <= 1024).sort((a, b) => b.width - a.width)[0];
  return (fit || imgs[0])?.url || '';
}

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, buf);
  return buf;
}

/** Returns the model path relative to /public, or '' if not downloadable. */
async function fetchModelFile(uid) {
  if (!TOKEN || config.downloadModels === false) return '';
  let info;
  try {
    info = await getJson(`${API}/models/${uid}/download`, true);
  } catch (e) {
    const why = e.status === 401 ? 'token not valid' : e.status === 403 || e.status === 404 ? 'not downloadable for this account' : e.message;
    console.warn(`  ! ${uid}: model file skipped (${why})`);
    return '';
  }
  const base = join(root, 'public', 'models', 'sketchfab');
  if (info.glb?.url) {
    await download(info.glb.url, join(base, `${uid}.glb`));
    return `models/sketchfab/${uid}.glb`;
  }
  if (info.gltf?.url) {
    const zip = await download(info.gltf.url, join(base, `${uid}.zip`));
    const files = unzipSync(zip);
    const dir = join(base, uid);
    await rm(dir, { recursive: true, force: true });
    let entry = '';
    for (const [name, data] of Object.entries(files)) {
      if (name.endsWith('/')) continue;
      const target = join(dir, name);
      if (!target.startsWith(dir)) continue; // ignore unsafe paths in the archive
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, data);
      if (name.endsWith('.gltf') && (!entry || name.split('/').length < entry.split('/').length)) entry = name;
    }
    await rm(join(base, `${uid}.zip`), { force: true });
    return entry ? `models/sketchfab/${uid}/${entry}` : '';
  }
  console.warn(`  ! ${uid}: no glb/gltf in the download response`);
  return '';
}

console.log(`Sketchfab → ${config.username}${TOKEN ? ' (with token: downloading models)' : ' (no token: metadata only)'}`);
const models = await listModels(config.username);
const exclude = new Set(config.exclude || []);
const projects = [];
let i = 0;
for (const m of models) {
  if (exclude.has(m.uid)) continue;
  console.log(`- ${m.name}`);
  const src = await fetchModelFile(m.uid);
  projects.push({
    id: `sf-${m.uid}`,
    source: 'sketchfab',
    uid: m.uid,
    title: m.name,
    subtitle: (m.categories || []).map((c) => c.name).join(', '),
    year: m.publishedAt ? String(new Date(m.publishedAt).getFullYear()) : '',
    role: '',
    tools: toolsFromTags(m.tags),
    tags: (m.tags || []).map((t) => t.name),
    description: (m.description || '').trim(),
    thumbnail: bestThumb(m),
    stats: { triangles: m.faceCount || 0, vertices: m.vertexCount || 0 },
    links: { sketchfab: `https://sketchfab.com/3d-models/${m.uid}` },
    embedUrl: m.embedUrl || `https://sketchfab.com/models/${m.uid}/embed`,
    model: { src, placeholder: PLACEHOLDERS[i++ % PLACEHOLDERS.length] },
  });
}

const outFile = join(root, 'src', 'content', 'sketchfab-projects.json');
await writeFile(outFile, JSON.stringify(projects, null, 2) + '\n');
const withFiles = projects.filter((p) => p.model.src).length;
console.log(`\n✓ ${projects.length} projects → src/content/sketchfab-projects.json (${withFiles} with a 3D file)`);
