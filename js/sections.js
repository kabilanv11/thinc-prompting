// Section behaviours: Factorial panels, the 1983 telex (Miscommunication),
// the atelier drawing + darkroom prints (Developer), the acquisition card (Bourgeoisie),
// and the exploded materials view.

import { toast } from './toast.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function onceVisible(el, cb, threshold = 0.35) {
  if (!el) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          cb();
          io.disconnect();
        }
      }
    },
    { threshold }
  );
  io.observe(el);
}

// ---------------------------------------------------------------- Factorial

const PANEL_TONES = [
  '#3A0914', '#5A1224', '#7E2238', '#A3445C', '#C9798C',
  '#E9B4C0', '#D9DCE3', '#9AA3CC', '#5866C2', '#26338F',
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const FACT = [1];
for (let i = 1; i <= 10; i++) FACT[i] = FACT[i - 1] * i;

// Lexicographic rank of a permutation (Lehmer code), 0-based.
export function permutationRank(perm) {
  const n = perm.length;
  let rank = 0;
  const used = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    let smaller = 0;
    for (let j = 0; j < perm[i]; j++) if (!used[j]) smaller++;
    rank += smaller * FACT[n - 1 - i];
    used[perm[i]] = true;
  }
  return rank;
}

function shuffled(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function initFactorial() {
  const panelsEl = document.querySelector('.panels');
  const unitEl = document.querySelector('[data-unit]');
  const termsEl = document.querySelector('.equation__terms');
  const totalEl = document.querySelector('.equation__total');
  if (!panelsEl) return;

  const panels = PANEL_TONES.map((tone, i) => {
    const d = document.createElement('div');
    d.className = 'panel';
    d.style.setProperty('--tone', tone);
    d.dataset.index = String(i);
    d.innerHTML = `<span>${ROMAN[i]}</span>`;
    return d;
  });

  function layout(order, animate) {
    const first = new Map(panels.map((p) => [p, p.getBoundingClientRect()]));
    order.forEach((idx) => panelsEl.appendChild(panels[idx]));
    const rank = permutationRank(order) + 1;
    unitEl.textContent = `No. ${rank.toLocaleString('en-GB')}`;
    panelsEl.setAttribute(
      'aria-label',
      `Ten lacquer coats in the order ${order.map((i) => ROMAN[i]).join(', ')}. Unit ${rank.toLocaleString('en-GB')} of 3,628,800.`
    );
    if (!animate || reduced()) return;
    panels.forEach((p, k) => {
      const a = first.get(p);
      const b = p.getBoundingClientRect();
      const dx = a.left - b.left;
      if (!dx) return;
      p.animate(
        [
          { transform: `translateX(${dx}px) translateY(0)` },
          { transform: `translateX(${dx / 2}px) translateY(${k % 2 ? -26 : 26}px)`, offset: 0.5 },
          { transform: 'translateX(0) translateY(0)' },
        ],
        { duration: 760, easing: 'cubic-bezier(.7,0,.2,1)', delay: k * 18 }
      );
    });
  }

  layout(shuffled(10), false);
  document.querySelector('[data-action="shuffle"]').addEventListener('click', () => layout(shuffled(10), true));

  // Build 10 × 9 × … × 1 term by term, with the running product.
  const terms = [];
  for (let i = 10; i >= 1; i--) {
    const s = document.createElement('span');
    s.className = 'term';
    s.textContent = String(i);
    termsEl.appendChild(s);
    terms.push(s);
    if (i > 1) {
      const x = document.createElement('span');
      x.className = 'term term--op';
      x.textContent = '×';
      termsEl.appendChild(x);
      terms.push(x);
    }
  }
  totalEl.textContent = '1';
  onceVisible(document.querySelector('.equation'), () => {
    let product = 1;
    let n = 10;
    terms.forEach((t, k) => {
      setTimeout(() => {
        t.classList.add('is-in');
        if (!t.classList.contains('term--op')) {
          product *= n;
          n -= 1;
          totalEl.textContent = product.toLocaleString('en-GB');
          totalEl.classList.remove('is-tick');
          void totalEl.offsetWidth;
          totalEl.classList.add('is-tick');
        }
      }, reduced() ? 0 : k * 120);
    });
  });
}

// ---------------------------------------------------------------- Miscommunication

const TELEX = [
  {
    office: 'Paris, original',
    text: 'TO THE WORKS. THE FINISH MUST BE PALE PLATINUM. ABSOLUTELY NO YELLOW. NOT ONE UNIT. STOP.',
  },
  {
    office: 'Geneva relay',
    text: 'TO THE WORKS. THE FINISH MUST BE PALE, PLATINUM. ABSOLUTELY NO — YELLOW. NOT ONE UNIT. STOP.',
  },
  {
    office: 'Milan relay',
    text: 'TO THE WORK. THE FINISH MUST BE PALE PLATE IN UM. ABSOLUTELY, NO. YELLOW? NOUGHT ONE UNIT STOP',
  },
  {
    office: 'Vienna relay',
    text: 'TWO THE WORKS. FINNISH MUST, BE PALE. PLATE IT. ABSOLUTELY YELLOW. 1 UNIT. NOT 1 STOP',
  },
  {
    office: 'The works, as received',
    text: 'FINISH: YELLOW. ABSOLUTELY. 1983 UNITS. NO STOP.',
  },
];

function initTelex() {
  const range = document.querySelector('[data-telex-range]');
  const msg = document.querySelector('[data-telex-msg]');
  const office = document.querySelector('[data-telex-office]');
  const stamp = document.querySelector('[data-telex-stamp]');
  const after = document.querySelector('[data-telex-after]');
  const paper = document.querySelector('.telex__paper');
  if (!range) return;
  let typing = null;

  function render(gen) {
    const prev = gen > 0 ? TELEX[gen - 1].text.split(' ') : null;
    const words = TELEX[gen].text.split(' ');
    office.textContent = TELEX[gen].office;
    stamp.textContent = `Generation ${gen + 1}`;
    paper.style.setProperty('--gen', gen);
    after.hidden = gen < TELEX.length - 1;

    // type it out, marking words that changed since the previous relay
    msg.innerHTML = '';
    const spans = words.map((w, i) => {
      const s = document.createElement('span');
      s.className = 'telex__word' + (prev && prev[i] !== w ? ' is-garbled' : '');
      s.dataset.text = w;
      msg.appendChild(s);
      msg.appendChild(document.createTextNode(' '));
      return s;
    });
    clearInterval(typing);
    if (reduced()) {
      spans.forEach((s) => (s.textContent = s.dataset.text));
      return;
    }
    let wi = 0;
    let ci = 0;
    typing = setInterval(() => {
      const s = spans[wi];
      if (!s) return clearInterval(typing);
      ci++;
      s.textContent = s.dataset.text.slice(0, ci);
      if (ci >= s.dataset.text.length) {
        wi++;
        ci = 0;
      }
    }, 22);
  }

  range.addEventListener('input', () => render(Number(range.value)));
  onceVisible(paper, () => render(0));
}

// ---------------------------------------------------------------- Developer

function initAtelier() {
  const bp = document.querySelector('.blueprint');
  if (!bp) return;
  const svg = bp.querySelector('svg');
  const outline = svg.querySelector('#bp-outline');
  const pen = bp.querySelector('.pen');
  svg.querySelectorAll('.bp-line, .bp-dim').forEach((p) => p.setAttribute('pathLength', '1'));

  onceVisible(bp, () => {
    bp.classList.add('is-drawing');
    if (reduced()) return;
    const total = outline.getTotalLength();
    const duration = 3200;
    const start = performance.now();
    pen.classList.add('is-moving');
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pt = outline.getPointAtLength(eased * total);
      const ctm = svg.getScreenCTM();
      const host = bp.getBoundingClientRect();
      const x = pt.x * ctm.a + ctm.e - host.left;
      const y = pt.y * ctm.d + ctm.f - host.top;
      pen.style.transform = `translate(${x}px, ${y}px)`;
      if (t < 1) requestAnimationFrame(step);
      else setTimeout(() => pen.classList.remove('is-moving'), 400);
    }
    requestAnimationFrame(step);
  }, 0.4);

  // Darkroom: prints develop when they come into view; hover agitates the tray.
  const prints = document.querySelectorAll('.print');
  onceVisible(document.querySelector('.prints'), () => {
    prints.forEach((p) => p.classList.add('is-developed'));
  }, 0.3);
}

// ---------------------------------------------------------------- Bourgeoisie

function initAcquire() {
  const btn = document.querySelector('[data-action="appointment"]');
  const ack = document.querySelector('[data-ack]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    btn.disabled = true;
    btn.textContent = 'Fitting requested';
    ack.textContent =
      'Request noted. A salon will write to you by post within the season. Please do not call.';
    toast('Fitting requested. The house will be in touch, eventually.');
  });
}

// ---------------------------------------------------------------- Materials

function initExploded() {
  const section = document.querySelector('.materials');
  const stack = document.querySelector('.exploded');
  if (!section || !stack) return;
  const update = () => {
    const r = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.4)));
    stack.style.setProperty('--explode', reduced() ? '0.7' : p.toFixed(3));
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}

export function initSections() {
  initFactorial();
  initTelex();
  initAtelier();
  initAcquire();
  initExploded();
}
