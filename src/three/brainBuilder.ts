import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;

  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < 3; i++) {
    value += amp * (smoothNoise3(x * freq, y * freq, z * freq) * 2 - 1);
    freq *= 2.03;
    amp *= 0.5;
  }
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds a watertight, pole-free, uniformly tessellated unit sphere from a welded BoxGeometry.
 * Eliminates the classic SphereGeometry pole-pinching tears during organic displacement.
 */
function createSeamlessUnitSphere(segments: number): THREE.BufferGeometry {
  const raw = new THREE.BoxGeometry(2, 2, 2, segments, segments, segments);
  raw.deleteAttribute('normal');
  raw.deleteAttribute('uv');
  const geo = mergeVertices(raw, 1e-4);
  raw.dispose();

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.sqrt(x * x + y * y + z * z) || 1;
    pos.setXYZ(i, x / len, y / len, z / len);
  }
  return geo;
}

export function createParticleGlowTexture(kind: 'spark' | 'bokeh' = 'spark'): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    if (kind === 'bokeh') {
      grad.addColorStop(0, 'rgba(255, 244, 224, 0.92)');
      grad.addColorStop(0.24, 'rgba(232, 206, 162, 0.55)');
      grad.addColorStop(0.55, 'rgba(186, 146, 88, 0.16)');
      grad.addColorStop(1, 'rgba(186, 146, 88, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 252, 242, 1)');
      grad.addColorStop(0.18, 'rgba(250, 232, 198, 0.9)');
      grad.addColorStop(0.45, 'rgba(218, 178, 118, 0.34)');
      grad.addColorStop(1, 'rgba(196, 152, 92, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Shared liquid obsidian-glass & radiant ivory-champagne Fresnel shader (NaN-safe).
 * Deep dark obsidian sulci contrast sharply against glossy, luminous ivory-gold ridges.
 */
function createSculptedGoldBrainMaterial(options: {
  baseDark: [number, number, number];
  crownMid: [number, number, number];
  rimGold: [number, number, number];
  emissiveGold: [number, number, number];
  rimPower: number;
  emissiveStrength: number;
  metalness: number;
  roughness: number;
  cacheKey: string;
}): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: options.metalness,
    roughness: options.roughness,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.65,
  });

  const baseVec = `vec3(${options.baseDark.map((v) => v.toFixed(4)).join(', ')})`;
  const midVec = `vec3(${options.crownMid.map((v) => v.toFixed(4)).join(', ')})`;
  const rimVec = `vec3(${options.rimGold.map((v) => v.toFixed(4)).join(', ')})`;
  const emiVec = `vec3(${options.emissiveGold.map((v) => v.toFixed(4)).join(', ')})`;
  const rimPow = options.rimPower.toFixed(3);
  const emiStr = options.emissiveStrength.toFixed(3);

  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #include <emissivemap_fragment>
      vec3 vDirB = normalize(vViewPosition);
      vec3 nDirB = normalize(normal);
      float ndotvB = clamp(abs(dot(nDirB, vDirB)), 0.0, 1.0);
      float oneMinus = max(1.0 - ndotvB, 0.0001);
      float broadRimB = pow(oneMinus, ${rimPow});
      float sharpRimB = pow(oneMinus, 2.75);
      float coreGlossB = pow(ndotvB, 5.2);
      float aoB = clamp(diffuseColor.r, 0.0, 1.0);
      float aoMaskB = smoothstep(0.08, 0.90, aoB);
      float crestMaskB = smoothstep(0.42, 0.98, aoB);

      vec3 sulcusDark = ${baseVec};
      vec3 gyrusBronze = ${midVec};
      vec3 champagneEdge = ${rimVec};
      vec3 ivoryHot = vec3(1.00, 0.97, 0.90);

      vec3 surfaceCol = mix(sulcusDark, gyrusBronze, aoMaskB * 0.65);
      surfaceCol = mix(surfaceCol, champagneEdge, smoothstep(0.22, 0.88, broadRimB) * (0.28 + aoMaskB * 0.72));
      surfaceCol = mix(surfaceCol, ivoryHot, smoothstep(0.42, 0.95, sharpRimB) * (0.35 + aoMaskB * 0.65));
      diffuseColor.rgb = surfaceCol;

      // Blazing glossy ivory-champagne rim & ridge edge illumination over jet-black sulci
      totalEmissiveRadiance += ${emiVec} * broadRimB * (0.16 + aoMaskB * 0.92) * ${emiStr};
      totalEmissiveRadiance += ivoryHot * sharpRimB * (0.28 + aoMaskB * 1.35) * ${emiStr};
      totalEmissiveRadiance += champagneEdge * crestMaskB * coreGlossB * 0.24 * ${emiStr};
      `
    );
  };
  mat.customProgramCacheKey = () => options.cacheKey;

  return mat;
}

function buildHemisphereGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = createSeamlessUnitSphere(34);
  const pos = geo.attributes.position;
  const count = pos.count;

  const macroPos = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  // Pass 1: C∞ smooth anatomical shaping (zero hard medial kink, zero pole pinching)
  for (let i = 0; i < count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const lat = side * ux; // -1 medial wall, +1 lateral outer wall
    const k = 0.28;
    const softLat = 0.5 * (lat + Math.sqrt(lat * lat + k * k)) - 0.5 * k;
    const softMed = 0.5 * (lat - Math.sqrt(lat * lat + k * k)) + 0.5 * k;

    // Medial face stays cleanly near the longitudinal fissure (~0.025+) without EVER crossing x=0
    let x = side * (0.088 + softLat * 0.66 + softMed * 0.032);
    let y = uy * 0.66;
    let z = uz * 1.06;

    // Narrow gently at the frontal pole (+Z) and lift underside (orbital floor)
    const frontal = smoothstep(0.08, 1.0, uz);
    x *= 1 - frontal * 0.2;
    y -= frontal * 0.035 * (1 - uy);
    if (uy < 0) {
      y += 0.17 * frontal * Math.abs(uy);
    }

    // Taper occipital pole (-Z) and tuck underside neatly over the cerebellum
    const occipital = smoothstep(-0.18, -1.0, uz);
    x *= 1 - occipital * 0.24;
    if (uy < 0) {
      y += 0.31 * occipital * Math.abs(uy);
    }

    // Gentle cranial dome arch
    y += (1 - uz * uz * 0.9) * 0.055;

    // Rounded lateral temporal lobe bulge
    const tempZ = Math.exp(-Math.pow((uz - 0.04) / 0.38, 2));
    const tempY = smoothstep(0.08, -0.52, uy);
    const latMask = smoothstep(0.05, 0.75, lat);
    const temporal = tempZ * tempY * latMask;
    x += side * temporal * 0.15;
    y -= temporal * 0.095;

    // Subtle Sylvian fissure (lateral sulcus) groove
    const sylvianLine = uy - (0.02 - uz * 0.26);
    const sylvian =
      Math.exp(-Math.pow(sylvianLine / 0.08, 2)) *
      smoothstep(-0.28, 0.45, uz) *
      smoothstep(0.38, 0.92, lat);
    x -= side * sylvian * 0.068;
    y -= sylvian * 0.02;

    // Subtle central sulcus groove across upper crown
    const central =
      Math.exp(-Math.pow((uz - 0.04 + uy * 0.18) / 0.08, 2)) *
      smoothstep(0.28, 0.88, uy);
    y -= central * 0.026;

    macroPos[i * 3] = x;
    macroPos[i * 3 + 1] = y;
    macroPos[i * 3 + 2] = z;
    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  const normals = geo.attributes.normal;

  // Pass 2: Smooth domain-warped tubular gyri crowns & narrow continuous sulci valleys
  for (let i = 0; i < count; i++) {
    const x = macroPos[i * 3];
    const y = macroPos[i * 3 + 1];
    const z = macroPos[i * 3 + 2];

    const nx = normals.getX(i);
    const ny = normals.getY(i);
    const nz = normals.getZ(i);

    const sx = x * 2.3 + side * 0.41;
    const sy = y * 2.3;
    const sz = z * 2.3;

    const wx = fbm3(sx + 1.2, sy + 2.5, sz + 0.8);
    const wy = fbm3(sx + 4.9, sy + 1.3, sz + 3.4);
    const wz = fbm3(sx + 2.6, sy + 5.7, sz + 1.9);

    const p1x = (x + wx * 0.14) * 9.5;
    const p1y = (y + wy * 0.14) * 9.5;
    const p1z = (z + wz * 0.14) * 9.5;

    const gyroid1 =
      Math.sin(p1x) * Math.cos(p1y) +
      Math.sin(p1y) * Math.cos(p1z) +
      Math.sin(p1z) * Math.cos(p1x);

    const p2x = (x - wx * 0.08) * 15.2;
    const p2y = (y - wy * 0.08) * 15.2;
    const p2z = (z - wz * 0.08) * 15.2;

    const gyroid2 =
      Math.sin(p2x) * Math.cos(p2y) +
      Math.sin(p2y) * Math.cos(p2z) +
      Math.sin(p2z) * Math.cos(p2x);

    // Smooth plump rounded ridges (gyri) separated by dark crisp creases (sulci)
    const ridge1 = smoothstep(0.02, 0.72, Math.abs(gyroid1) / 1.35);
    const ridge2 = smoothstep(0.04, 0.78, Math.abs(gyroid2) / 1.42);
    const fold = ridge1 * 0.8 + ridge2 * 0.2;

    // Fade displacement gently inside the longitudinal fissure so hemispheres never collide
    const fissureFade = smoothstep(0.06, 0.22, Math.abs(x));
    const foldStrength = 0.24 + 0.76 * fissureFade;

    const disp = (fold - 0.5) * 0.066 * foldStrength;
    let fx = x + nx * disp;
    // Guarantee strict non-overlapping separation across the longitudinal fissure
    fx = side === 1 ? Math.max(0.022, fx) : Math.min(-0.022, fx);
    pos.setXYZ(i, fx, y + ny * disp, z + nz * disp);

    // Linear ambient occlusion stored in vertex color (0.04 deep sulcus -> 1.0 ridge crown)
    const ao = Math.max(
      0.04,
      Math.min(1, Math.pow(Math.max(fold, 0.0001), 1.45) * foldStrength + (1 - foldStrength) * 0.24)
    );
    colors[i * 3] = ao;
    colors[i * 3 + 1] = ao;
    colors[i * 3 + 2] = ao;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildCerebellumGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = createSeamlessUnitSphere(20);
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const lat = side * ux;
    const k = 0.25;
    const softLat = 0.5 * (lat + Math.sqrt(lat * lat + k * k)) - 0.5 * k;
    const softMed = 0.5 * (lat - Math.sqrt(lat * lat + k * k)) + 0.5 * k;

    let x = side * (0.048 + softLat * 0.36 + softMed * 0.025);
    let y = uy * 0.24;
    let z = uz * 0.3;

    // Classic fine horizontal cerebellar folia ridges
    const warp = fbm3(x * 3.5, y * 3.5, z * 3.5) * 0.06;
    const foliaWave = Math.abs(Math.sin((uy + warp) * 18.0));
    const folia = smoothstep(0.08, 0.72, foliaWave);
    const disp = (folia - 0.5) * 0.018;

    x += ux * disp + side * 0.01;
    x = side === 1 ? Math.max(0.016, x) : Math.min(-0.016, x);
    y += uy * disp - 0.39;
    z += uz * disp - 0.44;

    pos.setXYZ(i, x, y, z);

    const ao = 0.12 + folia * 0.88;
    colors[i * 3] = ao;
    colors[i * 3 + 1] = ao;
    colors[i * 3 + 2] = ao;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildBrainstemGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = -0.8 + t * 0.52;
    const pons = Math.exp(-Math.pow((t - 0.68) / 0.22, 2)) * 0.06;
    const radius = 0.08 + t * 0.04 + pons;
    pts.push(new THREE.Vector2(radius, y));
  }

  const geo = new THREE.LatheGeometry(pts, 36);
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i) * 0.88;
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, (y + 0.8) / 0.52));
    const zOffset = -0.26 + t * 0.14;
    const z = pos.getZ(i) * 1.02 + zOffset;
    pos.setXYZ(i, x, y, z);

    const ao = 0.22 + Math.sin(t * Math.PI) * 0.65;
    colors[i * 3] = ao;
    colors[i * 3 + 1] = ao;
    colors[i * 3 + 2] = ao;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildCorpusCallosumGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0.42),
    new THREE.Vector3(0, 0.2, 0.18),
    new THREE.Vector3(0, 0.22, -0.14),
    new THREE.Vector3(0, 0.02, -0.4),
  ]);
  const geo = new THREE.TubeGeometry(curve, 28, 0.075, 16, false);
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos.setX(i, pos.getX(i) * 1.25);
    colors[i * 3] = 0.28;
    colors[i * 3 + 1] = 0.28;
    colors[i * 3 + 2] = 0.28;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates sweeping, organic calligraphic champagne-gold neural filaments
 * swirling wide around the brain silhouette with smooth fade-in / fade-out tips.
 */
export function createSynapticFilaments(): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];

  const primaryMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const secondaryMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const primaryCoords: number[] = [];
  const primaryColors: number[] = [];
  const secondaryCoords: number[] = [];
  const secondaryColors: number[] = [];

  const brightCol = new THREE.Color('#F3E0BC');
  const warmCol = new THREE.Color('#C79B5E');

  const strandCount = 30;
  const controlSteps = 22;
  const curveSamples = 56;
  const pts: THREE.Vector3[] = Array.from({ length: controlSteps + 1 }, () => new THREE.Vector3());

  for (let s = 0; s < strandCount; s++) {
    const seed = s * 1.93 + 0.42;
    const isOuter = s % 3 === 0;
    const baseTheta = (s / strandCount) * Math.PI * 2 + Math.sin(seed * 1.7) * 0.4;
    const basePhi = 0.25 + ((s * 0.6180339) % 1) * 2.5;
    const arcSpan = isOuter ? 2.4 + (s % 4) * 0.45 : 1.75 + (s % 3) * 0.35;
    const baseRadius = isOuter ? 1.24 + (s % 3) * 0.19 : 1.02 + (s % 3) * 0.08;
    const twistFreq = 2.0 + (s % 3) * 0.7;
    const swellAmp = isOuter ? 0.34 : 0.22;

    for (let i = 0; i <= controlSteps; i++) {
      const t = i / controlSteps;
      const harmonic = Math.sin(t * Math.PI * twistFreq + seed) * swellAmp;
      const crossWave = Math.cos(t * Math.PI * (twistFreq * 0.8 + 0.6) + seed * 1.4) * (swellAmp * 0.9);
      const theta = baseTheta + t * arcSpan + harmonic * 0.85;
      const phi = basePhi + crossWave * 0.82 + Math.sin(t * Math.PI * 1.4 + seed) * 0.24;
      const r =
        baseRadius +
        Math.sin(t * Math.PI) * (isOuter ? 0.28 : 0.16) +
        Math.sin(t * Math.PI * 3.0 + seed) * 0.1;

      pts[i].set(
        r * Math.sin(phi) * Math.cos(theta) * (isOuter ? 1.16 : 0.94),
        r * Math.cos(phi) * (isOuter ? 0.95 : 0.82) + 0.02,
        r * Math.sin(phi) * Math.sin(theta) * (isOuter ? 1.22 : 1.08)
      );
    }

    const curve = new THREE.CatmullRomCurve3(pts);
    const sampled = curve.getPoints(curveSamples);
    const targetPos = s % 2 === 0 ? primaryCoords : secondaryCoords;
    const targetCol = s % 2 === 0 ? primaryColors : secondaryColors;
    const baseCol = s % 2 === 0 ? brightCol : warmCol;

    for (let i = 0; i < sampled.length - 1; i++) {
      const t0 = i / (sampled.length - 1);
      const t1 = (i + 1) / (sampled.length - 1);
      const fade0 = Math.pow(Math.sin(t0 * Math.PI), 1.35);
      const fade1 = Math.pow(Math.sin(t1 * Math.PI), 1.35);

      const a = sampled[i];
      const b = sampled[i + 1];
      targetPos.push(a.x, a.y, a.z, b.x, b.y, b.z);
      targetCol.push(
        baseCol.r * fade0,
        baseCol.g * fade0,
        baseCol.b * fade0,
        baseCol.r * fade1,
        baseCol.g * fade1,
        baseCol.b * fade1
      );
    }
  }

  const primaryGeo = new THREE.BufferGeometry();
  primaryGeo.setAttribute('position', new THREE.Float32BufferAttribute(primaryCoords, 3));
  primaryGeo.setAttribute('color', new THREE.Float32BufferAttribute(primaryColors, 3));
  geometries.push(primaryGeo);
  group.add(new THREE.LineSegments(primaryGeo, primaryMat));

  const secondaryGeo = new THREE.BufferGeometry();
  secondaryGeo.setAttribute('position', new THREE.Float32BufferAttribute(secondaryCoords, 3));
  secondaryGeo.setAttribute('color', new THREE.Float32BufferAttribute(secondaryColors, 3));
  geometries.push(secondaryGeo);
  group.add(new THREE.LineSegments(secondaryGeo, secondaryMat));

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      primaryMat.dispose();
      secondaryMat.dispose();
    },
  };
}

export interface ProceduralBrainResult {
  group: THREE.Group;
  dispose: () => void;
}

export function createProceduralBrain(): ProceduralBrainResult {
  const group = new THREE.Group();

  const cortexMaterial = createSculptedGoldBrainMaterial({
    baseDark: [0.012, 0.009, 0.007],
    crownMid: [0.21, 0.16, 0.115],
    rimGold: [0.97, 0.89, 0.74],
    emissiveGold: [0.96, 0.86, 0.68],
    rimPower: 1.38,
    emissiveStrength: 1.15,
    metalness: 0.78,
    roughness: 0.16,
    cacheKey: 'procedural-cortex-liquid-obsidian-v7',
  });

  // Unified obsidian-glass & ivory-champagne palette for cerebellum, brainstem & corpus callosum
  const deepTissueMaterial = createSculptedGoldBrainMaterial({
    baseDark: [0.01, 0.008, 0.006],
    crownMid: [0.17, 0.13, 0.095],
    rimGold: [0.93, 0.84, 0.68],
    emissiveGold: [0.9, 0.78, 0.6],
    rimPower: 1.52,
    emissiveStrength: 0.98,
    metalness: 0.72,
    roughness: 0.2,
    cacheKey: 'procedural-deep-liquid-obsidian-v7',
  });

  const leftGeo = buildHemisphereGeometry(-1);
  const rightGeo = buildHemisphereGeometry(1);
  const leftCerebellumGeo = buildCerebellumGeometry(-1);
  const rightCerebellumGeo = buildCerebellumGeometry(1);
  const brainstemGeo = buildBrainstemGeometry();
  const corpusGeo = buildCorpusCallosumGeometry();

  const leftHemi = new THREE.Mesh(leftGeo, cortexMaterial);
  const rightHemi = new THREE.Mesh(rightGeo, cortexMaterial);
  const leftCereb = new THREE.Mesh(leftCerebellumGeo, deepTissueMaterial);
  const rightCereb = new THREE.Mesh(rightCerebellumGeo, deepTissueMaterial);
  const brainstem = new THREE.Mesh(brainstemGeo, deepTissueMaterial);
  const corpus = new THREE.Mesh(corpusGeo, deepTissueMaterial);

  [leftHemi, rightHemi, leftCereb, rightCereb, brainstem, corpus].forEach((mesh) => {
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);
  });

  const box = new THREE.Box3().setFromObject(group);
  const center = box.getCenter(new THREE.Vector3());
  group.position.sub(center);

  const pivot = new THREE.Group();
  pivot.add(group);
  pivot.scale.setScalar(1.0);

  return {
    group: pivot,
    dispose: () => {
      leftGeo.dispose();
      rightGeo.dispose();
      leftCerebellumGeo.dispose();
      rightCerebellumGeo.dispose();
      brainstemGeo.dispose();
      corpusGeo.dispose();
      cortexMaterial.dispose();
      deepTissueMaterial.dispose();
    },
  };
}
