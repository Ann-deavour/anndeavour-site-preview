/* Anndeavour Studio — Reworked Sculptural 3D WebGL Film
   "Precision in Motion — One Singular Force"
   Apple / Nothing / Linear-inspired real-time PBR cinema in Three.js.
   Zero AI morphs · Zero video compression · 4K Retina sharp · 60-120 fps.
   Strict brand palette: Onyx #0B0B0C · White #FFFFFF · Mist #F5F5F7 · Silver #636366 · Magenta #D6246E / #E8407F
*/
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const easeInOut = (t) => { const x = clamp(t, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const seg = (p, a, b) => smooth((p - a) / (b - a));

/* ------------------------------------------------------------------
   1. Procedural HDR Studio Softbox Environment
   Gives obsidian, sapphire glass, brushed chrome, and magenta lacquer
   authentic rectangular keynote softbox highlights.
   ------------------------------------------------------------------ */
function buildStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#070709');

  const panel = (w, h, color, intensity, pos, look = [0, 0, 0]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide
      })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(look[0], look[1], look[2]);
    envScene.add(m);
  };

  // Razor-sharp overhead keynote strip
  panel(14, 2.2, '#ffffff', 5.2, [0, 8.8, 1.8]);
  // Secondary overhead fill strip
  panel(10, 3.0, '#d8d8e0', 2.4, [0, 7.2, 5.5]);
  // Left brushed-metal edge kicker
  panel(1.4, 9.0, '#f5f5f7', 4.0, [-9.2, 3.4, 3.0]);
  // Right magenta studio rim accent
  panel(5.0, 5.0, '#e8407f', 3.4, [8.2, 2.4, -4.5]);
  // Rear cool-silver silhouette bar
  panel(9.0, 1.2, '#d2d2d7', 3.2, [0, 2.8, -8.5]);
  // Faint obsidian floor bounce
  panel(18, 18, '#161114', 0.9, [0, -5, 0]);

  const rt = pmrem.fromScene(envScene, 0.038);
  pmrem.dispose();
  return rt.texture;
}

/* ------------------------------------------------------------------
   2. Procedural High-DPI Textures (glow sprites, glowing circuit board, crisp UI plane)
   ------------------------------------------------------------------ */
function makeGlowTex(inner, mid, outer) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 2, 128, 128, 124);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.32, mid);
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeCircuitTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 768;
  const g = c.getContext('2d');
  g.fillStyle = '#0a0a0c';
  g.fillRect(0, 0, 512, 768);

  // Precision hairline orthogonal traces
  g.lineWidth = 2.5;
  const traces = [
    [[256, 384], [256, 120], [120, 120], [120, 64]],
    [[256, 384], [256, 140], [392, 140], [392, 76]],
    [[256, 384], [90, 384], [90, 230]],
    [[256, 384], [422, 384], [422, 210]],
    [[256, 384], [256, 610], [120, 610], [120, 700]],
    [[256, 384], [256, 628], [392, 628], [392, 708]],
    [[180, 260], [180, 500], [100, 500]],
    [[332, 260], [332, 510], [412, 510]],
    [[180, 310], [332, 310]],
    [[180, 456], [332, 456]]
  ];
  traces.forEach((pts, idx) => {
    g.strokeStyle = idx < 6 ? '#e8407f' : '#3a3a40';
    g.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
    g.stroke();
    // Terminal node pads
    const end = pts[pts.length - 1];
    g.fillStyle = idx < 6 ? '#ff7db0' : '#636366';
    g.beginPath(); g.arc(end[0], end[1], 6, 0, Math.PI * 2); g.fill();
  });

  // Central precision chip square
  g.fillStyle = '#141417';
  g.strokeStyle = '#e8407f';
  g.lineWidth = 3;
  g.beginPath(); g.roundRect(196, 324, 120, 120, 18); g.fill(); g.stroke();
  g.fillStyle = '#e8407f';
  g.beginPath(); g.arc(256, 384, 22, 0, Math.PI * 2); g.fill();

  // Subtle corner alignment ticks
  g.strokeStyle = '#52525a';
  g.lineWidth = 2;
  [[32, 32, 1, 1], [480, 32, -1, 1], [32, 736, 1, -1], [480, 736, -1, -1]].forEach(([x, y, sx, sy]) => {
    g.beginPath();
    g.moveTo(x, y + sy * 22); g.lineTo(x, y); g.lineTo(x + sx * 22, y);
    g.stroke();
  });

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeInterfacePlaneTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 768;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 768);

  // Subtle glass card outline
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 2;
  g.beginPath(); g.roundRect(24, 24, 464, 720, 32); g.stroke();

  // Minimalist typographic rhythm blocks (abstract, ultra-sharp)
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath(); g.roundRect(64, 92, 232, 24, 8); g.fill();
  g.beginPath(); g.roundRect(64, 130, 168, 24, 8); g.fill();
  g.fillStyle = 'rgba(232,64,127,0.95)';
  g.beginPath(); g.arc(250, 142, 10, 0, Math.PI * 2); g.fill();

  g.fillStyle = 'rgba(255,255,255,0.16)';
  g.beginPath(); g.roundRect(64, 198, 384, 196, 20); g.fill();

  // Crisp magenta hairline accent inside card
  g.fillStyle = 'rgba(232,64,127,0.88)';
  g.beginPath(); g.roundRect(64, 424, 132, 38, 19); g.fill();

  // Clean grid bars
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.beginPath(); g.roundRect(64, 500, 182, 140, 18); g.fill();
  g.beginPath(); g.roundRect(266, 500, 182, 140, 18); g.fill();

  g.fillStyle = 'rgba(255,255,255,0.30)';
  g.beginPath(); g.roundRect(64, 672, 260, 12, 6); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.15)';
  g.beginPath(); g.roundRect(64, 696, 180, 10, 5); g.fill();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* ------------------------------------------------------------------
   3. Volumetric Fresnel Cathedral Light Beam (Custom GLSL)
   ------------------------------------------------------------------ */
function makeCathedralBeam() {
  const geo = new THREE.CylinderGeometry(0.28, 3.3, 8.6, 72, 1, true);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uCore: { value: new THREE.Color('#f5f5f7') },
      uMag: { value: new THREE.Color('#e8407f') }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = -mv.xyz;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uTime;
      uniform vec3 uCore;
      uniform vec3 uMag;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float fres = pow(abs(dot(normalize(vN), normalize(vV))), 1.75);
        float vertical = smoothstep(0.0, 0.30, vUv.y) * smoothstep(1.0, 0.56, vUv.y);
        float shimmer = 0.92 + 0.08 * sin(vUv.x * 18.0 + uTime * 0.4);
        float alpha = (vertical * 0.28 + smoothstep(0.7, 1.0, vUv.y) * 0.16) * fres * shimmer * uOpacity;
        vec3 col = mix(uMag, uCore, smoothstep(0.10, 0.78, vUv.y));
        gl_FragColor = vec4(col, alpha);
      }
    `
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 4.15, 0);
  return { mesh, mat };
}

/* ------------------------------------------------------------------
   4. Build the Reworked Sculptural Scene
   ------------------------------------------------------------------ */
export function initAnndeavour3D(canvas, refs) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070709');
  scene.fog = new THREE.FogExp2('#070709', 0.072);
  scene.environment = buildStudioEnv(renderer);

  const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 80);
  camera.position.set(0, 1.5, 7.6);

  /* --- Studio Lighting Rig (tight keynote pool, seamless dark edge falloff) --- */
  scene.add(new THREE.HemisphereLight('#b8b8c2', '#0a0709', 0.22));

  const keyLight = new THREE.SpotLight('#ffffff', 24, 24, Math.PI * 0.23, 0.90, 1.7);
  keyLight.position.set(0.7, 8.6, 3.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.radius = 4;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const magKicker = new THREE.PointLight('#e8407f', 18, 12, 1.8);
  magKicker.position.set(4.0, 2.4, -2.4);
  scene.add(magKicker);

  const silverRim = new THREE.DirectionalLight('#d8d8e2', 1.65);
  silverRim.position.set(-5.5, 3.2, -3.5);
  scene.add(silverRim);

  /* --- Seamless Infinite Obsidian Floor (zero visible horizon edge) --- */
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#060608',
    roughness: 0.62,
    metalness: 0.08
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(64, 72), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const floorGlowMat = new THREE.MeshBasicMaterial({
    map: makeGlowTex('rgba(232,64,127,0.82)', 'rgba(214,36,110,0.28)', 'rgba(214,36,110,0)'),
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), floorGlowMat);
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = 0.008;
  scene.add(floorGlow);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: makeGlowTex('rgba(0,0,0,0.92)', 'rgba(0,0,0,0.38)', 'rgba(0,0,0,0)'),
    transparent: true,
    opacity: 0.8,
    depthWrite: false
  });
  const sphereShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), shadowMat);
  sphereShadow.rotation.x = -Math.PI / 2;
  sphereShadow.position.y = 0.005;
  scene.add(sphereShadow);

  /* --- Hero Glossy Magenta Liquid-Glass Core Sphere --- */
  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  const coreMat = new THREE.MeshPhysicalMaterial({
    color: '#d6246e',
    roughness: 0.05,
    metalness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    sheen: 0.45,
    sheenColor: new THREE.Color('#ff8bbd'),
    emissive: '#4d0622',
    emissiveIntensity: 0.55
  });
  const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 72, 72), coreMat);
  coreMesh.castShadow = true;
  coreGroup.add(coreMesh);

  // Subtle volumetric halo sprite behind the magenta core
  const haloMat = new THREE.SpriteMaterial({
    map: makeGlowTex('rgba(255,140,185,0.65)', 'rgba(232,64,127,0.22)', 'rgba(232,64,127,0)'),
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const coreHalo = new THREE.Sprite(haloMat);
  coreHalo.scale.set(1.9, 1.9, 1);
  coreGroup.add(coreHalo);

  /* --- ACT 0/1: Concentric Liquid-Mirror Ripple Rings (on floor) --- */
  const rippleGroup = new THREE.Group();
  rippleGroup.position.y = 0.012;
  scene.add(rippleGroup);

  const ripples = [0.75, 1.25, 1.85, 2.55, 3.35].map((r, i) => {
    const mat = new THREE.MeshBasicMaterial({
      color: i === 0 ? '#e8407f' : '#52525a',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(new THREE.RingGeometry(r, r + (i === 0 ? 0.018 : 0.010), 96), mat);
    m.rotation.x = -Math.PI / 2;
    rippleGroup.add(m);
    return { m, mat, baseR: r };
  });

  /* --- ACT 1: Architectural Perspective Blades ("Clear the noise") --- */
  const bladeGroup = new THREE.Group();
  scene.add(bladeGroup);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: '#1e1e22',
    roughness: 0.22,
    metalness: 0.85,
    transparent: true,
    opacity: 0
  });
  const bladeEdgeMat = new THREE.MeshBasicMaterial({
    color: '#e8407f',
    transparent: true,
    opacity: 0
  });
  const blades = [];
  for (let i = 0; i < 10; i++) {
    const z = 1.6 - i * 0.72;
    const w = 1.6 + i * 0.34;
    const pair = [];
    [-1, 1].forEach((side) => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(0.05, 2.4, 0.24, 2, 0.012), bladeMat);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.016, 2.28, 0.018), bladeEdgeMat);
      edge.position.set(-side * 0.028, 0, 0.122);
      m.add(edge);
      m.position.set(side * w, 1.2, z);
      bladeGroup.add(m);
      pair.push({ m, side, baseX: side * w, z });
    });
    blades.push(pair);
  }

  /* --- ACT 2 & 3: Machined Exploded-View Glass & Titanium Monolith --- */
  const monoGroup = new THREE.Group();
  monoGroup.position.set(0, 1.52, 0);
  scene.add(monoGroup);

  // Layer 1 (Back): Matte-onyx structural backplate
  const backMat = new THREE.MeshStandardMaterial({
    color: '#16161a', roughness: 0.28, metalness: 0.65, transparent: true, opacity: 0
  });
  const layerBack = new THREE.Mesh(new RoundedBoxGeometry(1.94, 2.82, 0.07, 4, 0.10), backMat);
  layerBack.castShadow = true;
  monoGroup.add(layerBack);

  // Layer 2: Glowing laser-etched magenta circuit board (always sharp & crisp!)
  const circuitMat = new THREE.MeshBasicMaterial({
    map: makeCircuitTexture(),
    transparent: true,
    opacity: 0
  });
  const layerCircuit = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 2.66), circuitMat);
  monoGroup.add(layerCircuit);

  // Layer 3: HOLLOW machined titanium perimeter frame (4 bevelled rails — see cleanly through!)
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#d4d4dc', roughness: 0.18, metalness: 0.94, transparent: true, opacity: 0
  });
  const frameOuter = new THREE.Group();
  const railVGeo = new RoundedBoxGeometry(0.08, 2.90, 0.06, 3, 0.02);
  const railHGeo = new RoundedBoxGeometry(2.02, 0.08, 0.06, 3, 0.02);
  const rL = new THREE.Mesh(railVGeo, frameMat); rL.position.x = -0.97;
  const rR = new THREE.Mesh(railVGeo, frameMat); rR.position.x = 0.97;
  const rT = new THREE.Mesh(railHGeo, frameMat); rT.position.y = 1.41;
  const rB = new THREE.Mesh(railHGeo, frameMat); rB.position.y = -1.41;
  frameOuter.add(rL, rR, rT, rB);
  monoGroup.add(frameOuter);

  // Layer 4: Crisp floating vector UI glass layer
  const uiMat = new THREE.MeshBasicMaterial({
    map: makeInterfacePlaneTexture(),
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const layerUI = new THREE.Mesh(new THREE.PlaneGeometry(1.80, 2.68), uiMat);
  monoGroup.add(layerUI);

  // Layer 5 (Front): Ultra-clear sapphire optical glass (crisp sheen, never murky!)
  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.05,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.0,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const layerGlass = new THREE.Mesh(new RoundedBoxGeometry(1.94, 2.82, 0.025, 3, 0.08), sapphireMat);
  const glassRimMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 });
  const grEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.94, 2.82, 0.025)), glassRimMat);
  layerGlass.add(grEdges);
  monoGroup.add(layerGlass);

  // Flanking precision lens rings for Act 2 ("Form")
  const lensRings = [1.85, 2.18, 2.48].map((r, i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: i === 1 ? '#e8407f' : '#a1a1a6',
      roughness: 0.18,
      metalness: 0.92,
      transparent: true,
      opacity: 0
    });
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, i === 1 ? 0.012 : 0.008, 16, 128), mat);
    monoGroup.add(m);
    return { m, mat };
  });

  /* --- ACT 4: Kinetic Orbital Gimbal Gyro + 5 Curved Light Arcs --- */
  const gyroGroup = new THREE.Group();
  gyroGroup.position.set(0, 1.56, 0);
  scene.add(gyroGroup);

  const gyroSpecs = [
    { r: 1.38, tube: 0.022, col: '#d4d4dc', m: 0.95, rough: 0.14, rx: 1.12, ry: 0.25 },
    { r: 1.82, tube: 0.018, col: '#e8407f', m: 0.40, rough: 0.18, rx: 0.45, ry: 1.25 },
    { r: 2.28, tube: 0.014, col: '#636366', m: 0.90, rough: 0.20, rx: 1.48, ry: -0.62 }
  ];
  const gyroRings = gyroSpecs.map((s) => {
    const mat = new THREE.MeshStandardMaterial({
      color: s.col, metalness: s.m, roughness: s.rough, transparent: true, opacity: 0
    });
    const m = new THREE.Mesh(new THREE.TorusGeometry(s.r, s.tube, 20, 140), mat);
    m.rotation.set(s.rx, s.ry, 0);
    gyroGroup.add(m);
    return { m, mat, spec: s };
  });

  // 5 satellite automation nodes orbiting + pulsing energy arcs to center
  const satNodes = [];
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const rad = i % 2 === 0 ? 2.28 : 1.82;
    const mat = new THREE.MeshPhysicalMaterial({
      color: i === 2 ? '#18181b' : '#f5f5f7',
      roughness: 0.14,
      metalness: i === 2 ? 0.55 : 0.2,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 32), mat);
    gyroGroup.add(orb);

    const pMat = new THREE.MeshBasicMaterial({ color: '#ff8bbd', transparent: true, opacity: 0 });
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), pMat);
    gyroGroup.add(pulse);

    const arcMat = new THREE.LineBasicMaterial({ color: '#e8407f', transparent: true, opacity: 0 });
    const arcGeo = new THREE.BufferGeometry();
    const arcPts = new Float32Array(25 * 3);
    arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPts, 3));
    const arcLine = new THREE.Line(arcGeo, arcMat);
    gyroGroup.add(arcLine);

    satNodes.push({ orb, mat, pulse, pMat, arcLine, arcGeo, arcMat, baseAng: ang, rad });
  }

  /* --- ACT 5: Cathedral Volumetric Spotlight + 260 Bokeh Embers --- */
  const beam = makeCathedralBeam();
  scene.add(beam.mesh);

  const PCOUNT = 260;
  const pArr = new Float32Array(PCOUNT * 3);
  const pSpd = new Float32Array(PCOUNT);
  for (let i = 0; i < PCOUNT; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.pow(Math.random(), 0.65) * 2.2;
    pArr[i * 3] = Math.cos(a) * r;
    pArr[i * 3 + 1] = Math.random() * 6.0;
    pArr[i * 3 + 2] = Math.sin(a) * r;
    pSpd[i] = 0.20 + Math.random() * 0.36;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
  const pMat = new THREE.PointsMaterial({
    color: '#ffe8f1',
    size: 0.068,
    map: makeGlowTex('rgba(255,255,255,1)', 'rgba(255,190,220,0.45)', 'rgba(255,190,220,0)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const embers = new THREE.Points(pGeo, pMat);
  scene.add(embers);

  /* --- ACT 6: Monumental Onyx Staircase Plinths (flush magenta edge inlay) --- */
  const plinthHeights = [0.64, 1.24, 1.92];
  const plinthXs = [-0.65, 0.72, 2.09];
  const plinthMat = new THREE.MeshStandardMaterial({
    color: '#1f1f24', roughness: 0.22, metalness: 0.72, transparent: true, opacity: 0
  });
  const plinthEdgeMat = new THREE.MeshBasicMaterial({
    color: '#e8407f', transparent: true, opacity: 0
  });
  const plinths = plinthHeights.map((h, i) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(1.12, h, 1.12, 4, 0.045), plinthMat);
    m.castShadow = true;
    m.receiveShadow = true;
    // Flush hairline magenta border inset cleanly inside the top bevel
    const rim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.04, 0.012, 1.04)),
      plinthEdgeMat
    );
    rim.position.y = h / 2 + 0.002;
    m.add(rim);
    m.position.set(plinthXs[i], -h / 2 - 0.2, 0);
    scene.add(m);
    return { m, h, x: plinthXs[i] };
  });

  /* --- Smooth Mouse Parallax --- */
  let ptrX = 0, ptrY = 0, curPtrX = 0, curPtrY = 0;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ptrX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    ptrY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  /* --- Sizing --- */
  let viewW = 1440, viewH = 900;
  function resize(w, h) {
    viewW = w; viewH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  /* --- Per-Frame Update driven by smooth scroll progress p (0..1) --- */
  const tmpVec = new THREE.Vector3();
  const camTarget = new THREE.Vector3(0, 1.2, 0);

  function update(p, elapsed) {
    curPtrX = lerp(curPtrX, ptrX, 0.05);
    curPtrY = lerp(curPtrY, ptrY, 0.05);
    const portrait = viewH > viewW;
    const distMul = portrait ? 1.52 : 1.0;

    // --------------------------------------------------------------
    // 1. SWEEPING CINEMA CAMERA CHOREOGRAPHY
    // --------------------------------------------------------------
    let cx = 0, cy = 1.48, cz = 7.4;
    let tx = 0, ty = 0.85, tz = 0;

    // Act 0 -> Act 1: low dramatic horizon skim through perspective blades
    const k1 = seg(p, 0.13, 0.26);
    cx = lerp(0, 0.0, k1);
    cy = lerp(1.48, 0.92, k1);
    cz = lerp(7.4, 6.2, k1);
    ty = lerp(0.85, 1.22, k1);

    // Act 2: sculptural three-quarter push around vertical monolith
    const k2 = seg(p, 0.26, 0.39);
    cx = lerp(cx, 1.65, k2);
    cy = lerp(cy, 1.55, k2);
    cz = lerp(cz, 6.6, k2);
    ty = lerp(ty, 1.48, k2);

    // Act 3: dramatic isometric exploded-hardware teardown angle
    const k3 = seg(p, 0.39, 0.51);
    cx = lerp(cx, -3.35, k3);
    cy = lerp(cy, 2.15, k3);
    cz = lerp(cz, 6.2, k3);
    ty = lerp(ty, 1.48, k3);

    // Act 4: high orbital crane looking across kinetic gyro
    const k4 = seg(p, 0.52, 0.63);
    cx = lerp(cx, 1.2, k4);
    cy = lerp(cy, 2.8, k4);
    cz = lerp(cz, 7.6, k4);
    ty = lerp(ty, 1.54, k4);

    // Act 5: low cathedral hero tilt up into volumetric spotlight
    const k5 = seg(p, 0.65, 0.76);
    cx = lerp(cx, 0, k5);
    cy = lerp(cy, 0.92, k5);
    cz = lerp(cz, 6.9, k5);
    ty = lerp(ty, 1.72, k5);

    // Act 6: architectural three-quarter sweep beside right-aligned staircase
    const k6 = seg(p, 0.78, 0.89);
    cx = lerp(cx, -2.05, k6);
    cy = lerp(cy, 1.92, k6);
    cz = lerp(cz, 7.4, k6);
    tx = lerp(tx, 0.35, k6);
    ty = lerp(ty, 1.08, k6);

    camera.position.set(cx + curPtrX * 0.40, cy - curPtrY * 0.22, cz * distMul);
    camTarget.set(tx, ty, tz);
    camera.lookAt(camTarget);

    // --------------------------------------------------------------
    // 2. HERO MAGENTA CORE SPHERE
    // --------------------------------------------------------------
    let sx = 0, sy = 0.36, sz = 0, sc = 1, sOp = 1;

    // Opening detachment straight from the exact SVG dot in anndeavour.
    const introFade = seg(p, 0.012, 0.042);
    if (p < 0.14 && refs && refs.introDot && refs.filmStage) {
      const dr = refs.introDot.getBoundingClientRect();
      const sr = refs.filmStage.getBoundingClientRect();
      const ndcX = ((dr.left + dr.width * 0.5 - sr.left) / Math.max(1, sr.width)) * 2 - 1;
      const ndcY = -((dr.top + dr.height * 0.5 - sr.top) / Math.max(1, sr.height)) * 2 + 1;
      tmpVec.set(ndcX, ndcY, 0.5).unproject(camera);
      const dir = tmpVec.sub(camera.position).normalize();
      const tP = -camera.position.z / dir.z;
      const startW = camera.position.clone().add(dir.multiplyScalar(tP));
      const ft = easeInOut((p - 0.018) / 0.102);
      sx = lerp(startW.x, 0, ft);
      sy = lerp(startW.y, 0.36, ft) + Math.sin(ft * Math.PI) * 0.78;
      sz = lerp(startW.z, 0, ft);
      sc = lerp(0.28, 1.0, ft);
      sOp = introFade;
    }

    // Act 1: glide forward at eye height down the blade corridor
    if (p >= 0.14) {
      const a1 = seg(p, 0.14, 0.25);
      sy = lerp(0.36, 1.24, a1);
      sz = lerp(0, -0.35, a1);
      sc = lerp(1.0, 0.92, a1);
    }
    // Act 2 & 3: become the luminous heart inside the monolith & exploded chip
    const a2 = seg(p, 0.26, 0.36);
    if (a2 > 0) {
      sy = lerp(sy, 1.48, a2);
      sz = lerp(sz, 0.0, a2);
      sc = lerp(sc, 0.68, a2);
    }
    // Act 4: swell into the glowing magenta core of the gimbal gyro
    const a4 = seg(p, 0.52, 0.62);
    if (a4 > 0) {
      sy = lerp(sy, 1.56, a4);
      sc = lerp(sc, 1.08, a4);
    }
    // Act 5: hover calm inside the cathedral light beam
    const a5 = seg(p, 0.66, 0.75);
    if (a5 > 0) {
      sy = lerp(sy, 1.72, a5);
      sc = lerp(sc, 1.15, a5);
    }
    // Act 6: arc smoothly to crown the tallest Signature plinth
    const a6 = seg(p, 0.79, 0.90);
    if (a6 > 0) {
      sx = lerp(sx, plinthXs[2], a6);
      sy = lerp(sy, plinthHeights[2] + 0.36, a6) + Math.sin(a6 * Math.PI) * 1.1;
      sz = lerp(sz, 0, a6);
      sc = lerp(sc, 1.0, a6);
    }

    const idleFloat = p > 0.15 && p < 0.88 ? Math.sin(elapsed * 1.7) * 0.04 : 0;
    coreGroup.position.set(sx, sy + idleFloat, sz);
    coreGroup.scale.setScalar(sc);
    coreGroup.visible = sOp > 0.01;
    coreMat.transparent = sOp < 0.99;
    coreMat.opacity = sOp;
    haloMat.opacity = sOp * (0.38 + Math.sin(elapsed * 2.2) * 0.06);

    const hF = clamp(1 - (coreGroup.position.y - 0.36) / 3.4, 0.10, 1);
    sphereShadow.position.set(sx, 0.005, sz);
    sphereShadow.scale.setScalar(lerp(1.5, 0.95, hF) * sc);
    shadowMat.opacity = sOp * hF * 0.78;

    // --------------------------------------------------------------
    // 3. CONCENTRIC LIQUID-MIRROR RIPPLE RINGS (Act 0, 1, 5)
    // --------------------------------------------------------------
    const ripOp = Math.max(
      seg(p, 0.09, 0.16) * (1 - seg(p, 0.28, 0.34)),
      seg(p, 0.65, 0.72) * (1 - seg(p, 0.80, 0.85))
    );
    ripples.forEach((rp, i) => {
      rp.m.visible = ripOp > 0.01;
      const pulse = 1 + Math.sin(elapsed * 1.4 - i * 0.85) * 0.025;
      rp.m.scale.setScalar(pulse);
      rp.mat.opacity = ripOp * (i === 0 ? 0.68 : 0.36 - i * 0.05);
    });

    // --------------------------------------------------------------
    // 4. PERSPECTIVE BLADE CORRIDOR (Act 1)
    // --------------------------------------------------------------
    const bIn = seg(p, 0.14, 0.21);
    const bOut = 1 - seg(p, 0.27, 0.33);
    const bOp = bIn * bOut;
    bladeGroup.visible = bOp > 0.01;
    bladeMat.opacity = bOp;
    bladeEdgeMat.opacity = bOp * 0.82;
    blades.forEach((pair, i) => {
      const slide = easeOut(seg(p, 0.13 + i * 0.006, 0.22 + i * 0.006));
      pair.forEach(({ m, side, baseX }) => {
        m.position.x = lerp(baseX + side * 2.4, baseX * 0.86, slide);
        m.position.y = lerp(-0.8, 1.2, slide);
      });
    });

    // --------------------------------------------------------------
    // 5. MACHINED MONOLITH & EXPLODED-VIEW HARDWARE (Act 2 & 3)
    // --------------------------------------------------------------
    const mIn = seg(p, 0.26, 0.33);
    const mOut = 1 - seg(p, 0.51, 0.57);
    const mOp = mIn * mOut;
    monoGroup.visible = mOp > 0.01;

    // Explode layers cleanly along Z-axis during Act 3 (p: 0.39 -> 0.50)
    const exp = easeInOut(seg(p, 0.38, 0.46)) * (1 - easeInOut(seg(p, 0.50, 0.55)));
    layerBack.position.z = lerp(-0.08, -1.25, exp);
    layerCircuit.position.z = lerp(-0.03, -0.58, exp);
    frameOuter.position.z = lerp(0.0, 0.0, exp);
    layerUI.position.z = lerp(0.04, 0.62, exp);
    layerGlass.position.z = lerp(0.08, 1.24, exp);

    backMat.opacity = mOp;
    circuitMat.opacity = mOp * clamp(0.28 + exp * 0.72, 0, 1);
    frameMat.opacity = mOp;
    uiMat.opacity = mOp * clamp(0.68 + exp * 0.32, 0, 1);
    sapphireMat.opacity = mOp * 0.14;
    glassRimMat.opacity = mOp * 0.42;

    monoGroup.rotation.y = lerp(0.22, -0.46, seg(p, 0.28, 0.52)) + curPtrX * 0.12;
    monoGroup.rotation.x = lerp(0.0, 0.06, exp) - curPtrY * 0.06;
    monoGroup.position.y = 1.52 + Math.sin(elapsed * 1.2) * 0.03;

    // Flanking orbital lens rings peak during Act 2
    const lrOp = seg(p, 0.27, 0.34) * (1 - seg(p, 0.40, 0.45));
    lensRings.forEach((lr, i) => {
      lr.m.visible = lrOp > 0.01;
      lr.mat.opacity = lrOp * 0.85;
      lr.m.rotation.set(
        elapsed * (0.18 + i * 0.07) + i * 0.9,
        elapsed * (0.12 + i * 0.05) + i * 0.6,
        0
      );
    });

    // --------------------------------------------------------------
    // 6. KINETIC ORBITAL GIMBAL GYRO + 5 LIGHT ARCS (Act 4)
    // --------------------------------------------------------------
    const gIn = seg(p, 0.52, 0.58);
    const gOut = 1 - seg(p, 0.66, 0.72);
    const gOp = gIn * gOut;
    gyroGroup.visible = gOp > 0.01;
    gyroRings.forEach((gr, i) => {
      gr.mat.opacity = gOp * (i === 1 ? 0.95 : 0.78);
      gr.m.rotation.x = gr.spec.rx + elapsed * (0.28 + i * 0.12);
      gr.m.rotation.y = gr.spec.ry + elapsed * (0.22 - i * 0.08);
      gr.m.scale.setScalar(lerp(0.65, 1.0, easeOut(gIn)));
    });

    satNodes.forEach((sn, i) => {
      const a = sn.baseAng + elapsed * (0.34 + (i % 2) * 0.12);
      const ex = Math.cos(a) * sn.rad * lerp(0.4, 1.0, easeOut(gIn));
      const ey = Math.sin(a * 1.3 + i) * 0.85 * lerp(0.4, 1.0, easeOut(gIn));
      const ez = Math.sin(a) * sn.rad * 0.58;
      sn.orb.position.set(ex, ey, ez);
      sn.mat.opacity = gOp;
      sn.arcMat.opacity = gOp * 0.72;

      // Update curved energy arc from core -> satellite
      const arr = sn.arcGeo.attributes.position.array;
      const midX = ex * 0.5;
      const midY = ey * 0.5 + 0.55;
      const midZ = ez * 0.5;
      for (let k = 0; k < 25; k++) {
        const t = k / 24;
        const u = 1 - t;
        arr[k * 3] = 2 * u * t * midX + t * t * ex;
        arr[k * 3 + 1] = 2 * u * t * midY + t * t * ey;
        arr[k * 3 + 2] = 2 * u * t * midZ + t * t * ez;
      }
      sn.arcGeo.attributes.position.needsUpdate = true;

      // Travelling light bead
      const pt = (elapsed * 0.65 + i * 0.2) % 1;
      const pu = 1 - pt;
      sn.pulse.position.set(
        2 * pu * pt * midX + pt * pt * ex,
        2 * pu * pt * midY + pt * pt * ey,
        2 * pu * pt * midZ + pt * pt * ez
      );
      sn.pMat.opacity = gOp * Math.sin(pt * Math.PI);
    });

    // --------------------------------------------------------------
    // 7. CATHEDRAL SPOTLIGHT + BOKEH EMBERS (Act 5)
    // --------------------------------------------------------------
    const sIn = seg(p, 0.65, 0.71);
    const sOut = 1 - seg(p, 0.79, 0.84);
    const spotOp = sIn * sOut;
    beam.mesh.visible = spotOp > 0.01;
    beam.mat.uniforms.uOpacity.value = spotOp;
    beam.mat.uniforms.uTime.value = elapsed;

    embers.visible = spotOp > 0.01;
    pMat.opacity = spotOp * 0.88;
    if (embers.visible) {
      const a = pGeo.attributes.position.array;
      for (let i = 0; i < PCOUNT; i++) {
        let py = a[i * 3 + 1] + pSpd[i] * 0.014;
        if (py > 6.0) py = 0.08;
        a[i * 3 + 1] = py;
      }
      pGeo.attributes.position.needsUpdate = true;
    }

    // --------------------------------------------------------------
    // 8. MONUMENTAL ONYX STAIRCASE PLINTHS (Act 6)
    // --------------------------------------------------------------
    const plOp = seg(p, 0.79, 0.85);
    plinthMat.opacity = plOp;
    plinthEdgeMat.opacity = plOp * 0.92;
    plinths.forEach((pl, i) => {
      const rise = easeOut(seg(p, 0.80 + i * 0.015, 0.88 + i * 0.015));
      pl.m.visible = plOp > 0.01;
      pl.m.position.y = lerp(-pl.h / 2 - 0.15, pl.h / 2, rise);
    });

    // Dynamic floor glow pool
    const glow = 0.14 + ripOp * 0.22 + spotOp * 0.50 + gOp * 0.24 + exp * 0.20;
    floorGlowMat.opacity = clamp(glow, 0.08, 0.82);
    floorGlow.position.set(sx * 0.4, 0.008, 0);
    floorGlow.scale.setScalar(lerp(0.85, 1.45, spotOp));

    renderer.render(scene, camera);
  }

  return { resize, update };
}
