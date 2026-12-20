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

// The jellyfish: place the one page-wide layer so the bell lands just above "The platform"
// and the tentacles stretch up to the top of the page, then run its motions.
// Numbers in the image's own pixels: tentacles start at 51 and meet the bell's rim at 2735,
// and the bell's bottom is at 3003. Styles are in styles.css ("The jellyfish").
{
  const jelly = document.querySelector('.jelly');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const RIM = 2735, TOP = 51, BELL_BOTTOM = 3003, SRC_H = 2706, SRC_W = 767;
  const BEAT = 2800, ARRIVE = .72;          // the light reaches the head at 72% of each beat
  const canvas = jelly && jelly.querySelector('.jt-canvas');
  const ctx = canvas && canvas.getContext('2d');
  const base = new Image(), lit = new Image();
  base.src = 'assets/jelly/tentacles.webp';
  lit.src = 'assets/jelly/tentacles-lit.webp';
  let k = 1, H = SRC_H, rimY = RIM - TOP, dpr = 1, t0 = 0, beat = [], visible = true;

  const place = () => {
    const mark = document.querySelector('.platform .eyebrow');
    if (!jelly || !mark) return;
    const bellBottom = mark.getBoundingClientRect().top + scrollY - 12;
    const dy = bellBottom - BELL_BOTTOM;
    const rim = RIM + dy;
    k = Math.max(.6, (rim - 45) / (RIM - TOP));
    H = SRC_H * k; rimY = (RIM - TOP) * k;
    const s = jelly.style;
    s.setProperty('--dy', `${dy}px`);
    s.setProperty('--k', k.toFixed(4));
    s.setProperty('--t-top', `${rim - rimY}px`);
    s.setProperty('--jelly-h', `${Math.ceil(bellBottom + 60)}px`);
    if (canvas) {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round((SRC_W + 40) * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.cssText = `position:absolute;left:-20px;top:0;width:${SRC_W + 40}px;height:${H}px`;
    }
    startBeat();
    draw(performance.now());
  };

  // The tentacles, drawn in 2px rows, each row shifted sideways a little. The shift is zero at
  // the bell (so the tentacles stay attached) and grows toward the tips. Two slow waves travel
  // up the tentacles all the time; each squeeze of the bell sends one more ripple after them.
  const ROW = 2;
  const shift = (u, t, sinceSqueeze, amp) => {
    const r = Math.min(1, Math.pow(Math.max(u, 0) / rimY, .8) * 1.15);
    let x = amp * 6 * Math.sin(2 * Math.PI * (u / 380 - t / 3.6)) +
            7 * Math.sin(2 * Math.PI * (u / 1150 - t / 10.7) + 1.3);
    const front = sinceSqueeze * 650;             // the squeeze ripple moves up at 650px a second
    const d = (u - front) / 170;
    x += 9 * Math.exp(-d * d) * Math.exp(-sinceSqueeze / 2.2) * Math.sin(2 * Math.PI * (u / 260 - t / 1.4));
    return x * r;
  };
  const band = (y, center, w) => { const d = (y - center) / w; return Math.exp(-d * d); };
  const draw = (now) => {
    if (!ctx || !base.complete || !lit.complete || !base.naturalWidth) return;
    const still = reduce.matches;
    const t = (now - t0) / 1000;
    const phase = ((now - t0) % BEAT + BEAT) % BEAT / BEAT;
    // time since the last squeeze, which comes just after the light arrives
    const sinceSqueeze = ((phase - ARRIVE - .02 + 1) % 1) * BEAT / 1000;
    const amp = 1 + .5 * Math.sin(2 * Math.PI * t / 9.7);
    // the lead band's middle reaches the rim at ARRIVE, the second band follows 300px behind
    const lead = -250 + (rimY + 250) * (phase / ARRIVE);
    const trail = lead - 300;
    // rows are whole device pixels, so they meet exactly with no gaps or overlaps
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const rowsDev = ROW * Math.ceil(dpr);
    const srcRow = rowsDev / (dpr * k);
    for (let yd = 0; yd < canvas.height; yd += rowsDev) {
      const y = yd / dpr;
      const dx = still ? 0 : shift(rimY - y, t, sinceSqueeze, amp) * dpr;
      const sy = y / k;
      const x = 20 * dpr + dx, w = SRC_W * dpr;
      ctx.globalAlpha = .85;
      ctx.drawImage(base, 0, sy, SRC_W, srcRow, x, yd, w, rowsDev);
      if (!still) {
        const a = Math.max(band(y, lead, 80), .7 * band(y, trail, 70));
        if (a > .02) {
          ctx.globalAlpha = a;
          ctx.drawImage(lit, 0, sy, SRC_W, srcRow, x, yd, w, rowsDev);
        }
      }
    }
    ctx.globalAlpha = 1;
    jelly.classList.add('live');
  };
  let last = 0;
  const loop = (now) => {
    if (!reduce.matches && visible && now - last > 30) { last = now; draw(now); }
    if (!reduce.matches) requestAnimationFrame(loop);
  };
  if ('IntersectionObserver' in window && canvas) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  }

  // The head glows twice and the bell gives a small squeeze as the light arrives,
  // on the same clock as the canvas.
  const startBeat = () => {
    beat.forEach((a) => a.cancel()); beat = [];
    if (!jelly || reduce.matches) return;
    const glow = jelly.querySelector('.jelly-head-glow');
    const bell = jelly.querySelector('.jelly-bell');
    const opts = { duration: BEAT, iterations: Infinity };
    beat.push(glow.animate([
      { opacity: .1, offset: 0 }, { opacity: .1, offset: .67 }, { opacity: .85, offset: .74 },
      { opacity: .35, offset: .79 }, { opacity: .7, offset: .84 }, { opacity: .1, offset: 1 }
    ], { ...opts, easing: 'ease-out' }));
    beat.push(bell.animate([
      { transform: 'none', offset: 0 }, { transform: 'none', offset: .72 },
      { transform: 'scale(.955, 1.02)', offset: .8, easing: 'cubic-bezier(.3,0,.4,1)' },
      { transform: 'none', offset: 1 }
    ], opts));
    beat.forEach((a) => { a.startTime = t0; });
  };

  const setSwim = () => {
    document.documentElement.classList.toggle('swim', !reduce.matches);
    t0 = document.timeline.currentTime || performance.now();
    place();
    if (!reduce.matches) requestAnimationFrame(loop);
  };
  base.decode?.().catch(() => {}).finally?.(() => draw(performance.now()));
  lit.decode?.().catch(() => {});
  requestAnimationFrame(setSwim);
  reduce.addEventListener('change', setSwim);
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(place, 150); });
  addEventListener('load', place);
  document.fonts?.ready.then(place);
}
