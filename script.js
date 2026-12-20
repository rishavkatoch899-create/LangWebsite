// Mobile menu toggle. The nav dropdowns (Product, Solutions, Resources) have no menus yet.
{
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('nav-menu');

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    menu.classList.toggle('open', !open);
  });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) toggle.click();
  });
}

// Falling AI tool icons in the hero, in the style of a slow snowfall.
// To add a tool, put its image in assets/ and add it to ICONS.
{
  // [image, size in px]. The images are 1x exports, so icons never draw bigger than this.
  const ICONS = [
    ['assets/icon-copilot.png', 66],
    ['assets/icon-1.png', 66],
    ['assets/icon-deepseek.png', 54],
    ['assets/icon-2.png', 42],
    ['assets/icon-3.png', 33],
  ];
  const COLUMNS = 18;           // one falling icon per column across the 1440px canvas
  const CANVAS = 1440;
  const SPEED = [13, 20];       // seconds for one fall (lower = faster)
  const SCALE = [0.75, 1];      // each icon draws at 75-100% of its size

  const hero = document.querySelector('.hero');
  const rain = document.querySelector('.rain');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (min, max) => min + Math.random() * (max - min);

  function start() {
    rain.innerHTML = '';
    if (reduce.matches) { hero.classList.remove('raining'); return; }

    const col = CANVAS / COLUMNS;
    for (let i = 0; i < COLUMNS; i++) {
      const img = new Image();
      const [src, base] = ICONS[(i * 2) % ICONS.length];   // spread the tools so neighbours differ
      img.src = src;
      img.alt = '';
      const dur = rand(...SPEED);
      const size = Math.round(base * rand(...SCALE));
      img.style.cssText = [
        `--x:${(i * col + rand(0, col - size)).toFixed(0)}px`,
        `--size:${size}px`,
        `--dur:${dur.toFixed(1)}s`,
        `--delay:-${rand(0, dur).toFixed(1)}s`,   // negative delay: icons are mid-fall on load
        `--r0:${rand(-25, 25).toFixed(0)}deg`,
        `--r1:${rand(-25, 25).toFixed(0)}deg`,
        `--drift:${rand(-30, 30).toFixed(0)}px`,
      ].join(';');
      rain.appendChild(img);
    }
    hero.classList.add('raining');
  }

  start();
  reduce.addEventListener('change', start);
}

// The jellyfish: one WebGL shader draws the whole artwork as a single piece, so the tentacles
// never break. Every motion is one smooth warp of that image: the tentacles sway, the frilly
// arms drift, the bell breathes, a soft violet light flows down every tentacle and reaches the
// head together (after a small squeeze), and the head glows once, gently. The layer runs down
// the page behind the sections; the bell lands just above "The platform" and the tentacles
// stretch up to the top of the page. Styles are in styles.css ("The jellyfish").
// Art: assets/jelly-gl (made from the jellyfish artwork, 1535 x 6139 at 2x).
{
  const jelly = document.querySelector('.jelly');
  const canvas = jelly && jelly.querySelector('.jelly-gl');
  const still = jelly && jelly.querySelector('.jelly-still');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fixedT = new URLSearchParams(location.search).has('t') ? parseFloat(new URLSearchParams(location.search).get('t')) : null;
  // the artwork at its own size on the 1440px page: 767.5 x 3069.5, left edge at 288.5
  const IMG_W = 767.5, IMG_H = 3069.5, IMG_X = 288.5;
  const TIP = 51, RIM = 2732, BELL_BOTTOM = 3003;      // in the artwork's own css pixels
  const PAD = 110;                                     // room for the sway on each side
  const gl = canvas && canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
  let ready = false, rimY = RIM, k = 1, H = 3100, dpr = 1, running = false;
  const t0 = performance.now();

  const fallback = () => { if (jelly) jelly.classList.add('no-gl'); };
  if (!jelly) {} else if (!gl) fallback(); else {
  const VS = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

  const FS = `#version 300 es
  precision highp float;
  uniform sampler2D uImg, uGlowS, uGlowL, uGlowT;
  uniform vec2 uRes;      // canvas size, device px
  uniform float uDpr, uScroll, uT, uMotion;
  uniform vec4 uBox;      // the artwork's box in canvas css px (x, y, w, h), unstretched
  uniform vec2 uStretch;  // canvas y of the bell's rim, and how much the tentacles above it stretch
  uniform vec2 uBundle[96]; // tentacle bundle centre and half-width by height (uv)
  out vec4 o;

  const float TAU = 6.2831853;
  // Landmarks in image uv (y = 0 at the top)
  const float TOP = 0.023, RIM = 0.890, BELLC = 0.935, BELLX = 0.495;
  const float CYCLE = 8.0;     // seconds per heartbeat cycle (slow, calm pulse)
  const float ARRIVE = 0.60;   // part of the cycle when every light reaches the head
  const float START_SPREAD = 0.30; // tentacles set off up to this much of the cycle apart

  float gauss(float x, float w){ return exp(-(x*x)/(w*w)); }
  float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
  float vnoise(float x){                     // smooth 1D noise, no kinks
    float i = floor(x), f = fract(x);
    float u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(hash(i), hash(i + 1.0), u);
  }
  vec2 bundleAt(float y){
    float f = clamp(y, 0.0, 1.0) * 95.0;
    int i = int(floor(f)); int j = min(i + 1, 95);
    return mix(uBundle[i], uBundle[j], fract(f));
  }
  // Bell squeezes in just before the light arrives, then relaxes with a soft give.
  float squeeze(float ph){
    return smoothstep(ARRIVE - 0.12, ARRIVE - 0.005, ph) * (1.0 - smoothstep(ARRIVE - 0.005, ARRIVE + 0.12, ph));
  }
  float giveBack(float ph){
    return smoothstep(ARRIVE, ARRIVE + 0.11, ph) * (1.0 - smoothstep(ARRIVE + 0.11, ARRIVE + 0.32, ph));
  }
  // One glow on the head as the lights enter: rises softly, fades slowly.
  float headGlow(float ph){
    float u = max(ph - ARRIVE, 0.0) / 0.055;
    return u * u * exp(2.0 * (1.0 - u));
  }

  // Displacement in css px for a point in image uv.
  vec2 warp(vec2 uv, float t, float bt, float sq, float gb){
    vec2 d = vec2(0.0);
    float W = uBox.z, H = uBox.w;
    // Tentacles: sway grows from the rim to the tips; waves run from the bell outwards.
    float s = clamp((RIM - uv.y) / (RIM - TOP), 0.0, 1.0);
    float A = 0.046 * W * pow(s, 1.35);
    float w1 = sin(TAU * t / 4.1 - s * 6.5 + uv.x * 2.6);
    float w2 = sin(TAU * t / 11.3 - s * 2.9 + 1.7);
    float w3 = sin(TAU * t / 6.7 - s * 12.0 + uv.x * 7.0 + 0.6);
    d.x += A * (0.55 * w1 + 0.45 * w2 + 0.16 * w3);
    // tips gently lengthen and draw back
    d.y += 0.010 * W * s * sin(TAU * t / 8.3 + 0.9);
    // a little pull towards the head on each heartbeat, travelling up
    d.y += 0.005 * W * s * bt;

    // Frilly arms: their own slow sway, strongest at their upper ends.
    float arms = smoothstep(0.60, 0.72, uv.y) * (1.0 - smoothstep(0.87, 0.905, uv.y));
    float reach = clamp((RIM - uv.y) / 0.23, 0.0, 1.0);
    d.x += arms * reach * 0.016 * W * sin(TAU * t / 6.6 + uv.y * 26.0);
    d.x += arms * reach * 0.006 * W * sin(TAU * t / 3.3 + uv.y * 55.0 + uv.x * 9.0);

    // Bell: slow breath, and a small squeeze on the heartbeat.
    float breath = sin(TAU * t / 7.4);
    float sx = 0.016 * breath - 0.042 * sq + 0.012 * gb;
    float sy = -0.010 * breath + 0.028 * sq - 0.008 * gb;
    float bw = smoothstep(0.78, 0.90, uv.y);
    d.x += bw * (uv.x - BELLX) * W * sx;
    d.y += bw * (uv.y - BELLC) * H * sy;

    return d;
  }

  void main(){
    vec2 css = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
    vec2 page = css + vec2(0.0, uScroll);
    // below the rim the artwork is drawn at its own size; above it the tentacles stretch
    // so their tips reach the top of the page
    float rimImg = RIM * uBox.w;
    float imgY = page.y < uStretch.x ? rimImg - (uStretch.x - page.y) / uStretch.y
                                      : rimImg + (page.y - uStretch.x);
    vec2 uv = vec2((page.x - uBox.x) / uBox.z, imgY / uBox.w);
    if (uv.x < -0.15 || uv.x > 1.15 || uv.y < -0.02 || uv.y > 1.03) { o = vec4(0.0); return; }

    float t = uT * uMotion;
    float ph = fract(uT / CYCLE);
    float hg = headGlow(ph) * uMotion;
    float sq = squeeze(ph) * uMotion, gb = giveBack(ph) * uMotion;
    float bt = hg * 0.6;
    vec2 src = uv - warp(uv, t, bt, sq, gb) / uBox.zw;

    vec4 base = texture(uImg, src);          // premultiplied
    vec3 gs = texture(uGlowS, src).rgb;
    vec3 gl = texture(uGlowL, src).rgb;
    vec3 gt = texture(uGlowT, src).rgb;      // soft halo of the tentacles only

    vec3 col = base.rgb;

    float lum = dot(base.rgb, vec3(0.3, 0.5, 0.2));
    float tentZone = 1.0 - smoothstep(0.84, 0.90, src.y);

    // Steady soft glow along every tentacle.
    float steady = 0.92 + 0.08 * sin(TAU * uT / 7.0) * uMotion;
    float thin = 1.0 - 0.85 * smoothstep(0.18, 0.55, lum);   // glow the strands, not the wide arms
    // Every strand the same soft violet: even out the strands' own brightness
    float strand = tentZone * thin;
    vec3 straight = base.rgb / max(base.a, 1e-3);
    vec3 evenCol = straight / max(max(straight.r, max(straight.g, straight.b)), 1e-3) * 0.68;
    evenCol = mix(evenCol, vec3(0.62, 0.55, 1.0) * 0.8, 0.35);
    col = mix(col, evenCol * base.a, strand);
    // the halo around every strand, violet like the live site
    vec3 violet = vec3(0.56, 0.44, 1.0);
    col += steady * violet * gt.r * 0.72;                // more violet glow on the strands

    // One pulse per cycle. Each tentacle sets off from the top at its own moment;
    // later starters travel faster, so every light reaches the head together.
    float s = clamp((RIM - src.y) / (RIM - TOP), -0.4, 1.0);
    vec2 bd = bundleAt(src.y);
    float rel = (src.x - bd.x) / bd.y;                    // steady place in the bundle
    float start = START_SPREAD * vnoise(rel * 2.4 + 4.3);
    float k = clamp((ph - start) / (ARRIVE - start), 0.0, 1.0);
    float pos = 1.0 - k * k * (1.6 - 0.6 * k);            // sets off gently, flows in steadily
    float dd = s - pos;
    float band = exp(-(dd * dd) / (dd < 0.0 ? 0.0011 : 0.0085));   // soft head, longer tail
    band *= smoothstep(0.0, 0.14, k) * (1.0 - smoothstep(0.95, 1.0, k));
    band *= 0.8 + 0.35 * (1.0 - clamp(s, 0.0, 1.0));
    band *= 1.0 - smoothstep(0.86, 0.93, src.y);
    band *= 1.0 - 0.92 * smoothstep(0.16, 0.5, lum);      // the wide arms never wash out
    band *= uMotion;
    vec3 tint = vec3(0.86, 0.80, 1.0);
    col += band * (evenCol * base.a * 0.6 + violet * gt.r * 0.7);   // soft violet, never white

    // Heartbeat on the head.
    float head = smoothstep(0.84, 0.905, src.y);
    head *= 1.0 - 0.5 * smoothstep(0.35, 0.8, lum);
    vec3 warm = vec3(1.0, 0.82, 0.98);
    col += 0.35 * hg * head * (base.rgb * 0.40 + gs * 0.32 + gl * 0.60) * warm;   // gentle
    // a soft halo around the bell
    vec2 hp = (uv - vec2(BELLX, BELLC)) * uBox.zw / uBox.z;
    float halo = exp(-dot(hp * vec2(1.0, 1.6), hp * vec2(1.0, 1.6)) / 0.09);
    col += (0.10 + 0.11 * hg) * halo * vec3(0.38, 0.27, 0.95) * (uMotion > 0.5 ? 1.0 : 0.6);

    // soft shoulder so bright moments keep their colour instead of turning white
    vec3 over = max(col - 0.78, 0.0);
    col = min(col, 0.78) + 0.22 * (1.0 - exp(-over / 0.22));
    // a touch of fixed dither so soft glows never show steps
    col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    o = vec4(max(col, 0.0), base.a);
  }`;

  function compile(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog = null;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.error(e); prog = null; fallback(); }
  if (prog) {
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  const u = { res: U('uRes'), dpr: U('uDpr'), scroll: U('uScroll'), t: U('uT'), motion: U('uMotion'), box: U('uBox'), stretch: U('uStretch') };
  gl.uniform1i(U('uImg'), 0); gl.uniform1i(U('uGlowS'), 1); gl.uniform1i(U('uGlowL'), 2); gl.uniform1i(U('uGlowT'), 3);
  const BUNDLE = [[0.5251, 0.1498], [0.5268, 0.1498], [0.5317, 0.1498], [0.5396, 0.1498], [0.55, 0.1498], [0.5621, 0.1498], [0.575, 0.1498], [0.5879, 0.1498], [0.5992, 0.1498], [0.6073, 0.1498], [0.6103, 0.1498], [0.6075, 0.1498], [0.5986, 0.1498], [0.5852, 0.154], [0.5683, 0.1634], [0.5496, 0.1697], [0.5308, 0.1742], [0.5121, 0.178], [0.4947, 0.1818], [0.4785, 0.1858], [0.4643, 0.1897], [0.4521, 0.193], [0.4412, 0.1948], [0.4315, 0.1947], [0.4228, 0.1927], [0.415, 0.1893], [0.4092, 0.1855], [0.4056, 0.1821], [0.405, 0.1797], [0.4072, 0.1784], [0.4124, 0.1782], [0.4201, 0.1792], [0.4301, 0.1814], [0.4418, 0.1847], [0.4545, 0.1888], [0.4683, 0.1933], [0.4825, 0.1972], [0.4974, 0.2002], [0.5124, 0.2021], [0.5266, 0.203], [0.54, 0.2036], [0.5514, 0.2048], [0.56, 0.2073], [0.5654, 0.2112], [0.5671, 0.2161], [0.5649, 0.2212], [0.5592, 0.226], [0.5507, 0.2301], [0.5398, 0.2337], [0.5273, 0.2366], [0.5131, 0.2388], [0.4981, 0.2401], [0.4829, 0.2402], [0.4682, 0.2392], [0.4551, 0.2379], [0.4442, 0.2368], [0.4365, 0.2367], [0.4329, 0.2374], [0.4337, 0.2386], [0.4394, 0.2395], [0.4495, 0.2394], [0.464, 0.2382], [0.4811, 0.2363], [0.4998, 0.2339], [0.518, 0.2317], [0.5339, 0.2301], [0.5467, 0.2295], [0.5555, 0.2299], [0.5604, 0.231], [0.5613, 0.2322], [0.558, 0.2327], [0.5508, 0.2318], [0.5402, 0.2292], [0.5272, 0.2249], [0.5135, 0.2193], [0.5007, 0.2129], [0.4894, 0.2062], [0.4807, 0.1996], [0.4748, 0.1936], [0.472, 0.1883], [0.473, 0.1844], [0.4781, 0.1823], [0.4875, 0.183], [0.5, 0.1864], [0.5145, 0.1919], [0.5283, 0.1981], [0.5396, 0.2035], [0.5474, 0.2072], [0.5519, 0.2093], [0.5541, 0.2102], [0.5549, 0.2106], [0.5553, 0.2107], [0.5553, 0.2107], [0.5554, 0.2107], [0.5554, 0.2107], [0.5554, 0.2107]];
  gl.uniform2fv(U('uBundle'), new Float32Array(BUNDLE.flat()));

  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const loadTex = (unit, url) => new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      let source = img;
      if (img.height > maxTex) {                 // older phones: shrink to fit
        const c = document.createElement('canvas');
        const f = maxTex / img.height;
        c.width = Math.floor(img.width * f); c.height = maxTex;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        source = c;
      }
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      res();
    };
    img.onerror = rej;
    img.src = url;
  });

  // Place the layer: bell just above "The platform", tentacle tips at the top of the page.
  const place = () => {
    const mark = document.querySelector('.platform .eyebrow');
    if (!mark) return;
    const bellBottom = mark.getBoundingClientRect().top + scrollY - 12;
    rimY = bellBottom - (BELL_BOTTOM - RIM);
    k = Math.max(.6, (rimY - 45) / (RIM - TIP));
    H = Math.ceil(bellBottom + 60);
    jelly.style.setProperty('--jelly-h', `${H}px`);
    const w = IMG_W + 2 * PAD;
    // sharp on high-resolution screens, but kept within a sensible amount of memory
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (w * H)));
    dpr = Math.max(dpr, 1);
    canvas.style.cssText = `left:${IMG_X - PAD}px;top:0;width:${w}px;height:${H}px`;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr);
    if (still) still.style.cssText = `left:${IMG_X}px;top:${bellBottom - BELL_BOTTOM}px;width:${IMG_W}px;height:${IMG_H}px`;
    draw(performance.now(), true);
  };

  // Draws only the part of the canvas that is on screen (plus a margin), so a tall page stays light.
  const draw = (now, whole = false) => {
    if (!ready) return;
    const motion = reduce.matches ? 0 : 1;
    const t = fixedT !== null ? fixedT : (reduce.matches ? 1.2 : (now - t0) / 1000);
    const top = jelly.getBoundingClientRect().top;           // canvas top relative to the screen
    let y0 = 0, y1 = H;
    if (!whole && !reduce.matches) {
      const m = innerHeight;                                  // a screen of margin above and below
      y0 = Math.max(0, -top - m); y1 = Math.min(H, -top + innerHeight + m);
      if (y1 <= y0) return;                                   // jellyfish off screen
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.SCISSOR_TEST);
    const d0 = Math.floor(y0 * dpr), d1 = Math.ceil(y1 * dpr);
    gl.scissor(0, canvas.height - d1, canvas.width, d1 - d0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform1f(u.scroll, 0);
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.motion, motion);
    gl.uniform4f(u.box, PAD, 0, IMG_W, IMG_H);
    gl.uniform2f(u.stretch, rimY, k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now) => { if (!running) return; draw(now); requestAnimationFrame(loop); };
  const setRunning = () => {
    const want = ready && !reduce.matches && fixedT === null && !document.hidden;
    if (want && !running) { running = true; requestAnimationFrame(loop); }
    if (!want) { running = false; draw(performance.now(), true); }
  };

  Promise.all([
    loadTex(0, 'assets/jelly-gl/jelly.webp?v=3'),
    loadTex(1, 'assets/jelly-gl/glow-s.webp?v=3'),
    loadTex(2, 'assets/jelly-gl/glow-l.webp?v=3'),
    loadTex(3, 'assets/jelly-gl/glow-t.webp?v=3'),
  ]).then(() => {
    ready = true;
    place();
    jelly.classList.add('live');
    setRunning();
    let timer;
    addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(place, 150); });
    addEventListener('load', place);
    document.fonts?.ready.then(place);
    reduce.addEventListener('change', setRunning);
    document.addEventListener('visibilitychange', setRunning);
    // draw newly revealed parts straight away when the page jumps (keyboard, links)
    addEventListener('scroll', () => { if (running) draw(performance.now()); }, { passive: true });
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; fallback(); });
  }).catch(fallback);
  if (still) { const s0 = () => { const mark = document.querySelector('.platform .eyebrow'); if (mark && !ready) { const bb = mark.getBoundingClientRect().top + scrollY - 12; jelly.style.setProperty('--jelly-h', `${Math.ceil(bb + 60)}px`); still.style.cssText = `left:${IMG_X}px;top:${bb - BELL_BOTTOM}px;width:${IMG_W}px;height:${IMG_H}px`; } }; s0(); addEventListener('load', s0); }
  }
  }
}
