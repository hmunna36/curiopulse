# Bring Your Phone CLOSER. Does the Wreath SPIN? — Short (29 s)

**Final file:** [`rings-spin-short.mp4`](rings-spin-short.mp4)
MP4 · H.264 High · 1080×1920 (9:16) · 30 fps · AAC 48 kHz stereo · 29.2 s · −14 LUFS integrated, ≤ −1 dBTP.
Captions for YouTube: [`rings-spin.srt`](rings-spin.srt). Cover: [`cover.jpg`](cover.jpg).

A snowed-in mountain hut at night. The hiker presses his nose flat on the round window of his door; round the window hangs a
wreath with two rings of iced cookies. The same rig, narrator, captions and light as every Short.
The look is the cinematic lighting (`publish.json` "look": "cine"): warm lamps over snow (`LIGHTS.lanterns`, a shallow pool) in
every shot, `LIGHTS.diagram` inside the peephole.

**Direction record:** [`NOTES.md`](NOTES.md).

## The plan

- **Spine:** you think the wreath is turning, but every cookie is glued down, because through a tiny peephole "closer" looks like "sideways".
- **Button, written first:** "Now pull your phone away. It spins BACK." (the phone has to go away before it can come closer again: the loop is a movement of the viewer's own arm).
- **Hook formula:** The Direct Address, as a test: "Stare at his nose, and bring your phone closer."
  (The two that lost: The Impossible Claim, "These cookies are glued on. Bring your phone closer and they spin.", which gives the
  answer away; The Question, "Does this wreath spin when you bring your phone closer?", which orders nothing.)
- **The control is in the Short:** the blue door has the same wreath with the cookies standing straight. The same move, and nothing turns.

## Narration (61 words, performed)

Directed in [`src/script.txt`](src/script.txt), one take per block. The gaps after "closer" are the viewer's: the phone needs a second to travel.

> Stare at his nose, and bring your phone closer. It SPINS!
> Those cookies are glued on. Your BRAIN did that.
> Now try straight cookies. Closer... *[deadpan]* Nothing.
> Scientists think each brain cell sees one cookie, through a peephole. If it leans, closer looks like... SIDEWAYS!
> Monkey brains fall for it too... fifteen milliseconds late.
> Now pull your phone away. It spins BACK.

## Publishing

| Platform | Link | Release |
|---|---|---|
| YouTube Shorts | https://youtube.com/shorts/LB9bKhyUDgw | 22 Dec 2026, 23:30 IST (cover also set in Studio) |
| Instagram Reels | scheduled in Meta Business Suite (Instagram only, cover set) | 23 Dec 2026, 18:30 IST |

**Title:** Bring Your Phone CLOSER. Does the Wreath SPIN? 🎄

**Description, tags, Reels caption, "Next up" comment:** in [`publish.json`](publish.json).
**Playlist:** Your Brain Is Weird
**Length arm:** tight (25–30 s), from `yt.mjs next-slot`: 29.2 s, 61 words.
**The viewer's test:** stare at his nose and bring the phone closer: the two rings turn, one each way; pull it away and they turn back.
**Answer line (spoken, starts at 4.4 s):** "Those cookies are glued on. Your BRAIN did that."
**Moods:** cold on "Nothing.", warm on SIDEWAYS, plain in every test. **Depth:** falling snow in 8 of the 15 shots.
**The loop:** "It spins BACK." leaves the phone at arm's length, and the first line asks to bring it closer. No pill, nobody says "subscribe".
**Caption question:** "Did yours spin? Yes or no?"

## Story and shots

| Time (s) | Shot | Picture |
|---|---|---|
| 0.0–2.9 | `hook` | the red door, his nose and palms flat on the pane inside the wreath; a ring closes in on his nose; from "bring" on the picture comes closer (1.0 to 1.5 times) and a small sign shows a phone moving to an eye |
| 2.9–4.4 | `spins` | extreme close-up, still closer, his eyes go round |
| 4.4–6.6 | `glued` | a snow monkey hauls at a cookie, he holds up GLUE; SPROING, it flies off |
| 6.6–8.6 | `brain` | the top of his head opens like a lid: a pink brain, and BRAIN CELLS (a tag names them once) looking over it, one with a spyglass |
| 8.6–10.5 | `straight` | whip to the blue door: SPLAT, the monkey's face on the pane; on "straight" its cookies stand up, clack clack clack, round the ring |
| 10.5–12.3 | `closer2` | the same move as the hook: nothing turns |
| 12.3–13.2 | `nothing` | the monkey, deadpan |
| 13.2–14.9 | `cells` | ten cells pop out round the red wreath, a spyglass each |
| 14.9–17.5 | `peep` | one cell, one cookie; what it sees swells out of its spyglass; he peeks up from below |
| 17.5–20.3 | `lean` | the peephole, held: the lean is marked, then "closer" slides the edge to the left, an arrow and his eyes with it; the cell points; silence |
| 20.3–21.7 | `side` | all ten point the same way, arrows run round the rings, one each way |
| 21.7–23.7 | `monkey` | over the monkey's shoulder, then its face: spirals in its eyes, its hat hops up over a pink brain and three cells of its own |
| 23.7–25.7 | `late` | +0.015 s vs a REAL spin; the fourth cell arrives late; it topples into the snow |
| 25.7–27.1 | `away` | his face, sorry to see you go; on "away" the picture starts to back off |
| 27.1–29.2 | `back` | the same unbroken move (2.46 down to 1.0 times): the wreath gets smaller and turns the other way; he is all smiles on "BACK"; the picture of frame 0 |

## The illusion, measured

- Both wreaths are drawn once (`rsBuildWreaths` in `src/web/rs_world.js`) and only ever scaled: no frame of a test can turn them. (On "straight", 9.1–9.6 s, the blue door's cookies
  stand up one after another; the test on them starts at 10.5 s, with the still picture again.)
- On the finished frames (polar correlation of both rings between two frames, the scale taken out): the real turn is 0.0° in both rings, in the hook (0.0 to 2.7 s), on the straight cookies (10.7 to 12.0 s) and on the way back.
- What a motion detector is told while the picture grows (the sideways share of the flow along the edges, 0.5 is the most a slanted edge can
  give): leaning cookies +0.39 inner and −0.40 outer; straight cookies −0.01 and −0.01.
- The geometry follows the published figure: two rings of tilted tiles, each with one light and one dark long side, on a ground of the same
  middle brightness, the two rings tilted opposite ways. Ours lean 36° instead of 45°, so the slide in the peephole is more sideways than up; the predicted
  strength is within 5 % of 45°. Cookies, fir and drawing are our own.

## Sound design

- **The motif:** a wind-up music box. It runs forwards while the picture comes closer to the leaning cookies, runs down on the straight ones, and the
  same samples play backwards when the phone is pulled away.
- **Hits:** his nose on the pane, the door creaking under the monkey, SPROING, the lid's pop, SPLAT, ten drips round the ring, SIDEWAYS (the biggest), three dings on time and one late, snow.
- **Score:** 14 bars at 114.9 BPM fill the Short exactly, so bar 1 comes round on frame 0; five dead stops (after SPINS, after the sproing, round "Nothing.", before
  SIDEWAYS, round "late.").
- **Mix:** voice first, effects step round the words, −14 LUFS, true peak ≤ −1 dBTP after AAC.

## Science notes

| Claim | Status | Sources (two, independent) |
|---|---|---|
| Two rings of slanted tiles seem to turn, one each way, when you look at the middle and come closer, and turn back when you move away | established (the Pinna-Brelstaff illusion) | Pinna & Brelstaff, *Vision Research* 2000 (40:2091–2096), as described by [MathWorld](https://mathworld.wolfram.com/Pinna-BrelstaffIllusion.html) · [Luo et al., *J Neurosci* 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6445985) · [Michael Bach](https://michaelbach.de/ot/mot-PinnaBrelstaff/) |
| A picture that grows and shrinks on the screen does it too, with the viewer still | established | Michael Bach's animation (same page) · Gurnsey & Pagé 2006, cited by MathWorld |
| Without the lean there is (almost) nothing | established; "Nothing." is the joke, "greatly weakens" is the finding | MathWorld ("removing the slant greatly weakens the effect") · Luo et al. 2019 (their 0° patterns are the no-illusion control) |
| Each motion cell sees only a small patch, and through a small window a slanted edge seems to move at right angles to itself, whatever it really does | established (the aperture problem) | [Marco Bertamini, University of Liverpool](https://www.liverpool.ac.uk/~marcob/Trieste/aperture.html) · [PMC4697620](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4697620/) |
| That this is what makes the rings turn | the leading idea, so she says "Scientists think"; Luo et al.: "presumed", and "there is room for alternative explanations" | Luo et al. 2019 · Bach (a second, whole-ring effect on top) |
| Monkeys fall for it too: the brain cells that answer to real turning answer to the fake one, about 15 ms later | one study, two male macaques, said as "monkey brains"; in people the same brain area answers to both | Luo et al. 2019 ("They require an extra 15 ms to reliably discriminate the illusion"), [SfN's summary](https://www.sfn.org/publications/latest-news/2019/02/19/brain-represents-optical-illusion-as-delayed-reality) · in people: Pan et al., *Human Brain Mapping* 2016 (37:2097–2113); [Budnik et al., *Perception* 2016](https://journals.sagepub.com/doi/10.1177/0301006616652051) |

Left out on purpose: how many people see it (no figure found), and any claim that the rings turn by a given angle.

## Ship review

**Round 0 (stills, before any render).** Cells were 70 px wide and washed out by the bulbs' glow (now 1.5 times larger, the glow cut out of them); the GLUE bottle was cropped; captions sat on the monkey's eyes; the
fur's inner layer cast paper-like shadows (now paint); a sliver of light beside the wreath (an arc that ran past a full circle); the wide shots stood on empty blue snow (lantern, potted fir,
skis, firewood); the peephole close-up showed an empty window (he peeks up from below). Cookies lean 36 degrees, not 45: the slide in the peephole is more sideways than up.

**The silent test (a fresh reader, only the caption-free sheet).** What it said: "a kid looks out through a wreath made of biscuits; a monkey tries to yank it, the kid has glued it; pink eyeball creatures study one tilted biscuit, then arrows suggest the rings turn
opposite ways; the monkey goes dizzy; probably an illusion where a fixed wreath seems to spin". Eleven fixes from it:
1. no picture told the viewer what to do: a small sign, an eye and a phone moving toward it (away from it at the end);
2. the pressed nose read as a pig's snout, "possibly an insult": paler, smaller, small nostrils, and his palms flat on the pane beside it;
3. "skull opens, eyeballs inside, I'd read germs": a pink brain with folds in a lit head, the cells looking over it;
4. the straight cookies had no cause: on "straight" they stand up one after another round the ring;
5. the tube read as a barrel: a brass spyglass;
6. his eyes were half shut on the first frames of the close-up: no blink there;
7. the peephole shot ("dim, abstract", the swipe point): the place at full brightness, his eyes under it following the edge, an arrow going the way the edge goes;
8. the blue arrows seemed to turn his head: moved onto the inner ring of cookies;
9. "+0.015 s of what?": "vs a REAL spin";
10. the mat's joke said nothing: WIPE YOUR NOSE;
11. the wreath was cut off beside the monkey: the camera shows all of it.

**Round 1 (full render).** qa.py 24/24 (56.0 MB, -14.03 LUFS, -1.79 dBTP, speech 18.2 dB over the rest, whisper 61 of 61 words); warnings: no mood, no depth, no flash. Shared checks: the picture landed on 12 of 17 key words; 12 small
sounds buried. Fixed: a ring closes in on his nose on "nose"; the lean peaks ON "leans"; the picture starts to go on "away"; he is all smiles on "BACK"; cold light on "Nothing.", warm on SIDEWAYS; falling
snow in 8 shots; the number off the watermark; the snow bank had a hole; two short breaths in the score (before "It SPINS!" and before "It spins BACK."); seven small sounds raised, the late ding lowered.

**Round 2 (full render).** qa.py 24/24 (55.8 MB, -14.03 LUFS, -1.77 dBTP, 17.1 dB, 61 of 61 words). The picture landed on 15 of 17 key words (88 %, 58 % at a random moment). A fresh second look at the finished sheets: 7 of the 11 old problems FIXED, 3 PARTLY,
1 STILL THERE, three new ones, ONE MORE PASS. All taken:
- the pressed noses still read as pig snouts: his is now a plain pale patch like the ones on his palms, the monkey keeps its two nostrils and no disc;
- the monkey's eyes were black wheels with bent spokes on white discs in a red face, which a few people could take for a hateful symbol: plain violet spirals;
- cells with knobs read as germs or a virus: their branches fork like a nerve cell's, and a tag names them once, BRAIN CELLS (7.5-8.5 s);
- the monkey had no brain on screen: a pink one under its hat, with the same cells;
- the small spyglasses read as bees: no dark bands on them;
- captions over the mat's words in the wide shots: moved up;
- the wreath was cropped by a punch-in at 5.4 s: no punch there (a zoom also makes the "glued" rings turn);
- the pull-away jumped by a fifth at 27.13 s: `away` and `back` are one unbroken move now, 2.46 to 1.0;
- `peep` to `lean` was a near-jump cut: the lens is now a third bigger and he a quarter smaller, a real change of framing.

**Round 3 (full render, shipped).** qa.py 24/24 (29.23 s, 55.5 MB, -14.03 LUFS, -1.77 dBTP, speech 17.1 dB over the rest, the weakest word 9.6 dB, whisper 61 of 61 words); the one warning is the flash-forward, left out on purpose (NOTES.md rule 4).
Shared checks: stills ok, rhythm ok, sound ok, words ok (13 of 17 key words, 76 % against 54 % at a random moment), sfx LOOK (10 small sounds under words stay small: they are the edges of sounds that are whole in the pauses). All points of the second look taken and checked on the sheets.

| # | Item | Score | Evidence |
|---|---|---|---|
| 1 | The test, the hook and the answer | 8 | "Stare at his nose, and bring your phone closer. It SPINS!" by 3.0 s; frame 0 tight, his head about 390 px; the answer at 4.43 s. Not above 8: nobody has yet tried it on a phone |
| 2 | Retention | 8.5 | the phone moves at 1.4-2.9 s, 10.5-12.3 s and 26-29 s; no explanation before 13.2 s; a new picture every 1.95 s |
| 3 | Story | 9 | it spins, it is glued, the straight one does not, why, sideways, the monkey too, it spins back |
| 4 | Show, don't tell | 9 | the control is a second door; the reason is one picture down a spyglass |
| 5 | Narration | 8.5 | untagged takes, 158-413 Hz; all words understood |
| 6 | Comedy | 8.5 | GLUE and the SPROING, SPLAT, "Nothing.", the cell that comes late |
| 7 | Look | 9 | a dressed night place, warm lamps on snow; saturation 48-67 |
| 7b | Safe area | 9 | qa/safe_sheet.png: every caption, sign and number inside the zone |
| 7c | Camera and light | 8.5 | two whips (8.57, 21.73 s), one punch-in (late), cold and warm once each, snow in 8 shots; no zoom on the leaning rings outside the test |
| 7d | Acting and timing | 8.5 | eyes cross and roll, palms on the glass, a hitstop on the sproing, snapRamp on the lid, the bottle, the cells |
| 8 | Sound | 8 | seven dead stops; a music box forwards and backwards; not heard by anyone |
| 9 | Science | 9 | the README's table; "Scientists think" on the leading idea |
| 10 | Packaging | 9 | 48 characters; the cover does the illusion itself; "Did yours spin? Yes or no?" |
| 11 | The loop | 9 | last frame against frame 0: 2.2 of 255 apart; "BACK." and then "Stare at his nose" with the phone at arm's length |
| 12 | The direction record | 8.5 | 21 of 21 answered |

**The rebuild proof (22 Dec 2026).** `src/build.sh` on a clean copy, one pass instead of fifteen joined pieces: the mix is the same byte for byte, and no frame differs from the shipped file by more than 1.14 of 255 on average (two encodes of the same pictures).

## Rebuild

`src/build.sh` rebuilds the MP4 from the committed narration takes in about 10 minutes: python3 (numpy, scipy, soundfile, pyloudnorm, pillow, certifi;
pedalboard for the studio mix chain), node with playwright-core and an installed Chrome, ffmpeg with libx264/aac. For a changed line, `src/build.sh --synth`
with `ELEVENLABS_API_KEY` set. The cover: `src/cover.sh`.
