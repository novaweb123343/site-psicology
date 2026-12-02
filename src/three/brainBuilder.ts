import * as THREE from 'three';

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
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createMicroBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const n =
          smoothNoise3(x * 0.14, y * 0.14, 1.7) * 0.65 +
          smoothNoise3(x * 0.38, y * 0.38, 4.2) * 0.35;
        const v = Math.floor(Math.max(0, Math.min(255, n * 255)));
        const idx = (y * size + x) * 4;
        data[idx] = v;
        data[idx + 1] = v;
        data[idx + 2] = v;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createParticleGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(255, 248, 232, 1)');
    grad.addColorStop(0.28, 'rgba(236, 208, 162, 0.85)');
    grad.addColorStop(0.62, 'rgba(196, 152, 92, 0.22)');
    grad.addColorStop(1, 'rgba(196, 152, 92, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildHemisphereGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 120, 90);
  const pos = geo.attributes.position;
  const count = pos.count;

  const colors = new Float32Array(count * 3);
  const deepColor = new THREE.Color('#040201');
  const midColor = new THREE.Color('#342211');
  const crownColor = new THREE.Color('#E0BC84');
  const tempColor = new THREE.Color();

  const macroPos = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    let x = ux * 0.56;
    let y = uy * 0.82;
    let z = uz * 1.18;

    const isMedial = side * ux < 0;
    if (isMedial) {
      x *= 0.14;
    }

    const frontal = smoothstep(0.12, 1.0, uz);
    x *= 1 - frontal * 0.23;
    if (uy < 0 && uz > 0.08) {
      y += 0.18 * frontal * Math.abs(uy);
    }

    const occipital = smoothstep(-0.22, -1.0, uz);
    x *= 1 - occipital * 0.25;
    if (uy < 0) {
      y += 0.30 * occipital * Math.abs(uy);
    }

    const tempZoneZ = Math.exp(-Math.pow((uz - 0.05) / 0.4, 2));
    const tempZoneY = smoothstep(0.08, -0.55, uy);
    const lateralFactor = smoothstep(0.0, 0.72, side * ux);
    const temporalBulge = tempZoneZ * tempZoneY * lateralFactor;
    x += side * temporalBulge * 0.17;
    y -= temporalBulge * 0.13;

    const sylvianLine = uy - (0.04 - uz * 0.28);
    const sylvianMask =
      Math.exp(-Math.pow(sylvianLine / 0.078, 2)) *
      smoothstep(-0.35, 0.45, uz) *
      smoothstep(0.42, 0.9, side * ux);
    x -= side * sylvianMask * 0.085;
    y -= sylvianMask * 0.032;

    const centralMask =
      Math.exp(-Math.pow((uz - 0.06 + uy * 0.18) / 0.075, 2)) *
      smoothstep(0.25, 0.85, uy);
    y -= centralMask * 0.035;

    y += (1 - uz * uz) * 0.07;
    x += side * 0.042;

    macroPos[i * 3] = x;
    macroPos[i * 3 + 1] = y;
    macroPos[i * 3 + 2] = z;
    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  const normals = geo.attributes.normal;

  for (let i = 0; i < count; i++) {
    const x = macroPos[i * 3];
    const y = macroPos[i * 3 + 1];
    const z = macroPos[i * 3 + 2];

    const nx = normals.getX(i);
    const ny = normals.getY(i);
    const nz = normals.getZ(i);

    const sx = x * 2.4 + side * 0.37;
    const sy = y * 2.4;
    const sz = z * 2.4;

    const wx = fbm3(sx + 1.3, sy + 2.7, sz + 0.9);
    const wy = fbm3(sx + 5.1, sy + 1.4, sz + 3.8);
    const wz = fbm3(sx + 2.9, sy + 6.2, sz + 2.1);

    const p1x = (x + wx * 0.17) * 8.8;
    const p1y = (y + wy * 0.17) * 8.8;
    const p1z = (z + wz * 0.17) * 8.8;

    const gyroid1 =
      Math.sin(p1x) * Math.cos(p1y) +
      Math.sin(p1y) * Math.cos(p1z) +
      Math.sin(p1z) * Math.cos(p1x);

    const p2x = (x - wx * 0.11) * 14.5;
    const p2y = (y - wy * 0.11) * 14.5;
    const p2z = (z - wz * 0.11) * 14.5;

    const gyroid2 =
      Math.sin(p2x) * Math.cos(p2y) +
      Math.sin(p2y) * Math.cos(p2z) +
      Math.sin(p2z) * Math.cos(p2x);

    const ridge1 = Math.pow(smoothstep(0.02, 0.85, Math.abs(gyroid1) / 1.12), 0.72);
    const ridge2 = Math.pow(smoothstep(0.04, 0.88, Math.abs(gyroid2) / 1.2), 0.8);
    const fold = ridge1 * 0.82 + ridge2 * 0.18;

    const distFromMidline = Math.abs(x);
    const foldStrength = 0.35 + 0.65 * smoothstep(0.03, 0.2, distFromMidline);

    const disp = (fold - 0.5) * 0.068 * foldStrength;
    pos.setXYZ(i, x + nx * disp, y + ny * disp, z + nz * disp);

    const shade = Math.max(0, Math.min(1, Math.pow(fold, 1.55) * foldStrength + (1 - foldStrength) * 0.25));
    if (shade < 0.42) {
      tempColor.lerpColors(deepColor, midColor, shade / 0.42);
    } else {
      tempColor.lerpColors(midColor, crownColor, (shade - 0.42) / 0.58);
    }
    colors[i * 3] = tempColor.r;
    colors[i * 3 + 1] = tempColor.g;
    colors[i * 3 + 2] = tempColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildCerebellumGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.37, 64, 48);
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);

  const deepColor = new THREE.Color('#040201');
  const crownColor = new THREE.Color('#D4B07A');
  const tempColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    let x = pos.getX(i) * 1.08;
    let y = pos.getY(i) * 0.74;
    let z = pos.getZ(i) * 0.92;

    if (side * x < 0) {
      x *= 0.48;
    }

    const warp = fbm3(x * 4, y * 4, z * 4) * 0.1;
    const folia = Math.pow(Math.abs(Math.sin((y + warp) * 42.0)), 0.6);
    const len = Math.sqrt(x * x + y * y + z * z) || 1;
    const disp = (folia - 0.5) * 0.018;

    x += (x / len) * disp + side * 0.24;
    y += (y / len) * disp - 0.51;
    z += (z / len) * disp - 0.54;

    pos.setXYZ(i, x, y, z);

    tempColor.lerpColors(deepColor, crownColor, 0.12 + folia * 0.88);
    colors[i * 3] = tempColor.r;
    colors[i * 3 + 1] = tempColor.g;
    colors[i * 3 + 2] = tempColor.b;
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
    const y = -1.16 + t * 0.72;
    const pons = Math.exp(-Math.pow((t - 0.62) / 0.2, 2)) * 0.085;
    const radius = 0.11 + t * 0.055 + pons;
    pts.push(new THREE.Vector2(radius, y));
  }

  const geo = new THREE.LatheGeometry(pts, 40);
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);

  const baseColor = new THREE.Color('#2E2014');
  const ponsColor = new THREE.Color('#D4B07A');
  const tempColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i) * 0.92;
    const y = pos.getY(i);
    const t = (y + 1.16) / 0.72;
    const zOffset = -0.34 + t * 0.22;
    const z = pos.getZ(i) * 1.05 + zOffset;
    pos.setXYZ(i, x, y, z);

    const highlight = smoothstep(0.15, 0.85, t);
    tempColor.lerpColors(baseColor, ponsColor, highlight * 0.75);
    colors[i * 3] = tempColor.r;
    colors[i * 3 + 1] = tempColor.g;
    colors[i * 3 + 2] = tempColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildCorpusCallosumGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0.45),
    new THREE.Vector3(0, 0.22, 0.22),
    new THREE.Vector3(0, 0.24, -0.14),
    new THREE.Vector3(0, 0.04, -0.44),
  ]);
  const geo = new THREE.TubeGeometry(curve, 32, 0.09, 16, false);
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);
  const col = new THREE.Color('#9F7B4C');
  for (let i = 0; i < count; i++) {
    pos.setX(i, pos.getX(i) * 1.45);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates delicate ethereal neural filaments swirling around the brain silhouette
 * inspired by luminous holographic synaptic photography.
 */
export function createSynapticFilaments(): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const lineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#E8CFA8'),
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const secondaryMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#C49A5C'),
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const primaryCoords: number[] = [];
  const secondaryCoords: number[] = [];

  const strandCount = 52;
  const steps = 22;
  const curveSteps = 32;
  const pts: THREE.Vector3[] = Array.from({ length: steps + 1 }, () => new THREE.Vector3());

  for (let s = 0; s < strandCount; s++) {
    const seed = s * 2.17 + 0.37;
    const baseTheta = (s / strandCount) * Math.PI * 2 + Math.sin(seed) * 0.4;
    const basePhi = 0.35 + ((s * 0.6180339) % 1) * 2.4;
    const isOuterWisp = s % 5 === 0;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const curl = Math.sin(t * Math.PI * 3.5 + seed) * (isOuterWisp ? 0.24 : 0.14);
      const theta = baseTheta + t * (0.65 + (s % 4) * 0.35) + curl;
      const phi = basePhi + Math.cos(t * Math.PI * 2.5 + seed) * 0.24;
      const baseR = isOuterWisp ? 1.14 + (s % 3) * 0.12 : 0.92 + (s % 4) * 0.06;
      const r = baseR + Math.sin(t * Math.PI) * (isOuterWisp ? 0.2 : 0.12);

      pts[i].set(
        r * Math.sin(phi) * Math.cos(theta) * 0.82,
        r * Math.cos(phi) * 0.84 - 0.04,
        r * Math.sin(phi) * Math.sin(theta) * 1.18
      );
    }

    const curve = new THREE.CatmullRomCurve3(pts);
    const sampled = curve.getPoints(curveSteps);
    const target = s % 2 === 0 ? primaryCoords : secondaryCoords;

    for (let i = 0; i < sampled.length - 1; i++) {
      const a = sampled[i];
      const b = sampled[i + 1];
      target.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }

  const primaryGeo = new THREE.BufferGeometry();
  primaryGeo.setAttribute('position', new THREE.Float32BufferAttribute(primaryCoords, 3));
  geometries.push(primaryGeo);
  group.add(new THREE.LineSegments(primaryGeo, lineMat));

  const secondaryGeo = new THREE.BufferGeometry();
  secondaryGeo.setAttribute('position', new THREE.Float32BufferAttribute(secondaryCoords, 3));
  geometries.push(secondaryGeo);
  group.add(new THREE.LineSegments(secondaryGeo, secondaryMat));

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      lineMat.dispose();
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
  const bumpMap = createMicroBumpTexture();

  const cortexMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.56,
    roughness: 0.34,
    bumpMap,
    bumpScale: 0.008,
    envMapIntensity: 0.85,
  });

  // High-contrast obsidian sulci crevices + warm champagne-gold cortical gyri & Fresnel rim
  cortexMaterial.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #include <emissivemap_fragment>
      float ndotvC = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
      float rimC = pow(1.0 - ndotvC, 2.35);
      float ridgeLuma = clamp(dot(diffuseColor.rgb, vec3(0.35, 0.45, 0.2)), 0.0, 1.0);
      float ridgeMask = smoothstep(0.14, 0.58, ridgeLuma);
      diffuseColor.rgb = mix(vec3(0.018, 0.013, 0.009), diffuseColor.rgb * vec3(1.08, 0.92, 0.72), ridgeMask);
      totalEmissiveRadiance += vec3(0.84, 0.66, 0.36) * (rimC * (0.42 + ridgeMask * 0.75) + ridgeMask * 0.09);
      `
    );
  };
  cortexMaterial.customProgramCacheKey = () => 'procedural-cortex-fresnel-v4';

  const deepTissueMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.48,
    roughness: 0.46,
    bumpMap,
    bumpScale: 0.006,
    envMapIntensity: 0.9,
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
  pivot.scale.setScalar(0.98);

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
      bumpMap.dispose();
    },
  };
}
