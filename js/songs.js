// Four original songs for Le Promeneur No. 1, written as note data.
// They are synthesised live by js/audio.js — no audio files, no borrowed melodies.
//
// Melody bars are 16 tokens (one per 16th note):
//   "E5" starts a note, "-" holds the previous note, "." is a rest.
// Bass patterns are semitone offsets from the chord root (null = rest).
// Drum strings: "x" hit, "o" soft hit, "." rest.

export const SONGS = [
  {
    id: 'velvet-commute',
    lyrics: ['the city hums in oxblood light', 'I wind the hours back by hand', 'your coat still smells of winter rain', 'the tram goes slow, I let it go', 'press play and wait for the chorus to arrive', 'nothing streams, and nothing ends', 'the reels turn slow, the street turns rose', 'I’ll walk the long way home tonight'],
    title: 'Velvet Commute',
    side: 'A',
    bpm: 92,
    swing: 0.08,
    bars: 24,
    lead: 'glass',
    chords: [
      ['D3', 'F#3', 'A3', 'C#4'], // Dmaj7
      ['B2', 'D3', 'F#3', 'A3', 'C#4'], // Bm9
      ['G2', 'B2', 'D3', 'F#3'], // Gmaj7
      ['A2', 'C#3', 'E3', 'F#3'], // A6
    ],
    bass: [0, null, null, 0, null, null, 7, null, 0, null, null, 0, null, 12, null, 7],
    drums: { k: 'x.....x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xo' },
    melody: [
      'F#5 - - . A5 - E5 - D5 - - - . . C#5 -',
      'D5 - - - . . B4 - C#5 - D5 - F#5 - - -',
      'G5 - - . F#5 - D5 - B4 - - - . . D5 -',
      'E5 - - - - - - - . . F#5 - E5 - C#5 -',
      'F#5 - A5 - B5 - - . A5 - F#5 - E5 - - -',
      'D5 - - . C#5 - D5 - F#5 - - - E5 - D5 -',
      'B4 - D5 - G5 - - - F#5 - - . D5 - B4 -',
      'C#5 - - - E5 - - - A4 - - - . . . .',
    ],
  },
  {
    id: 'lacquer-and-rain',
    lyrics: ['ten coats of rain upon the glass', 'each one dried a week too slow', 'you said patience was a luxury', 'so I bought a little more', 'the gutters sing in minor keys', 'the tape hiss sounds like you breathing', 'polish it with charcoal, darling', 'let the shine take its time'],
    title: 'Lacquer & Rain',
    side: 'A',
    bpm: 76,
    swing: 0.14,
    bars: 20,
    lead: 'keys',
    chords: [
      ['A2', 'C3', 'E3', 'G3', 'B3'], // Am9
      ['D3', 'F3', 'A3', 'C4', 'E4'], // Dm9
      ['G2', 'C3', 'D3', 'F3'], // Gsus
      ['C3', 'E3', 'G3', 'B3'], // Cmaj7
    ],
    bass: [0, null, null, null, null, null, 0, null, null, null, 7, null, null, null, null, null],
    drums: { k: 'x......x..x.....', s: '....x.......x..o', h: 'x.xxx.x.x.xxx.x.' },
    melody: [
      'E5 - - - G5 - - . B4 - - - A4 - - .',
      'F5 - - - E5 - - . C5 - - - D5 - - .',
      'D5 - - - B4 - G4 - . . D5 - - - . .',
      'E5 - - - - - - - G5 - - - B5 - - -',
      'A5 - - - G5 - E5 - - - G5 - - - . .',
      'F5 - - - A5 - - - C6 - - - A5 - - -',
      'G5 - - . F5 - D5 - - - B4 - - - . .',
      'C5 - - - - - - - - - - - . . . .',
    ],
  },
  {
    id: 'rue-des-promeneurs',
    lyrics: ['down the rue with nowhere to be', 'a cassette and a borrowed key', 'bonjour to the baker, bonjour to the bells', 'the side runs out, I flip it myself', 'walking, walking, not running late', 'the boulevard can always wait', 'skip a stone, skip a song', 'the long way round was right all along'],
    title: 'Rue des Promeneurs',
    side: 'B',
    bpm: 116,
    swing: 0,
    bars: 32,
    lead: 'square',
    chords: [
      ['C3', 'E3', 'G3', 'C4'], // C
      ['E3', 'G3', 'B3', 'E4'], // Em
      ['F3', 'A3', 'C4', 'F4'], // F
      ['G3', 'B3', 'D4', 'G4'], // G
    ],
    bass: [0, null, 0, null, 7, null, 0, null, 0, null, 0, null, 7, null, 12, null],
    drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'o.x.o.x.o.x.o.x.' },
    melody: [
      'E5 . G5 . C6 - - . G5 . E5 . G5 - - .',
      'B4 . E5 . G5 - - . B5 - A5 - G5 - - .',
      'A5 . F5 . C5 - - . F5 . A5 . C6 - - .',
      'B5 - - . A5 - G5 - D5 - - - . . . .',
      'C6 - B5 - G5 - E5 - G5 - - . C5 . E5 .',
      'G5 - - . B5 - - . E6 - D6 - B5 - - .',
      'C6 - - . A5 - F5 - A5 - - . C6 - - .',
      'D6 - - - B5 - - - G5 - - - - - . .',
    ],
  },
  {
    id: 'platinum-hour',
    lyrics: ['the light goes silver after six', 'the city lowers its voice', 'one more side before we sleep', 'the counter clicks to zero', 'hush, the reels are slowing down', 'platinum hour, stay a while', 'the tape remembers what we said', 'goodnight, and rewind'],
    title: 'Platinum Hour',
    side: 'B',
    bpm: 66,
    swing: 0,
    bars: 16,
    lead: 'bell',
    chords: [
      ['Eb3', 'G3', 'Bb3', 'D4'], // Ebmaj7
      ['C3', 'Eb3', 'G3', 'Bb3', 'D4'], // Cm9
      ['Ab2', 'C3', 'Eb3', 'G3'], // Abmaj7
      ['Bb2', 'D3', 'F3', 'G3'], // Bb6
    ],
    bass: [0, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    drums: { k: '', s: '', h: '....o.......o...' },
    melody: [
      'G5 - - - - - - - Bb5 - - - D6 - - -',
      'Eb6 - - - - - - - D6 - - - Bb5 - - -',
      'C6 - - - - - - - G5 - - - Eb5 - - -',
      'F5 - - - - - - - - - - - . . . .',
      'D6 - - - Bb5 - - - G5 - - - Bb5 - - -',
      'G5 - - - - - - - Eb5 - - - D5 - - -',
      'Eb5 - - - G5 - - - C6 - - - - - - -',
      'D6 - - - - - - - - - - - . . . .',
    ],
  },
];

const NOTE_INDEX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function noteToMidi(name) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) throw new Error(`Bad note: ${name}`);
  let n = NOTE_INDEX[m[1]];
  if (m[2] === '#') n += 1;
  if (m[2] === 'b') n -= 1;
  return n + (Number(m[3]) + 1) * 12;
}

// Turn a 16-token melody bar into [{ step, midi, len }].
export function parseBar(bar) {
  const tokens = bar.trim().split(/\s+/).slice(0, 16);
  while (tokens.length < 16) tokens.push('.');
  const notes = [];
  let current = null;
  tokens.forEach((tok, step) => {
    if (tok === '-') {
      if (current) current.len += 1;
      return;
    }
    current = null;
    if (tok === '.') return;
    current = { step, midi: noteToMidi(tok), len: 1 };
    notes.push(current);
  });
  return notes;
}

export function songDuration(song) {
  return (song.bars * 16 * 60) / song.bpm / 4;
}
