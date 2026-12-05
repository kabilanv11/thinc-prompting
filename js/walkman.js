// The device: an original cassette-player design drawn in SVG, wired to the tape engine.
// Two instances exist: the playable hero unit and the preview in the colour section.
// Both read the shell colour from the CSS variable --shell on :root.

import { engine } from './audio.js';
import { songDuration } from './songs.js';
import { toast } from './toast.js';

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

const REEL_L = { cx: 150, cy: 190 };
const REEL_R = { cx: 230, cy: 190 };
const PACK_MIN = 17;
const PACK_MAX = 44;

function hubTeeth(cx, cy) {
  let s = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * 8.5;
    const y = cy + Math.sin(a) * 8.5;
    s += `<rect x="${x - 1.6}" y="${y - 3}" width="3.2" height="6" rx="1" transform="rotate(${(i * 60) + 90} ${x} ${y})" />`;
  }
  return s;
}

function grille() {
  let s = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 15; c++) {
      s += `<circle cx="${82 + c * 15 + (r % 2) * 7.5}" cy="${492 + r * 12}" r="2.4" />`;
    }
  }
  return s;
}

export function deviceSVG(p, { interactive }) {
  const keyAttrs = (action, label) =>
    interactive
      ? `class="key" data-key="${action}" role="button" tabindex="0" aria-label="${label}"`
      : `class="key" data-key="${action}" aria-hidden="true"`;

  return `
<svg class="device__svg" viewBox="0 0 380 570" ${interactive ? 'role="group" aria-label="Le Promeneur cassette player. Use the keys on top to play, stop, rewind and fast forward."' : 'aria-hidden="true"'}>
  <defs>
    <linearGradient id="${p}-metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7F8FB"/>
      <stop offset=".22" stop-color="#B8BDC8"/>
      <stop offset=".48" stop-color="#ECEEF2"/>
      <stop offset=".74" stop-color="#8E94A2"/>
      <stop offset="1" stop-color="#DDE0E7"/>
    </linearGradient>
    <linearGradient id="${p}-key" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset=".6" stop-color="#C7CBD4"/>
      <stop offset="1" stop-color="#868C99"/>
    </linearGradient>
    <linearGradient id="${p}-gloss" x1="0" y1="0" x2=".35" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".42"/>
      <stop offset=".28" stop-color="#fff" stop-opacity=".06"/>
      <stop offset=".55" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".38"/>
    </linearGradient>
    <radialGradient id="${p}-sapphire" cx=".3" cy=".2" r="1">
      <stop offset="0" stop-color="#2E3A78"/>
      <stop offset=".55" stop-color="#141633"/>
      <stop offset="1" stop-color="#07070F"/>
    </radialGradient>
    <pattern id="${p}-brush" width="4" height="380" patternUnits="userSpaceOnUse">
      <rect width="1" height="380" fill="#fff" opacity=".07"/>
    </pattern>
    <clipPath id="${p}-win"><rect x="60" y="86" width="260" height="184" rx="13"/></clipPath>
  </defs>

  <!-- Transport keys -->
  <g class="keys">
    <g ${keyAttrs('prev', 'Rewind')}>
      <rect x="66" y="6" width="56" height="44" rx="7" fill="url(#${p}-key)"/>
      <path d="M100 20 l-9 7 9 7z M90 20 l-9 7 9 7z" class="key__icon"/>
    </g>
    <g ${keyAttrs('play', 'Play or pause')}>
      <rect x="128" y="6" width="68" height="44" rx="7" fill="url(#${p}-key)"/>
      <path d="M155 19 l14 8 -14 8z" class="key__icon"/>
    </g>
    <g ${keyAttrs('next', 'Fast forward')}>
      <rect x="202" y="6" width="56" height="44" rx="7" fill="url(#${p}-key)"/>
      <path d="M222 20 l9 7 -9 7z M232 20 l9 7 -9 7z" class="key__icon"/>
    </g>
    <g ${keyAttrs('stop', 'Stop')}>
      <rect x="264" y="6" width="50" height="44" rx="7" fill="url(#${p}-key)"/>
      <rect x="282" y="21" width="13" height="13" rx="1.5" class="key__icon"/>
    </g>
  </g>

  <!-- Body -->
  <g class="body">
    <rect class="frame" x="14" y="34" width="352" height="526" rx="36" fill="url(#${p}-metal)"/>
    <rect x="14" y="34" width="352" height="526" rx="36" fill="url(#${p}-brush)"/>
    <rect class="shell" x="26" y="46" width="328" height="502" rx="28"/>
    <rect class="shell__gloss" x="26" y="46" width="328" height="502" rx="28" fill="url(#${p}-gloss)"/>
    <rect x="27.5" y="47.5" width="325" height="499" rx="27" fill="none" stroke="#fff" stroke-opacity=".18"/>

    <!-- Ten coats: nine house tones and the shell colour, in this unit's order -->
    <g class="coatband">
      ${Array.from({ length: 10 }, (_, i) => `<rect class="coat" data-coat="${i}" x="60" y="56" width="26" height="12" rx="1.5" style="fill: var(--coat-${i}); transform: translateX(${i * 26}px)"/>`).join('')}
      <rect x="60" y="56" width="260" height="12" rx="2" fill="none" stroke="#fff" stroke-opacity=".25"/>
    </g>

    <!-- Door with sapphire window -->
    <g class="door">
      <rect x="50" y="76" width="280" height="204" rx="19" fill="url(#${p}-metal)"/>
      <rect x="60" y="86" width="260" height="184" rx="13" fill="url(#${p}-sapphire)"/>
      <g clip-path="url(#${p}-win)">
        <g class="cassette">
          <rect x="72" y="98" width="236" height="160" rx="9" class="cassette__shell"/>
          <rect x="72" y="98" width="236" height="160" rx="9" fill="none" stroke="#fff" stroke-opacity=".14"/>
          <rect x="86" y="108" width="208" height="36" rx="3" class="cassette__label"/>
          <rect x="86" y="108" width="208" height="5" class="cassette__stripe"/>
          <text x="96" y="133" class="cassette__title">Velvet Commute</text>
          <text x="284" y="133" class="cassette__side" text-anchor="end">A</text>
          <rect x="108" y="160" width="164" height="62" rx="31" class="cassette__well"/>
          <circle class="pack pack--l" cx="${REEL_L.cx}" cy="${REEL_L.cy}" r="${PACK_MAX}"/>
          <circle class="pack pack--r" cx="${REEL_R.cx}" cy="${REEL_R.cy}" r="${PACK_MIN}"/>
          <g class="hub hub--l">
            <circle cx="${REEL_L.cx}" cy="${REEL_L.cy}" r="13" class="hub__ring"/>
            <circle cx="${REEL_L.cx}" cy="${REEL_L.cy}" r="7" class="hub__hole"/>
            <g class="hub__teeth">${hubTeeth(REEL_L.cx, REEL_L.cy)}</g>
          </g>
          <g class="hub hub--r">
            <circle cx="${REEL_R.cx}" cy="${REEL_R.cy}" r="13" class="hub__ring"/>
            <circle cx="${REEL_R.cx}" cy="${REEL_R.cy}" r="7" class="hub__hole"/>
            <g class="hub__teeth">${hubTeeth(REEL_R.cx, REEL_R.cy)}</g>
          </g>
          <path class="cassette__tape" d="M106 246 H274"/>
          <circle cx="98" cy="244" r="5" class="cassette__guide"/>
          <circle cx="282" cy="244" r="5" class="cassette__guide"/>
        </g>
      </g>
      <path d="M68 92 L170 92 L104 266 L64 266 Z" fill="#fff" opacity=".07"/>
      <path d="M186 92 L206 92 L140 266 L120 266 Z" fill="#fff" opacity=".05"/>
    </g>

    <!-- Wordmark -->
    <text x="190" y="324" text-anchor="middle" class="dev-wordmark">Ferrite</text>
    <text x="190" y="344" text-anchor="middle" class="dev-model">Le Promeneur No. 1</text>

    <!-- Level meter -->
    <g class="vu" transform="translate(58 368)">
      <rect width="150" height="96" rx="12" class="vu__face"/>
      <path d="M22 76 A 56 56 0 0 1 128 76" class="vu__arc"/>
      <path d="M102 34 A 56 56 0 0 1 128 76" class="vu__arc vu__arc--hot"/>
      <g class="vu__ticks">
        ${Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI + (i / 10) * Math.PI;
          const x1 = 75 + Math.cos(a) * 52;
          const y1 = 82 + Math.sin(a) * 52;
          const x2 = 75 + Math.cos(a) * (i % 5 === 0 ? 42 : 46);
          const y2 = 82 + Math.sin(a) * (i % 5 === 0 ? 42 : 46);
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        }).join('')}
      </g>
      <line class="vu__needle" x1="75" y1="84" x2="75" y2="30"/>
      <circle cx="75" cy="84" r="5" class="vu__pivot"/>
    </g>

    <!-- Status -->
    <g class="status" transform="translate(232 372)">
      <circle cx="8" cy="10" r="5" class="led led--play"/>
      <text x="22" y="14" class="status__label">Play</text>
      <circle cx="8" cy="34" r="5" class="led led--side"/>
      <text x="22" y="38" class="status__label status__side">Side A</text>
      <text x="0" y="76" class="status__counter">000</text>
    </g>

    <g class="grille">${grille()}</g>

    <!-- Tape that spills out during containment failure -->
    <path class="spill" d="M150 250 C 140 300, 200 310, 170 360 S 110 420, 160 460 S 260 470, 230 540 S 160 600, 200 640" />
  </g>

  <!-- Volume buttons (miscommunication: + turns it down, − turns it up) -->
  <g ${keyAttrs('vol-up', 'Volume up').replace('class="key"', 'class="key key--side"')}>
    <rect x="356" y="250" width="18" height="44" rx="6" fill="url(#${p}-key)"/>
    <path d="M361 272 h8 M365 268 v8" class="key__glyph"/>
  </g>
  <g ${keyAttrs('vol-down', 'Volume down').replace('class="key"', 'class="key key--side"')}>
    <rect x="356" y="300" width="18" height="44" rx="6" fill="url(#${p}-key)"/>
    <path d="M361 322 h8" class="key__glyph"/>
  </g>

  <!-- Volume wheel on the right edge -->
  <g class="volume" ${interactive ? 'role="slider" tabindex="0" aria-label="Volume" aria-valuemin="0" aria-valuemax="100" aria-valuenow="70"' : 'aria-hidden="true"'}>
    <rect x="352" y="372" width="22" height="120" rx="9" fill="url(#${p}-metal)"/>
    <g class="volume__ridges">
      ${Array.from({ length: 20 }, (_, i) => `<line x1="355" x2="371" y1="${376 + i * 6}" y2="${376 + i * 6}"/>`).join('')}
    </g>
  </g>

  <!-- Headphone socket -->
  <circle cx="338" cy="34" r="7" fill="url(#${p}-metal)"/>
  <circle cx="338" cy="34" r="3.2" fill="#0c0a10"/>
</svg>`;
}

class DeviceView {
  constructor(mount, prefix, interactive) {
    this.root = mount;
    mount.classList.add('device');
    mount.innerHTML = deviceSVG(prefix, { interactive });
    const q = (s) => mount.querySelector(s);
    this.packL = q('.pack--l');
    this.packR = q('.pack--r');
    this.hubL = q('.hub--l');
    this.hubR = q('.hub--r');
    this.needle = q('.vu__needle');
    this.title = q('.cassette__title');
    this.side = q('.cassette__side');
    this.statusSide = q('.status__side');
    this.counter = q('.status__counter');
    this.ridges = q('.volume__ridges');
    this.volume = q('.volume');
  }
}

export class Walkman {
  constructor() {
    this.views = [];
    this.angleL = 0;
    this.angleR = 0;
    this.seekBoost = 0;
    this.level = 0;
    this.last = performance.now();
    this.counter = 0;
  }

  mount(el, prefix, interactive) {
    const view = new DeviceView(el, prefix, interactive);
    this.views.push(view);
    if (interactive) this._wire(view);
    this._renderTrack();
    return view;
  }

  init() {
    engine.addEventListener('state', () => this._renderState());
    engine.addEventListener('track', () => this._renderTrack());
    engine.addEventListener('seek', () => {
      this.seekBoost = 1;
    });
    engine.addEventListener('volume', (e) => this._renderVolume(e.detail.volume));
    engine.addEventListener('chew', (e) => {
      document.documentElement.classList.toggle('is-chewing', e.detail.chewing);
    });

    document.querySelectorAll('[data-action="toggle"]').forEach((b) =>
      b.addEventListener('click', () => engine.toggle())
    );

    document.addEventListener('coats', (e) => this._renderCoats(e.detail.order));
    this.lyricEl = document.querySelector('.lyrics__line');
    this.notesEl = document.querySelector('.notes');
    this.lastLine = null;
    this.noteClock = 0;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._buildJCard();
    this._renderVolume(engine.volume);
    requestAnimationFrame((t) => this._frame(t));
  }

  _press(view, key) {
    const el = view.root.querySelector(`[data-key="${key}"]`);
    if (el) {
      el.classList.remove('is-pressed');
      void el.getBoundingClientRect();
      el.classList.add('is-pressed');
      setTimeout(() => el.classList.remove('is-pressed'), 180);
    }
    // Wired in 1983 by the man who handled the telex: every control does its opposite.
    if (key === 'play') engine.stop();
    if (key === 'stop') engine.play();
    if (key === 'next') engine.prev();
    if (key === 'prev') engine.next();
    if (key === 'vol-up') engine.setVolume(engine.volume - 0.1);
    if (key === 'vol-down') engine.setVolume(engine.volume + 0.1);
    if (!this.warned) {
      this.warned = true;
      toast('Wired in 1983 by the same gentleman who handled the telex. The house regrets nothing.', 5200);
    }
  }

  _wire(view) {
    view.root.querySelectorAll('.key').forEach((k) => {
      k.addEventListener('click', () => this._press(view, k.dataset.key));
      k.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this._press(view, k.dataset.key);
        }
      });
    });

    // Volume wheel: drag, scroll or arrow keys
    const vol = view.volume;
    let dragY = null;
    vol.addEventListener('pointerdown', (e) => {
      dragY = e.clientY;
      vol.setPointerCapture(e.pointerId);
    });
    vol.addEventListener('pointermove', (e) => {
      if (dragY === null) return;
      engine.setVolume(engine.volume + (dragY - e.clientY) / 200);
      dragY = e.clientY;
    });
    vol.addEventListener('pointerup', () => (dragY = null));
    vol.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        engine.setVolume(engine.volume - e.deltaY / 1000);
      },
      { passive: false }
    );
    vol.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') engine.setVolume(engine.volume + 0.05);
      if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') engine.setVolume(engine.volume - 0.05);
    });
  }

  _buildJCard() {
    const list = document.querySelector('.jcard');
    if (!list) return;
    const count = { A: 0, B: 0 };
    list.innerHTML = engine.songs
      .map((s, i) => {
        count[s.side] += 1;
        return `
      <li>
        <button type="button" class="jcard__item" data-track="${i}">
          <span class="jcard__side">${s.side}${count[s.side]}</span>
          <span class="jcard__title">${s.title}</span>
          <span class="jcard__time">${fmt(songDuration(s))}</span>
        </button>
      </li>`;
      })
      .join('');
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-track]');
      if (!b) return;
      engine.select(Number(b.dataset.track), { autoplay: true });
    });
    this._renderTrack();
  }

  _renderState() {
    const playing = engine.playing;
    document.documentElement.classList.toggle('is-playing', playing);
    document
      .querySelectorAll('.key[data-key="play"][role="button"]')
      .forEach((k) => k.setAttribute('aria-pressed', String(playing)));
  }

  _renderTrack() {
    const s = engine.song;
    for (const v of this.views) {
      v.title.textContent = s.title;
      v.side.textContent = s.side;
      v.statusSide.textContent = `Side ${s.side}`;
    }
    document.querySelectorAll('.jcard__item').forEach((b) =>
      b.classList.toggle('is-current', Number(b.dataset.track) === engine.track)
    );
    const np = document.querySelector('.nowplaying__title');
    if (np) np.textContent = `Side ${s.side}, ${s.title}`;
  }

  // order[k] = coat index sitting in position k
  _renderCoats(order) {
    for (const v of this.views) {
      order.forEach((coat, pos) => {
        const r = v.root.querySelector(`.coat[data-coat="${coat}"]`);
        if (r) r.style.transform = `translateX(${pos * 26}px)`;
      });
    }
  }

  _renderVolume(v) {
    for (const view of this.views) {
      view.ridges.style.transform = `translateY(${((v * 24) % 6).toFixed(2)}px)`;
      view.volume.setAttribute('aria-valuenow', String(Math.round(v * 100)));
    }
  }

  _frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const p = engine.progress;
    const rL = PACK_MIN + (PACK_MAX - PACK_MIN) * Math.sqrt(1 - p);
    const rR = PACK_MIN + (PACK_MAX - PACK_MIN) * Math.sqrt(p);

    // Constant tape speed: the smaller pack spins faster.
    let speed = engine.playing ? 260 : 0;
    if (this.seekBoost > 0) {
      speed += 2600 * this.seekBoost;
      this.seekBoost = Math.max(0, this.seekBoost - dt * 1.8);
    }
    if (engine.chewing) speed *= Math.random() * 3 - 1;
    this.angleL += (speed / rL) * dt * 10;
    this.angleR += (speed / rR) * dt * 10;

    // Level meter from the analyser
    let target = 0;
    if (engine.analyser && engine.playing) {
      const buf = this._buf || (this._buf = new Uint8Array(engine.analyser.fftSize));
      engine.analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const x = (buf[i] - 128) / 128;
        sum += x * x;
      }
      target = Math.min(1, Math.sqrt(sum / buf.length) * 4.2);
    }
    this.level += (target - this.level) * (target > this.level ? 0.5 : 0.12);
    const needle = -52 + this.level * 104;

    if (engine.playing) this.counter += dt * 1.7;

    for (const v of this.views) {
      v.packL.setAttribute('r', rL.toFixed(2));
      v.packR.setAttribute('r', rR.toFixed(2));
      v.hubL.setAttribute('transform', `rotate(${(this.angleL % 360).toFixed(2)} ${REEL_L.cx} ${REEL_L.cy})`);
      v.hubR.setAttribute('transform', `rotate(${(this.angleR % 360).toFixed(2)} ${REEL_R.cx} ${REEL_R.cy})`);
      v.needle.setAttribute('transform', `rotate(${needle.toFixed(2)} 75 84)`);
      v.counter.textContent = String(Math.floor(this.counter) % 1000).padStart(3, '0');
    }
    this._lyrics();
    this._notes(dt);
    requestAnimationFrame((t) => this._frame(t));
  }

  // Cursive lyric lines, two bars each, in the page whitespace while a song plays.
  _lyrics() {
    const el = this.lyricEl;
    if (!el) return;
    const s = engine.song;
    const bar = Math.floor(engine.step / 16);
    let idx = -1;
    if (engine.playing && !engine.chewing && bar >= 2 && bar < s.bars - 1) {
      idx = Math.floor((bar - 2) / 2) % s.lyrics.length;
    }
    const key = idx >= 0 ? `${engine.track}:${idx}` : 'off';
    if (key === this.lastLine) return;
    this.lastLine = key;
    const holder = el.parentElement;
    holder.classList.remove('is-in');
    setTimeout(() => {
      if (this.lastLine !== key || idx < 0) return;
      el.textContent = s.lyrics[idx];
      holder.classList.add('is-in');
    }, 500);
  }

  // Music notes drift up out of the device (or the now-playing pill once you scroll past).
  _notes(dt) {
    if (!this.notesEl || !engine.playing || this.reduced) return;
    this.noteClock += dt;
    const every = engine.chewing ? 0.12 : 0.5;
    if (this.noteClock < every) return;
    this.noteClock = 0;
    let origin = this.views[0].root.querySelector('.door').getBoundingClientRect();
    if (origin.bottom < 0 || origin.top > window.innerHeight) {
      origin = document.querySelector('.nowplaying').getBoundingClientRect();
      if (origin.width === 0) return;
    }
    const n = document.createElement('span');
    const glyphs = engine.chewing ? ['♪', '♫', '♬', '♩', '♭', '♯', '𝄪'] : ['♪', '♫', '♬', '♩', '𝄞'];
    n.className = 'note';
    n.textContent = glyphs[(Math.random() * glyphs.length) | 0];
    n.style.left = `${origin.left + Math.random() * origin.width}px`;
    n.style.top = `${origin.top + origin.height * (0.2 + Math.random() * 0.6)}px`;
    n.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    n.style.setProperty('--rot', `${(Math.random() - 0.5) * 50}deg`);
    n.style.setProperty('--size', `${1 + Math.random() * 1.4}rem`);
    n.addEventListener('animationend', () => n.remove());
    this.notesEl.appendChild(n);
  }
}

export const walkman = new Walkman();
