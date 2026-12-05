# Maison Ferrite — *Le Promeneur No. 1*

Competition entry. Brief: build a website that combines **6 of these 7 words**:
Polyploidy, Factorial, Miscommunication, Pulchritudinous, Bourgeoisie, Developer, Xanthophobia.
**We deliberately skip Polyploidy.**

Idea: take a nostalgic object — a personal cassette player — and turn it into a
breathtaking luxury product from a fictional house, **Maison Ferrite** (ferrite = the
magnetic oxide on tape). The product is **Le Promeneur No. 1** ("the walker").
Everything is original: no real brand names, logos, trademarks or copyrighted music.

> Read `tasks/progress.md` for what is done and what is next before you change anything.

## Hard rules (do not break)

1. **No yellow anywhere** in the design — not gold, not amber, not champagne.
   Yellow is only allowed *inside the panic mechanic* (the fleeing swatch, the
   containment-failure flashes, the revealed ARCHIVE 1983 swatch).
   Rough "yellow" hue band we treat as forbidden: **hue 40°–70°** (HSL).
2. **The six words are expressed, not labelled.** Kabilan wants a real product website: no word
   stamps above sections and no footer listing the words. Each word lives in a feature (table below).
3. **Audio is generated in the browser** with the Web Audio API (`js/audio.js`).
   No audio files, no copyrighted tunes. The four songs are original compositions
   written as note data.
4. No build step. Plain HTML + CSS + ES modules so the site works from GitHub Pages
   or any static server (`npx serve .`). ES modules need a server, not `file://`.
5. Respect `prefers-reduced-motion` (shake/glitch/flee become instant jumps).

## Word map

| Word | Where | How |
|---|---|---|
| **Pulchritudinous** | Hero + "Materials" | The device itself: a lacquer-and-platinum object, ten coats of urushi lacquer, sapphire window. Materials section is an exploded view. |
| **Bourgeoisie** | "Acquisition" | Email field + "Request a private fitting" (validated; stored in localStorage until a real form endpoint exists). Price written out in words (twenty-four thousand euros, cassette not included), appointment-only invitation card, satirical copy about nostalgia as a luxury. |
| **Factorial** | "No two alike" + coat band on the device | 10 coats: the visitor's commissioned colour (the shell, `--coat-9` = `var(--shell)`) plus 9 house tones, stacked in a unique order. The order shows as a band of 10 pinstripes under the keys that slides when shuffled. Copy never writes "10!" or spells out the maths; only "One of 3,628,800". |
| **Xanthophobia** | "Commission your colour" (customizer) | The house fears yellow. Signal Yellow swatch **flees the cursor**. **ARCHIVE 1983 — [REDACTED]** locked swatch. Custom hue wheel has a *censored band* over yellow. Forcing the knob into it (or catching the swatch) = **containment failure**: screen shake, glitch, cassette door pops, audio chews the tape (pitch wind-down, warble, dropouts, crackle). Each failure un-redacts one more letter of the archive swatch. |
| **Miscommunication** | "The 1983 telex" | Origin story of the fear: the founder's telex "Absolutely no yellow" degraded through bad lines into "FINISH: YELLOW. ABSOLUTELY. 1983 UNITS." A generation-loss slider walks through the garbled copies. 1,983 yellow units were shipped, recalled and melted down — hence ARCHIVE 1983. **The device controls are wired backwards too**: play stops, stop plays, fast-forward rewinds, rewind fast-forwards, volume + turns it down and − turns it up (labels stay normal; no explanatory toast, Kabilan removed it). |
| **Developer** | "The atelier" + "Developed by" | (1) A designer at work: the blueprint of the device draws itself, a pen follows the path (CSS `offset-path`), margin notes appear. (2) Team photos sit in a darkroom *developer* tray and develop from blank paper when scrolled into view — double meaning of "developer". |

## Design tokens

Palette — oxblood lacquer and platinum, a jewellery-house palette with **no gold**.

| Token | Hex | Role |
|---|---|---|
| `--lacquer` | `#4A0E1C` | dominant background (oxblood urushi) |
| `--lacquer-deep` | `#220711` | deep shadows, section grounds |
| `--platinum` | `#D9DCE3` | body text, metal frame |
| `--chrome` | `#F5F6FA` | highlights, headings |
| `--quartz` | `#E9B4C0` | warm accent (rose quartz) |
| `--cobalt` | `#3949C4` | sharp accent: focus rings, active states, VU needle |
| `--panic` | `#FFD60A` | **only** inside panic/containment code paths |

Type
- Script: **Pinyon Script**, only for the lyrics.
- Display: **Gloock** (high-contrast serif with sharp wedge serifs) — product name, section titles, the price-in-words.
- Text: **Familjen Grotesk** — body, controls, captions.
- Never Inter / Roboto / Arial / Space Grotesk. Sentence case; no all-caps eyebrow labels.

Motion
- One orchestrated page load: the device assembles (frame → lacquer → window → cassette slides in → door shuts) then the title reveals.
- Reels spin only while audio plays; tape pack radius tracks song progress.
- Everything else is answer-motion (responds to the user): key presses, shuffle FLIP, flee, panic.

Signature element: the interactive Walkman in the hero. Everything else stays quiet.

Luxury atmosphere: engine-turned guilloché tile under the whole page, a large guilloché rosette
behind the hero device that turns while music plays, a hairline platinum frame around the viewport,
salon addresses in the acquisition section.

Music presence: cursive lyrics (Pinyon Script, `lyrics` arrays in `js/songs.js`) appear two bars per
line while a song plays, bottom-centre in the hero and under the now-playing pill elsewhere.
Music notes float up out of the device (or the pill) while playing.

## File map

```
index.html          markup for every section
css/styles.css      tokens, layout, device, all sections, panic/containment states
js/main.js          boot: load sequence, hallmarks, scroll reveals, wiring
js/audio.js         Web Audio engine: synth voices, sequencer, tape FX, chew()
js/songs.js         the four original songs as data
js/walkman.js       device UI: keys, reels, VU, volume wheel, J-card
js/customizer.js    swatches, fleeing yellow, archive swatch, hue wheel, panic
js/sections.js      factorial shuffle, telex slider, atelier drawing, darkroom
assets/team/        member-1..3.jpg, the three real team photos (4:5 crops)
assets/guilloche-*  generated guilloché SVG backgrounds
```

## Copy rules
- Lacquer on the shell is always called **coats**, never "layers" or "panels" (Kabilan: "coat" sounds more bourgeois).
- Sentence case, plain verbs, dry luxury humour.

## Conventions for other Claude sessions
- Keep the rules above. If you add colours, check their hue is outside 40°–70°.
- Update `tasks/progress.md` at the end of every working session.
- Commit small, push often to `main`.
- Test with Playwright/Chrome: `npx serve . -l 4173` then open http://localhost:4173.
