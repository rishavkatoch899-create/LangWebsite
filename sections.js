// Below-the-hero sections.
// Line the lower jellyfish up with the hero's copy of it. jellyfish-body.webp starts at
// Figma y 700, and the hero starts at the top of the page, so the image's top sits at
// 700 minus the distance from the page top to this block.
{
  const deep = document.querySelector('.deep');
  const START = 700;
  const BELL_BOTTOM = 2080;   // bottom of the bell, in px from the top of jellyfish-body.webp

  function align() {
    const top = deep.getBoundingClientRect().top + scrollY;
    const jellyTop = Math.round(START - top);
    deep.style.setProperty('--jelly-top', `${jellyTop}px`);
    deep.style.setProperty('--deep-min', `${jellyTop + BELL_BOTTOM}px`);
  }

  align();
  addEventListener('resize', align);
  addEventListener('load', align);          // web fonts can change the hero's height
  document.fonts?.ready.then(align);
}
