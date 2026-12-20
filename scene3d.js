/* Anndeavour Studio — "The Thread" (Seamless Continuous Scroll Story)
   Inspired by tactile single-object storytelling:
   ONE unbroken glossy magenta silk thread unspools from the logo dot,
   sketches the blueprint, weaves the layered interface stack (which never disappears),
   threads through 5 machined service eyelets, ignites with molten light,
   and finally pulls ALL the way back to reveal the entire world sits inside
   the round full stop of "anndeavour." — zero cuts, zero swapped props.
*/
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeOutBack = (t) => {
  const x = clamp(t, 0, 1);
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeInOut = (t) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const seg = (p, a, b) => smooth((p - a) / (b - a));

/* ------------------------------------------------------------------
   1. Soft Tactile Studio Environment (warm-neutral key + crisp rim)
   ------------------------------------------------------------------ */
function buildStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = new THREE.Scene();
  env.background = new THREE.Color('#09090b');

  const panel = (w, h, col, mult, pos) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(mult), side: THREE.DoubleSide })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(0, 0, 0);
    env.add(m);
  };

  panel(16, 4, '#ffffff', 4.4, [0, 9.5, 2.5]);     // wide soft overhead key
  panel(3, 10, '#f5f5f7', 3.0, [-9.0, 4.0, 3.5]);   // crisp left rim strip
  panel(6, 6, '#e8407f', 2.6, [8.5, 2.5, -4.5]);    // signature magenta bounce
  panel(10, 2, '#d2d2d7', 2.4, [0, 3.2, -9.0]);     // clean back silhouette
  panel(20, 20, '#181316', 1.0, [0, -5, 0]);        // velvet floor bounce

  const rt = pmrem.fromScene(env, 0.048);
  pmrem.dispose();
  return rt.texture;
}

function makeGlowTex(inner, mid, outer) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 2, 128, 128, 124);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.34, mid);
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* EXACT brand wordmark rendered straight from #wm-letters SVG path (zero font-load mismatch!) */
function makeRevealWordmarkTexture() {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 384;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  const pathEl = document.getElementById('wm-letters');
  if (pathEl && pathEl.getAttribute('d')) {
    g.save();
    // Exact #wm transform scaled cleanly into the 2048x384 canvas (letter span ~0..1147)
    const s = 1.66;
    g.translate(92, 312);
    g.scale(s, s);
    g.fillStyle = '#f5f5f7';
    g.fill(new Path2D(pathEl.getAttribute('d')));
    g.restore();
  } else {
    g.fillStyle = '#f5f5f7';
    g.font = '600 228px Sora, Inter, system-ui, sans-serif';
    g.textBaseline = 'middle';
    g.textAlign = 'right';
    g.fillText('anndeavour', 1960, 192);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* Crisp abstract UI bar texture for the physical glazed card slab */
function makeTileTexture(kind) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = kind === 'dark' ? '#141417' : '#ffffff';
  g.fillRect(0, 0, 512, 256);
  if (kind === 'hero') {
    g.fillStyle = '#0b0b0c';
    g.beginPath(); g.roundRect(28, 36, 240, 28, 8); g.fill();
    g.fillStyle = '#636366';
    g.beginPath(); g.roundRect(28, 82, 310, 14, 7); g.fill();
    g.beginPath(); g.roundRect(28, 108, 220, 14, 7); g.fill();
    g.fillStyle = '#d6246e';
    g.beginPath(); g.roundRect(28, 152, 148, 44, 22); g.fill();
    g.fillStyle = '#e5e5ea';
    g.beginPath(); g.roundRect(356, 36, 128, 184, 16); g.fill();
  } else if (kind === 'header') {
    g.fillStyle = '#0b0b0c';
    g.beginPath(); g.roundRect(28, 106, 118, 24, 8); g.fill();
    g.fillStyle = '#d6246e';
    g.beginPath(); g.arc(162, 118, 9, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 3; i++) {
      g.fillStyle = '#d2d2d7';
      g.beginPath(); g.roundRect(326 + i * 58, 111, 40, 14, 7); g.fill();
    }
  } else {
    g.fillStyle = kind === 'dark' ? '#2c2c30' : '#e5e5ea';
    g.beginPath(); g.roundRect(28, 32, 456, 108, 14); g.fill();
    g.fillStyle = kind === 'dark' ? '#f5f5f7' : '#0b0b0c';
    g.beginPath(); g.roundRect(28, 166, 210, 18, 6); g.fill();
    g.fillStyle = '#636366';
    g.beginPath(); g.roundRect(28, 198, 140, 12, 6); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* ------------------------------------------------------------------
   2. Main Seamless Story Engine
   ------------------------------------------------------------------ */
export function initAnndeavour3D(canvas, refs) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#09090b');
  scene.fog = new THREE.FogExp2('#09090b', 0.028);
  scene.environment = buildStudioEnv(renderer);

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 120);
  camera.position.set(0, 3.2, 6.2);

  /* --- Studio Lighting (warm-clean overhead key + soft shadows) --- */
  scene.add(new THREE.HemisphereLight('#d2d2d7', '#0e0a0c', 0.30));

  const keyLight = new THREE.SpotLight('#ffffff', 28, 36, Math.PI * 0.28, 0.85, 1.5);
  keyLight.position.set(1.5, 11.5, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.radius = 4;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const rimLeft = new THREE.DirectionalLight('#e5e5ea', 1.2);
  rimLeft.position.set(-7, 4.5, -4);
  scene.add(rimLeft);

  const magGlowLight = new THREE.PointLight('#e8407f', 12, 16, 1.6);
  magGlowLight.position.set(0.4, 2.2, 0.8);
  scene.add(magGlowLight);

  /* --- Seamless Matte-Obsidian Drafting Table (zero horizon cut) --- */
  const tableMat = new THREE.MeshStandardMaterial({ color: '#0a0a0c', roughness: 0.64, metalness: 0.08 });
  const table = new THREE.Mesh(new THREE.CircleGeometry(70, 72), tableMat);
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  scene.add(table);

  // Subtle magenta glow pool anchored below the active work area
  const poolMat = new THREE.MeshBasicMaterial({
    map: makeGlowTex('rgba(232,64,127,0.75)', 'rgba(214,36,110,0.22)', 'rgba(214,36,110,0)'),
    transparent: true, opacity: 0.20, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.004;
  scene.add(pool);

  /* --- World Container (scales smoothly inside the giant reveal dot at end!) --- */
  const world = new THREE.Group();
  scene.add(world);

  /* ==================================================================
     A. THE ONE CONTINUOUS UNBROKEN MAGENTA SILK THREAD
     Path runs seamlessly:
       0.00..0.28 : Unspools in a graceful sweeping S-curve from left -> drafting center
       0.28..0.52 : Loops snugly around the rectangular stacked interface foundation
       0.52..0.82 : Branches rightward threading sequentially through 5 machined eyelets
       0.82..1.00 : Curles gently into a perfect circular seal embracing the whole world
     ================================================================== */
  const threadControlPts = [
    // Opening unspool stroke (x: -3.6 -> -1.35)
    new THREE.Vector3(-3.6, 0.04, 1.25),
    new THREE.Vector3(-2.5, 0.04, 0.25),
    new THREE.Vector3(-1.7, 0.04, -0.50),
    new THREE.Vector3(-1.42, 0.04, 0.10),
    // Loom perimeter cleanly hugging the OUTER bevel of the layered interface mat
    new THREE.Vector3(-1.42, 0.04, 1.46),
    new THREE.Vector3(1.42, 0.04, 1.46),
    new THREE.Vector3(1.42, 0.04, -1.46),
    new THREE.Vector3(-1.42, 0.04, -1.46),
    // Exits smoothly along the RIGHT outer edge (never pierces the hero slab!)
    new THREE.Vector3(1.48, 0.12, -1.10),
    new THREE.Vector3(1.62, 0.28, -0.15),
    new THREE.Vector3(2.35, 0.46, -0.68),  // Eyelet 1: WhatsApp
    new THREE.Vector3(3.15, 0.56, 0.52),   // Eyelet 2: Payments
    new THREE.Vector3(3.95, 0.48, -0.45),  // Eyelet 3: Courier
    new THREE.Vector3(4.75, 0.62, 0.38),   // Eyelet 4: Email
    new THREE.Vector3(5.55, 0.50, -0.18),  // Eyelet 5: Sheets
    // Sweeps back around in one smooth arc to embrace the composition inside the giant dot
    new THREE.Vector3(5.9, 0.24, -1.65),
    new THREE.Vector3(4.0, 0.14, -2.95),
    new THREE.Vector3(1.2, 0.12, -3.15)
  ];

  const masterCurve = new THREE.CatmullRomCurve3(threadControlPts, false, 'catmullrom', 0.45);
  const THREAD_SEGS = 420;
  const threadGeo = new THREE.TubeGeometry(masterCurve, THREAD_SEGS, 0.036, 14, false);
  const totalIdx = threadGeo.index ? threadGeo.index.count : threadGeo.attributes.position.count;
  const threadMat = new THREE.MeshPhysicalMaterial({
    color: '#d6246e',
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    emissive: '#5a0729',
    emissiveIntensity: 0.45
  });
  const threadMesh = new THREE.Mesh(threadGeo, threadMat);
  threadMesh.castShadow = true;
  world.add(threadMesh);

  /* Travelling Hero Glossy Sphere (literally the pen/spool tip drawing the thread!) */
  const ballMat = new THREE.MeshPhysicalMaterial({
    color: '#d6246e',
    roughness: 0.06,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    sheen: 0.4,
    sheenColor: new THREE.Color('#ff8bbd'),
    emissive: '#4d0622',
    emissiveIntensity: 0.48
  });
  const heroBall = new THREE.Mesh(new THREE.SphereGeometry(0.26, 64, 64), ballMat);
  heroBall.castShadow = true;
  world.add(heroBall);

  /* Luminous travelling liquid pulse riding continuously down the finished thread */
  const pulseMat = new THREE.MeshBasicMaterial({ color: '#ffb8d6', transparent: true, opacity: 0 });
  const pulseBead = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), pulseMat);
  world.add(pulseBead);

  /* ==================================================================
     B. TACTILE LAYERED ARCHITECTURE (Pastry-Layers style! Nothing vanishes)
     Each physical slab glides & settles right on top of the woven loom!
     ================================================================== */
  const stackGroup = new THREE.Group();
  world.add(stackGroup);

  const layerSpecs = [
    // Layer 0: Matte-onyx precision base foundation
    { w: 2.52, h: 0.10, d: 2.60, y: 0.05, x: 0, z: 0, col: '#161619', r: 0.34, m: 0.55, start: 0.21, tex: null },
    // Layer 1: Brushed silver perimeter chassis
    { w: 2.38, h: 0.06, d: 2.46, y: 0.13, x: 0, z: 0, col: '#c8c8d0', r: 0.22, m: 0.88, start: 0.24, tex: null },
    // Layer 2: Mist white header bar tile
    { w: 2.18, h: 0.07, d: 0.48, y: 0.20, x: 0, z: -0.84, col: '#f5f5f7', r: 0.22, m: 0.04, start: 0.27, tex: 'header' },
    // Layer 3: Hero editorial panel
    { w: 2.18, h: 0.08, d: 0.96, y: 0.21, x: 0, z: -0.02, col: '#ffffff', r: 0.18, m: 0.04, start: 0.30, tex: 'hero' },
    // Layer 4: Left bottom card (Mist)
    { w: 1.04, h: 0.07, d: 0.72, y: 0.20, x: -0.57, z: 0.92, col: '#f5f5f7', r: 0.22, m: 0.04, start: 0.33, tex: 'light' },
    // Layer 5: Right bottom card (Onyx Signature!)
    { w: 1.04, h: 0.07, d: 0.72, y: 0.20, x: 0.57, z: 0.92, col: '#18181b', r: 0.24, m: 0.35, start: 0.35, tex: 'dark' },
    // Layer 6: Companion mobile slab sliding alongside!
    { w: 0.78, h: 0.09, d: 1.54, y: 0.05, x: -1.96, z: 0.24, col: '#d4d4dc', r: 0.20, m: 0.82, start: 0.37, tex: null },
    // Layer 7: Phone luminous glass screen on top of mobile slab
    { w: 0.68, h: 0.03, d: 1.42, y: 0.11, x: -1.96, z: 0.24, col: '#f5f5f7', r: 0.12, m: 0.06, start: 0.39, tex: 'hero' },
    // Layer 8: Molten glossy magenta seal button poured onto the hero card!
    { w: 0.58, h: 0.06, d: 0.22, y: 0.28, x: -0.54, z: 0.18, col: '#d6246e', r: 0.08, m: 0.14, start: 0.34, tex: null }
  ];

  const layers = layerSpecs.map((s) => {
    let mat;
    if (s.tex) {
      mat = [
        new THREE.MeshStandardMaterial({ color: s.col, roughness: s.r, metalness: s.m }),
        new THREE.MeshStandardMaterial({ color: s.col, roughness: s.r, metalness: s.m }),
        new THREE.MeshStandardMaterial({ map: makeTileTexture(s.tex), roughness: 0.28, metalness: 0.04 }),
        new THREE.MeshStandardMaterial({ color: s.col, roughness: s.r, metalness: s.m }),
        new THREE.MeshStandardMaterial({ color: s.col, roughness: s.r, metalness: s.m }),
        new THREE.MeshStandardMaterial({ color: s.col, roughness: s.r, metalness: s.m })
      ];
    } else {
      mat = new THREE.MeshPhysicalMaterial({
        color: s.col,
        roughness: s.r,
        metalness: s.m,
        clearcoat: s.col === '#d6246e' ? 1.0 : 0.45,
        clearcoatRoughness: 0.06,
        emissive: s.col === '#d6246e' ? '#4a0620' : '#000000',
        emissiveIntensity: 0.45
      });
    }
    const geo = s.tex ? new THREE.BoxGeometry(s.w, s.h, s.d) : new RoundedBoxGeometry(s.w, s.h, s.d, 3, 0.025);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.set(s.x, s.y + 3.0, s.z);
    mesh.scale.setScalar(0.001);
    stackGroup.add(mesh);
    return { mesh, spec: s };
  });

  /* ==================================================================
     C. FIVE MACHINED EYELETS / RINGS (threaded sequentially by the same filament!)
     Placed at exact curve knots: indices 10..14
     ================================================================== */
  const eyeletPts = [
    threadControlPts[10],
    threadControlPts[11],
    threadControlPts[12],
    threadControlPts[13],
    threadControlPts[14]
  ];
  const eyeletFracs = [0.57, 0.625, 0.675, 0.725, 0.78];

  const eyelets = eyeletPts.map((pt, i) => {
    const g = new THREE.Group();
    g.position.copy(pt);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#52525a',
      roughness: 0.20,
      metalness: 0.90,
      emissive: '#000000',
      emissiveIntensity: 0
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 20, 48), ringMat);
    ring.rotation.y = Math.PI * 0.5;
    ring.castShadow = true;
    g.add(ring);

    // Pedestal pin grounding each eyelet cleanly onto the obsidian studio floor
    const pinMat = new THREE.MeshStandardMaterial({ color: '#1c1c20', roughness: 0.35, metalness: 0.75 });
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.038, pt.y - 0.20, 16), pinMat);
    pin.position.y = -(pt.y - 0.20) / 2 - 0.20;
    g.add(pin);

    g.scale.setScalar(0.001);
    world.add(g);
    return { g, ringMat, pt, trigFrac: eyeletFracs[i] };
  });

  /* ==================================================================
     D. THE "KNITWEAR" PULL-BACK REVEAL — GIANT ROUND FULL STOP + WORDMARK
     At scroll 0.84 -> 1.00, the camera pulls way back revealing the
     ENTIRE crafted sculpture literally sits inside the round magenta dot
     at the end of the monumental "anndeavour." wordmark!
     ================================================================== */
  const revealRingMat = new THREE.MeshBasicMaterial({
    color: '#e8407f',
    transparent: true,
    opacity: 0,
    fog: false
  });
  const revealDisc = new THREE.Mesh(new THREE.RingGeometry(4.85, 5.18, 128), revealRingMat);
  revealDisc.rotation.x = -Math.PI / 2;
  revealDisc.position.set(1.2, 0.015, 0.0);
  scene.add(revealDisc);

  // Subtle magenta translucent fill inside the giant dot so the whole story glows as "."
  const revealFillMat = new THREE.MeshBasicMaterial({
    color: '#d6246e',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false
  });
  const revealFill = new THREE.Mesh(new THREE.CircleGeometry(4.85, 128), revealFillMat);
  revealFill.rotation.x = -Math.PI / 2;
  revealFill.position.set(1.2, 0.012, 0.0);
  scene.add(revealFill);

  // Monumental crisp white "anndeavour" wordmark unaffected by atmospheric fog!
  const wmMat = new THREE.MeshBasicMaterial({
    map: makeRevealWordmarkTexture(),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false
  });
  const wmPlane = new THREE.Mesh(new THREE.PlaneGeometry(34, 6.4), wmMat);
  wmPlane.rotation.x = -Math.PI / 2;
  wmPlane.position.set(-20.8, 0.02, 0.15);
  scene.add(wmPlane);

  /* --- Pointer parallax --- */
  let ptrX = 0, ptrY = 0, curPtrX = 0, curPtrY = 0;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ptrX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    ptrY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  let viewW = 1440, viewH = 900;
  function resize(w, h) {
    viewW = w; viewH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  const camTarget = new THREE.Vector3();
  const tmpVec = new THREE.Vector3();

  /* ------------------------------------------------------------------
     3. Continuous Frame Update — ZERO cuts, ONE continuous thread!
     ------------------------------------------------------------------ */
  function update(p, elapsed) {
    curPtrX = lerp(curPtrX, ptrX, 0.05);
    curPtrY = lerp(curPtrY, ptrY, 0.05);
    const portrait = viewH > viewW;
    const distMul = portrait ? 1.48 : 1.0;

    // --------------------------------------------------------------
    // 1. CONTINUOUS SINGLE-SHOT CAMERA CHOREOGRAPHY
    // --------------------------------------------------------------
    let cx = -1.65, cy = 2.75, cz = 5.8;
    let tx = -2.25, ty = 0.08, tz = 0.45;

    // Act 1 (0.10 -> 0.27): Glides right alongside the rolling ball drawing the silk curve
    const c1 = easeInOut(seg(p, 0.10, 0.26));
    cx = lerp(cx, -0.5, c1);
    cy = lerp(cy, 3.6, c1);
    cz = lerp(cz, 6.0, c1);
    tx = lerp(tx, -0.2, c1);
    tz = lerp(tz, 0.1, c1);

    // Act 2 (0.26 -> 0.50): Drops into dramatic macro 3/4 isometric view as layers stack!
    const c2 = easeInOut(seg(p, 0.26, 0.44));
    cx = lerp(cx, -2.6, c2);
    cy = lerp(cy, 3.1, c2);
    cz = lerp(cz, 5.2, c2);
    tx = lerp(tx, -0.35, c2);
    ty = lerp(ty, 0.25, c2);
    tz = lerp(tz, 0.12, c2);

    // Act 3 (0.50 -> 0.78): Pans gracefully rightward following the thread through 5 eyelets!
    const c3 = easeInOut(seg(p, 0.50, 0.76));
    cx = lerp(cx, 3.6, c3);
    cy = lerp(cy, 2.35, c3);
    cz = lerp(cz, 5.9, c3);
    tx = lerp(tx, 3.35, c3);
    ty = lerp(ty, 0.42, c3);
    tz = lerp(tz, -0.05, c3);

    // Act 4 (0.76 -> 0.89): THE "KNITWEAR" PULL-BACK — locks square & upright over monumental "anndeavour."!
    const c4 = easeInOut(seg(p, 0.76, 0.89));
    cx = lerp(cx, -14.8, c4);
    cy = lerp(cy, 49.0, c4);
    cz = lerp(cz, 18.0, c4);
    tx = lerp(tx, -14.8, c4);
    ty = lerp(ty, 0.0, c4);
    tz = lerp(tz, 0.0, c4);

    camera.position.set(cx + curPtrX * (0.45 * (1 - c4 * 0.7)), cy - curPtrY * (0.22 * (1 - c4 * 0.7)), cz * distMul);
    camTarget.set(tx, ty, tz);
    camera.lookAt(camTarget);

    // --------------------------------------------------------------
    // 2. CONTINUOUS THREAD DRAWING & HERO BALL (never disappears!)
    // --------------------------------------------------------------
    const drawProgress = clamp((p - 0.04) / 0.80, 0, 1);
    const drawSmooth = easeInOut(drawProgress);
    threadGeo.setDrawRange(0, Math.floor(totalIdx * drawSmooth));
    threadMesh.visible = drawProgress > 0.002;

    // Hero ball literally rides the exact leading tip of the thread!
    if (p < 0.08 && refs && refs.introDot && refs.filmStage) {
      // Smooth opening handoff from the exact flat SVG full stop
      const dr = refs.introDot.getBoundingClientRect();
      const sr = refs.filmStage.getBoundingClientRect();
      const ndcX = ((dr.left + dr.width * 0.5 - sr.left) / Math.max(1, sr.width)) * 2 - 1;
      const ndcY = -((dr.top + dr.height * 0.5 - sr.top) / Math.max(1, sr.height)) * 2 + 1;
      tmpVec.set(ndcX, ndcY, 0.5).unproject(camera);
      const dir = tmpVec.sub(camera.position).normalize();
      const tHit = (0.26 - camera.position.y) / dir.y;
      const startW = camera.position.clone().add(dir.multiplyScalar(Math.max(1.5, Math.min(tHit, 10))));
      const ft = easeInOut(seg(p, 0.012, 0.068));
      const p0 = masterCurve.getPoint(0);
      heroBall.position.set(lerp(startW.x, p0.x, ft), lerp(startW.y, p0.y + 0.24, ft) + Math.sin(ft * Math.PI) * 0.45, lerp(startW.z, p0.z, ft));
      heroBall.scale.setScalar(lerp(0.45, 1.0, ft));
      heroBall.visible = p > 0.012;
    } else {
      const tip = masterCurve.getPoint(clamp(drawSmooth, 0, 1));
      heroBall.position.set(tip.x, tip.y + 0.24, tip.z);
      // Roll rotation along path
      heroBall.rotation.z = -drawSmooth * 22;
      heroBall.scale.setScalar(lerp(1.0, 0.85, c4));
      heroBall.visible = true;
    }

    // Active molten pulse bead racing smoothly along the already-drawn thread!
    if (drawSmooth > 0.12) {
      const pt = ((elapsed * 0.22) % 1) * drawSmooth;
      const pp = masterCurve.getPoint(pt);
      pulseBead.position.copy(pp);
      pulseMat.opacity = Math.sin(((elapsed * 0.22) % 1) * Math.PI) * 0.92;
    } else {
      pulseMat.opacity = 0;
    }

    // --------------------------------------------------------------
    // 3. TACTILE LAYERED INTERFACE STACK (stays visible forever!)
    // --------------------------------------------------------------
    layers.forEach(({ mesh, spec }) => {
      const lt = seg(p, spec.start, spec.start + 0.085);
      if (lt <= 0.001) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const drop = easeOutBack(lt);
      mesh.position.set(spec.x, lerp(spec.y + 2.2, spec.y, drop), spec.z);
      mesh.scale.setScalar(lerp(0.88, 1.0, easeOut(lt)));
    });

    // --------------------------------------------------------------
    // 4. FIVE MACHINED EYELETS (pop up ahead of thread, glow magenta when threaded!)
    // --------------------------------------------------------------
    eyelets.forEach((ey, i) => {
      const rise = easeOutBack(seg(p, 0.44 + i * 0.02, 0.52 + i * 0.02));
      ey.g.visible = rise > 0.005;
      ey.g.scale.setScalar(Math.max(0.001, rise));

      // Ignites luminous magenta the exact moment the thread passes through!
      const lit = seg(drawSmooth, ey.trigFrac - 0.03, ey.trigFrac + 0.02);
      ey.ringMat.color.set(lit > 0.2 ? '#e8407f' : '#636366');
      ey.ringMat.emissive.set('#d6246e');
      ey.ringMat.emissiveIntensity = lit * 1.15;
    });

    // --------------------------------------------------------------
    // 5. "KNITWEAR" PULL-BACK REVEAL — ENTIRE WORLD = THE "." OF ANNDEAVOUR.
    // --------------------------------------------------------------
    const rev = easeInOut(seg(p, 0.77, 0.90));
    revealRingMat.opacity = rev * 0.94;
    revealFillMat.opacity = rev * 0.08;
    wmMat.opacity = easeOut(seg(p, 0.80, 0.90));

    // Gentle pool light follows hero ball during close acts, centers on dot at reveal
    pool.position.set(lerp(heroBall.position.x * 0.55, 1.2, rev), 0.004, lerp(heroBall.position.z * 0.4, 0, rev));
    pool.scale.setScalar(lerp(0.9, 1.85, rev));
    poolMat.opacity = lerp(0.18, 0.42, rev);
    magGlowLight.position.set(lerp(heroBall.position.x, 1.2, rev), lerp(1.6, 5.5, rev), lerp(heroBall.position.z + 0.5, 1.5, rev));
    magGlowLight.intensity = lerp(14, 42, rev);

    renderer.render(scene, camera);
  }

  return { resize, update };
}
