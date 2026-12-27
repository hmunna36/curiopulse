# Sound: synthesized, cue-locked, voice first

Everything but the narration is synthesized in `audio.py` from `sfxkit` atoms (numpy/scipy). No samples, no
libraries of recordings. Worked example: `reference/examples/audio.finger-wrinkles.py`.

## Buses

```python
sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()
sfx.add(signal, t, gain, pan)      # mono is panned; (2, n) stereo is added as-is
```

- `sfx`: hits, whooshes and object sounds. They duck 50 % under the voice.
- `bed`: SFX that should sit further back (bed creaks, springs). They duck 75 %.
- `amb`: room tones and worlds, gated per shot with `gate(N, [(t0, t1)…])`.
- `mus`: the score. It ducks 68 % under speech and is hard-muted for punchlines with `silence(mus, spans)`.
- `master(WORK, sfx, bed, mus, amb)` does the rest (mixlib): voice leveler, ducking, reverb, levels, stems, −14 LUFS
  and a −1.9 dBTP ceiling (AAC overshoots ~0.6 dB).
- `master(..., voice_fx=fn)` (5 Oct 2026, voice-recording): `fn(levelled mono voice) → voice` processes the narration for
  the rare Short where her own sound is the demonstration (one line with more 140–460 Hz and less top: "inside the
  head"). Crossfade in and out over ~50 ms, keep the stretch's peak at or under the rest of the voice (the voice bus is
  peak-normalised), thin the score under it so the change is hers, and check whisper still hears every word. Boost
  low-mids, not sub-bass: a phone speaker plays nothing under ~200 Hz.

## The vocabulary (sfxkit; read its signatures)

| Kind | Atoms |
|---|---|
| Base (sfxlib) | `white pink brown filt svf_bp fade attack_decay expdecay pan_st whoosh thump crack crackle buzz blip bell hiss thunder note saw reverb_ir` |
| Instruments | `tone glide music_box marimba pizz pad kick snare hat snap cymbal` |
| Body / bus (yawning-contagious) | `yawn_voice(dur, f0, f1, seed, breathy, formants)` (a breathy "aah"→"ooh" yawn; a dog: 760→420 Hz, high formants), `stomach_growl` (low, keep it under 260 Hz), `bus_hum(n)` (stereo bus bed: hum, road roar under 420 Hz, rattles) |
| Foley / comedy | `creak springs scratch (record scratch) cricket(s) clock_ticks breath heartbeat jolt_hit pops siren klaxon squeak owl frogs rustle glitch_burst riser slide_whistle drumroll splash bloop drip gurgle squelch buzzer wahwah bonk engine jingle pen_tick shutter crumple ticking` |
| Exam / gut / 1912 (stomach-growl) | `scribble(dur)` (pencil), `gulp()`, `balloon_inflate(dur)`, `bagpipe_sound(dur, seed, chanter, drone_f)`, `vacuum_whine(dur)`, `piano(freq, dur)` (honky-tonk upright), `rag(mus, t0, t1, bpm, gain)` (silent-film stride piano), `key_click()` (telegraph key), `projector(n)` (bed), `shush(dur)` |
| Animals / hairs / horror (goosebumps) | `honk(dur, f0, f1)` (goose), `meow(dur, f0, f1, f2)`, `cat_hiss(dur)`, `purr(dur)` (under 170 Hz), `growl(dur, seed, f0)` (a dog, under 300 Hz), `whimper()`, `hair_zip(dur, up, seed, n_ticks)` (hairs standing or lying back: a run of tiny ticks), `shiver(dur)` (brrr), `horror_stab(dur)` (a jump-scare sting), `alarm_bell(dur)` |
| Cabin / ears / baby (ears-pop) | `cork_pop(seed, f)` (an ear, or a cork, popping), `burp(dur)`, `cabin_bed(n)` (stereo jet-cabin bed, all under ~420 Hz), `chime(freq)` (the cabin's bing), `baby_cry(dur, seed, f0)` (f0=230: a grown man's sob), `sneeze()` (ah-CHOO, 0.56 s) |
| Daylight (sun-sneeze) | `tweet(seed, f)` (a sparrow: two or three quick chirps, for the silences in a daytime scene); `sneeze(seed, f0)` again: 232 Hz for a gran, 410 Hz for a kid |
| Voices that say nothing (voice-recording) | `gibber(dur, seed, f0, thin, t0, rate, sing)` (formant gibberish on a syllable clock: `thin=True` is a voice out of a phone speaker, `sing=[midi…]` holds notes for karaoke; the picture bounces on the same `|sin(rate·t)|`), `hum_voice(dur, f0, seed, inside, t0, throb)` (a closed-mouth hum: `inside` 0 = across the room, 1 = with the ears plugged: boomy low-mids that still carry on a phone speaker; an array crossfades), `hiccup(seed, f0, big)` (hic: a squeak cut off by the throat; `big=2` adds a chest thump) |
| Pond (hiccups) | `ribbit(seed, f0)` (a frog's rib-bit: two pulsed chirps, 0.36 s; 520 Hz = a small frog). In that video's audio.py: `glug()` (a swallow pitched under the speech band, for the first words), `low_thud()` (a slam heard through the body: it can sit on a word), `hic()` (a hiccup, the glasses and the cutlery) |
| Fire / water / a villain (spicy-food) | `fire_whoosh(dur, seed, body)` (a burst of flame, full band: for pauses), `fire_rumble(dur, seed, top)` (the same fire under a line: only under `top` Hz and above 5 kHz), `sprinkler_tss(dur, seed, rate, top)` (tss-tss-tss above 5 kHz; `top=True` adds 2–5 kHz for a pause), `snicker(seed, f0, n_ha)` (heh-heh-heh), `beep(freq, dur)` (a thermometer, a targeting lock) |
| Knuckles (knuckle-cracking) | `knuckle_crack(seed, n, spread, f, body, edges)` (n dry pops in quick succession: a click, a hollow pok and a small thud each; n=1 one joint, n=6 a whole hand; `edges=True` keeps only what is under 250 Hz and above 5.2 kHz, so it can sit on a word) |
| Mosquitoes (mosquito-bites) | `mosquito_whine(dur, seed, f0, bend, edges, swell)` (a thin nasal whine near 600 Hz with a wing-beat flutter; `bend` glides it up or down; it lives in the speech band, so the full sound is for pauses and `edges=True` (only above 5.2 kHz) for under words), `slap_hit(seed, edges)` (an open hand on skin: a dry crack over a thud, 0.12 s) |
| A party, an office, a tape, a net (time-flies) | `party_horn(dur, seed, f0)` (a paper party blower: it swoops up and sags; speech band, so in a pause), `page_rip(dur, seed)` (a page torn off a pad), `ratchet(dur, rate0, rate1, seed, edges)` (a tape measure paying out, a winch, a freewheel: dry clicks whose rate glides; `edges=True` keeps only what is above 5.2 kHz and runs under a line), `boing(dur, f0)` (a net or a trampoline taking a weight) |
| A lamp, a jar (fireflies-glow) | `lamp_pip(f, dur, seed, rise)` (a small round pip as a lamp comes on: a firefly's flash, an indicator; speech band, so in a pause), `glass_tink(seed, f, dur)` (something small and hard on glass: a fork on a jar, a lid on its rim) |
| A purr for a phone (cats-purr) | `purr_parts(dur, seed, rate, small, t0)` → `(body, rattle)`: a train of soft knocks, `rate` a second, that breathes in and out. The body (70–330 Hz) can hum under words on the bed bus; the rattle (260–1,100 Hz) is what a phone speaker plays: put it on the sfx bus times `pause_mask(words, n)` (1 where nobody is speaking, from 0.03 s after a word to 0.12 s before the next). `small=True`: a kitten |
| A drink, a slide, a bumper, a twitch (sky-blue) | `glug_low(seed)` (a swallow, all of it under 300 Hz with a wet tick on top: it can sit under the first words), `slide(f0, f1, dur, vib, top, harm)` (a brassy slide between two pitches: a lazy "wah", a power-down, a "hmph"; keep it in a pause unless `top` is under 300), `ding(m, dur, seed, bright)` (a pinball bumper: a short bright bar; 0.06 s and very quiet on a word, 0.1–0.15 s in a pause), `buzz_hi(dur, rate, seed, lo)` (a twitchy buzz above 5.2 kHz: it can run under a line) |
| A nose (blocked-nostril) | `sniff(dur, seed, blocked, edges, rise)` (a quick breath in through the nose that swells and cuts off; `blocked` 0..1 turns the rush of air into a thin whistle that climbs: nothing gets through; `edges=True` keeps what is above 5.2 kHz, for under a word). In that video's audio.py: `sniff_at()` (the whole sniff in the pauses, only its top under the words) |
| A screech, a scream, a bottle (nails-chalkboard) | `screech(dur, seed, f0, mute, edges, rough, rise)` (nails on a blackboard: a stick-slip squeal near 2,650 Hz, nine tenths of it between 1.8 and 4.6 kHz; it IS the speech band and it is unpleasant on purpose, so: a pause to itself, a third of a second, never above the narrator's level; `mute=True` is the same scrape with that band filtered out, about 10 dB quieter and dull; `edges=True` keeps what is above 5.2 kHz, for under a line), `scream(dur, seed, f0)` (a short comic scream, three quarters of it between 1.8 and 4.6 kHz; for a pause), `bottle_toot(dur, f, seed)` (blowing across a bottle: a round note at 392 Hz with breath on it; for a pause) |
| An elbow, a pun (funny-bone) | `zap(dur, seed, f0, edges, rise)` (an electric zap: a rough mains buzz that stutters, with crackle on top; it lives in the speech band, so the whole sound is for a pause; `edges=True` keeps what is under 250 Hz and above 5.2 kHz and runs under a line; `rise` glides it up: a charge building), `rimshot(seed)` (ba-dum tss: two drum hits and a choked cymbal, 0.42 s, stereo; for the pause after a pun). In that video's audio.py: `zap_at()` (the whole zap in the pauses, only its edges under the words), `tok()` (a knuckle on bone) |
| Stars, a ray, a study (eye-rub-stars) | `glint(f, dur, seed)` (one tiny glass note, all of it above 5 kHz: a star coming out, a ring appearing; it can sit ON a word, on the bed bus; a sprinkle of them at 5.4–8.2 kHz is a twinkle), `pew(dur, seed, f0, f1)` (a quick falling whistle with air on it: a cosmic ray; for a pause), `harpsi(freq, dur, seed)` (a harpsichord string: broken chords in eighth notes on the music bus say "a study, long ago"). In that video's audio.py: `twinkle(t0, t1, gain, seed, rate)`, `glass_run(t, notes, step, gain)` (the same stars let out whole, in a pause), `phone()` (`alarm_ring(dur, seed, 27.0, 1480.0)` is an old telephone bell; `edges=True` under a line), `tiny()` (`gibber` at 640–900 Hz, a tenth of a second: a very small voice), `ray_air()` |
| A tickle, a copier, a robot (tickle-yourself) | `nail_scratch(dur, seed, rate, edges)` (fingernails scribbling on skin: short dry strokes of noise, `rate` a second; `edges=True` keeps what is above 5.2 kHz and runs under a line, whole in the pauses), `copier(dur, seed)` (a copier printing: the motor under 280 Hz, the paper above 5.6 kHz: it can run under a line), `servo(dur, f0, f1, seed, edges)` (a robot arm's buzzy whine gliding f0 -> f1; speech band, so `edges=True` under a line). In that video's audio.py: `tiptoe(bus, t0, t1, bpm, gain)` (a sneaky pizzicato line low-passed under 320 Hz with a tick above 5 kHz on each step: an open pizzicato in the speech band put a soft word 2.7 dB over it) |
| Wings, a chain, a piano lid (one-finger) | `flutter(dur, seed, edges)` (little wings beating: a bird flying in; `edges=True` keeps only what is above 5.2 kHz and runs under a line), `chain_jingle(dur, seed, edges)` (a short chain settling: handcuffs after `lock_snap`), `piano_slam(seed)` (a grand piano's lid slamming: thump, crack, the strings going BONG, soft-clipped, 0.38 s; for a pause). In that video's audio.py: `low_whoosh` (a big move, all under 380 Hz), `piano_cluster` (several strings at once, cut short), `gibber_shout` (an indignant 'DID!' with no words); `pea_whistle` was the coach's whistle, `rag` the 1830s |
| Score | `groove(mus, t0, t1, bpm, chords, gain, seed, kick_on, snaps, arp, bass, padv, half, cutoff, sixteen)`, `drone(mus, t0, t1, midi_notes, cutoff, gain)`, `crash(mus, t)`, `bwomp(mus, t)` (comedic low blat) |
| The loop score (16 Nov 2026; below) | `fit_loop(dur)` → `(bpm, beat, bars)`, `loop_groove(mus, dur, chords, ...)`, `bar_at(t, beat)`, `riff(mus, notes, beat, ...)` (a hook that comes round every two bars), `steel_pan(m, dur, seed)` (a bright sunny bar), `shaker(mus, t0, t1, beat)` (sixteenths above 6.5 kHz: it can run under words), `claps(mus, t0, t1, beat)` (on 2 and 4), `twang(f0, dur, seed, bend)` (a plucked string that bends: a line going taut, a rope let go; for a pause) |
| A kitchen and a race (same-way-circles) | `eggbeater(dur, rate0, rate1, seed, edges, whirr)` (a hand crank: gear teeth in pairs over a wiry whirr, gliding from one speed to another), `whisk_beat(dur, rate, seed, edges)` (cream being whisked, with a wire tick on the bowl now and then), `snip(seed, edges)` (scissors, 0.16 s), `patter(dur, rate, seed, edges)` (small quick feet in sneakers), `tiny_crowd(dur, seed, edges, up, down)` (a small high "yaaay": whole in a pause only, it lives in the speech band). `edges=True` keeps only what is above 5.2 kHz, for under a line |
| A steamed window, a flower pot, a scanner (mirror-signature) | `glass_rub(dur, seed, f0, f1, shake, edges)` (a fingertip squeaking over wet glass from f0 to f1 Hz; `shake` = a hand that can't write; speech band, so in a pause, `edges=True` under a line; in that video's audio.py `rubs()` plays two at once as mirror images, one climbing in the right ear while the other falls in the left), `pot_smash(seed)` (a clay pot on the floor: thud, crack, shards, soil), `mri_knock(dur, rate, seed, edges)` (a scanner's hollow knocks over a hum: a bed that is also a beat), `boop(dur, seed)` (a nose being booped, 0.12 s; it can sit on a long vowel) |

| A chimp, sleigh bells (flip-the-face) | `chimp_hoot(dur, f0, f1, seed)` (one "ook": rising f0 to f1 = pleased, falling = unsure; for a pause), `chimp_scream(dur, seed, f0)` (a rough scream that breaks upward and shakes, 0.5 s; for a pause), `sleigh(dur, seed)` (one shake of sleigh bells, stereo, all above 5.4 kHz: it can be the beat under a line). `src/qc_gags.py` in that video measures every gag in its own window |
New reusable atoms go into the skill's `template/src/sfxkit.py` (and the video's copy), not only into one audio.py.

## The loop score (since 16 Nov 2026)

**What.** The showcase the owner loved (13 Nov 2026) had a score fitted to an exact number of bars: 8 bars across its
15 s, so when the picture cut back to frame 1 the music was on bar 1 again and the loop had no seam. Every Short's
score is now built on that grid.

```python
BPM, BEAT, BARS = loop_groove(mus, DUR, ["F", "Bb", "C", "F"], gain=-4, seed=10)   # groove() from 0 to DUR at the fitted tempo
riff(mus, [(0, 77), (0.75, 81), (1.5, 84), (2.5, 82), (3, 81), (3.5, 77)], BEAT, every=4)   # a hook on the same grid
shaker(mus, 0.0, DUR, BEAT); claps(mus, 0.0, DUR, BEAT)                              # when the place is sunny
silence(mus, [(c["punch"] - 0.02, c["punch_end"] + 0.3), ...])                      # the dead stops cut holes; the grid runs on
```

- `fit_loop(dur, lo=100, hi=128, want=112)` picks the bar count whose tempo lies in the range and nearest `want`, a
  multiple of 4 first (27.3 s: 12 bars at 105.5 BPM; 29.9 s: 14 bars at 112.4). Give `lo` / `hi` / `want` for a slow or
  a fast piece (a lullaby: `lo=60, hi=80, want=70`), or `bars=` to fix the count.
- **A section changes on a bar line:** `groove(mus, bar_at(c["mech"], BEAT), bar_at(c["payoff"], BEAT), BPM, [...])`
  (one tempo for the whole Short; what changes is the chords, the instruments, half time, the cutoff). For sections
  build each with `groove` on the grid instead of one `loop_groove`, starting the first at 0 and ending the last at
  `DUR`.
- **The last bar leads into the first:** two pickup notes in the last beat (`mus.add(steel_pan(84, 0.3), DUR - BEAT, ...)`,
  `DUR - BEAT / 2`), or the button's ding. Nothing rings past `DUR`: a tail that is cut at the loop clicks.
- The direction sheet's sound rule (direction.md rule 16) sits on top: four dead stops or more, each 0.25 s or longer
  (`silence`), full silence before the payoff and then the biggest hit, one instrument or motif for him and one for the
  second character or the idea, a sound for every picture event.
- A groove that starts on frame 0 plays under the hook's first words: keep it low there (`gain`), or cut the first
  half bar with `silence` and let it enter after the first word, as before.
- Check: `fit_loop` printed bars × 4 × BEAT = DUR; listen to (or measure) the join: the last 0.5 s followed by the first
  0.5 s of `stems/music.wav` has a beat where the bar line is and no gap.

## Rules that made the last Shorts work

- **Every beat has a sound; every sound has a beat.** Whoosh into each cut (−0.2 s), a hit on each reveal, object
  sounds for props (the lamp click, the soap squeak), and a riser into a big moment.
- **Punchline SFX go just AFTER the punchline word, never on it.** Buzzer after "Nope", wah-wah after "meh", bwomp on
  "raisins" +0.02. On the word, they mask the joke.
- **The music drops out for every punchline** and for silent reaction beats. It comes back under a new line only
  after its first words.
- **Silence is a sound.** One cricket in the stare, the room tone alone before "Probably."
- **Score per section** changes with the story: a lullaby for sleep, a bouncy pizzicato/marimba groove (108–120
  BPM) for the mystery, a minor drive for the mechanism, a sneaky walk for the proof, a rise into the reveal, a
  resolution on the button. It is cut by a record scratch when the story breaks.
- **Beds live under the speech band.** A road/traffic bed filtered 120–900 Hz plus window rattles put 49 words under
  10 dB in yawning-contagious's first mix; the same beds low-passed to ~420 Hz (and rattles halved) fixed most of it.
  Long SFX tails (a 1.2 s wah-wah, a cymbal, a music-box note) ring into the NEXT line: keep punchline tails shorter
  than the gap, or end them before the next word.
- **A gag's sound has to be heard.** qa.py only checks that the words are clear. After the mix, measure each joke sound
  in `mix.wav` (RMS over its own window): it should sit about −19…−24 dB in its gap, with the voice at about −16.
  In ears-pop's first mix the burp was at −30 and the padlock at −31: clean, and inaudible on a phone.
- **A tune is a gag, not score** (time-flies, 9 Oct 2026). A melody the viewer knows (a music box, a jingle) goes on the
  `sfx` bus, its notes in pauses. On the music bus it was 10 dB louder than any groove, so `master()`'s normalising
  pushed every groove down to −39…−46 dB, and its notes under the last line put both words under 4 dB.
- **Say it on the word, do it in the pause** (fireflies-glow, 9 Oct 2026). When the thing the line names makes a sound
  that lives in the speech band (a flash's pip, a bell), the picture and the sound happen together in the pause AFTER
  the word, not on it: "he flashes," pip pip. A sound in a 0.2-0.3 s pause must end 0.1 s before the next word, its
  tail included; and a groove starts after the first word of its line.
- **The sfx bus is peak-normalised too** (sky-blue, 11 Oct 2026): `master()` scales the sfx + bed bus to its loudest
  moment, exactly as it does the music bus. Turning the loudest gag down 5 dB brought every other gag up 3 to 4 dB.
  Move the whole bus with `levels={"sfx": ...}`, set the gags against each other, and re-run `qc_gags.py` after
  every change.
- **A short transient cannot be made louder by gain on a peak-normalised bus** (mirror-eyes, 24 Oct 2026): the scissors' SNIP sat at
  -26 dB in its gap whatever its gain, because it was the bus's peak. Soft-clip such a sound (`np.tanh(3.2 * y) / np.tanh(3.2)` after
  normalising): the same peak, much more body (-19.9 dB). Start a gag's window after the word's tail, or it measures the narrator.
- **The room-tone bus is scaled to its loudest bed as well** (eye-rub-stars, 13 Oct 2026): turning one world's bed down
  (a station's hum) brought every other room tone UP 4.5 dB. Set the beds against each other with their own factors,
  then move the bus with `levels={"amb": ...}` (the house level is -17).
- **Turning every groove down changes nothing** (blocked-nostril, 11 Oct 2026): `master()` scales the music bus to its
  loudest moment, so a groove's `gain` only sets it against the other grooves. When words are masked by the score all
  through a Short (soft line endings: "shifts,", "hours...", "now."), move the bus: `levels={"music": -14}` (the house
  level is -11) and, if needed, `duck={"music": 0.74}`. Thirteen words under 10 dB became three.
- **A sound that is unpleasant on purpose is a ladder, not a level** (nails-chalkboard, 12 Oct 2026). The screech was
  heard five times, each in a pause of its own, a third of a second long and a step louder than the last (−21, −22,
  −19, −17, −16 dB in their gaps, the narrator at −17): the last one is the loudest thing in the Short and still not
  above her. Set the steps against each other with one list of gains at the top of audio.py, then move the whole bus.
  A soft-clipped sound (`tanh`) reads about 7 dB louder than its peak says: measure it, don't trust the gain.
- **A before-and-after in sound must be the same sound.** The "muted" scrape is the screech's own samples with the
  band filtered out, normalised by the UNFILTERED peak (not its own), so it is honestly about 10 dB quieter; it was
  then lifted 4 dB so a phone plays it, and the README says so.
- **All-top sounds overshoot after AAC.** A buzz above 5.2 kHz, a glass tick and the subscribe click together read
  −1.90 dBTP in the mix and −0.94 in the MP4 (a FAIL). Turn such a pile down and give `master()` a lower ceiling
  (`ceiling=-2.4`) when a Short ends on top-heavy sounds.
- **Keep the voice ≥ 12 dB** above everything in the speech band (qa.py measures content words):
  - turn down the cue that masks a word;
  - move a hit off the word;
  - low-pass a bed under whispers.
  Never push the voice to fix a mix.
- **Sharp transients (cracks, splashes) overshoot after AAC.** Soften attacks, keep SFX above 16 kHz out (mixlib
  low-passes the SFX bus), and let the −1.9 dBTP ceiling do the rest. qa.py checks the delivered file (≤ −1 dBTP).

## Commands

```sh
cd videos/<slug>/src && $PYTHON audio.py ../.work     # ≈1–2 min; prints LUFS and true peak
$PYTHON qc_audio.py ../.work                          # per-shot stem levels + words under 10 dB (all words)
```

## Recorded CC0 one-shots and the studio chain (added 2 Oct 2026)

- `cc0(name, seed, pitch, gain, stereo, room)` plays Kenney's CC0 sounds from the repo's shared `assets/sfx/kenney/`
  (impact, interface, ui, rpg; CREDITS.md lists the packs). A family name (`rpg/chop`, `impact/footstep_wood`,
  `interface/drop`, `ui/click` …) picks a variant by seed; `cc0_list()` shows them. It sparse-checks `assets/sfx`
  out on first use and decodes in memory; if the folder can't be had it warns and plays a synthesized stand-in.
  `CP_SFX=<dir>` overrides the folder. CC0 only: never Sonniss, NC packs or the Freesound API.
- Physics impacts: `for t, v, a, b in phys_hits(WORK, "<body group>", min_speed=80)` with `hit_gain(v, …)`.
- Recorded sounds follow the same rule as synthesized ones: the punchline SFX lands after the word, and nothing
  loud sits on a spoken word. In the toolkit test, chops at −12 dB on "chop, chop, chop" and footsteps/the
  subscribe bell at −22 dB masked words (SNR 3–4 dB); −21, −40 and −32 dB fixed it.
- mixlib's studio chain (pedalboard 0.9.25 in ~/.cache/cp/venv; default when importable, `CP_STUDIO=0` turns it
  off): voice compressor 3:1 with a ≤3 dB transient shave, master glue 1.6:1, true-peak brickwall limiter.
  On onion tears it raised content-word SNR 15.4 → 17.8 dB and true peak after AAC −1.19 → −1.79 dBTP at −14 LUFS.

- **`pops(times, bus, gain)` takes a LINEAR gain** (tongue-clover, 11 Nov 2026), unlike most helpers here (dB): pass `db(-21)`, never `-21`, or the sprinkle becomes the bus peak, the bus normalises to it, and every other gag drops out of the mix (qc_audio.py's per-shot table shows the sfx column near -80 dB).

## Hitstops (8 Nov 2026, the video-quality research)

Every `CAMERA["hit"]` gets a layered hit on its frame, made to be heard on a phone (a phone speaker plays little below
about 600 Hz, so the body sits at 300-950 Hz, not under 220): a crisp transient, a body, a short bright tail, on top of
the beat's own sound (the stamp's thud, the chomp), with the music already out (`silence`) or dipped:

```python
for _th in (c["long"] + 0.06, c["past"] + 0.08):                    # the CAMERA["hit"] times
    sfx.add(pan_st(filt(snap(51), "highpass", 1800), 0.0), _th, db(-20))
    sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), _th + 0.004, db(-17))
    sfx.add(cymbal(52, 0.45), _th + 0.01, db(-31))                  # cymbal() is already stereo: no pan_st
```

**How loud is each gag next to the voice? (27 Dec 2026, fold-at-this-line)** `$PYTHON ~/.claude/skills/cp/bin/gag-levels.py ../.work "clap+0.03,kn[3]:0.11,clang" --hush heart_end,clang`
after audio.py: the level of each cue you name in the mix next to the median word, and how much of the hush before the payoff is really silent (under -45 dB). A gag lands at 0 to +3 dB over the median word (HONK -15, voice -16), the payoff's hit is
the loudest of all, a filler (a harp, a whoosh) stays 2 to 8 dB under the voice. That run's first mix had it upside down: the harp loudest, the payoff third, and the tent's murmur filling the "silence".
