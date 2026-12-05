# Progress (update at the end of every session)

Live locally: `npx serve . -l 4173`, then open http://localhost:4173 (ES modules need a server).
Can be deployed as-is with GitHub Pages (Settings → Pages → main / root).

## Done
- [x] CLAUDE.md with design decisions, word map, palette, rules
- [x] Page skeleton: hero, materials, factorial, colour, telex, atelier + darkroom, acquisition, footer
- [x] Original SVG cassette player (`js/walkman.js`): working keys (rew / play / ff / stop), spinning reels with
      physically scaled tape packs, VU needle driven by the analyser, tape counter, volume wheel (drag/scroll/arrows)
- [x] Web Audio tape engine (`js/audio.js`) + 4 original songs as note data (`js/songs.js`), with wow/flutter,
      hiss, reverb, FF/REW whirr, J-card tracklist, now-playing pill in the top bar
- [x] Xanthophobia: fleeing Signal Yellow swatch, sealed ARCHIVE 1983 — [REDACTED] swatch that un-redacts
      after each containment failure (fully unsealed after 3), hue wheel with a withheld band over yellow,
      fear vignette + device tremble, containment failure overlay + tape-chew audio
- [x] Factorial equation building term by term, 10 coat strips with FLIP shuffle and permutation rank
- [x] Telex generation-loss slider (Miscommunication) explaining the 1983 incident
- [x] Blueprint that draws itself with a moving pen, darkroom prints that develop (Developer)
- [x] Acquisition invitation card (Bourgeoisie)
- [x] Copy: lacquer is always "coats" (Kabilan's request)
- [x] Playwright smoke test: no console errors, audio plays, flee moves, both containment triggers work, mobile layout OK

## Session 2 (Kabilan's feedback)
- [x] Removed the word stamps above sections and the footer (real product site, words stay implicit)
- [x] Three real team photos in the darkroom (assets/team/member-1..3.jpg); roles only, no names yet
- [x] Cursive lyrics synced to the songs + floating music notes while playing
- [x] Richer background: guilloché tile, rotating rosette behind the device, platinum viewport frame, salons list

## Session 3
- [x] Coat band of 10 pinstripes on the Walkman (9 house coats + your colour), slides on shuffle; "10!" removed from copy
- [x] Reversed controls (play/stop, ff/rew, volume +/−) with the 1983 wiring toast
- [x] Email field before "Request a private fitting", validated, saved to localStorage
- [x] Blueprint drawing replays every time it scrolls back into view

## Next / ideas
- [ ] Hook the fitting form to a real endpoint (e.g. Formspree) if the competition needs submissions to arrive somewhere
- [ ] Add team members' names to the darkroom captions in index.html if Kabilan wants them
- [ ] Optional: headphone cable SVG trailing from the socket in the hero
- [ ] Optional: deploy to GitHub Pages and add the URL here
- [ ] Optional: Lighthouse pass (fonts preload, image sizes)
