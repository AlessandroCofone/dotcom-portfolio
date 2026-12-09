import { ShaderMaterial, Vector3 } from 'three';
import { palette, rendering } from '../config.js';

/**
 * Shader that redraws any mesh with the 4-tone LCD palette:
 * flat faceted lighting + ordered (Bayer) dithering between tones.
 * Works with any .glb/.gltf (normals are rebuilt from screen derivatives).
 */
const hexToVec = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const vertexShader = /* glsl */ `
  #include <common>
  #include <skinning_pars_vertex>
  varying vec3 vViewPos;
  void main() {
    #include <skinbase_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    #include <project_vertex>
    vViewPos = mvPosition.xyz;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 c0;
  uniform vec3 c1;
  uniform vec3 c2;
  uniform vec3 lightDir;
  uniform float ambient;
  uniform float dither;
  varying vec3 vViewPos;

  float bayer4(vec2 p) {
    int x = int(mod(p.x, 4.0));
    int y = int(mod(p.y, 4.0));
    int i = x + y * 4;
    float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0,
                            3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
    return m[i] / 16.0;
  }

  void main() {
    vec3 n = normalize(cross(dFdx(vViewPos), dFdy(vViewPos)));
    float d = max(dot(n, normalize(lightDir)), 0.0);
    float l = ambient + (1.0 - ambient) * d;         // 0..1
    float b = (bayer4(gl_FragCoord.xy) - 0.5) * dither;
    float q = clamp(floor(l * 2.0 + 0.5 + b), 0.0, 2.0);
    vec3 col = q < 0.5 ? c0 : (q < 1.5 ? c1 : c2);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const cache = new Map();

/** Shared LCD material. `dither` defaults to rendering.dither. */
export function getPaletteMaterial(dither = rendering.dither) {
  if (!cache.has(dither)) {
    cache.set(
      dither,
      new ShaderMaterial({
        uniforms: {
          c0: { value: hexToVec(palette[0]) },
          c1: { value: hexToVec(palette[1]) },
          c2: { value: hexToVec(palette[2]) },
          lightDir: { value: new Vector3(0.45, 0.75, 0.55) },
          ambient: { value: 0.12 },
          dither: { value: dither },
        },
        vertexShader,
        fragmentShader,
      })
    );
  }
  return cache.get(dither);
}
