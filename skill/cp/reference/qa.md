# QA: build → check → fix → check again, until it clears the ship bar

## While building (cheap and early)

- **After voice.py and make_timeline.py:** do the listening pass (narration.md), and read what make_timeline.py
  prints: the duration (25–30 s on the tight arm), where the `answer` line starts (5.0 s or earlier), the first words (the test, with
  "you"/"your" in them) and the subscribe line ("nothing said", with the arm publish.json gives: the pill arm or no
  pill), and timeline_lib.py's "subscribe arm" line (the pill's three times in the pill arm). Fix the words, the delivery and
  those before any picture exists; it is free now and a re-render later. Read its two direction lines as well
  (`direction.md`): `rhythm:` (an average shot of 2.2 s or less, none over 3.2 s; add cuts until it stops warning) and
  the flash-forward in the `camera:` line (or "none planned": plan it). Then the first swipe check: read the timed
  script as a stranger, mark the second where you would leave, rework that second.
- **The first picture, before any other shot is built:** render frames 0, 15 and 30 of the hook and Read them next to
  `reference/openings.jpg`. Frame 0 must belong in its top row: a tight shot of him already doing the test the first
  line tells the viewer to do (pinching, folding, pointing, touching). If it looks like the bottom row (wide, still, a
  screen), restage the hook now.
- **After each shot:**
  - render 4–8 stills across it (`render.js … stills "f1,f2,…"`), tile them with `contact_sheet.py`, and Read the
    sheet;
  - check the composition, the safe area (put the mask on the stills: "The safe-area mask" below), caption overlap
    and readability;
  - check for `[pageerror]`, and that render.js printed `look: cine (light stage on: …)`;
  - check the light (visual.md, "Check on the stills"): shadows fall away from the lamp named in `setLights`, eyes
    and lettering are clean, nothing is outlined in light, he is the brightest thing;
  - then render the shot's frame range to a short MP4 without audio (`render.js tl.json /tmp/shot.mp4 "A-B"`)
    when the motion matters.
- **After the camera plan** (make_timeline.py's `CAMERA`, visual.md "Camera and light craft"): read timeline_lib's
  `camera:` line, then render and Read: each whip's frames (2 before the cut, 1 and 3 after: the smear hides the cut and
  the incoming shot is sharp by frame 4), each punch-in (just before, and 0.3 s after: his face still in the key zone),
  one still per mood next to the place's `day` still (the colours as vibrant or more: never greyer, darker than the mood
  means or washed out; faces readable, never violet or black), and every shot with a foreground layer under the safe-area
  mask (nothing over his face, the key action or the captions). List each cut's framing (size, side, height): two in a
  row must not match.
- **Acting** (visual.md, "Acting and timing"): render a frame inside an automatic blink (eyes shut, no lid over a
  pupil that is looking away), each hitstop's 4 frames and the 2 after it (frozen on the impact, the thing landed, the
  camera shaking, then on), the punch-in's middle frame (his face readable through the blur), and each brow beat.
- **After audio.py:** `qc_audio.py`. Masked words get fixed now, not after the render.
- **The subscribe arm (the pill test, 25 Oct–8 Nov 2026; publish.json "subscribe"):** no-pill arm: a still 2 s before
  the end shows no pill and no bell, and the captions sit at y 1330 to the end. Pill arm: the stills of `visual.md`
  (the pill popping in, the click, SUBSCRIBED, gone 0.6 s before the end), with the hero's face, the key action and
  the captions clear of it.
- **The loop:** a still of the last frame next to frame 0: the same picture, or close enough that the restart reads
  as one move.
- **Before the full render**, sweep the whole timeline: stills every 1 s on one or two sheets. Look for:
  - dead stretches;
  - text collisions;
  - a hook that doesn't move on frame 1;
  - a caption crossing a cut.

## The silent test (every Short, before the full render; direction.md rule 15)

One still every 1.5 s with the captions off, on one sheet. The sheet alone must tell the story to someone who has not
read the script.

```sh
cd videos/<slug>/src
FR=$($PYTHON -c "import json; t = json.load(open('../.work/timeline.json')); t['captions'] = []; json.dump(t, open('../.work/timeline_silent.json', 'w')); print(','.join(str(f) for f in range(0, int(t['duration'] * 30), 45)))")
node render.js ../.work/timeline_silent.json ../.work/qa/silent "$FR"
$PYTHON contact_sheet.py ../.work/qa/silent ../.work/qa/silent-sheet.png 7 270        # then Read it
```

- Put the script away, Read the sheet, and write in `NOTES.md` (rule 15) the story it tells, in three lines. Where
  that is not the spine (the test, what goes wrong, why, the twist), fix the picture, never the caption.
- If the run hands this to a sub-agent, its brief names only the sheet and asks what happens in it: a reader who has
  seen the script cannot do this test.
- The same sitting is the second swipe check (rule 20): on the sheet, mark the still where you would swipe.

## The safe-area mask (every Short, before the full render and on the final frames)

`~/.claude/skills/cp/bin/safe-area.py` (plain Python 3, no packages; it decodes through `~/.cache/cp/bin/ffmpeg`)
tints red what the YouTube app covers or the phone crops and outlines the key-content zone in green (x 100–980 for
y 400–1000, x 100–870 for y 1000–1640; visual.md, "The Shorts safe area"). It works on stills of any size.

```sh
cd videos/<slug>/src
node render.js ../.work/timeline.json ../.work/qa/safe-src "<hook frames>,<title/label frames>,<caption frames>,<sub frames>"
python3 ~/.claude/skills/cp/bin/safe-area.py overlay ../.work/qa/safe-src/f_*.png --out ../.work/qa/safe
$PYTHON contact_sheet.py ../.work/qa/safe ../.work/qa/safe-sheet.png 4 360        # then Read it (and single stills)
python3 ~/.claude/skills/cp/bin/safe-area.py check 221 1354 859 1486               # a box in frame px → INSIDE/OUTSIDE
```

- Frames to check (frame = seconds × 30): the hook (0.1, 1, 2 s), every title card, sting and on-screen label, one 2-line caption per shot,
  any `capY` override (split screens), the last 3 s, and the cover frame.
- Pass: no word, number, face or key action touches red or crosses the green line. Backgrounds may.
- Fix in the shot (move or shrink the element, shift the camera target), never by moving the captions.

## The gate (qa.py, on the delivered MP4)

```sh
cd videos/<slug>/src && $PYTHON qa.py ../.work ../<slug>-short.mp4     # ≈2 min; writes .work/qa/report.md + sheets
```

| Check | Bar |
|---|---|
| Streams | H.264 High 1080×1920 30 fps yuv420p, AAC 48 kHz stereo, moov first |
| Length / size | the band of the Short's length arm (`"length"` in publish.json, from `yt.mjs next-slot`; "tight" for every slot from 10 Nov 2026, "short" from 16 Oct): TIGHT passes at 25–30 s and fails above 32 s, SHORT at 30–35 s and above 37 s; anything else warns (the old STANDARD arm: 43–50 s) · under 95 MB |
| The end | the tight arm (the rules of 5 Nov 2026): at most 1.0 s from the last spoken word to the loop; warns to 1.5 s, fails beyond |
| Opening | "you"/"your" in the first eight words: the test (warning only; 15 Oct 2026) · the `answer` block starts by 5.0 s (warns to 6.0 s; fails later, or when there is no `answer` block). The 9 Oct "first cut at 7 s" check is gone (15 Oct 2026) |
| Subscribe | nobody says "subscribe" (fails when the word is spoken anywhere) · the pill as publish.json "subscribe" says (the pill test, 25 Oct–8 Nov 2026): "pill" needs `sub_in` / `sub_tap` / `sub_out` at 2.4 / 1.7 / 0.85 s before the end (± 0.1 s; fails otherwise); "none" or no arm fails when the timeline has any of them |
| Loudness | −14 ± 0.5 LUFS integrated, true peak ≤ −1.0 dBTP (decoded from the AAC) |
| Picture | the first frame isn't black · it moves in the first 0.5 s · no frozen stretch over 1.5 s |
| Camera | the timeline's `CAMERA` plan (7 Nov 2026): at least two whip pans, a punch-in, a mood change and depth (a foreground layer or particles) in half the shots; a warning names what is missing (timeline_lib already refuses a plan that breaks the loop) |
| Direction | warnings (16 Nov 2026, `direction.md`): the rhythm (average shot 2.2 s or less, none over 3.2 s, counted from the shots, the `cut_*` cues and a full-frame flash) · a flash-forward planned between 4 and 7 s · `NOTES.md` next to the MP4 answers each of the 21 rules (it lists the open ones) |
| Look | the MP4 was rendered in the look the timeline asks for (render.js writes `.work/look.txt`); a warning when cine was asked for and it fell back to classic: ship it and say so |
| Voice | content words: mean speech-band SNR ≥ 12 dB, ≤ 10 % under 6 dB, none under 3 dB (it lists the weak words) |
| Intelligibility | whisper (base.en) transcript of the final mix vs the script: WER ≤ 8 % (it lists the differing words) |
| Captions | every word captioned, ≤ 2 lines of ≤ 4 words, none under 0.25 s on screen (warning) |

A FAIL blocks the upload.
- The transcript check maps one word's two spellings to one (`SPELL` in qa.py: chili/chilli, color/colour …): whisper
  writes the American one whatever the script says. Add a pair there when a correctly spoken word costs WER; never
  re-voice for a spelling.
- The weak-word list and the whisper differences are leads for the review, even when the check passes. A punchline
  word under 6 dB is a real problem.
- Calibration: the shipped finger-wrinkles Short scored 13/13 on the checks of its day, with content SNR 14.1 dB, WER
  2.8 %, and 64 s. Run on ears-pop (4 Oct 2026, the old shape), today's gate fails exactly the three new checks: no
  `answer` block, "subscribe" at 94 % of the runtime, a 70-character line. Its "Your ear just burped." starts at 4.37 s.
  (That was the gate of 5 Oct. From 9 to 15 Oct the subscribe checks were: not spoken, and the pill in the last seconds;
  from 16 Oct: not spoken, and no pill; in the pill test from 25 Oct: not spoken, and the pill as the arm says.)
- A length WARN is not a pass: bring the Short into its band with `gap`, `tighten` and `tempo` (free), or cut a
  sentence, before shipping. Ship on a length warning only when the fix would hurt the comedy, and say so.

**"voice clear of the mix" fails on one word?** Look at its stamp before touching the mix: when the stamp is early the check measures
silence, and the caption is early too (stare-and-vanish, 21 Dec 2026). `bin/word-stamps.py` shows it; `T.stamp(...)` puts it right
(narration.md).

## The shared checks (vcheck.py, on the delivered MP4; since 27 Nov 2026; `checks.md`)

```sh
cd videos/<slug>/src
python3 ~/.claude/skills/cp/bin/vcheck.py ../<slug>-short.mp4 --kind short \
  --words ../.work/words.json --keys "<8-16 key words>" --exempt "<each hitstop or dead stop, a-b>" \
  --stems "sfx=../.work/stems/sfx.wav,rest=../.work/stems/voice.wav+../.work/stems/music.wav+../.work/stems/amb.wav" \
  --cutsheet ../.work/qa/cuts.png --json ../.work/qa/vcheck.json          # about a minute
```

- The key words: the test's verb, the answer line's punch word, each number, each body part named for the first
  time, the weirdest fact's word, the button's last word. `word#2` is a word's second time.
- Read every `cuts_NN.png` row by row: a caption word carried across a cut, a label from the last shot, text over his
  face on a shot's first frames.
- **Advice, not a gate** (`checks.md`): a LOOK is a moment to open and judge. A real fault with a cheap fix (timing, a
  gap, a drift, a level) is fixed in this round; nothing is re-voiced for a LOOK and no upload waits on one.
- Paste the five summary lines into `.work/qa/ship-review.md` under "Shared checks", with what was fixed and what was
  left and why; the report says when the script could not run.
- When a fix round changed the picture and the run reviews with sub-agents, the re-check is the second look of
  `checks.md` part 5 (FIXED / PARTLY / STILL THERE, then SHIP or ONE MORE PASS).
- **Run that second look before GitHub and YouTube, never after the upload** (pinky-bend, 30 Nov 2026): it asked for one more
  pass after round 3 was already uploaded, so round 4 needed a second upload and `yt.mjs unschedule <id>` on the first (it stays
  private; the owner deletes it in Studio). Final sheets -> second look -> fix -> step 14.
- `checks.md` parts 2 to 4 (the picture lands on the word, movement, sound) are read before the shots are built;
  where they disagree with `direction.md`, `visual.md` or an owner's rule, those win.

## The ship bar (the review; qa.py can't judge these)

Read every contact sheet (`.work/qa/sheet_*.png`) and crop the risky moments at full size. Then score each item
0–10 against the last Shorts, with evidence: frame numbers, times, measurements.

| # | Item | Passes when (8+) |
|---|---|---|
| 1 | **The test, the hook and the answer** | the topic is a test the viewer can do on themselves on the spot, phone in hand, safely; the first line tells them to do it (or says they are doing it), with "you"/"your"; frame 0 is a tight shot (his head about 350 px tall or more, or his hand that big) of him already doing that test, and it would sit in the top row of `reference/openings.jpg`; the strange thing lands in ≤ 3 s, while they try it; picture and sound hit together; the answer line starts by 5 s and is a plain, surprising claim or metaphor that leaves a "wait, how?"; you would try it yourself |
| 2 | **Retention** | nothing between the hook and the answer; no shot of his frozen face, stare or held reaction before second 12; no title or name card in the first 15 s; the first look inside the body grows out of the scene (no cut to a separate diagram); every mechanism line points back to the viewer's test, in everyday words, no science word spoken in the first 15 s; no spoken naming beat, no bridge-only line; the 8–13 s rule: up to 13 s the viewer is still doing (or re-doing) the test, the mechanism is ONE picture on their body part, and no line before 13 s explains in words what a picture shows (list what the viewer's hand is doing at 5, 8, 10 and 13 s); a new visual question or reveal every 3–5 s; no stretch where only the captions move; escalation to the weirdest fact |
| 3 | **Story** | test → answer → mechanism → payoff → the weirdest fact → button; every beat earns its seconds; the button sends the viewer back to the test a new way (best) or reframes or undercuts, and runs into the hook when the Short loops, and the last shot returns to the picture of frame 1; no ask, tease, outro or pill at the end; since 5 Nov 2026 the last line is the payoff's sting or ONE short line after it, never a second tail or an "Anyway…" |
| 4 | **Show, don't tell** | every major statement has its visual; the camera travels to what's named; nothing is a slide |
| 5 | **Narration** | sounds told, not read (brief: "NOT reading a book"); energy changes per beat; jokes land in the gaps; no mis-said words |
| 6 | **Comedy** | 2 laugh beats (the answer line and the button); timing comes from the gaps and cuts, not wacky voices |
| 7 | **Look** | cinematic light and depth: every shot has its place's light (`setLights`), shadows fall away from that lamp, the hero is the brightest thing, other characters are `actor`s, faces are `paint` (no shadow ring round an eye, nothing outlined in light); the hero on model and acting; bloom/grain clean; nothing cropped by the safe area |
| 7c | **Camera and light craft** (the cinema kit, 7 Nov 2026; visual.md) | a new framing at almost every cut and never two alike in a row (list each cut: size, side, height: low, eye, high); at least two whip pans at story turns, none in the first 1.5 s, sharp by the next word; a punch-in on his face or hand on the punchline (never on a diagram); handheld on every shot; the light follows the stakes (one mood change or more, back to frame 1's mood by the loop) with the colours as vibrant as the world draws them (never greyed or washed out) and faces readable; depth (a foreground layer or particles) in half the shots, never over his face, the key action or the captions; his place dressed with three or more things that belong there (practical lights bloom), no empty sky; beams only against something dark |
| 7d | **Acting and timing** (8 Nov 2026; visual.md) | he blinks and his eyes move on their own (no stare with dead eyes), brow beats on the beats where he finds something out, `snapRamp` on his big moves, a hitstop with its layered hit on the answer's punchline (and the miss or the sting) frozen on the impact frame; nothing of it in the first 0.7 s or the loop's last 0.6 s |
| 7b | **Safe area** | stills checked with the safe-area mask: nothing important under a covered zone (hook words, titles, labels, captions, the face, the key action); list the `.safe.png` frames in ship-review.md |
| 8 | **Sound** | every beat has its sound; the music drops for punchlines; the voice is always clear (qa.py numbers) |
| 9 | **Science** | every claim sourced in the README; uncertain ones hedged in the words (and on screen when useful) |
| 10 | **Packaging** | title ≤ 60 characters with a curiosity gap; the cover reads at thumbnail size; description, hashtags and IG caption written, and the caption and the description end their story part with a one-word question about the test ("Left or right?") |
| 11 | **The loop** | nobody says "subscribe", and nothing spoken asks, teases or winds up; the pill only in the pill arm, short, gone 0.6 s before the end, never over the face or the key action (qa.py checks the cues); the last frame matches frame 0 closely enough that the restart reads as one move; the button line and then the hook, read aloud, run on as one thought; nothing after the last line (≤ 1.0 s to the loop, qa.py) |
| 12 | **The direction record** (16 Nov 2026; `direction.md`) | `NOTES.md` has one line for each of the sheet's 21 rules saying how this Short meets it, with a time or a frame (the spine and the button line written first; the flash-forward; the running device's three beats; the held shot before the payoff; two sources per claim; each punchline's beat and picture; a reaction in every shot; the rhythm numbers and the sizes in order; the reason for each camera move; the colour numbers; the silent test's three lines; the dead stops; the two swipe checks); no line is empty or "as planned"; a rule an owner rule overrides is answered with what was kept; the last line says what nobody could verify. Score it by the weakest rule, not the average |

- **Satisfied** means: qa.py has no FAIL, every ship-bar item scores 8 or more, and nothing in the review would make
  the user wince.
- **Never round a score up** (direction.md rule 21). An item under 8 is fixed, not shipped with a note; what nobody
  could verify (nobody heard the mix, nobody watched it at speed on a phone) goes in the first lines of the report.
- Anything below 8 gets a named cause and a targeted fix. Then re-render (only the affected work: re-voice changed
  blocks only; audio.py if timing or sound changed) and run qa.py and the review again.
- If the same item fails twice after targeted fixes, rethink that beat or shot instead of polishing it.
- Log every round in `.work/qa/ship-review.md`: round N, the scores, the weakest point, what changed. At the end,
  copy the final scores and the list of changes into the README's "Ship review".
- **Hard blockers** (voice quota, disk, a platform outage) mean no upload of a weaker version. Report exactly what
  is done and what is blocking.

`qa.py` (since 2 Oct 2026) also writes `qa/safe_sheet.png` (hook, every shot, the end, with the safe-area mask) and
names the time and channel of the true peak. Read safe_sheet.png every run.
