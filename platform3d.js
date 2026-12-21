// The platform section: three 3D shields that turn together like a wheel as you scroll,
// line up one behind the other, and the view flies through them to show Guardia, Armor and Vector.
//
// How it fits together
// - index.html: .wheel holds a sticky .wheel-stage (this canvas), a spacer (.wheel-intro),
//   the three .product panels and an end spacer (.wheel-outro). The panels are ordinary page
//   content that scrolls over the stage, so their text is real, readable and selectable.
// - Scrolling through .wheel drives everything. Scrolling back up plays it in reverse.
// - Without WebGL, or with reduced motion turned on, nothing here runs: the page keeps the
//   plain layout (the flat shields, then the three products), styled in sections.css.
// - three.js is loaded only when the section comes near (assets/wheel/three-wheel.min.js,
//   a bundle of the parts used here, built from assets/wheel/three-entry.js with esbuild).

const wheel = document.querySelector('.wheel');
const canvas = document.querySelector('.wheel-gl');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');

function webglWorks() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

let app = null;          // set once the 3D scene is built
let starting = false;

function wanted() { return wheel && canvas && !motionQuery.matches && webglWorks(); }

function turnOn() {
  document.documentElement.classList.add('wheel-3d');
  if (app) { app.wake(); return; }
  if (starting) return;
  starting = true;
  // load three.js once the section is within about two screens
  const io = new IntersectionObserver(async (entries) => {
    if (!entries.some(e => e.isIntersecting)) return;
    io.disconnect();
    try {
      const T = await import('./assets/wheel/three-wheel.min.js');
      await fontsReady();
      app = build(T);
      if (!document.documentElement.classList.contains('wheel-3d')) app.sleep();
    } catch (err) {
      console.warn('3D wheel off:', err);
      turnOff();
    }
  }, { rootMargin: '200% 0px' });
  io.observe(wheel);
}

function turnOff() {
  document.documentElement.classList.remove('wheel-3d');
  if (app) app.sleep();
  wheel.querySelectorAll('.product-inner').forEach(el => { el.style.opacity = ''; el.style.transform = ''; });
  wheel.querySelectorAll('.product').forEach(el => { el.style.clipPath = ''; el._clip = false; });
}

if (wanted()) turnOn();
motionQuery.addEventListener?.('change', () => (wanted() ? turnOn() : turnOff()));

async function fontsReady() {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('400 24px "Inter Tight"'),
        document.fonts.load('500 16px "Inter Tight"'),
      ]),
      new Promise(r => setTimeout(r, 2500)),
    ]);
  } catch { /* draw with the fallback font */ }
}

// ---------------------------------------------------------------------------------------------
// The shield outline, from assets/shield-top.svg (409 x 466, peak up, rounded point down).
const SHIELD_W = 409, SHIELD_H = 466;
const SHIELD_PATH = 'M213.305 2.43818C210.927 0.848248 208.126 -1.75671e-05 205.256 -1.7818e-05C202.386 -1.80689e-05 199.575 0.848247 197.175 2.43818C141.963 39.4935 79.1461 63.5948 13.4531 72.9272C9.98212 73.4246 6.79867 75.1558 4.48688 77.8031C2.17508 80.4504 0.88992 83.8363 0.867322 87.3394L0.00503255 218.36C-0.740561 331.649 65.8868 414.308 196.956 464.882C200.32 466.184 204.056 466.184 207.438 464.882C339.143 414.308 406.888 331.62 407.633 218.36L408.496 87.3395C408.518 83.832 407.273 80.4426 404.991 77.7946C402.708 75.1467 399.54 73.4183 396.07 72.9272C330.51 63.5906 268.021 39.4895 213.305 2.43818Z';

// The three labels, as in the Figma layout (top, lower right, lower left going round the wheel).
const LABELS = [
  { title: 'Visibility', line: 'Know where AI is being used.', text: 'Understand which AI tools, applications and agents operate within your organisation.' },
  { title: 'Protection', line: 'Prevent exposure at the source', text: 'Identify sensitive information and malicious activity before an unsafe interaction is completed.' },
  { title: 'Governance', line: 'Decide what AI is allowed to do.', text: 'Translate organisational policies into enforceable rules, permissions and security decisions.' },
];

// SVG path (absolute M, L, C, Z only) -> points along the outline, in SVG coordinates.
function outlinePoints(d, step = 3) {
  const nums = d.match(/[MLCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi);
  const pts = [];
  let i = 0, cx = 0, cy = 0, cmd = '';
  const num = () => parseFloat(nums[i++]);
  while (i < nums.length) {
    if (/[MLCZ]/i.test(nums[i])) cmd = nums[i++];
    if (cmd === 'M' || cmd === 'L') {
      const x = num(), y = num();
      if (cmd === 'L') {
        const n = Math.max(1, Math.ceil(Math.hypot(x - cx, y - cy) / step));
        for (let k = 1; k <= n; k++) pts.push([cx + (x - cx) * k / n, cy + (y - cy) * k / n]);
      } else pts.push([x, y]);
      cx = x; cy = y;
    } else if (cmd === 'C') {
      const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x = num(), y = num();
      const len = Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2);
      const n = Math.max(2, Math.ceil(len / step));
      for (let k = 1; k <= n; k++) {
        const t = k / n, u = 1 - t;
        pts.push([
          u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
          u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y,
        ]);
      }
      cx = x; cy = y;
    } else if (cmd === 'Z' || cmd === 'z') {
      // closed
    } else i++;
  }
  // drop points that sit on top of each other (including the closing one)
  const out = [];
  for (const p of pts) {
    const q = out[out.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.5) out.push(p);
  }
  if (Math.hypot(out[0][0] - out.at(-1)[0], out[0][1] - out.at(-1)[1]) < 0.5) out.pop();
  return out;
}

// Move every point of a closed outline inward by t (keeps the shape's corners clean).
function insetPoints(pts, t) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area > 0 ? 1 : -1;  // which side is inside
  let inner = pts.map((p, i) => {
    const a = pts[(i - 2 + pts.length) % pts.length], b = pts[(i + 2) % pts.length];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    // y is down in SVG space: inward normal of a positive-area (clockwise on screen) outline
    return [p[0] - ty * t * sign, p[1] + tx * t * sign];
  });
  // remove points that ended up too close to the outline (little loops at sharp corners)
  inner = inner.filter(q => {
    let m = Infinity;
    for (let k = 0; k < pts.length; k += 2) m = Math.min(m, Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]));
    return m > t * 0.9;
  });
  for (let pass = 0; pass < 2; pass++) {
    inner = inner.map((p, i) => {
      const a = inner[(i - 1 + inner.length) % inner.length], b = inner[(i + 1) % inner.length];
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  }
  return inner;
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp01 = x => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------------------------------------------------------------------------------------------
function build(T) {
  const phone = () => innerWidth < 700;
  const isPhone = phone();
  const DEPTH = 34;          // shield thickness, in Figma pixels
  const RIM = isPhone ? 10 : 9;
  const R = 266;             // wheel radius: shield centre to wheel centre, from the Figma layout
  const D = 700;             // distance between shields once they line up
  const APPROACH = 1.85 * D; // camera distance from the first shield when they line up
  const TEX = isPhone ? 2 : 3;

  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new T.Scene();
  // inside, far shields fade into the dark, which gives depth and keeps text readable over them
  scene.fog = new T.Fog(0x06051a, 1e5, 2e5);
  const camera = new T.PerspectiveCamera(35, 1, 10, 12000);

  // Light for reflections: a dark violet room with a few bright strips, so the shields'
  // bevelled edges catch thin highlights as they turn.
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new T.Scene();
  room.add(new T.Mesh(new T.SphereGeometry(50, 24, 12), new T.MeshBasicMaterial({ color: 0x0b0822, side: T.BackSide })));
  const strip = (color, w, h, x, y, z, ry = 0, rx = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color, side: T.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); room.add(m);
  };
  strip(new T.Color(6, 5.8, 7.5), 30, 3, 0, 26, 10, 0, Math.PI / 2.4);   // soft top light
  strip(new T.Color(2.2, 1.7, 6), 3, 34, -30, 4, 6, Math.PI / 2.2);      // violet from the left
  strip(new T.Color(3.4, 2.4, 5.5), 3, 30, 30, -2, -4, -Math.PI / 2.2);  // lilac from the right
  strip(new T.Color(1.2, 0.9, 3.2), 40, 6, 0, -20, -30);                  // dim violet behind
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();

  scene.add(new T.AmbientLight(0x6a5cff, 0.35));
  const key = new T.DirectionalLight(0xe4dcff, 1.6); key.position.set(-500, 800, 900); scene.add(key);
  const rimLight = new T.DirectionalLight(0x8f7dff, 2.2); rimLight.position.set(700, -300, -600); scene.add(rimLight);
  const sweep = new T.PointLight(0xcab8ff, 2.5, 0, 0); scene.add(sweep);

  // --- shield geometry --------------------------------------------------------------------
  const outline = outlinePoints(SHIELD_PATH);
  const inner = insetPoints(outline, RIM);
  const toV = ([x, y]) => new T.Vector2(x - SHIELD_W / 2, SHIELD_H / 2 - y);   // centre it, y up
  const outerShape = new T.Shape(outline.map(toV));
  outerShape.holes.push(new T.Path(inner.map(toV)));
  const rimGeo = new T.ExtrudeGeometry(outerShape, {
    depth: DEPTH, bevelEnabled: true, bevelThickness: 5, bevelSize: 2.6, bevelSegments: isPhone ? 2 : 4, curveSegments: 1,
  });
  rimGeo.translate(0, 0, -DEPTH / 2);
  rimGeo.computeVertexNormals();

  const faceGeo = new T.ShapeGeometry(new T.Shape(inner.map(toV)));
  {
    const uv = faceGeo.attributes.uv, pos = faceGeo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / SHIELD_W + 0.5, pos.getY(i) / SHIELD_H + 0.5);
  }

  const rimMat = new T.MeshPhysicalMaterial({
    color: 0x7d74c4, metalness: 0.62, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1,
    emissive: 0x1f1752, emissiveIntensity: 0.8, envMapIntensity: 1.2,
  });

  // The face of a shield: the Figma inner violet glow plus its label, drawn on a canvas.
  function faceTexture(label, angle) {
    const c = document.createElement('canvas');
    c.width = SHIELD_W * TEX; c.height = SHIELD_H * TEX;
    const g = c.getContext('2d');
    g.scale(TEX, TEX);
    const path = new Path2D(SHIELD_PATH);
    g.save();
    g.clip(path);
    g.fillStyle = 'rgba(16, 13, 40, 0.55)';
    g.fillRect(0, 0, SHIELD_W, SHIELD_H);
    // inner glow: a big frame with the shield cut out, casting its shadow inward
    g.shadowColor = 'rgba(135, 121, 255, 0.95)';
    g.shadowBlur = 54 * TEX;
    g.shadowOffsetY = 2.7 * TEX;
    const frame = new Path2D();
    frame.rect(-400, -400, SHIELD_W + 800, SHIELD_H + 800);
    frame.addPath(path);
    g.fillStyle = '#000';
    g.fill(frame, 'evenodd');
    g.restore();

    // label, turned so it reads upright when the wheel is at rest
    const font = '"BDO Grotesk", "Inter Tight", Inter, system-ui, sans-serif';
    g.save();
    g.translate(SHIELD_W / 2, SHIELD_H / 2 + 28);
    g.rotate(-angle);
    g.textAlign = 'center';
    g.textBaseline = 'top';
    const wrap = (txt, maxW) => {
      const words = txt.split(' '), lines = [];
      let line = '';
      for (const w of words) {
        const t = line ? line + ' ' + w : w;
        if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
      }
      if (line) lines.push(line);
      return lines;
    };
    const blocks = isPhone
      ? [
        { f: `500 30px ${font}`, c: '#dba9ff', lh: 36, t: label.title, w: 290 },
        { f: `400 34px ${font}`, c: '#ffffff', lh: 40, t: label.line, w: 300 },
      ]
      : [
        { f: `500 16px ${font}`, c: '#dba9ff', lh: 19, t: label.title, w: 290 },
        { f: `400 24px ${font}`, c: '#ffffff', lh: 29, t: label.line, w: 260 },
        { f: `400 16px ${font}`, c: 'rgba(255,255,255,0.82)', lh: 19.5, t: label.text, w: 280 },
      ];
    const gap = isPhone ? 20 : 17;
    const laid = blocks.map(b => { g.font = b.f; return { ...b, lines: wrap(b.t, b.w) }; });
    const total = laid.reduce((s, b) => s + b.lines.length * b.lh, 0) + gap * (laid.length - 1);
    let y = -total / 2;
    for (const b of laid) {
      g.font = b.f; g.fillStyle = b.c;
      for (const ln of b.lines) { g.fillText(ln, 0, y); y += b.lh; }
      y += gap;
    }
    g.restore();
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  // A soft violet halo around each shield's outline.
  const glowTex = (() => {
    const pad = 70, c = document.createElement('canvas');
    c.width = (SHIELD_W + pad * 2) * 2; c.height = (SHIELD_H + pad * 2) * 2;
    const g = c.getContext('2d');
    g.scale(2, 2); g.translate(pad, pad);
    g.shadowColor = 'rgba(120, 100, 255, 1)';
    g.shadowBlur = 60;
    g.strokeStyle = 'rgba(150, 132, 255, 0.55)';
    g.lineWidth = 6;
    g.stroke(new Path2D(SHIELD_PATH));
    g.shadowBlur = 20;
    g.stroke(new Path2D(SHIELD_PATH));
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return { t, w: SHIELD_W + pad * 2, h: SHIELD_H + pad * 2 };
  })();

  // --- the wheel ---------------------------------------------------------------------------
  const tilt = new T.Group();          // turns toward the viewer, around the middle of the shields
  const wheelGroup = new T.Group();    // spins like a wheel
  tilt.add(wheelGroup);
  scene.add(tilt);
  const START_ANGLE = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];   // clockwise from the top
  const SPIN = (-4 * Math.PI) / 3;                                    // how far the wheel turns
  // When the shields line up face-on, perspective makes the far ones shrink unevenly (the outer gap
  // looks twice the inner one). Scale them so the gaps between the outlines look the same
  // from where the camera is when they line up.
  const lineScale = (() => {
    const a = APPROACH, d = [a, a + D, a + 2 * D];
    const look = d.map(x => 1 / x);
    const want = [look[0], (look[0] + look[2]) / 2, look[2]];
    return want.map((w, i) => w / look[i]);
  })();
  const shields = START_ANGLE.map((a, i) => {
    const holder = new T.Group();
    const rim = new T.Mesh(rimGeo, rimMat);
    const faceMat = new T.MeshBasicMaterial({ map: faceTexture(LABELS[i], a), transparent: true, depthWrite: false, toneMapped: false });
    const face = new T.Mesh(faceGeo, faceMat);
    const glowMat = new T.MeshBasicMaterial({ map: glowTex.t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.9, toneMapped: false });
    const glow = new T.Mesh(new T.PlaneGeometry(glowTex.w, glowTex.h), glowMat);
    glow.position.z = -DEPTH / 2 - 4;
    face.renderOrder = 2; glow.renderOrder = 1;
    holder.add(glow, rim, face);
    wheelGroup.add(holder);
    // in-wheel turn at the start and once lined up (all shields then point the same way)
    const endTurn = -SPIN - 2 * Math.PI;           // -2pi/3
    let startTurn = -a;
    while (startTurn - endTurn > Math.PI) startTurn -= 2 * Math.PI;
    while (endTurn - startTurn > Math.PI) startTurn += 2 * Math.PI;
    return { holder, faceMat, glowMat, a, startTurn, endTurn, order: i };
  });

  // Little specks of light along the way in, so flying forward reads as movement.
  const speckCount = isPhone ? 260 : 520;
  const speckPos = new Float32Array(speckCount * 3);
  for (let i = 0; i < speckCount; i++) {
    const r = 140 + Math.random() * 900, th = Math.random() * Math.PI * 2;
    speckPos[i * 3] = Math.cos(th) * r;
    speckPos[i * 3 + 1] = Math.sin(th) * r;
    speckPos[i * 3 + 2] = 900 - Math.random() * (3 * D + 2400);
  }
  const speckGeo = new T.BufferGeometry();
  speckGeo.setAttribute('position', new T.Float32BufferAttribute(speckPos, 3));
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(200,185,255,.6)'); gr.addColorStop(1, 'rgba(120,100,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const speckMat = new T.PointsMaterial({ size: 9, map: dotTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, color: 0xd9ceff, toneMapped: false });
  const specks = new T.Points(speckGeo, speckMat);
  scene.add(specks);

  // The core: a deep violet light at the end of the line of shields (Vector, "the core").
  const coreTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(150,130,255,.75)'); gr.addColorStop(0.25, 'rgba(98,76,255,.42)');
    gr.addColorStop(0.6, 'rgba(70,48,220,.14)'); gr.addColorStop(1, 'rgba(40,20,160,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const coreMat = new T.SpriteMaterial({ fog: false, map: coreTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, toneMapped: false });
  const core = new T.Sprite(coreMat);
  core.position.set(0, 0, -2 * D - 1100);
  core.scale.set(1500, 1500, 1);
  scene.add(core);

  // --- scroll plan ------------------------------------------------------------------------
  const stage = document.querySelector('.wheel-stage');
  const dark = document.querySelector('.wheel-dark');
  const intro = document.querySelector('.wheel-intro');
  const panels = [...wheel.querySelectorAll('.product')];
  const inners = panels.map(p => p.querySelector('.product-inner'));
  let plan = null;
  let startDist = 1600;

  function measure() {
    const vh = stage.clientHeight || innerHeight;
    const vw = stage.clientWidth || innerWidth;
    const top = wheel.getBoundingClientRect().top + scrollY;
    const rel = el => el.getBoundingClientRect().top + scrollY - top;
    // a product counts as 'on screen' when its text block's top is a quarter of the way down
    const centerAt = el => rel(el.querySelector('.product-inner')) - vh * 0.25;
    plan = {
      top, vh,
      end: wheel.offsetHeight - vh,
      lined: rel(intro) + intro.offsetHeight * 0.62,     // wheel has turned and lined up
      at: panels.map(centerAt),                          // each product centred on screen
    };
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone() ? 1.5 : 2));
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    // fit the whole wheel (905 x 857 in Figma) into the screen at the start
    const t = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    const fitH = 857 / (0.84 * 2 * t);
    const fitW = 905 / (0.92 * 2 * t * camera.aspect);
    startDist = Math.max(fitH, fitW);
    needsDraw = true;
  }

  // the camera's distance along the line of shields, by scroll position
  // while a product is on screen, its shield is just ahead of the camera, so its rim frames the text;
  // the camera then flies through that shield on the way to the next product
  // while a product is centred on screen, the camera is just in front of its shield, close enough
  // that the shield's opening covers the whole screen; before that, the product shows only
  // through the opening (see productClip), so it comes out from behind the shield
  const AHEAD = 0.28 * D;
  function cameraZ(s) {
    const p = plan;
    const approach = APPROACH;
    if (s <= p.lined) return lerp(startDist, approach, easeInOut(clamp01(s / p.lined)));
    const knots = [[p.lined, approach], [p.at[0], AHEAD], [p.at[1], -D + AHEAD], [p.at[2], -2 * D + AHEAD], [p.end, -2 * D - 1.15 * D]];
    for (let k = 0; k < knots.length - 1; k++) {
      const [s0, z0] = knots[k], [s1, z1] = knots[k + 1];
      if (s <= s1) {
        const t = clamp01((s - s0) / (s1 - s0));
        return lerp(z0, z1, k === 0 ? t * t * (3 - 2 * t) : t);
      }
    }
    return knots.at(-1)[1];
  }

  // Each product sits behind its shield: until the camera reaches that shield, the product is cut
  // to the shape of the shield's opening as seen on screen, so the shield's rim stays in front of it.
  const innerLocal = inner.map(([x, y]) => [x - SHIELD_W / 2, SHIELD_H / 2 - y]).filter((_, k) => k % 3 === 0);
  const vtmp = new T.Vector3();
  const byOrder = [...shields].sort((a, b) => a.order - b.order);
  function productClip(z) {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight;
    panels.forEach((panel, i) => {
      const sh = byOrder[i];
      const shZ = sh.holder.getWorldPosition(vtmp).z;
      if (z - shZ < 20) { if (panel._clip) { panel.style.clipPath = ''; panel._clip = false; } return; }
      const r = panel.getBoundingClientRect();
      const st = stage.getBoundingClientRect();
      const pts = innerLocal.map(([x, y]) => {
        vtmp.set(x, y, DEPTH / 2).applyMatrix4(sh.holder.matrixWorld).project(camera);
        const sx = st.left + (vtmp.x + 1) / 2 * w, sy = st.top + (1 - vtmp.y) / 2 * h;
        return `${(sx - r.left).toFixed(1)}px ${(sy - r.top).toFixed(1)}px`;
      });
      panel.style.clipPath = `polygon(${pts.join(',')})`;
      panel._clip = true;
    });
  }

  let shown = 0;        // scroll position the picture shows (eases toward the real one)
  let needsDraw = true;
  let running = false;
  let visible = false;
  let last = performance.now();

  function update(s, time) {
    const p = plan;
    const e = clamp01(s / p.lined);
    const turn = easeInOut(e);
    const line = smooth(0.3, 0.92, e);                 // shields gather onto one line
    const deep = smooth(0.26, 0.8, e);                // ...after first moving apart in depth
    const bump = Math.sin(Math.PI * smooth(0, 0.75, e));  // turn toward the viewer and back

    // after lining up, the wheel keeps turning slowly as you fly through
    const after = clamp01((s - p.lined) / Math.max(1, p.end - p.lined));
    tilt.position.z = -D * deep;
    tilt.rotation.set(0.5 * bump, -0.24 * bump, 0);
    wheelGroup.rotation.z = SPIN * turn - after * Math.PI * 0.55;

    for (const sh of shields) {
      const r = R * (1 - line);
      sh.holder.position.set(Math.sin(sh.a) * r, Math.cos(sh.a) * r, -(sh.order - 1) * D * deep);
      sh.holder.rotation.z = lerp(sh.startTurn, sh.endTurn, line);
      const ls = lerp(1, lineScale[sh.order], line);
      sh.holder.scale.set(ls, ls, 1);
      const label = 1 - smooth(0.02, 0.3, e);        // labels fade as the wheel starts to turn
      sh.faceMat.opacity = lerp(0.0, 1, label) * 0.999 + 0.001;
      sh.faceMat.visible = sh.faceMat.opacity > 0.01;
    }

    const z = cameraZ(s);
    const lookY = lerp(69, 0, smooth(0, 0.6, e));
    camera.position.set(0, lookY, z);
    camera.lookAt(0, lookY, z - 1000);
    sweep.position.set(Math.sin(time * 0.0004) * 260 + 180, 240, z - 120);

    // going inside: the background turns dark, specks and the core light come up
    const inside = smooth(1.55 * D, 0.7 * D, z);
    const fade = 1 - smooth(p.end - p.vh * 0.55, p.end - p.vh * 0.05, s);   // let go at the end
    dark.style.opacity = (inside * fade).toFixed(3);
    stage.style.opacity = fade.toFixed(3);
    speckMat.opacity = inside * 0.85;
    scene.fog.near = lerp(20000, 260, inside);
    scene.fog.far = lerp(40000, 1250, inside);
    specks.rotation.z = time * 0.00003;
    coreMat.opacity = smooth(0.1 * D, -1.5 * D, z) * (0.85 + 0.15 * Math.sin(time * 0.0016));
    for (const sh of shields) sh.glowMat.opacity = 0.9 - 0.35 * inside;

    productClip(z);

    // product panels: come up out of the dark as they reach the middle of the screen
    const vh = p.vh;
    inners.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const fin = smooth(vh * 0.92, vh * 0.55, r.top);
      const fout = 1 - smooth(vh * 0.45, vh * 0.08, r.bottom);
      const o = Math.min(fin, fout) * (i === 0 ? smooth(0.55, 0.95, inside) : 1);   // text only once inside
      const sc = r.top > vh * 0.55 ? lerp(0.9, 1, fin) : lerp(1.06, 1, fout);
      el.style.opacity = o.toFixed(3);
      el.style.transform = phone() ? `translateY(${((1 - fin) * 40).toFixed(1)}px)` : `scale(${sc.toFixed(4)})`;
    });
  }

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(64, now - last); last = now;
    if (!plan) measure();
    const target = scrollY - plan.top;
    const k = 1 - Math.exp(-dt / 90);                // smooths out jumpy wheel scrolling
    const before = shown;
    shown += (target - shown) * k;
    if (Math.abs(target - shown) < 0.3) shown = target;
    const s = Math.min(plan.end + plan.vh, Math.max(-plan.vh, shown));
    const insideNow = s > plan.lined * 0.8 && s < plan.end;   // specks and core move on their own here
    if (!needsDraw && before === shown && !insideNow) return;
    needsDraw = false;
    update(s, now);
    renderer.render(scene, camera);
  }

  const io = new IntersectionObserver(entries => {
    visible = entries.some(e => e.isIntersecting);
    if (visible && !running && document.documentElement.classList.contains('wheel-3d')) start();
    if (!visible) running = false;
  }, { rootMargin: '25% 0px' });
  io.observe(wheel);

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    shown = plan ? scrollY - plan.top : 0;
    needsDraw = true;
    requestAnimationFrame(frame);
  }

  const remeasure = () => { measure(); };
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure);
  new ResizeObserver(remeasure).observe(wheel);

  measure();
  shown = scrollY - plan.top;
  update(Math.min(plan.end, Math.max(-plan.vh, shown)), performance.now());
  renderer.render(scene, camera);
  if (visible) start();

  return {
    sleep() { running = false; },
    wake() { measure(); if (visible) start(); },
  };
}
