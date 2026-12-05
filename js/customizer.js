// Colour commission + Xanthophobia.
// - Safe lacquers apply instantly.
// - Signal Yellow flees the cursor. Catch it (or press Enter on it) and containment fails.
// - ARCHIVE 1983 is sealed. Each containment failure un-redacts more of its name.
// - The custom hue wheel has a withheld band over yellow (hue 40–70). Forcing the knob
//   through it triggers containment failure.
// Yellow (#FFD60A) is only ever painted inside this panic code path.

import { engine } from './audio.js';
import { toast } from './toast.js';

export const LACQUERS = [
  { id: 'oxblood', name: 'Oxblood Urushi', hex: '#5A1224' },
  { id: 'cobalt', name: 'Midnight Cobalt', hex: '#1E2A78' },
  { id: 'quartz', name: 'Rose Quartz', hex: '#D99AAA' },
  { id: 'jade', name: 'Jade Lacquer', hex: '#1D5B4C' },
  { id: 'platinum', name: 'Bare Platinum', hex: '#B9BEC8' },
  { id: 'obsidian', name: 'Obsidian', hex: '#17131C' },
  { id: 'violet', name: 'Ultraviolet Ink', hex: '#46277A' },
];

const PANIC = '#FFD60A';
const FORBIDDEN = [40, 70];
const ARCHIVE_SECRET = 'SIGNAL YELLOW';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const root = document.documentElement;
const state = {
  current: { name: 'Oxblood Urushi', hex: '#5A1224', hue: 345 },
  inContainment: false,
  failures: 0,
  revealed: new Set(),
};

function setShell(hex) {
  root.style.setProperty('--shell', hex);
  // engraving colour on the device: dark on light lacquers, light on dark ones
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  root.style.setProperty('--on-shell', lum > 0.55 ? 'rgba(26, 12, 20, 0.82)' : 'rgba(245, 246, 250, 0.86)');
}

function hslHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return (
    '#' +
    [f(0), f(8), f(4)]
      .map((x) => Math.round(x * 255).toString(16).padStart(2, '0'))
      .join('')
  );
}

const statusEl = () => document.querySelector('[data-status]');

function choose(lacquer, btn) {
  if (state.inContainment) return;
  state.current = { ...state.current, name: lacquer.name, hex: lacquer.hex };
  setShell(lacquer.hex);
  document.querySelectorAll('.swatch[role="radio"]').forEach((b) => b.setAttribute('aria-checked', 'false'));
  if (btn) btn.setAttribute('aria-checked', 'true');
  statusEl().textContent = `Shell: ${lacquer.name}`;
}

// ---------------------------------------------------------------- swatches

function archiveName() {
  return ARCHIVE_SECRET.split('')
    .map((ch, i) => (ch === ' ' ? ' ' : state.revealed.has(i) ? ch : '█'))
    .join('');
}

const archiveComplete = () => state.revealed.size >= ARCHIVE_SECRET.replace(/ /g, '').length;

function buildSwatches() {
  const wrap = document.querySelector('.swatches');
  wrap.innerHTML = '';

  for (const l of LACQUERS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', l.id === 'oxblood' ? 'true' : 'false');
    b.style.setProperty('--c', l.hex);
    b.innerHTML = `<span class="swatch__disc"></span><span class="swatch__name">${l.name}</span>`;
    b.addEventListener('click', () => choose(l, b));
    wrap.appendChild(b);
  }

  // The one that runs away
  const y = document.createElement('button');
  y.type = 'button';
  y.className = 'swatch swatch--flee';
  y.setAttribute('aria-label', 'Signal Yellow. The house advises against it.');
  y.innerHTML = `<span class="swatch__disc"></span><span class="swatch__name">Signal Yellow</span>`;
  wrap.appendChild(y);

  // The sealed archive
  const a = document.createElement('button');
  a.type = 'button';
  a.className = 'swatch swatch--archive';
  a.innerHTML = `<span class="swatch__disc"></span><span class="swatch__name">ARCHIVE 1983 — [<span data-archive>REDACTED</span>]</span>`;
  a.setAttribute('aria-label', 'ARCHIVE 1983, redacted. Sealed.');
  a.addEventListener('click', () => {
    if (archiveComplete()) {
      containment('You opened the archive.');
      return;
    }
    a.classList.remove('is-denied');
    void a.offsetWidth;
    a.classList.add('is-denied');
    toast('ARCHIVE 1983 is sealed. The house does not discuss what happened in 1983.');
  });
  wrap.appendChild(a);

  initFlee(y);
}

function revealArchive() {
  const hidden = ARCHIVE_SECRET.split('')
    .map((c, i) => (c !== ' ' && !state.revealed.has(i) ? i : -1))
    .filter((i) => i >= 0);
  for (let n = 0; n < 4 && hidden.length; n++) {
    const pick = hidden.splice(Math.floor(Math.random() * hidden.length), 1)[0];
    state.revealed.add(pick);
  }
  document.querySelector('[data-archive]').textContent = archiveName();
  const archive = document.querySelector('.swatch--archive');
  archive.classList.add('is-leaking');
  if (archiveComplete()) {
    archive.classList.add('is-unsealed');
    archive.setAttribute('aria-label', `ARCHIVE 1983, ${ARCHIVE_SECRET}. Unsealed.`);
  }
}

// ---------------------------------------------------------------- flee

function initFlee(el) {
  const RADIUS = 150;
  let ox = 0;
  let oy = 0;
  let mx = -9999;
  let my = -9999;
  let touchDodges = 0;
  let warned = false;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX;
    my = e.clientY;
  });
  window.addEventListener('pointerleave', () => {
    mx = -9999;
    my = -9999;
  });

  // Touch: it dodges the first couple of taps
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    if (touchDodges < 2) {
      e.preventDefault();
      touchDodges++;
      teleport();
      el.dataset.dodged = '1';
    }
  });

  el.addEventListener('click', (e) => {
    if (el.dataset.dodged) {
      delete el.dataset.dodged;
      e.preventDefault();
      return;
    }
    containment('You caught Signal Yellow.');
    touchDodges = 0;
  });

  const bounds = () => document.querySelector('.colour').getBoundingClientRect();

  function teleport() {
    const b = bounds();
    const r = el.getBoundingClientRect();
    const homeX = r.left - ox;
    const homeY = r.top - oy;
    // jump to the far side of the section from the cursor
    const targetX = mx < b.left + b.width / 2 ? b.right - r.width - 40 : b.left + 40;
    const targetY = b.top + 80 + Math.random() * Math.max(40, b.height - 220);
    ox = targetX - homeX;
    oy = targetY - homeY;
    el.classList.add('is-blinking');
    setTimeout(() => el.classList.remove('is-blinking'), 260);
  }

  function frame() {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = cx - mx;
    const dy = cy - my;
    const d = Math.hypot(dx, dy) || 1;
    let fear = 0;

    if (!state.inContainment && d < RADIUS) {
      fear = 1 - d / RADIUS;
      const push = fear * (reduced() ? 60 : 24);
      ox += (dx / d) * push;
      oy += (dy / d) * push;

      // stay inside the colour section; if cornered, slip past the cursor
      const b = bounds();
      const nx = r.left + (dx / d) * push;
      const ny = r.top + (dy / d) * push;
      const cornered =
        nx < b.left + 8 || nx + r.width > b.right - 8 || ny < b.top + 8 || ny + r.height > b.bottom - 8;
      if (cornered) teleport();

      if (!warned && fear > 0.5) {
        warned = true;
        toast('Signal Yellow would rather not be chosen.');
      }
    } else if (!state.inContainment) {
      // drift home when nobody is chasing it
      ox *= 0.97;
      oy *= 0.97;
    }

    if (!root.classList.contains('is-straining')) root.style.setProperty('--fear', fear.toFixed(3));
    el.style.setProperty('--fear', fear.toFixed(3));
    el.style.translate = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  el.resetFlee = () => {
    ox = 0;
    oy = 0;
  };
}

// ---------------------------------------------------------------- hue wheel

function initWheel() {
  const wheel = document.querySelector('.wheel');
  const knob = wheel.querySelector('.wheel__knob');
  const readout = wheel.querySelector('.wheel__readout');
  let hue = 345;
  let dragging = false;
  let force = 0;
  let forceTimer = null;
  let keyPushes = 0;

  const inBand = (h) => h >= FORBIDDEN[0] && h <= FORBIDDEN[1];

  function render(displayHue, pressure = 0) {
    knob.style.setProperty('--a', `${displayHue}deg`);
    wheel.style.setProperty('--pressure', pressure.toFixed(3));
    wheel.setAttribute('aria-valuenow', String(Math.round(displayHue)));
  }

  function strain(on) {
    wheel.classList.toggle('is-straining', on);
    root.classList.toggle('is-straining', on);
  }

  function applySafe(h) {
    hue = h;
    const hex = hslHex(h, 52, 32);
    state.current = { name: `custom lacquer at ${Math.round(h)}°`, hex, hue: h };
    setShell(hex);
    readout.textContent = `${Math.round(h)}°`;
    wheel.style.setProperty('--custom', hex);
    document.querySelectorAll('.swatch[role="radio"]').forEach((b) => b.setAttribute('aria-checked', 'false'));
    statusEl().textContent = `Shell: custom lacquer at ${Math.round(h)}°`;
    render(h);
  }

  function angleFrom(e) {
    const r = wheel.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    return ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360;
  }

  function onMove(e) {
    if (!dragging || state.inContainment) return;
    const raw = angleFrom(e);
    if (!inBand(raw)) {
      force = 0;
      strain(false);
      applySafe(raw);
      return;
    }
    // inside the withheld band: resist and build pressure
    const fromEdge = hue <= FORBIDDEN[0] + 1 || hue > 300 ? FORBIDDEN[0] : FORBIDDEN[1];
    const half = (FORBIDDEN[1] - FORBIDDEN[0]) / 2;
    const depth = Math.min(1, Math.abs(raw - fromEdge) / half);
    const shown = fromEdge + (raw - fromEdge) * 0.25;
    force = Math.min(1, force + 0.015 + depth * 0.06);
    strain(true);
    root.style.setProperty('--fear', (0.3 + force * 0.7).toFixed(3));
    render(shown, force);
    if (force >= 1 || depth >= 1) {
      dragging = false;
      strain(false);
      containment('You forced the wheel into the withheld band.').then(() => render(hue));
    }
  }

  wheel.addEventListener('pointerdown', (e) => {
    if (state.inContainment) return;
    dragging = true;
    wheel.setPointerCapture(e.pointerId);
    onMove(e);
  });
  wheel.addEventListener('pointermove', onMove);
  const end = () => {
    dragging = false;
    force = 0;
    strain(false);
    root.style.setProperty('--fear', '0');
    render(hue);
  };
  wheel.addEventListener('pointerup', end);
  wheel.addEventListener('pointercancel', end);

  wheel.addEventListener('keydown', (e) => {
    if (state.inContainment) return;
    const step = e.shiftKey ? 15 : 5;
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = (hue + step) % 360;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = (hue - step + 360) % 360;
    if (next === null) return;
    e.preventDefault();
    if (inBand(next)) {
      keyPushes++;
      strain(true);
      render(hue, keyPushes / 3);
      clearTimeout(forceTimer);
      forceTimer = setTimeout(() => {
        keyPushes = 0;
        strain(false);
        render(hue);
      }, 1400);
      if (keyPushes === 1) toast('That part of the wheel is withheld. Keep pushing at your own risk.');
      if (keyPushes >= 3) {
        keyPushes = 0;
        strain(false);
        containment('You pushed the wheel into the withheld band.');
      }
      return;
    }
    keyPushes = 0;
    applySafe(next);
  });

  render(hue);
}

// ---------------------------------------------------------------- containment

const SCRAMBLE = '█▓▒░#%&@$§¶*+=?/\\<>';

function scramble(el, finalText, ms = 1500) {
  const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / ms);
    el.textContent = finalText
      .split('')
      .map((ch, i) => (ch === ' ' || i / finalText.length < p ? ch : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]))
      .join('');
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

export function containment(reason) {
  if (state.inContainment) return Promise.resolve();
  state.inContainment = true;
  state.failures += 1;
  const safe = { ...state.current };
  const overlay = document.querySelector('.containment');
  const title = overlay.querySelector('.containment__title');
  const lastFocus = document.activeElement;

  setShell(PANIC); // the only moment the shell is ever yellow
  root.classList.add('is-containment');
  root.style.setProperty('--fear', '1');
  overlay.hidden = false;
  overlay.querySelector('.containment__body').textContent =
    `${reason} A forbidden lacquer reached the shell and the deck is eating the tape. Restoring a safe colour.`;
  overlay.setAttribute('tabindex', '-1');
  overlay.focus({ preventScroll: true });
  scramble(title, 'Containment failure');

  const duration = 3.6;
  const chewing = engine.chew(duration - 0.3);

  return new Promise((resolve) => {
    setTimeout(async () => {
      await chewing;
      setShell(safe.hex);
      root.classList.remove('is-containment');
      root.style.setProperty('--fear', '0');
      overlay.hidden = true;
      state.inContainment = false;
      const flee = document.querySelector('.swatch--flee');
      if (flee && flee.resetFlee) flee.resetFlee();
      revealArchive();
      toast(
        archiveComplete()
          ? 'Contained. The archive seal has failed completely.'
          : state.failures === 1
            ? `Contained. Shell restored to ${safe.name}. Something in the archive came loose.`
            : `Contained again (${state.failures} times now). The archive is leaking.`
      );
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      resolve();
    }, duration * 1000);
  });
}

export function initCustomizer() {
  setShell(state.current.hex);
  buildSwatches();
  initWheel();
}
