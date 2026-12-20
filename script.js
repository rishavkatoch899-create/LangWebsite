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

// Jellyfish: copy the tentacle layer into the section below the hero, add the bell and its
// glow there, then start the swimming and the heartbeat together so both halves stay in step.
// Styles and timing are in styles.css ("Jellyfish: glowing tentacles, heartbeat and swimming").
{
  const layer = document.querySelector('.hero .tentacle-layer');
  const stage = document.querySelector('.deep-stage');
  if (layer && stage) {
    const swim = document.createElement('div');
    swim.className = 'jelly-swim';
    const copy = layer.cloneNode(true);
    copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));  // its <use>s still point at the hero's paths
    swim.innerHTML = '<img class="jelly-bell" src="assets/jelly-bell.webp" width="480" height="320" alt=""><div class="jelly-head-glow"></div>';
    swim.prepend(copy);
    stage.appendChild(swim);
  }

  const hero = document.querySelector('.hero');
  const setHeroH = () => hero && hero.style.setProperty('--hero-h', `${hero.offsetHeight}px`);
  setHeroH();
  addEventListener('resize', setHeroH);
  addEventListener('load', setHeroH);
  document.fonts?.ready.then(setHeroH);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const setSwim = () => document.documentElement.classList.toggle('swim', !reduce.matches);
  requestAnimationFrame(setSwim);
  reduce.addEventListener('change', setSwim);
}
