// Product timelines (Guardia, Armor, Vector): each product's 4 points form a timeline.
// A thin line under the current point's title fills over a few seconds, then the next point starts;
// a click on a point jumps to it, and the video or image on the right follows the current point.
// It runs only while its product is on screen. Hovering over the points or keyboard focus holds it
// still, and with reduced motion on it never moves by itself, so it changes only when clicked.

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.timeline').forEach(tl => {
    const product = tl.closest('.product');
    const inner = tl.closest('.product-inner');
    const steps = [...tl.querySelectorAll('.step')];
    const btns = steps.map(s => s.querySelector('.step-btn'));
    const items = btns.map(b => document.getElementById(b.getAttribute('aria-controls')));
    const interval = +tl.dataset.interval || 6000;
    let active = 0, progress = 0, paused = reduced.matches, held = false, inView = false, last = 0, raf = 0;

    function show(i) {
      active = (i + steps.length) % steps.length;
      progress = 0;
      steps.forEach((s, k) => {
        s.classList.toggle('is-active', k === active);
        if (k === active) btns[k].setAttribute('aria-current', 'step'); else btns[k].removeAttribute('aria-current');
        s.style.setProperty('--p', 0);
        if (items[k]) {
          items[k].hidden = k !== active;
          const v = items[k].querySelector('video');
          if (v) { if (k === active) { v.currentTime = 0; v.play?.().catch(() => {}); } else v.pause?.(); }
        }
      });
    }

    function setPaused(p) { paused = p; kick(); }

    // on screen: in the viewport and, in the 3D version, faded in
    const onScreen = () => inView && (!inner || +getComputedStyle(inner).opacity > 0.9);

    function tick(now) {
      raf = 0;
      const dt = Math.min(100, now - last); last = now;
      const run = !paused && !held && onScreen();
      if (run) {
        progress += dt / interval;
        if (progress >= 1) show(active + 1);
        steps[active].style.setProperty('--p', progress.toFixed(4));
      }
      if (inView) raf = requestAnimationFrame(tick);
    }
    function kick() { if (!raf && inView) { last = performance.now(); raf = requestAnimationFrame(tick); } }

    btns.forEach((b, i) => b.addEventListener('click', () => { show(i); kick(); }));
    const list = tl.querySelector('.timeline-steps');
    list.addEventListener('pointerenter', () => { held = true; });
    list.addEventListener('pointerleave', () => { held = false; });
    tl.addEventListener('focusin', () => { held = true; });
    tl.addEventListener('focusout', () => { held = false; });

    new IntersectionObserver(es => { inView = es.some(e => e.isIntersecting); kick(); }).observe(product);
    reduced.addEventListener?.('change', () => setPaused(reduced.matches));

    setPaused(paused);
    show(0);
  });
})();
