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
  const tent = jelly && jelly.querySelector('.jelly-tentacles');
  const fx = jelly && jelly.querySelector('.jelly-fx');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const RIM = 2735, TOP = 51, BELL_BOTTOM = 3003, BEAT = 2800;
  let tentH = 2706, rampEnd = 2684;

  const place = () => {
    const mark = document.querySelector('.platform .eyebrow');
    if (!jelly || !mark) return;
    const bellBottom = mark.getBoundingClientRect().top + scrollY - 12;
    const dy = bellBottom - BELL_BOTTOM;
    const rim = RIM + dy;
    const k = Math.max(.6, (rim - 45) / (RIM - TOP));
    const top = rim - (RIM - TOP) * k;
    tentH = 2706 * k; rampEnd = (RIM - TOP) * k;
    const s = jelly.style;
    s.setProperty('--dy', `${dy}px`);
    s.setProperty('--k', k.toFixed(4));
    s.setProperty('--t-top', `${top}px`);
    s.setProperty('--jelly-h', `${Math.ceil(bellBottom + 60)}px`);
    buildRipple();
    startBeat();
  };

  // Ripple: an SVG displacement filter. Two waves of different length travel up the tentacles
  // away from the bell, averaged, then faded to nothing at the bell so the tentacles stay attached.
  const wave = (len, h) => {
    let stops = '';
    for (let i = 0; i <= 16; i++) {
      const r = Math.round(127.5 + 127.5 * Math.sin(i / 16 * Math.PI * 2));
      stops += `<stop offset="${i / 16}" stop-color="rgb(${r},128,128)"/>`;
    }
    return 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="${h}" preserveAspectRatio="none">` +
      `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${len}" spreadMethod="repeat">${stops}</linearGradient>` +
      `<rect width="10" height="${h}" fill="url(#g)"/></svg>`);
  };
  const ramp = (h, end) => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="${h}" preserveAspectRatio="none">` +
    `<linearGradient id="r" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${end}">` +
    `<stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#bbb"/><stop offset="1" stop-color="#000"/></linearGradient>` +
    `<rect width="10" height="${h}" fill="url(#r)"/></svg>`);
  const buildRipple = () => {
    if (!fx || reduce.matches) { if (tent) tent.style.filter = ''; return; }
    const W = 827, H = Math.ceil(tentH + 20), A = 380, B = 1150;
    const img = (id, href, h) => `<feImage result="${id}" href="${href}" x="0" y="0" width="${W}" height="${h}" preserveAspectRatio="none"/>`;
    fx.innerHTML =
      `<filter id="jelly-ripple" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="-30" y="-10" width="${W}" height="${H}" color-interpolation-filters="sRGB">` +
      img('w1i', wave(A, H + A), H + A) +
      `<feOffset in="w1i" result="w1" dy="0"><animate attributeName="dy" from="0" to="-${A}" dur="3.6s" repeatCount="indefinite"/></feOffset>` +
      img('w2i', wave(B, H + B), H + B) +
      `<feOffset in="w2i" result="w2" dy="0"><animate attributeName="dy" from="0" to="-${B}" dur="10.7s" repeatCount="indefinite"/></feOffset>` +
      `<feComposite in="w1" in2="w2" operator="arithmetic" k2=".5" k3=".5" result="w"/>` +
      img('rp', ramp(H, rampEnd), H) +
      `<feComposite in="w" in2="rp" operator="arithmetic" k1="1" k3="-.5" k4=".5" result="map"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="22" xChannelSelector="R" yChannelSelector="G">` +
      `<animate attributeName="scale" values="16;30;20;16" dur="9.7s" repeatCount="indefinite"/></feDisplacementMap>` +
      `</filter>`;
    tent.style.filter = 'url(#jelly-ripple)';
  };

  // Light and heartbeat: the bands reach the bell at 72% of each beat; the head glows twice
  // and the bell gives a small squeeze as they arrive. All share one start time.
  let beat = [];
  const startBeat = () => {
    beat.forEach((a) => a.cancel()); beat = [];
    if (!jelly || reduce.matches) return;
    const lit = jelly.querySelector('.jt-lit');
    const glow = jelly.querySelector('.jelly-head-glow');
    const bell = jelly.querySelector('.jelly-bell');
    const opts = { duration: BEAT, iterations: Infinity };
    const p = (y) => ({ maskPosition: `0 ${y}px`, webkitMaskPosition: `0 ${y}px` });
    const arrive = tentH - 22 - 470;   // the lead band's middle at the rim
    beat.push(lit.animate([
      { ...p(-700), offset: 0 }, { ...p(arrive), offset: .72 }, { ...p(tentH + 60), offset: 1 }
    ], { ...opts, easing: 'linear' }));
    beat.push(glow.animate([
      { opacity: .12, offset: 0 }, { opacity: .12, offset: .66 }, { opacity: .95, offset: .73 },
      { opacity: .4, offset: .78 }, { opacity: .8, offset: .83 }, { opacity: .12, offset: 1 }
    ], { ...opts, easing: 'ease-out' }));
    beat.push(bell.animate([
      { transform: 'none', offset: 0 }, { transform: 'none', offset: .71 },
      { transform: 'scale(.955, 1.02)', offset: .79, easing: 'cubic-bezier(.3,0,.4,1)' },
      { transform: 'none', offset: 1 }
    ], opts));
    const t = document.timeline.currentTime;
    beat.forEach((a) => { a.startTime = t; });
  };

  const setSwim = () => {
    document.documentElement.classList.toggle('swim', !reduce.matches);
    place();
  };
  requestAnimationFrame(setSwim);
  reduce.addEventListener('change', setSwim);
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(place, 150); });
  addEventListener('load', place);
  document.fonts?.ready.then(place);
}
