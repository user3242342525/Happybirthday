import * as THREE from 'three';

export interface ArticulatedPetal {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  whorl: number; // 0 = deepest purple core ... 4 = grand soft-pink outer guard
  closedRadius: number;
  openRadius: number;
  closedY: number;
  openY: number;
  closedTilt: number;
  openTilt: number;
  openStart: number; // seconds into 3D phase
  openDuration: number;
  baseRoll: number;
  swayPhase: number;
  swayAmp: number;
}

export interface ArticulatedSepal {
  pivot: THREE.Group;
  closedTilt: number;
  openTilt: number;
  swayPhase: number;
}

export interface ArticulatedLeaf {
  pivot: THREE.Group;
  baseRotX: number;
  baseRotY: number;
  baseRotZ: number;
  targetScale: number;
  emergeStart: number;
  emergeDuration: number;
  swayPhase: number;
}

export interface FloatingPetal3D {
  mesh: THREE.Mesh;
  radius: number;
  angle: number;
  angularSpeed: number;
  yBase: number;
  yAmp: number;
  ySpeed: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  phase: number;
  baseScale: number;
}

export interface RoseAssembly {
  root: THREE.Group;
  bloomHead: THREE.Group;
  stemGeo: THREE.TubeGeometry;
  stemTotalIndices: number;
  receptacleMesh: THREE.Mesh;
  petals: ArticulatedPetal[];
  sepals: ArticulatedSepal[];
  leaves: ArticulatedLeaf[];
  floatingPetals: FloatingPetal3D[];
  glowParticles: THREE.Points;
  particleUniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
    uPointScale: { value: number };
  };
  rippleUniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
  };
  haloGroup: THREE.Group;
  haloUniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
  };
  haloOuterUniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
  };
  haloSparkles: THREE.Points;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates botanical velvet color, radial vein bump, and glistening micro-dewdrop textures:
 *   - 256x256 on mobile/Messenger WebView (4x faster build, 4x less VRAM, razor-sharp on ~310px viewport)
 *   - 512x512 on desktop
 */
function createPetalTextures(
  whorl: number,
  maxAnisotropy: number,
  isMobilePerf: boolean
): { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = isMobilePerf ? 256 : 512;
  const s = size / 512;
  const rand = seededRandom(4109 + whorl * 791);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  if (whorl === 0) {
    grad.addColorStop(0.0, '#18022e');
    grad.addColorStop(0.24, '#3d096b');
    grad.addColorStop(0.56, '#6e17a3');
    grad.addColorStop(0.82, '#9d2fcb');
    grad.addColorStop(0.95, '#cf6aea');
    grad.addColorStop(1.0, '#f5c7ff');
  } else if (whorl === 1) {
    grad.addColorStop(0.0, '#230440');
    grad.addColorStop(0.22, '#531082');
    grad.addColorStop(0.54, '#8d24b3');
    grad.addColorStop(0.8, '#c445c6');
    grad.addColorStop(0.94, '#ec84de');
    grad.addColorStop(1.0, '#ffd9f5');
  } else if (whorl === 2) {
    grad.addColorStop(0.0, '#36084a');
    grad.addColorStop(0.24, '#7f1b80');
    grad.addColorStop(0.54, '#c6379e');
    grad.addColorStop(0.78, '#ed65b9');
    grad.addColorStop(0.94, '#fb9ed4');
    grad.addColorStop(1.0, '#ffe4f4');
  } else if (whorl === 3) {
    grad.addColorStop(0.0, '#4d0e4f');
    grad.addColorStop(0.22, '#a62781');
    grad.addColorStop(0.5, '#e251a5');
    grad.addColorStop(0.76, '#f780c2');
    grad.addColorStop(0.93, '#ffb5de');
    grad.addColorStop(1.0, '#ffecf7');
  } else {
    grad.addColorStop(0.0, '#5a134e');
    grad.addColorStop(0.2, '#bc378c');
    grad.addColorStop(0.48, '#ee68b2');
    grad.addColorStop(0.75, '#fb96ce');
    grad.addColorStop(0.92, '#ffc4e5');
    grad.addColorStop(1.0, '#fff2f9');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const shoulderShade = ctx.createRadialGradient(
    size * 0.5,
    size * 0.42,
    size * 0.08,
    size * 0.5,
    size * 0.48,
    size * 0.56
  );
  if (whorl <= 1) {
    shoulderShade.addColorStop(0, 'rgba(196, 98, 245, 0.22)');
    shoulderShade.addColorStop(0.65, 'rgba(92, 16, 138, 0.08)');
    shoulderShade.addColorStop(1, 'rgba(22, 2, 42, 0.34)');
  } else {
    shoulderShade.addColorStop(0, 'rgba(255, 208, 236, 0.25)');
    shoulderShade.addColorStop(0.65, 'rgba(232, 85, 168, 0.08)');
    shoulderShade.addColorStop(1, 'rgba(66, 9, 60, 0.28)');
  }
  ctx.fillStyle = shoulderShade;
  ctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Delicate curved branching botanical veins
  const veinCount = isMobilePerf ? 24 : 40;
  for (let i = 0; i < veinCount; i++) {
    const t = i / (veinCount - 1) - 0.5;
    const startX = size * (0.5 + t * 0.16);
    const cpX = size * (0.5 + t * 0.74 + (rand() - 0.5) * 0.03);
    const cpY = size * (0.54 - Math.abs(t) * 0.16);
    const endX = size * (0.5 + t * 1.18);
    const endY = size * (0.02 + Math.abs(t) * 0.14);

    ctx.beginPath();
    ctx.moveTo(startX, size);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(255, 236, 250, 0.12)' : 'rgba(54, 6, 62, 0.14)';
    ctx.lineWidth = Math.max(0.6, (0.9 + (1 - Math.abs(t) * 2) * 0.8) * s);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(startX, size);
    bCtx.quadraticCurveTo(cpX, cpY, endX, endY);
    bCtx.strokeStyle =
      i % 2 === 0 ? 'rgba(232, 232, 232, 0.24)' : 'rgba(52, 52, 52, 0.22)';
    bCtx.lineWidth = Math.max(0.8, 1.25 * s);
    bCtx.stroke();
  }

  // Fine velvety cellular micro-grain
  const grainCount = isMobilePerf ? 240 : 900;
  for (let i = 0; i < grainCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = Math.max(0.7, (0.6 + rand() * 1.2) * s);
    bCtx.fillStyle =
      rand() > 0.5 ? 'rgba(210,210,210,0.07)' : 'rgba(48,48,48,0.07)';
    bCtx.fillRect(x, y, r, r);
  }

  // Luminous frosted rim highlight along upper curled petal lip
  const rimGrad = ctx.createLinearGradient(0, 0, 0, size * 0.11);
  rimGrad.addColorStop(0, 'rgba(255, 245, 253, 0.44)');
  rimGrad.addColorStop(0.55, 'rgba(255, 214, 240, 0.15)');
  rimGrad.addColorStop(1, 'rgba(255, 214, 240, 0)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, size, size * 0.11);

  // Micro-dewdrops painted with crisp specular bead & subtle shadow
  const dewCount = isMobilePerf ? (whorl >= 2 ? 14 : 7) : whorl >= 2 ? 26 : 12;
  for (let d = 0; d < dewCount; d++) {
    const dx = size * (0.14 + rand() * 0.72);
    const dy = size * (0.08 + rand() * 0.58);
    const rad = Math.max(1.2, (1.6 + rand() * (whorl >= 3 ? 3.8 : 2.6)) * s);

    ctx.beginPath();
    ctx.arc(dx + rad * 0.15, dy + rad * 0.35, rad * 1.05, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(34, 4, 44, 0.3)';
    ctx.fill();

    const dropGrad = ctx.createRadialGradient(
      dx - rad * 0.28,
      dy - rad * 0.28,
      rad * 0.1,
      dx,
      dy,
      rad
    );
    dropGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
    dropGrad.addColorStop(0.34, 'rgba(255, 224, 246, 0.44)');
    dropGrad.addColorStop(0.75, 'rgba(180, 75, 165, 0.16)');
    dropGrad.addColorStop(1, 'rgba(255, 215, 245, 0.56)');
    ctx.beginPath();
    ctx.arc(dx, dy, rad, 0, Math.PI * 2);
    ctx.fillStyle = dropGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(dx - rad * 0.32, dy - rad * 0.32, Math.max(0.55, rad * 0.26), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fill();

    const bGrad = bCtx.createRadialGradient(dx, dy, 0, dx, dy, rad * 1.15);
    bGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    bGrad.addColorStop(0.7, 'rgba(210, 210, 210, 0.5)');
    bGrad.addColorStop(1, 'rgba(128, 128, 128, 0)');
    bCtx.beginPath();
    bCtx.arc(dx, dy, rad * 1.15, 0, Math.PI * 2);
    bCtx.fillStyle = bGrad;
    bCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

function createLeafTextures(
  maxAnisotropy: number,
  isMobilePerf: boolean
): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = isMobilePerf ? 256 : 512;
  const s = size / 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0.0, '#132a18');
  grad.addColorStop(0.32, '#1f4226');
  grad.addColorStop(0.72, '#2d5a34');
  grad.addColorStop(0.92, '#3d6c40');
  grad.addColorStop(1.0, '#5a424d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  ctx.beginPath();
  ctx.moveTo(size * 0.5, size);
  ctx.lineTo(size * 0.5, size * 0.04);
  ctx.strokeStyle = 'rgba(136, 186, 122, 0.55)';
  ctx.lineWidth = Math.max(1.5, 4.2 * s);
  ctx.stroke();

  bCtx.beginPath();
  bCtx.moveTo(size * 0.5, size);
  bCtx.lineTo(size * 0.5, size * 0.04);
  bCtx.strokeStyle = 'rgba(242, 242, 242, 0.65)';
  bCtx.lineWidth = Math.max(2, 5 * s);
  bCtx.stroke();

  for (let i = 1; i <= 10; i++) {
    const yStart = size * (0.93 - i * 0.084);
    const yEnd = yStart - size * 0.14;
    const spread = size * (0.46 * Math.sin((i / 11) * Math.PI));
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(size * 0.5, yStart);
      ctx.quadraticCurveTo(
        size * 0.5 + dir * spread * 0.55,
        yStart - size * 0.04,
        size * 0.5 + dir * spread,
        yEnd
      );
      ctx.strokeStyle = 'rgba(148, 198, 132, 0.34)';
      ctx.lineWidth = Math.max(0.8, 1.8 * s);
      ctx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(size * 0.5, yStart);
      bCtx.quadraticCurveTo(
        size * 0.5 + dir * spread * 0.55,
        yStart - size * 0.04,
        size * 0.5 + dir * spread,
        yEnd
      );
      bCtx.strokeStyle = 'rgba(225, 225, 225, 0.42)';
      bCtx.lineWidth = Math.max(1.1, 2.4 * s);
      bCtx.stroke();
    }
  }

  const colorMap = new THREE.CanvasTexture(canvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 252, 255, 1)');
  g.addColorStop(0.24, 'rgba(255, 192, 236, 0.85)');
  g.addColorStop(0.58, 'rgba(192, 132, 252, 0.3)');
  g.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Adds linear backlit subsurface translucency before #include <opaque_fragment>
 * on both MeshStandardMaterial (mobile 60fps tier) and MeshPhysicalMaterial (desktop).
 */
function applyBacklitPetalShader(
  mat: THREE.MeshStandardMaterial,
  glowColorHex: number,
  strength: number,
  tierKey: string
): void {
  const glowColor = new THREE.Color(glowColorHex);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBacklitColor = { value: glowColor };
    shader.uniforms.uBacklitStrength = { value: strength };

    shader.vertexShader =
      'varying vec2 vPetalUv;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        '#include <uv_vertex>\nvPetalUv = uv;'
      );

    shader.fragmentShader =
      'uniform vec3 uBacklitColor;\nuniform float uBacklitStrength;\nvarying vec2 vPetalUv;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 petalV = normalize(vViewPosition);
        vec3 petalN = normalize(normal);
        float rimFresnel = pow(1.0 - abs(dot(petalN, petalV)), 2.2);
        float tipThinness = smoothstep(0.18, 0.96, vPetalUv.y);
        float edgeThinness = smoothstep(0.08, 0.5, abs(vPetalUv.x - 0.5)) * 0.55 + 0.45;
        outgoingLight += uBacklitColor * (rimFresnel * 0.95 + tipThinness * 0.25) * tipThinness * edgeThinness * uBacklitStrength;
        #include <opaque_fragment>
        `
      );
  };
  mat.customProgramCacheKey = () =>
    `backlit-petal-v3-${tierKey}-${glowColorHex}-${strength.toFixed(2)}`;
}

/**
 * Sculpts a genuine CONCAVE-WRAPPING 3D rose petal with two morph states:
 *   morph=0: tightly closed pointed teardrop rosebud
 *   morph=1: wide reflexed lush garden-rose petal
 */
function createRosePetalGeometry(
  width: number,
  height: number,
  cupDepthClosed: number,
  cupDepthOpen: number,
  recurveOpen: number,
  ruffleAmp: number,
  seed: number,
  segU: number,
  segV: number
): THREE.BufferGeometry {
  const vertCount = (segU + 1) * (segV + 1);

  const posClosed = new Float32Array(vertCount * 3);
  const posOpen = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  const evalPoint = (
    uNorm: number,
    v: number,
    isOpen: boolean
  ): [number, number, number] => {
    const absU = Math.abs(uNorm);

    const claw = 0.14;
    const bellyPower = isOpen ? 0.7 : 0.85;
    const crownTaper = isOpen
      ? 1 - 0.14 * Math.pow(Math.max(0, (v - 0.78) / 0.22), 1.8)
      : 1 - 0.56 * Math.pow(Math.max(0, (v - 0.52) / 0.48), 1.55);
    const belly = Math.pow(Math.sin(Math.pow(v, bellyPower) * Math.PI * 0.96), 0.72);
    const widthProfile = (claw + (1 - claw) * belly) * crownTaper;

    const centerPointBoost =
      (isOpen ? 0.055 : 0.12) * Math.pow(v, 3.8) * Math.exp(-absU * absU * 4.8);

    const widthScale = isOpen ? 1.15 : 0.68;
    const x = uNorm * (width * 0.5) * widthProfile * widthScale;

    const yBase =
      v *
      height *
      (isOpen ? 1.05 : 0.86) *
      (1 + centerPointBoost) *
      (1 - 0.04 * absU * absU * Math.pow(v, 2));

    const cup = (isOpen ? cupDepthOpen : cupDepthClosed) * Math.sin(v * Math.PI * 0.92);
    const zCup = -cup * (uNorm * uNorm);

    const budBelly = isOpen ? 0 : 0.14 * Math.sin(v * Math.PI) * (1 - v * 0.65);
    const inwardArch = isOpen
      ? -height * 0.04 * Math.sin(v * Math.PI * 0.8)
      : -height * 0.36 * Math.pow(v, 1.55);

    const tipProgress = Math.max(0, (v - 0.45) / 0.55);
    const edgeReflex = Math.pow(absU, 1.5) * 0.36 + 0.64;
    const tipCurl = isOpen ? recurveOpen * Math.pow(tipProgress, 1.85) * edgeReflex : 0;

    const ruffle =
      (isOpen ? ruffleAmp : ruffleAmp * 0.1) *
      Math.pow(v, 2.2) *
      Math.sin(uNorm * Math.PI * 2.3 + seed) *
      (0.35 + 0.65 * absU);

    const z = zCup + budBelly + inwardArch + tipCurl + ruffle;
    const y = yBase - Math.max(0, tipCurl) * 0.22;

    return [x, y, z];
  };

  let idx = 0;
  let uvIdx = 0;
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const uNorm = u * 2 - 1;

      const [cx, cy, cz] = evalPoint(uNorm, v, false);
      const [ox, oy, oz] = evalPoint(uNorm, v, true);

      posClosed[idx] = cx;
      posClosed[idx + 1] = cy;
      posClosed[idx + 2] = cz;

      posOpen[idx] = ox;
      posOpen[idx + 1] = oy;
      posOpen[idx + 2] = oz;
      idx += 3;

      uvs[uvIdx] = u;
      uvs[uvIdx + 1] = v;
      uvIdx += 2;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(posClosed, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const openTemp = new THREE.BufferGeometry();
  openTemp.setAttribute('position', new THREE.BufferAttribute(posOpen, 3));
  openTemp.setIndex(indices);
  openTemp.computeVertexNormals();

  geometry.morphAttributes.position = [new THREE.BufferAttribute(posOpen, 3)];
  geometry.morphAttributes.normal = [openTemp.attributes.normal.clone()];
  openTemp.dispose();

  return geometry;
}

function createSepalGeometry(isMobilePerf: boolean): THREE.BufferGeometry {
  const segU = isMobilePerf ? 6 : 8;
  const segV = isMobilePerf ? 10 : 16;
  const vertCount = (segU + 1) * (segV + 1);
  const pos = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  let i3 = 0;
  let i2 = 0;
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const uNorm = u * 2 - 1;
      const halfW = 0.24 * Math.sin(Math.pow(v, 0.58) * Math.PI) * (1 - 0.65 * v);
      const x = uNorm * halfW;
      const y = v * 1.18;
      const z =
        -0.06 * (uNorm * uNorm) * (1 - v) +
        0.13 * Math.sin(v * Math.PI * 0.85) -
        0.24 * Math.pow(v, 1.8) +
        0.18 * Math.pow(Math.max(0, (v - 0.74) / 0.26), 2.1);
      pos[i3++] = x;
      pos[i3++] = y;
      pos[i3++] = z;
      uvs[i2++] = u;
      uvs[i2++] = v;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createLeafletGeometry(
  length: number,
  width: number,
  isMobilePerf: boolean
): THREE.BufferGeometry {
  const segU = isMobilePerf ? 7 : 12;
  const segV = isMobilePerf ? 10 : 16;
  const vertCount = (segU + 1) * (segV + 1);
  const pos = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  let i3 = 0;
  let i2 = 0;
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const uNorm = u * 2 - 1;
      const serration = 1 + 0.045 * Math.sin(v * Math.PI * 14) * Math.sin(v * Math.PI);
      const wProfile = Math.sin(Math.pow(v, 0.7) * Math.PI) * serration;
      const x = uNorm * (width * 0.5) * wProfile;
      const y = v * length;
      const z = -0.065 * (1 - Math.abs(uNorm)) * wProfile - 0.24 * Math.pow(v, 2.05);
      pos[i3++] = x;
      pos[i3++] = y;
      pos[i3++] = z;
      uvs[i2++] = u;
      uvs[i2++] = v;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the photorealistic 3D blooming garden rose with mobile-adaptive GPU optimization:
 *   - Shares 5 sculpted morph-target geometries across the 5 whorls (~88% less geometry build & VRAM!)
 *   - Mobile tier uses 256px textures, 11x13 curved petal grids, backlit MeshStandardMaterial,
 *     and GPU-animated sparkle dust shaders for silky 60fps inside Messenger WebView.
 */
export function buildGardenRose(
  maxAnisotropy: number,
  isMobilePerf = false
): RoseAssembly {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const root = new THREE.Group();
  const bloomHead = new THREE.Group();
  bloomHead.position.set(0, 0.52, 0);
  root.add(bloomHead);

  // --- 1. 5 Backlit Velvet Petal Materials (Deep Royal Purple Core -> Soft Luminous Pink Outer) ---
  const whorlMaterials: THREE.MeshStandardMaterial[] = [];
  const sheenColors = [0xd888ff, 0xeb98f5, 0xf8a6dc, 0xffbddf, 0xffd6ec];
  const emissiveColors = [0x1c0433, 0x240638, 0x2d0936, 0x350c34, 0x3a1034];
  const backlitColors = [0xa855f7, 0xd946ef, 0xf472b6, 0xff7ec6, 0xffa6d8];
  const backlitStrengths = [0.24, 0.36, 0.5, 0.66, 0.84];

  for (let w = 0; w < 5; w++) {
    const { colorMap, bumpMap } = createPetalTextures(w, maxAnisotropy, isMobilePerf);
    textures.push(colorMap, bumpMap);

    const mat: THREE.MeshStandardMaterial = isMobilePerf
      ? new THREE.MeshStandardMaterial({
          map: colorMap,
          bumpMap,
          bumpScale: 0.022,
          roughness: 0.44 + (4 - w) * 0.03,
          metalness: 0.03,
          emissive: new THREE.Color(emissiveColors[w]),
          emissiveIntensity: 0.28,
          side: THREE.DoubleSide,
        })
      : new THREE.MeshPhysicalMaterial({
          map: colorMap,
          bumpMap,
          bumpScale: 0.026,
          roughness: 0.48 + (4 - w) * 0.03,
          metalness: 0.02,
          sheen: 0.94,
          sheenRoughness: 0.44,
          sheenColor: new THREE.Color(sheenColors[w]),
          clearcoat: 0.24,
          clearcoatRoughness: 0.26,
          emissive: new THREE.Color(emissiveColors[w]),
          emissiveIntensity: 0.24,
          side: THREE.DoubleSide,
        });

    applyBacklitPetalShader(
      mat,
      backlitColors[w],
      backlitStrengths[w],
      isMobilePerf ? 'mob' : 'desk'
    );
    materials.push(mat);
    whorlMaterials.push(mat);
  }

  // Glossy 3D crystal micro-dewdrops (desktop only; mobile uses the crisp painted specular dewdrops)
  let dewGeo: THREE.SphereGeometry | null = null;
  let dewMat: THREE.MeshPhysicalMaterial | null = null;
  if (!isMobilePerf) {
    dewGeo = new THREE.SphereGeometry(0.017, 8, 8);
    dewGeo.scale(1, 0.85, 0.65);
    geometries.push(dewGeo);
    dewMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fff5fc'),
      roughness: 0.04,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.4,
      transparent: true,
      opacity: 0.88,
    });
    materials.push(dewMat);
  }

  // --- 2. 44 Articulated Petals Across 5 Golden-Angle Whorls (Sharing 5 Sculpted Morph Geometries!) ---
  const GOLDEN_ANGLE = 2.399963229728653;
  const petals: ArticulatedPetal[] = [];
  const petalSegU = isMobilePerf ? 11 : 18;
  const petalSegV = isMobilePerf ? 13 : 22;

  const whorlSpecs = [
    {
      count: 8,
      closedRadiusStart: 0.022,
      closedRadiusStep: 0.005,
      openRadiusStart: 0.036,
      openRadiusStep: 0.013,
      closedY: 0.05,
      openY: 0.1,
      width: 0.48,
      height: 0.78,
      cupClosed: 0.14,
      cupOpen: 0.17,
      recurve: 0.07,
      ruffle: 0.018,
      closedTilt: -0.09,
      openTiltMin: 0.16,
      openTiltMax: 0.36,
      openStart: 7.75,
      openDur: 2.15,
    },
    {
      count: 9,
      closedRadiusStart: 0.062,
      closedRadiusStep: 0.005,
      openRadiusStart: 0.125,
      openRadiusStep: 0.013,
      closedY: 0.035,
      openY: 0.065,
      width: 0.72,
      height: 0.94,
      cupClosed: 0.2,
      cupOpen: 0.21,
      recurve: 0.15,
      ruffle: 0.028,
      closedTilt: -0.07,
      openTiltMin: 0.38,
      openTiltMax: 0.66,
      openStart: 6.75,
      openDur: 2.25,
    },
    {
      count: 9,
      closedRadiusStart: 0.105,
      closedRadiusStep: 0.005,
      openRadiusStart: 0.22,
      openRadiusStep: 0.014,
      closedY: 0.02,
      openY: 0.028,
      width: 0.96,
      height: 1.08,
      cupClosed: 0.25,
      cupOpen: 0.23,
      recurve: 0.24,
      ruffle: 0.04,
      closedTilt: -0.05,
      openTiltMin: 0.68,
      openTiltMax: 0.96,
      openStart: 5.55,
      openDur: 2.3,
    },
    {
      count: 9,
      closedRadiusStart: 0.148,
      closedRadiusStep: 0.005,
      openRadiusStart: 0.325,
      openRadiusStep: 0.014,
      closedY: 0.005,
      openY: -0.01,
      width: 1.18,
      height: 1.22,
      cupClosed: 0.3,
      cupOpen: 0.24,
      recurve: 0.35,
      ruffle: 0.052,
      closedTilt: -0.03,
      openTiltMin: 0.98,
      openTiltMax: 1.26,
      openStart: 4.35,
      openDur: 2.3,
    },
    {
      count: 9,
      closedRadiusStart: 0.192,
      closedRadiusStep: 0.005,
      openRadiusStart: 0.43,
      openRadiusStep: 0.014,
      closedY: -0.01,
      openY: -0.05,
      width: 1.4,
      height: 1.34,
      cupClosed: 0.34,
      cupOpen: 0.24,
      recurve: 0.46,
      ruffle: 0.065,
      closedTilt: -0.01,
      openTiltMin: 1.26,
      openTiltMax: 1.52,
      openStart: 3.05,
      openDur: 2.35,
    },
  ];

  let globalIndex = 0;
  for (let w = 0; w < whorlSpecs.length; w++) {
    const spec = whorlSpecs[w];

    // Build ONE shared sculpted morph-target BufferGeometry per whorl (5 total vs 44!)
    const sharedWhorlGeo = createRosePetalGeometry(
      spec.width,
      spec.height,
      spec.cupClosed,
      spec.cupOpen,
      spec.recurve,
      spec.ruffle,
      w * 2.13 + 0.7,
      petalSegU,
      petalSegV
    );
    geometries.push(sharedWhorlGeo);

    for (let i = 0; i < spec.count; i++) {
      const frac = i / Math.max(1, spec.count - 1);
      const azimuth = globalIndex * GOLDEN_ANGLE + w * 0.55;
      const closedRadius = spec.closedRadiusStart + i * spec.closedRadiusStep;
      const openRadius = spec.openRadiusStart + i * spec.openRadiusStep;
      const closedY = spec.closedY - frac * 0.01;
      const openY = spec.openY - frac * 0.022;

      const mesh = new THREE.Mesh(sharedWhorlGeo, whorlMaterials[w]);
      // Organic per-petal width/height variation without duplicating vertex buffers (strictly positive scale for mobile GPU normal safety)
      const scaleX = 0.94 + frac * 0.12;
      const scaleY = 0.95 + frac * 0.1;
      mesh.scale.set(scaleX, scaleY, 1);
      mesh.castShadow = !isMobilePerf && w >= 3;
      mesh.receiveShadow = !isMobilePerf;
      mesh.morphTargetInfluences = [0];

      if (!isMobilePerf && dewGeo && dewMat && w >= 3 && i % 2 === 0) {
        const drop1 = new THREE.Mesh(dewGeo, dewMat);
        drop1.position.set(
          (i % 4 === 0 ? 1 : -1) * spec.width * 0.17,
          spec.height * 0.62,
          0.02
        );
        drop1.scale.setScalar(0.95 + (i % 3) * 0.25);
        mesh.add(drop1);

        const drop2 = new THREE.Mesh(dewGeo, dewMat);
        drop2.position.set(
          (i % 4 === 0 ? -1 : 1) * spec.width * 0.21,
          spec.height * 0.44,
          0.015
        );
        drop2.scale.setScalar(0.7 + (i % 2) * 0.25);
        mesh.add(drop2);
      }

      const azimuthHolder = new THREE.Group();
      azimuthHolder.rotation.y = azimuth;
      bloomHead.add(azimuthHolder);

      const pivot = new THREE.Group();
      pivot.position.set(0, closedY, closedRadius);
      const closedTilt = spec.closedTilt + frac * 0.02;
      const openTilt =
        spec.openTiltMin + frac * (spec.openTiltMax - spec.openTiltMin);
      const baseRoll =
        (globalIndex % 2 === 0 ? 1 : -1) * 0.042 * (0.65 + frac * 0.35);

      pivot.rotation.x = closedTilt;
      pivot.rotation.z = baseRoll;
      pivot.add(mesh);
      azimuthHolder.add(pivot);

      petals.push({
        pivot,
        mesh,
        whorl: w,
        closedRadius,
        openRadius,
        closedY,
        openY,
        closedTilt,
        openTilt,
        openStart: spec.openStart + (1 - frac) * 0.72,
        openDuration: spec.openDur,
        baseRoll,
        swayPhase: globalIndex * 0.91,
        swayAmp: 0.011 + w * 0.0055,
      });

      globalIndex++;
    }
  }

  // --- 3. Progressive Downward-Growing Green Stem, Receptacle, Calyx Sepals & Emerging Leaves ---
  const { colorMap: leafColorMap, bumpMap: leafBumpMap } = createLeafTextures(
    maxAnisotropy,
    isMobilePerf
  );
  textures.push(leafColorMap, leafBumpMap);

  const foliageMaterial = isMobilePerf
    ? new THREE.MeshStandardMaterial({
        map: leafColorMap,
        bumpMap: leafBumpMap,
        bumpScale: 0.018,
        roughness: 0.38,
        metalness: 0.04,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshPhysicalMaterial({
        map: leafColorMap,
        bumpMap: leafBumpMap,
        bumpScale: 0.022,
        roughness: 0.36,
        metalness: 0.03,
        clearcoat: 0.42,
        clearcoatRoughness: 0.24,
        sheen: 0.35,
        sheenColor: new THREE.Color('#86efac'),
        side: THREE.DoubleSide,
      });
  materials.push(foliageMaterial);

  const stemMaterial = isMobilePerf
    ? new THREE.MeshStandardMaterial({
        color: new THREE.Color('#274f2c'),
        roughness: 0.5,
        metalness: 0.02,
      })
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#274f2c'),
        roughness: 0.52,
        metalness: 0.02,
        clearcoat: 0.18,
        clearcoatRoughness: 0.38,
      });
  materials.push(stemMaterial);

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.34, 0),
    new THREE.Vector3(-0.025, -0.25, 0.02),
    new THREE.Vector3(0.035, -0.92, -0.015),
    new THREE.Vector3(-0.02, -1.56, 0.02),
    new THREE.Vector3(0.01, -2.18, 0.0),
  ]);
  const stemGeo = new THREE.TubeGeometry(
    stemCurve,
    isMobilePerf ? 28 : 44,
    0.064,
    isMobilePerf ? 8 : 12,
    false
  );
  const stemTotalIndices = stemGeo.index ? stemGeo.index.count : 0;
  stemGeo.setDrawRange(0, 0);
  geometries.push(stemGeo);

  const stemMesh = new THREE.Mesh(stemGeo, stemMaterial);
  stemMesh.receiveShadow = !isMobilePerf;
  root.add(stemMesh);

  const recepPoints = [
    new THREE.Vector2(0.064, -0.32),
    new THREE.Vector2(0.11, -0.22),
    new THREE.Vector2(0.24, -0.11),
    new THREE.Vector2(0.31, -0.02),
    new THREE.Vector2(0.26, 0.05),
    new THREE.Vector2(0.01, 0.06),
  ];
  const recepGeo = new THREE.LatheGeometry(recepPoints, isMobilePerf ? 14 : 24);
  geometries.push(recepGeo);
  const receptacleMesh = new THREE.Mesh(recepGeo, stemMaterial);
  receptacleMesh.position.set(0, 0.48, 0);
  root.add(receptacleMesh);

  const sepalGeo = createSepalGeometry(isMobilePerf);
  geometries.push(sepalGeo);
  const sepals: ArticulatedSepal[] = [];

  for (let s = 0; s < 5; s++) {
    const az = (s / 5) * Math.PI * 2 + 0.32;
    const holder = new THREE.Group();
    holder.rotation.y = az;
    holder.position.set(0, 0.44, 0);
    root.add(holder);

    const pivot = new THREE.Group();
    pivot.position.set(0, 0, 0.23);
    const closedTilt = -0.06;
    const openTilt = 2.18 + (s % 2) * 0.14;
    pivot.rotation.x = closedTilt;

    const mesh = new THREE.Mesh(sepalGeo, foliageMaterial);
    pivot.add(mesh);
    holder.add(pivot);

    sepals.push({
      pivot,
      closedTilt,
      openTilt,
      swayPhase: s * 1.25,
    });
  }

  const mainLeafletGeo = createLeafletGeometry(0.98, 0.54, isMobilePerf);
  const sideLeafletGeo = createLeafletGeometry(0.68, 0.38, isMobilePerf);
  const petioleGeo = new THREE.CylinderGeometry(0.016, 0.022, 0.44, isMobilePerf ? 6 : 8);
  petioleGeo.translate(0, 0.22, 0);
  geometries.push(mainLeafletGeo, sideLeafletGeo, petioleGeo);

  const leaves: ArticulatedLeaf[] = [];
  const leafConfigs = [
    {
      pos: new THREE.Vector3(-0.01, -1.32, 0.01),
      rotX: 0.22,
      rotY: 0.26,
      rotZ: 1.18,
      scale: 1.08,
      emergeStart: 1.95,
      emergeDuration: 1.25,
    },
    {
      pos: new THREE.Vector3(0.02, -1.28, 0.01),
      rotX: 0.2,
      rotY: -0.26,
      rotZ: -1.16,
      scale: 1.05,
      emergeStart: 2.1,
      emergeDuration: 1.25,
    },
    {
      pos: new THREE.Vector3(0.02, -0.75, -0.02),
      rotX: -0.18,
      rotY: 2.65,
      rotZ: 0.96,
      scale: 0.86,
      emergeStart: 1.65,
      emergeDuration: 1.15,
    },
  ];

  leafConfigs.forEach((cfg, idx) => {
    const pivot = new THREE.Group();
    pivot.position.copy(cfg.pos);
    pivot.rotation.set(cfg.rotX, cfg.rotY, cfg.rotZ);
    pivot.scale.setScalar(0.001);

    const petiole = new THREE.Mesh(petioleGeo, stemMaterial);
    pivot.add(petiole);

    const term = new THREE.Mesh(mainLeafletGeo, foliageMaterial);
    term.position.set(0, 0.4, 0);
    term.rotation.x = 0.22;
    pivot.add(term);

    const leftLeaf = new THREE.Mesh(sideLeafletGeo, foliageMaterial);
    leftLeaf.position.set(-0.03, 0.22, 0);
    leftLeaf.rotation.set(0.14, 0.16, 0.88);
    pivot.add(leftLeaf);

    const rightLeaf = new THREE.Mesh(sideLeafletGeo, foliageMaterial);
    rightLeaf.position.set(0.03, 0.22, 0);
    rightLeaf.rotation.set(0.14, -0.16, -0.88);
    pivot.add(rightLeaf);

    root.add(pivot);
    leaves.push({
      pivot,
      baseRotX: cfg.rotX,
      baseRotY: cfg.rotY,
      baseRotZ: cfg.rotZ,
      targetScale: cfg.scale,
      emergeStart: cfg.emergeStart,
      emergeDuration: cfg.emergeDuration,
      swayPhase: idx * 2.15,
    });
  });

  // --- 4. Subtle Shimmering Violet Base Light Ripples Beneath Stem ---
  const rippleUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
  };
  const rippleGeo = new THREE.PlaneGeometry(4.2, 4.2);
  rippleGeo.rotateX(-Math.PI / 2);
  geometries.push(rippleGeo);

  const rippleMat = new THREE.ShaderMaterial({
    uniforms: rippleUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float dist = length(p);
        float ring1 = smoothstep(0.055, 0.0, abs(fract(dist * 3.2 - uTime * 0.24) - 0.5) - 0.02);
        float ring2 = smoothstep(0.04, 0.0, abs(dist - 0.32));
        float ring3 = smoothstep(0.035, 0.0, abs(dist - 0.58));
        float coreGlow = exp(-dist * 3.8) * 0.65;
        float radialFade = smoothstep(0.95, 0.15, dist);
        float alpha = (ring1 * 0.34 + ring2 * 0.28 + ring3 * 0.18 + coreGlow) * radialFade * uOpacity;
        vec3 col = mix(vec3(0.96, 0.56, 0.84), vec3(0.72, 0.42, 0.98), clamp(dist * 1.2, 0.0, 1.0));
        gl_FragColor = vec4(col, alpha * 0.62);
      }
    `,
  });
  materials.push(rippleMat);

  const ripplePlane = new THREE.Mesh(rippleGeo, rippleMat);
  ripplePlane.position.set(0, -2.08, 0);
  root.add(ripplePlane);

  // --- 5. Orbiting Pink-Purple Glowing Light Ring & Starlight Trail ---
  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 0.72, 0);
  haloGroup.rotation.set(0.28, 0.12, -0.09);
  root.add(haloGroup);

  const haloUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
  };
  const haloOuterUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
  };

  const createEnergyRingShader = (
    uniforms: { uTime: { value: number }; uOpacity: { value: number } },
    speed: number,
    phaseOffset: number
  ) =>
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float angle = vUv.x * 6.2831853;
          float t = uTime * ${speed.toFixed(2)} + ${phaseOffset.toFixed(2)};
          float comet1 = pow(0.5 + 0.5 * sin(angle - t), 5.0);
          float comet2 = pow(0.5 + 0.5 * sin(angle - t + 3.14159), 4.0);
          float tubeProfile = sin(vUv.y * 3.14159);
          float ribbon = (0.28 + comet1 * 0.95 + comet2 * 0.55) * pow(tubeProfile, 1.4);
          vec3 pink = vec3(1.0, 0.62, 0.86);
          vec3 violet = vec3(0.78, 0.48, 1.0);
          vec3 whiteHot = vec3(1.0, 0.95, 1.0);
          vec3 col = mix(violet, pink, 0.5 + 0.5 * sin(angle + t * 0.6));
          col = mix(col, whiteHot, comet1 * 0.65);
          gl_FragColor = vec4(col, ribbon * uOpacity);
        }
      `,
    });

  const haloRingGeo = new THREE.TorusGeometry(
    2.18,
    0.024,
    isMobilePerf ? 6 : 10,
    isMobilePerf ? 56 : 96
  );
  haloRingGeo.rotateX(Math.PI / 2);
  haloRingGeo.scale(1.08, 1.0, 0.78);
  geometries.push(haloRingGeo);

  const haloMat = createEnergyRingShader(haloUniforms, 0.85, 0.0);
  materials.push(haloMat);
  haloGroup.add(new THREE.Mesh(haloRingGeo, haloMat));

  const haloOuterGeo = new THREE.TorusGeometry(
    2.32,
    0.015,
    isMobilePerf ? 6 : 8,
    isMobilePerf ? 56 : 96
  );
  haloOuterGeo.rotateX(Math.PI / 2);
  haloOuterGeo.scale(1.12, 1.0, 0.74);
  geometries.push(haloOuterGeo);

  const haloOuterMat = createEnergyRingShader(haloOuterUniforms, -0.55, 1.8);
  materials.push(haloOuterMat);
  const haloOuterMesh = new THREE.Mesh(haloOuterGeo, haloOuterMat);
  haloOuterMesh.rotation.z = 0.08;
  haloGroup.add(haloOuterMesh);

  const spriteTex = createGlowSpriteTexture();
  textures.push(spriteTex);

  const haloSparkleCount = isMobilePerf ? 16 : 24;
  const hPos = new Float32Array(haloSparkleCount * 3);
  const hCol = new Float32Array(haloSparkleCount * 3);
  const haloPalette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#ffd0ec'),
    new THREE.Color('#f472b6'),
    new THREE.Color('#d8b4fe'),
  ];
  for (let i = 0; i < haloSparkleCount; i++) {
    const a = (i / haloSparkleCount) * Math.PI * 2;
    const r = 2.16 + ((i % 3) - 1) * 0.14;
    hPos[i * 3] = Math.cos(a) * r * 1.08;
    hPos[i * 3 + 1] = ((i % 5) - 2) * 0.045;
    hPos[i * 3 + 2] = Math.sin(a) * r * 0.78;
    const c = haloPalette[i % haloPalette.length];
    hCol[i * 3] = c.r;
    hCol[i * 3 + 1] = c.g;
    hCol[i * 3 + 2] = c.b;
  }
  const haloSparkleGeo = new THREE.BufferGeometry();
  haloSparkleGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
  haloSparkleGeo.setAttribute('color', new THREE.BufferAttribute(hCol, 3));
  geometries.push(haloSparkleGeo);

  const haloSparkleMat = new THREE.PointsMaterial({
    size: 0.22,
    map: spriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  materials.push(haloSparkleMat);
  const haloSparkles = new THREE.Points(haloSparkleGeo, haloSparkleMat);
  haloGroup.add(haloSparkles);

  // --- 6. Delicate 3D Floating Pink & Purple Rose Petals ---
  const floatPetalGeo = createRosePetalGeometry(
    0.28,
    0.34,
    0.05,
    0.09,
    0.06,
    0.02,
    9.1,
    isMobilePerf ? 6 : 10,
    isMobilePerf ? 7 : 12
  );
  geometries.push(floatPetalGeo);
  const floatingPetals: FloatingPetal3D[] = [];
  const floatCount = isMobilePerf ? 6 : 10;

  for (let i = 0; i < floatCount; i++) {
    const mat = whorlMaterials[2 + (i % 3)];
    const mesh = new THREE.Mesh(floatPetalGeo, mat);
    mesh.morphTargetInfluences = [1];
    mesh.scale.setScalar(0.001);
    root.add(mesh);

    floatingPetals.push({
      mesh,
      radius: 2.0 + (i % 5) * 0.3,
      angle: (i / floatCount) * Math.PI * 2,
      angularSpeed: (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 3) * 0.03),
      yBase: -0.6 + (i % 5) * 0.56,
      yAmp: 0.22 + (i % 3) * 0.09,
      ySpeed: 0.42 + (i % 4) * 0.1,
      rotSpeedX: 0.22 + (i % 3) * 0.1,
      rotSpeedY: 0.28 + (i % 4) * 0.09,
      rotSpeedZ: 0.16 + (i % 2) * 0.11,
      phase: i * 1.21,
      baseScale: 0.65 + (i % 4) * 0.17,
    });
  }

  // --- 7. GPU-Animated Ambient Sparkling Dust Motes (Zero CPU buffer uploads per frame!) ---
  const particleRand = seededRandom(8821);
  const particleCount = isMobilePerf ? 28 : 46;
  const particlePos = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);
  const particleSeeds = new Float32Array(particleCount);

  const sparklePalette = [
    new THREE.Color('#fff5fc'),
    new THREE.Color('#fbcfe8'),
    new THREE.Color('#f472b6'),
    new THREE.Color('#d8b4fe'),
    new THREE.Color('#c084fc'),
  ];

  for (let i = 0; i < particleCount; i++) {
    const r = 1.25 + particleRand() * 2.25;
    const theta = particleRand() * Math.PI * 2;
    const y = -1.6 + particleRand() * 3.6;

    particlePos[i * 3] = Math.cos(theta) * r;
    particlePos[i * 3 + 1] = y;
    particlePos[i * 3 + 2] = Math.sin(theta) * r;
    particleSeeds[i] = i;

    const c = sparklePalette[i % sparklePalette.length];
    particleColors[i * 3] = c.r;
    particleColors[i * 3 + 1] = c.g;
    particleColors[i * 3 + 2] = c.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
  particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(particleSeeds, 1));
  geometries.push(particleGeo);

  const particleUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uPointScale: { value: 1 },
  };

  const particleMat = new THREE.ShaderMaterial({
    uniforms: {
      ...particleUniforms,
      uSprite: { value: spriteTex },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 color;
      attribute float aSeed;
      uniform float uTime;
      uniform float uPointScale;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec3 p = position;
        p.x += sin(uTime * 0.42 + aSeed * 0.7) * 0.15;
        p.y += sin(uTime * 0.34 + aSeed * 1.1) * 0.22;
        p.z += cos(uTime * 0.38 + aSeed * 0.9) * 0.14;
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp((58.0 * uPointScale) / max(1.0, -mvPosition.z), 4.0, 26.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uSprite;
      uniform float uOpacity;
      varying vec3 vColor;
      void main() {
        vec4 tex = texture2D(uSprite, gl_PointCoord);
        if (tex.a < 0.02) discard;
        gl_FragColor = vec4(vColor * tex.rgb, tex.a * uOpacity);
      }
    `,
  });
  materials.push(particleMat);

  const glowParticles = new THREE.Points(particleGeo, particleMat);
  root.add(glowParticles);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    bloomHead,
    stemGeo,
    stemTotalIndices,
    receptacleMesh,
    petals,
    sepals,
    leaves,
    floatingPetals,
    glowParticles,
    particleUniforms,
    rippleUniforms,
    haloGroup,
    haloUniforms,
    haloOuterUniforms,
    haloSparkles,
    dispose,
  };
}
