// Tape engine: a tiny Web Audio synth + step sequencer that plays js/songs.js
// through a simulated cassette path (wow & flutter, saturation, hiss, reverb).
// chew() simulates the deck eating the tape: pitch wind-down, warble,
// dropouts, crackle and a squeal as the tape snaps back.

import { SONGS, parseBar, noteToMidi, songDuration } from './songs.js';

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const BASE_DELAY = 0.012;

function makeCurve(amount) {
  const n = 2048;
  const curve = new Float32Array(n);
  const k = amount;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
  }
  return curve;
}

export class TapeEngine extends EventTarget {
  constructor(songs = SONGS) {
    super();
    this.songs = songs.map((s) => ({
      ...s,
      parsedMelody: s.melody.map(parseBar),
      parsedChords: s.chords.map((c) => c.map(noteToMidi)),
    }));
    this.track = 0;
    this.step = 0;
    this.playing = false;
    this.chewing = false;
    this.volume = 0.7;
    this.ctx = null;
    this._timer = null;
  }

  get song() {
    return this.songs[this.track];
  }

  get totalSteps() {
    return this.song.bars * 16;
  }

  get progress() {
    return Math.min(1, this.step / this.totalSteps);
  }

  get duration() {
    return songDuration(this.song);
  }

  // Must be called from a user gesture the first time.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;

    // Shared noise buffer
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // Music bus -> reverb send + dry -> tape path
    this.bus = ctx.createGain();
    this.bus.gain.value = 0.9;

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this._impulse(2.6);
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.22;
    this.bus.connect(this.reverb).connect(this.wet);

    // Tape: a modulated delay line gives wow & flutter (pitch wobble)
    this.tape = ctx.createDelay(2.0);
    this.tape.delayTime.value = BASE_DELAY;
    this.bus.connect(this.tape);
    this.wet.connect(this.tape);

    this.wow = ctx.createOscillator();
    this.wow.frequency.value = 0.55;
    this.wowDepth = ctx.createGain();
    this.wowDepth.gain.value = 0.0007;
    this.wow.connect(this.wowDepth).connect(this.tape.delayTime);
    this.flutter = ctx.createOscillator();
    this.flutter.frequency.value = 7.2;
    this.flutterDepth = ctx.createGain();
    this.flutterDepth.gain.value = 0.00012;
    this.flutter.connect(this.flutterDepth).connect(this.tape.delayTime);
    this.wow.start();
    this.flutter.start();

    this.shaper = ctx.createWaveShaper();
    this.shaper.curve = makeCurve(1.4);
    this.shaper.oversample = '2x';

    this.tone = ctx.createBiquadFilter();
    this.tone.type = 'lowpass';
    this.tone.frequency.value = 9000;
    this.tone.Q.value = 0.4;

    this.gate = ctx.createGain(); // used for dropouts
    this.master = ctx.createGain();
    this.master.gain.value = this.volume;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.6;

    this.tape.connect(this.shaper).connect(this.tone).connect(this.gate).connect(this.master);
    this.master.connect(this.analyser).connect(ctx.destination);

    // Tape hiss
    this.hiss = ctx.createBufferSource();
    this.hiss.buffer = this.noise;
    this.hiss.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5200;
    this.hissGain = ctx.createGain();
    this.hissGain.gain.value = 0;
    this.hiss.connect(hp).connect(this.hissGain).connect(this.gate);
    this.hiss.start();

    return ctx;
  }

  _impulse(seconds) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
    }
    return buf;
  }

  _emit(type, detail = {}) {
    this.dispatchEvent(
      new CustomEvent(type, {
        detail: { playing: this.playing, track: this.track, song: this.song, ...detail },
      })
    );
  }

  // ---------- transport ----------

  play() {
    const ctx = this.ensure();
    if (this.playing) return;
    this.playing = true;
    this.nextTime = ctx.currentTime + 0.06;
    this.hissGain.gain.setTargetAtTime(0.018, ctx.currentTime, 0.2);
    this._timer = setInterval(() => this._tick(), 25);
    this._emit('state');
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this._timer);
    const t = this.ctx.currentTime;
    // little "motor stop" droop
    if (!this.chewing) {
      this.tape.delayTime.cancelScheduledValues(t);
      this.tape.delayTime.setValueAtTime(BASE_DELAY, t);
      this.tape.delayTime.linearRampToValueAtTime(0.09, t + 0.28);
      this.tape.delayTime.setValueAtTime(BASE_DELAY, t + 0.6);
    }
    this.hissGain.gain.setTargetAtTime(0, t, 0.08);
    this._emit('state');
  }

  toggle() {
    this.playing ? this.stop() : this.play();
  }

  select(index, { autoplay = this.playing } = {}) {
    const wasPlaying = this.playing;
    if (wasPlaying) {
      this.playing = false;
      clearInterval(this._timer);
    }
    this.track = (index + this.songs.length) % this.songs.length;
    this.step = 0;
    this._emit('track');
    if (autoplay || wasPlaying) {
      this.playing = false;
      this.play();
    } else {
      this._emit('state');
    }
  }

  next() {
    this._whirr(1);
    this._emit('seek', { direction: 1 });
    this.select(this.track + 1);
  }

  prev() {
    this._whirr(-1);
    this._emit('seek', { direction: -1 });
    // like a real deck: rewind to start of song first, then previous song
    if (this.step > 32) this.select(this.track);
    else this.select(this.track - 1);
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    this._emit('volume', { volume: this.volume });
  }

  // ---------- sequencer ----------

  _tick() {
    const ctx = this.ctx;
    while (this.nextTime < ctx.currentTime + 0.12) {
      if (this.step >= this.totalSteps) {
        // end of song: roll on to the next one
        this.track = (this.track + 1) % this.songs.length;
        this.step = 0;
        this._emit('track');
      }
      const song = this.song;
      const stepDur = 60 / song.bpm / 4;
      let t = this.nextTime;
      if (this.step % 2 === 1) t += song.swing * stepDur;
      this._scheduleStep(song, this.step, t, stepDur);
      this.nextTime += stepDur;
      this.step += 1;
    }
  }

  _scheduleStep(song, step, t, stepDur) {
    const bar = Math.floor(step / 16);
    const s = step % 16;
    const intro = bar < 2;
    const outro = bar >= song.bars - 2;
    const chord = song.parsedChords[bar % song.parsedChords.length];

    // chewing: random dropouts and wrong notes
    if (this.chewing && Math.random() < 0.35) return;
    const detune = this.chewing ? (Math.random() - 0.5) * 400 : 0;

    if (s === 0) this._pad(chord, t, stepDur * 16, detune);

    const b = song.bass[s];
    if (b !== null && b !== undefined && !(intro && bar === 0)) {
      this._bass(chord[0] - 12 + b, t, stepDur * 2.2, detune);
    }

    if (!intro && !outro) {
      const hit = (pat) => (pat && pat[s] && pat[s] !== '.' ? pat[s] : null);
      const k = hit(song.drums.k);
      const sn = hit(song.drums.s);
      const h = hit(song.drums.h);
      if (k) this._kick(t, k === 'o' ? 0.5 : 1);
      if (sn) this._snare(t, sn === 'o' ? 0.4 : 1);
      if (h) this._hat(t, h === 'o' ? 0.45 : 1);

      const mBar = song.parsedMelody[(bar - 2) % song.parsedMelody.length];
      for (const n of mBar) {
        if (n.step === s) this._lead(song.lead, n.midi, t, n.len * stepDur, detune);
      }
    } else if (outro && song.drums.h) {
      const h = song.drums.h[s];
      if (h && h !== '.') this._hat(t, 0.3);
    }
  }

  // ---------- voices ----------

  _out(level) {
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.connect(this.bus);
    return g;
  }

  _pad(notes, t, dur, detune) {
    const ctx = this.ctx;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(700, t);
    lp.frequency.linearRampToValueAtTime(1500, t + dur * 0.5);
    lp.frequency.linearRampToValueAtTime(800, t + dur);
    const g = this._out();
    lp.connect(g);
    const peak = 0.035;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.45);
    g.gain.setValueAtTime(peak, t + dur - 0.2);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.6);
    for (const m of notes) {
      for (const cents of [-8, 8]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(m);
        o.detune.value = cents + detune;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.7);
      }
    }
  }

  _bass(m, t, dur, detune) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = mtof(m);
    o.detune.value = detune;
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = mtof(m - 12);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    const g = this._out();
    o.connect(lp);
    sub.connect(lp);
    lp.connect(g);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.12, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t);
    sub.start(t);
    o.stop(t + dur + 0.05);
    sub.stop(t + dur + 0.05);
  }

  _lead(kind, m, t, dur, detune) {
    const ctx = this.ctx;
    const f = mtof(m);
    const g = this._out();
    const end = t + dur + 0.5;

    if (kind === 'keys' || kind === 'bell') {
      // two-operator FM: an electric-piano / bell tone
      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      car.frequency.value = f;
      car.detune.value = detune;
      mod.frequency.value = f * (kind === 'bell' ? 3.5 : 1);
      modGain.gain.setValueAtTime(f * (kind === 'bell' ? 2.2 : 1.6), t);
      modGain.gain.exponentialRampToValueAtTime(f * 0.05, t + (kind === 'bell' ? 1.8 : 0.9));
      mod.connect(modGain).connect(car.frequency);
      car.connect(g);
      const peak = kind === 'bell' ? 0.12 : 0.15;
      const decay = kind === 'bell' ? 3.2 : 1.6;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, decay));
      car.start(t);
      mod.start(t);
      car.stop(t + Math.max(dur, decay) + 0.05);
      mod.stop(t + Math.max(dur, decay) + 0.05);
      return;
    }

    const o = ctx.createOscillator();
    o.type = kind === 'square' ? 'square' : 'triangle';
    o.frequency.value = f;
    o.detune.value = detune;
    const vib = ctx.createOscillator();
    vib.frequency.value = 5.2;
    const vibGain = ctx.createGain();
    vibGain.gain.setValueAtTime(0, t);
    vibGain.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.4, dur));
    vib.connect(vibGain).connect(o.frequency);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = kind === 'square' ? 2400 : 4200;
    o.connect(lp).connect(g);

    if (kind === 'glass') {
      const oct = ctx.createOscillator();
      oct.type = 'sine';
      oct.frequency.value = f * 2;
      const og = ctx.createGain();
      og.gain.value = 0.35;
      oct.connect(og).connect(lp);
      oct.start(t);
      oct.stop(end);
    }

    const peak = kind === 'square' ? 0.06 : 0.11;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.015);
    g.gain.setTargetAtTime(peak * 0.6, t + 0.05, 0.2);
    g.gain.setTargetAtTime(0, t + dur, 0.12);
    o.start(t);
    vib.start(t);
    o.stop(end);
    vib.stop(end);
  }

  _kick(t, vel) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    const g = this._out();
    g.gain.setValueAtTime(0.75 * vel, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.4);
  }

  _noiseHit(t, type, freq, q, level, decay) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this._out();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(f).connect(g);
    src.start(t, Math.random() * 1.5);
    src.stop(t + decay + 0.02);
  }

  _snare(t, vel) {
    this._noiseHit(t, 'bandpass', 1900, 0.8, 0.32 * vel, 0.2);
    const o = this.ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(210, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    const g = this._out();
    g.gain.setValueAtTime(0.18 * vel, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.12);
  }

  _hat(t, vel) {
    this._noiseHit(t, 'highpass', 7600, 0.7, 0.09 * vel, 0.05);
  }

  _whirr(direction) {
    const ctx = this.ensure();
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 6;
    f.frequency.setValueAtTime(direction > 0 ? 900 : 2600, t);
    f.frequency.exponentialRampToValueAtTime(direction > 0 ? 2600 : 900, t + 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.25, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    src.connect(f).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + 0.6);
  }

  // ---------- containment failure ----------

  // The deck eats the tape. Returns a promise that resolves when it recovers.
  chew(duration = 3.2) {
    const ctx = this.ensure();
    if (!this.playing) this.play();
    if (this.chewing) return Promise.resolve();
    this.chewing = true;
    this._emit('chew', { chewing: true });

    const t = ctx.currentTime;
    const dt = this.tape.delayTime;

    // 1. wow goes violent
    this.wow.frequency.setTargetAtTime(3.4, t, 0.1);
    this.wowDepth.gain.setTargetAtTime(0.009, t, 0.1);
    this.flutterDepth.gain.setTargetAtTime(0.0012, t, 0.1);

    // 2. saturation crunches
    this.shaper.curve = makeCurve(40);

    // 3. pitch winds down as the tape drags, then snaps back with a squeal
    dt.cancelScheduledValues(t);
    dt.setValueAtTime(BASE_DELAY, t);
    dt.linearRampToValueAtTime(0.25, t + 0.5);
    dt.linearRampToValueAtTime(0.32, t + 0.9);
    dt.linearRampToValueAtTime(0.03, t + 1.05);
    dt.linearRampToValueAtTime(0.9, t + 2.1);
    dt.linearRampToValueAtTime(BASE_DELAY, t + 2.35);

    // 4. muffled, then gasping open
    this.tone.frequency.cancelScheduledValues(t);
    this.tone.frequency.setValueAtTime(9000, t);
    this.tone.frequency.exponentialRampToValueAtTime(500, t + 0.9);
    this.tone.frequency.exponentialRampToValueAtTime(5000, t + 1.1);
    this.tone.frequency.exponentialRampToValueAtTime(380, t + 2.2);

    // 5. dropouts: the gate stutters
    const gate = this.gate.gain;
    gate.cancelScheduledValues(t);
    let g = t;
    while (g < t + duration - 0.4) {
      const on = 0.04 + Math.random() * 0.18;
      const off = 0.015 + Math.random() * 0.08;
      gate.setValueAtTime(1, g);
      gate.setValueAtTime(Math.random() * 0.15, g + on);
      g += on + off;
    }
    gate.setValueAtTime(1, g);

    // 6. crackle and crinkle
    for (let i = 0; i < 26; i++) {
      const ct = t + Math.random() * duration;
      this._crackle(ct);
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        const r = ctx.currentTime;
        this.wow.frequency.setTargetAtTime(0.55, r, 0.3);
        this.wowDepth.gain.setTargetAtTime(0.0007, r, 0.3);
        this.flutterDepth.gain.setTargetAtTime(0.00012, r, 0.3);
        this.shaper.curve = makeCurve(1.4);
        this.tone.frequency.cancelScheduledValues(r);
        this.tone.frequency.setTargetAtTime(9000, r, 0.4);
        dt.cancelScheduledValues(r);
        dt.setValueAtTime(BASE_DELAY, r);
        gate.cancelScheduledValues(r);
        gate.setValueAtTime(1, r);
        this.chewing = false;
        this._emit('chew', { chewing: false });
        resolve();
      }, duration * 1000);
    });
  }

  _crackle(t) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 300 + Math.random() * 3000;
    f.Q.value = 2 + Math.random() * 8;
    const g = ctx.createGain();
    const len = 0.01 + Math.random() * 0.06;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.4 + Math.random() * 0.4, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random());
    src.stop(t + len + 0.02);
  }
}

export const engine = new TapeEngine();
