#!/usr/bin/env node
/**
 * Makes .glb/.gltf exports light enough for the web.
 *
 *   npm run optimize                       → every file in models-src/
 *   npm run optimize -- path/to/model.glb  → one file
 *   TEXTURE_SIZE=2048 npm run optimize     → sharper textures (default 1024)
 *
 * Output: public/models/<name>.glb
 * What it does:
 *  - keeps only the file's default scene (drops Blender work scenes, high-poly, copies)
 *  - removes unused data and vertex attributes, merges duplicates
 *  - uses a packed Occlusion-Roughness-Metallic texture for ambient occlusion too
 *  - resizes textures and converts them to WebP
 *  - compresses geometry with meshopt (decoded in the browser, no CDN needed)
 *  - accepts Draco-compressed input files too
 * The originals in models-src/ are never modified (that folder is not committed).
 */
import { readdir, stat } from 'node:fs/promises';
import { basename, extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import draco3d from 'draco3dgltf';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SIZE = Number(process.env.TEXTURE_SIZE || 1024);
const QUALITY = Number(process.env.TEXTURE_QUALITY || 82);

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'meshopt.encoder': MeshoptEncoder,
    'meshopt.decoder': MeshoptDecoder,
    'draco3d.decoder': await draco3d.createDecoderModule(), // reads Draco-compressed exports
  });

const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;

async function optimize(input) {
  const name = basename(input, extname(input)).replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
  const output = join(root, 'public', 'models', `${name}.glb`);
  const doc = await io.read(input);
  const rootNode = doc.getRoot();

  // 0. Draco input is decoded on read; drop the extension so output uses meshopt instead
  for (const ext of rootNode.listExtensionsUsed()) if (ext.extensionName === 'KHR_draco_mesh_compression') ext.dispose();

  // 1. keep only the default scene
  const keep = rootNode.getDefaultScene() || rootNode.listScenes()[0];
  for (const scene of rootNode.listScenes()) if (scene !== keep) scene.dispose();

  // 2. packed ORM texture → also use it as occlusion (glTF reads AO from the red channel)
  for (const mat of rootNode.listMaterials()) {
    const mr = mat.getMetallicRoughnessTexture();
    if (mr && !mat.getOcclusionTexture() && /occlusion|_orm|\borm\b/i.test(mr.getName() + mr.getURI())) {
      mat.setOcclusionTexture(mr);
      const info = mat.getMetallicRoughnessTextureInfo();
      mat.getOcclusionTextureInfo().setTexCoord(info.getTexCoord());
    }
  }

  // 3. clean, compress textures, compress geometry
  await doc.transform(
    prune({ keepAttributes: false, keepLeaves: false }),
    dedup(),
    weld(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [SIZE, SIZE], quality: QUALITY, slots: /^(?!normalTexture).*$/ }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [SIZE, SIZE], quality: 95, slots: /^normalTexture$/ }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
    prune()
  );

  await io.write(output, doc);
  const before = (await stat(input)).size;
  const after = (await stat(output)).size;
  const tris = rootNode
    .listMeshes()
    .flatMap((m) => m.listPrimitives())
    .reduce((n, p) => n + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0);
  console.log(`✓ ${basename(input)} → public/models/${name}.glb  ${mb(before)} → ${mb(after)}  (${Math.round(tris).toLocaleString()} triangles, textures ${SIZE}px)`);
}

const args = process.argv.slice(2);
let files = args;
if (!files.length) {
  const dir = join(root, 'models-src');
  files = (await readdir(dir).catch(() => []))
    .filter((f) => /\.(glb|gltf)$/i.test(f))
    .map((f) => join(dir, f));
  if (!files.length) {
    console.log('Put .glb/.gltf exports in models-src/ (or pass a file path).');
    process.exit(0);
  }
}
for (const f of files) await optimize(resolve(f));
