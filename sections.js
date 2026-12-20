// Below-the-hero sections.
// Line the lower jellyfish up with the hero's copy of it. jellyfish-body.webp starts at
// Figma y 700, and the hero starts at the top of the page, so the image's top sits at
// 700 minus the distance from the page top to this block.
{
  const deep = document.querySelector('.deep');
  const START = 700;

  function align() {
    const top = deep.getBoundingClientRect().top + scrollY;
    deep.style.setProperty('--jelly-top', `${Math.round(START - top)}px`);
  }

  align();
  addEventListener('resize', align);
  addEventListener('load', align);          // web fonts can change the hero's height
  document.fonts?.ready.then(align);
}
