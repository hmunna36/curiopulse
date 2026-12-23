# This Face Looks FINE. Now Flip Your Phone 🙃 — Short (30 s)

**Final file:** [`flip-the-face-short.mp4`](flip-the-face-short.mp4)
MP4 · H.264 High · 1080×1920 (9:16) · 30 fps · AAC 48 kHz stereo · 29.6 s · −14 LUFS integrated, ≤ −1 dBTP.
Captions for YouTube: [`flip-the-face.srt`](flip-the-face.srt). Cover: [`cover.jpg`](cover.jpg).

Christmas Eve: the hiker is stuck upside down in a chimney in a Santa suit, beaming. His eyes and his mouth are turned round in his face, and
nobody notices until the picture is turned. Same narrator, captions and light (`publish.json` "look": "cine") as every Short; his face is drawn
again with real eyelids, irises, lips and teeth, because the rig's round eyes have no right way up.

**Direction record:** [`NOTES.md`](NOTES.md).

## Narration (57 words, performed)

Directed in [`src/script.txt`](src/script.txt), one take per block. The gap after the hook is the viewer's own flip; the gap after "creepy" is the turn.

> This face looks fine! Now flip your phone! … His eyes and mouth are upside DOWN! … Say STOP when it gets creepy... … Just past sideways... right? …
> Your brain only REALLY reads faces the right way up. … Upside down? It just counts. Two eyes, one mouth, FINE! … One lab's CHIMPS fell for it too! …
> Now show someone, and say... *(loop: "This face looks fine!")*

## Publishing

| Platform | Link | Release |
|---|---|---|
| YouTube Shorts | https://youtube.com/shorts/KDGLNos36JU | 24 Dec 2026, 23:30 IST |
| Instagram Reels | scheduled in Business Suite (Instagram only) | 25 Dec 2026, 18:30 IST |

**Title:** This Face Looks FINE. Now Flip Your Phone 🙃
**Description, tags, Reels caption, "Next up" comment:** in [`publish.json`](publish.json).
**Playlist:** Your Brain Is Weird
**Length arm:** tight (25–30 s), from `yt.mjs next-slot`; topic kind TEST · FACE OR ILLUSION; subscribe arm none; opening arm none.
**The hook formula (hooks.md):** Contrarian Flip. The belief is stated ("This face looks fine!") and the viewer's own hand rejects it two seconds later. The other two
candidates: The Question ("What's wrong with this face? Flip your phone!"), The Mistake ("You just missed something. Flip your phone!"). The first sentence is the title.
**The viewer's test:** turn the phone upside down while looking at the face: a smile becomes a snarl. Then, phone back, say STOP while the wheel turns him.
**Answer line (spoken, starts at 4.89 s):** "His eyes and mouth are upside DOWN!"
**The loop:** the last line is half a sentence, "Now show someone, and say...", and the first line ends it: "This face looks fine!". The chimp's phone plays this Short; the picture
goes into its screen, which is frame 0. No pill, nobody says "subscribe".
**Caption question:** "Did you spot it before you flipped? Yes or no?"
**Cover:** [`cover.jpg`](cover.jpg), a frame of its own (`SC.cover`): his face, FLIP YOUR PHONE.

## Story and shots

| Time (s) | Shot | Picture | Size |
|---|---|---|---|
| 0.0–1.5 | hook | his face upside down in the chimney; the mark FINE lands on his hat on "fine" | X |
| 1.5–4.6 | flip | closer; a phone turns over; the chimp elf drops in head down and screams; a card only a turned phone can read: OOPS!, then FLIP BACK! Two seconds to do it | C → M |
| 4.6–6.3 | answer | the picture turns over; the mark FINE falls off; arrows ring his eyes, his mouth | M |
| 6.3–8.2 | upside | the face alone; DOWN! lands on it; then an eye, the other eye, the mouth turn round and he is handsome; they spring back | X |
| 8.2–9.5 | stop | a peppermint wheel, his head through the hole; the chimp puts up a STOP paddle | W |
| 9.5–12.0 | wheel | one unbroken turn at one speed; SAY STOP! | C |
| 12.0–13.6 | side | the arc he has turned, and the flag where people in the lab said stop: 97° | M |
| 13.6–14.6 | right | very close: his eyelids come up from below | X |
| 14.6–16.9 | why | FACE CHECK: the brain, an elf with round glasses, reads a snowman, a gingerbread man, a reindeer: tick, tick, tick | M |
| 16.9–18.7 | alarm | him, the right way up: OOPS! | C |
| 18.7–20.7 | count | he drops in upside down; relief; it counts on its fingers | M |
| 20.7–22.2 | two | 1, 2, 1 | X |
| 22.2–23.3 | fine | the stamp | C |
| 23.3–24.9 | chimp | the CHIMP LAB: the chimp at a touch screen, thumbs up, FINE | M |
| 24.9–26.7 | chimp2 | the screen turns him over; the chimp looks, and looks, and screams | C |
| 26.7–29.3 | button | the chimp holds its phone out to us, "shhh"; into the screen | M → X |
| 29.3–29.6 | loop | frame 0 | X |

## Sound design

- **Beds:** wind in the chimney, a desk's hum, a lab's air, all under 420 Hz or above 5 kHz.
- **Hits:** the FINE mark, the turn-over, three clicks and a ding for the features, the wheel's pegs at one speed with a drum roll, the stamp (the biggest hit, after 0.3 s of
  silence), the chimp's hoot and two screams (new in sfxkit: `chimp_hoot`, `chimp_scream`, `sleigh`).
- **Score:** 14 bars at 113.5 BPM fill the Short exactly; sleigh bells on the beat, a music box. Seven dead stops.
- **Mix:** voice first, −14 LUFS. `src/qc_gags.py` measures each joke in its own window.

## Science notes

| Claim | Status | Sources (independent) |
|---|---|---|
| A face whose eyes and mouth are turned upside down looks normal when the whole face is upside down and grotesque when it is upright | established | Thompson 1980, *Perception* 9:483–484 · Bartlett & Searcy 1993, *Cognitive Psychology* 25:281–316 · Psalta et al. 2014 (PMC4191594) |
| "Just past sideways": people watching such faces turn on a disc said the change came after about 97° (from upside down) | one study measured the angle; two others found the change gradual, not a jump, so the line is a question to the viewer and the label says "in the lab" | Stürzel & Spillmann 2000, *Perception* 29:937–942 · read through Lewis 2001, *Perception* 30:769–774, who gives the numbers (97° one way, 118° the other) and the doubt |
| "Your brain only REALLY reads faces the right way up": we are far better at upright faces | established (the face inversion effect) | Yin 1969 · Valentine 1988 · both reviewed in PMC4191594 |
| "Upside down, it just counts": it sees the eyes and the mouth but not that they are turned | a comic short form of a measured fact: with both faces upside down, people called a normal and an altered picture of one person different only 14.8 % of the time (12 people) | Psalta, Young, Thompson & Andrews 2014 (PMC4191594) · Bartlett & Searcy 1993 |
| Why (left out of the words): "whole face against parts" is the usual account; the York group argues it is the eyes and the mouth themselves that are read one way up | debated | Maurer, Le Grand & Mondloch 2002 · Psalta et al. 2014 |
| "One lab's chimps fell for it too" | one study, said as one study | Weldon, Taubert, Smith & Parr 2013, *Animal Cognition* 16:691–700, and its 2012 conference abstract (same group). Rhesus monkeys: yes in Adachi, Chou & Hampton 2009 and Dahl et al. 2010, no in Weldon et al. 2013: not mentioned in the Short |

## Ship review

Three rounds on the finished film, after stills all the way; two fresh viewers who had not read the script (one on the caption-free sheet before the first render, one on the
sheets of the first cuts). The gate: `qa.py` 24 of 24 (one warning: no flash-forward, on purpose, NOTES.md rule 4).

| # | Item | Score | Evidence |
|---|---|---|---|
| 1 | Test, hook, answer | 8 | the phone hand turns the phone; "your" is the seventh word; frame 0 is his face, 576 px wide; whoever turns the phone has the awful face from about 3 s, everyone else at 4.9 s, where the answer starts (4.89 s) |
| 2 | Retention | 8 | at 5 and 8 s the viewer is still on the first test, at 10 and 13 s on the second (say STOP); the explanation starts at 14.6 s; no still stretch of 0.6 s |
| 3 | Story | 9 | the last line is half a sentence that the first line ends |
| 4 | Show, don't tell | 9 | the parts turn round one by one; the arc and the flag at 97°; three guests ticked, one refused; 1, 2, 1 |
| 5 | Narration | 8 | takes chosen for pitch range (hook 172-340 Hz, answer up to 328 Hz on DOWN); whisper hears 57 of 57 words; nobody has listened |
| 6 | Comedy | 9 | OOPS!, FINE!, the late scream, "shhh" |
| 7 | Look | 9 | saturation 59-79 in every place; 7b safe area 9; 7c camera and light 8; 7d acting and timing 8 |
| 8 | Sound | 8 | voice 17.0 dB over the bed; every gag measured in its own window (`src/qc_gags.py`); nobody has listened |
| 9 | Science | 8 | the angle and the chimps rest on one study each and are said that way; the disputed explanation is left out |
| 10 | Packaging | 9 | title 43 characters and it is the test; the cover reads at 135 px |
| 11 | Loop | 9 | last frame against first: 2.1 of 255 on average |
| 12 | Direction record | 8 | NOTES.md; weakest: rule 4 |

- **Before the first render (first viewer):** half a second more to turn the phone; arrows and turning parts instead of dashed cuts; the hat stays on (his hair read as a beard); the brain lost its police cap and
  its NOT FINE! sign (a uniform refusing a man's face read as profiling) and became an elf with glasses; three harmless guests at the desk; the lab got its sign.
- **Round 1:** a cut hid "gets creepy" (gate FAIL): the wheel now starts on "when it"; the chimp got its STOP paddle; the picture lands nearer its words.
- **Round 2 (second viewer and my own reading):** SAY STOP! printed over a caption; the paddle cut off; "UPSIDE DOWN" under the one face that was right (the parts now turn after the word); WRONG WAY UP! over
  "right way up" (now OOPS!); FLIP BACK! for whoever turned the phone; two phones instead of one spinning; the whole hat in the desk's window and on the lab's screen; one arm on the phone, not three; the lab
  repainted (42 to 71 % saturation).
- **Left as it is:** in the wheel the hat is cropped by the hole (its red tip sticks out behind the board); the scream and the stamp "jump out" on purpose; the ticks at the desk are quiet under her words.
- **Rebuild:** `src/build.sh` in a clean copy: the same timeline and the same mix byte for byte, 12 of 12 raw frames byte-identical; the encoded pictures differ by at most 1.9 of 255 because the
  shipped film was encoded shot by shot (`src/parts.py`) and the rebuild in one piece.

## Rebuild

`src/build.sh` rebuilds the MP4 from scratch in about 10 minutes. It needs python3 (numpy, scipy, soundfile,
pyloudnorm, pillow, certifi; pedalboard for the studio mix chain, else the classic chain runs), node with
playwright-core and an installed Chrome, and ffmpeg with libx264/aac. The cinematic lighting runs on the graphics
chip through Chrome's WebGL2; without one the render falls back to the classic look and says so (`look: ...`). The JavaScript libraries the scenes use are
vendored in `src/web/vendor/` (MIT, licences inside). Recorded one-shots come from the repo's shared CC0 folder
`assets/sfx/` (`git sparse-checkout add assets/sfx`; credits in `assets/sfx/CREDITS.md`).
The narration takes are committed in `src/voice/`, so no API call is needed unless a line of `src/script.txt`
changes. For a changed line, run `src/build.sh --synth` with `ELEVENLABS_API_KEY` set.
