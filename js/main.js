// Boot: mount devices, hallmarks, the opening sequence and small atmosphere effects.

import { walkman } from './walkman.js';
import { initCustomizer } from './customizer.js';
import { initSections } from './sections.js';

const HALLMARKS = {
  pulchritudinous: { glyph: 'P', def: 'adj. Of breathtaking physical beauty.' },
  bourgeoisie: { glyph: 'B', def: 'n. The comfortable class, and its taste for expensive simplicity.' },
  factorial: { glyph: 'n!', def: 'n. The product of every whole number from 1 to n, written n!' },
  xanthophobia: { glyph: 'X', def: 'n. An irrational fear of the colour yellow.' },
  developer: { glyph: 'D', def: 'n. One who designs and builds a thing. Also the bath that brings a photograph out of blank paper.' },
  miscommunication: { glyph: 'M', def: 'n. A message that arrives meaning something it never said.' },
};

function initHallmarks() {
  document.querySelectorAll('.hallmark').forEach((el) => {
    const word = el.dataset.word;
    const h = HALLMARKS[word];
    if (!h) return;
    el.innerHTML = `
      <span class="hallmark__stamp" aria-hidden="true">${h.glyph}</span>
      <span class="hallmark__word">${word}</span>
      <span class="hallmark__def" role="tooltip">${h.def}</span>`;
    el.setAttribute('aria-label', `${word}: ${h.def}`);
  });
}

function initTilt() {
  const stage = document.querySelector('.hero__stage');
  const hero = document.querySelector('.hero');
  if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
    stage.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
    hero.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
    hero.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
  });
  hero.addEventListener('pointerleave', () => {
    stage.style.setProperty('--rx', '0deg');
    stage.style.setProperty('--ry', '0deg');
  });
}

function initNowPlaying() {
  const hero = document.querySelector('.hero');
  const io = new IntersectionObserver(
    ([e]) => document.documentElement.classList.toggle('is-past-hero', !e.isIntersecting),
    { threshold: 0.15 }
  );
  io.observe(hero);
}

function boot() {
  walkman.mount(document.querySelector('[data-device="player"]'), 'pl', true);
  walkman.mount(document.querySelector('[data-device="preview"]'), 'pv', false);
  walkman.init();
  initHallmarks();
  initCustomizer();
  initSections();
  initTilt();
  initNowPlaying();

  // One orchestrated opening: the device assembles, then the title reveals.
  const go = () => requestAnimationFrame(() => document.documentElement.classList.add('is-loaded'));
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(go);
  } else go();
}

boot();
