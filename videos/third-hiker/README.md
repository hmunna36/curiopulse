# Can You See the THIRD Hiker? 👀 — Short (29 s)

**Final file:** [`third-hiker-short.mp4`](third-hiker-short.mp4)
MP4 · H.264 High · 1080×1920 (9:16) · 30 fps · AAC 48 kHz stereo · 28.8 s · −14 LUFS integrated, ≤ −1 dBTP.
Captions for YouTube: [`third-hiker.srt`](third-hiker.srt). Cover: [`cover.jpg`](cover.jpg).

The hiker stands at a mountain pass at sunrise under a card with two near-identical pictures of himself (a stereo pair:
every layer of the picture is shifted by its depth, so crossing your eyes really does make a third hiker in 3D); a
praying mantis hangs on a twig under the card. Then a 3D cinema and a bug lab. Same narrator, captions and bloom look.
The look is cinematic (`publish.json` "look": "cine"): the pass in sunset light, the cinema lit by the screen, the
lab by a desk lamp (`setLights` in src/web/scenes.js); the card and the mantis's twig are drawn flat on the finished
frame (post.overlay) so the test never moves, blurs or changes colour. World file: `src/web/th_world.js`; the pass and
the hero helpers are borrowed from stare-and-vanish (`sv_world.js`, `sv_cast.js`).

**Direction record:** [`NOTES.md`](NOTES.md): the spine, the last line, and how this Short meets each of the 21 rules
of the direction sheet (the skill's `reference/direction.md`), written as it is built.

## Narration (64 words, performed)

**Hook formula** (the skill's `reference/hooks.md`): **The Impossible Claim, as a test the viewer does**: two pictures make THREE hikers, and the third "is not on your screen"; the proof (the answer line) starts at 4.24 s. (Named at close-out; it was not written into the plan while building.)

Directed in [`src/script.txt`](src/script.txt), one take per block. The joke timing sits in the gaps between blocks.

> Cross your eyes at these two hikers till there are THREE.
> The middle one's three-D... and he's not on your screen.
> Stuck? Look at your fingertip... he slides right in.
> Each eye sees its own picture. Your brain glues them... into DEPTH.
> Same trick as three-D glasses.
> Scientists put tiny ones on a praying mantis... it grabbed thin air!
> Beaten by a bug? Again.

## Publishing

| Platform | Link | Release |
|---|---|---|
| YouTube Shorts | [fWeXZ97FMeo](https://youtube.com/shorts/fWeXZ97FMeo), private until release, playlist "Your Brain Is Weird", cover set in Studio | 25 Dec 2026 11:30 IST |
| Instagram Reels | scheduled in Business Suite (Instagram only, cover uploaded) | 25 Dec 2026 21:00 IST |

**Title:** Can You See the THIRD Hiker? 👀

**Description:** in `publish.json` (the test, why, the mantis study, Wheatstone 1838, a safety line, "How many did you see?", the subscribe line).

**Hashtags:** #Shorts #Science #OpticalIllusion #3D #Brain
**Tags:** 3d illusion, cross your eyes, cross eyed 3d, magic eye, stereogram, free viewing, optical illusion, illusion, brain trick, eye test, depth perception, 3d glasses, praying mantis, how the brain works, fun science, curiopulse
**Reels caption:** the test, the answer, the mantis, "How many did you see?", then the Follow line (in `publish.json`).
**"Next up" comment (posted by the pipeline once the Short is public; pinning is the user's tap):** Next up: fingers crossed? Can you cross the NEXT pair? 🤞 Subscribe so you don't miss it! / How many did you see? 👀
**Playlist:** Your Brain Is Weird
**Length arm:** tight (25–30 s, every Short for a slot from 10 Nov 2026), from `yt.mjs next-slot`: TEST · FACE OR ILLUSION, opening arm NONE, subscribe arm NONE.
**The viewer's test (rules of 15 Oct 2026):** cross your eyes at the two pictures until there are three; the middle one jumps out in 3D (the fingertip trick for anyone stuck).
**Answer line (spoken, starts by 5 s):** "The middle one's three-D... and he's not on your screen." (4.24 s)
**The loop:** the last line "Beaten by a bug? Again." runs straight into "Cross your eyes..."; nothing after it; no Subscribe pill, nobody says "subscribe".
**Cover:** [`cover.jpg`](cover.jpg): frame 0 (the card, him cross-eyed, the mantis) with CROSS YOUR EYES / SEE 3 HIKERS?

## Story and shots

| Time (s) | Shot | Picture |
|---|---|---|
| 0.0–2.1 | hook | MCU: the card with the two pictures over him, eyes crossed, straining; the mantis watches from its twig |
| 2.1–4.2 | hook_b | XCU on his crossing eyes; on THREE three little cards shine in each pupil |
| 4.2–6.2 | answer | MS: he gapes up at the card, hands up; a flash-forward window shows the mantis's strike (5.7 s) |
| 6.2–8.1 | answer_b | MCU: he turns to us and knocks on his temple; ONLY IN YOUR HEAD |
| 8.1–9.0 | finger | "Stuck?": his eyes swim, sweat, a tilt; the mantis smirks |
| 9.0–10.4 | finger_b | XCU: a fingertip comes up between his eyes; they cross on it; tongue out |
| 10.4–12.2 | finger_c | MS: he beams; the mantis copies him, claw up, eyes crossed |
| 12.2–14.7 | mech | MLS: a beam from each eye to one picture; each picture lights in its eye's colour |
| 14.7–18.1 | mech_b, mech_c | a thought bubble: the two pictures slide together, glue; on DEPTH the picture opens like a window and the hiker steps out of it |
| 18.1–20.3 | payoff, payoff_b | whip to a 3D cinema (from behind the seats; the screen doubled in red and cyan); the snowball comes out of the screen at him on "glasses" |
| 20.3–26.0 | mantis, mantis_b, mantis_c | whip to a lab: tweezers put tiny 3D glasses on a mantis; a fly on the monitor; in full silence the fly floats out; SNAP on nothing; "?" |
| 26.0–27.4 | button | the mantis turns to us and lifts its tiny glasses, smug |
| 27.4–28.8 | loop | back at the card; he turns from us and crosses his eyes; the last frame is frame 0 |

## Sound design

- **Beds:** wind on the pass; a projector and a full room in the cinema; the lab lamp's hum and a fly on the monitor.
- **Hits:** a strained wobble while his eyes cross (0.0 s, 27.6 s); three dings for THREE; a knock-knock on his temple after "screen"; a swimming wobble and a twang for "Stuck?"; a slide whistle as the finger rises and a lock-click when the third hiker slides in (11.6 s); a beam pip for each eye; a clack, a glue squelch and a drip; a riser and a pop-up whoomp on DEPTH; whip whooshes; the snowball at the lens, a poof, popcorn and the room jumping; a glass tink as the tiny glasses go on; full silence, then the SNAP (24.29 s: snap, thump, strike whoosh, crash, sub drop); a deflating bloop, a "?" boop and a cricket after "thin air"; a glint as the glasses go up.
- **Score:** 14 whole bars at 116.5 BPM so bar 1 comes round with frame 0: a puzzle marimba over a C groove, a cold drone for "Stuck?", a bright F groove when he slides in, music box for the mechanism, an F major spread on DEPTH, a sixteenth groove in the cinema, a held drone in the lab, the mantis's sly pizzicato to the end. Dead stops at 0.00, 5.72, 8.08, 16.50, 19.01, 23.50 (full silence) and 25.63 s.
- **Mix:** voice first (leveler, gentle compression; the four softest words lifted 3-6 dB), effects duck under speech, −14 LUFS, true peak ≤ −1 dBTP after AAC. `src/qa.py`: see the Ship review.

## Science notes

Every claim in the script or on screen, how sure science is, and where it comes from: two independent sources each
(direction sheet, rule 7). Hedged lines are said as hedges; a myth is said as a myth.

| Claim | Status | Sources (two, independent) |
|---|---|---|
| Crossing your eyes at two side-by-side pictures (cross-eyed free viewing) makes a third, fused picture in the middle that looks 3D | established | stereoscopy.com FAQ, "free viewing" · Wolfe et al., *Sensation & Perception*, ch. 6 (free fusion) |
| Each eye sees a slightly different picture and the brain builds depth from the differences (stereopsis); Wheatstone showed it with pictures in 1838 | established | Wheatstone 1838, *Phil. Trans. R. Soc.* 128:371 · Britannica, "stereoscopy" |
| A fingertip held between your eyes and the screen helps: look at the fingertip and the pictures behind it double into three | established (a standard teaching trick) | stereoscopy.com FAQ · Starosta, "How to free-view" (starosta.com) |
| 3D glasses work by giving each eye its own picture | established | Britannica, "3D film" · Nityananda et al. 2016 (method: coloured filters separate the two eyes' pictures) |
| Scientists put tiny 3D glasses on praying mantises (beeswax) and showed them a 3D film of a bug; they struck at targets that seemed to float in front of the screen, within catching range | established (one lab, replicated in follow-ups) | Nityananda et al. 2016, *Scientific Reports* 6:18718 · Newcastle University press release / ScienceDaily, 7 Jan 2016 (also Nityananda et al. 2018, *Current Biology*) |
| Crossing your eyes on purpose won't make them stay that way | established (the "stuck" story is a myth) | American Academy of Ophthalmology, "Five vision myths" · Mayo Clinic Health System, eye myths |
| Some people can't see depth from two pictures at all | established (estimates vary widely) | Chopin, Bavelier & Levi 2019, *Ophthalmic Physiol. Opt.* 39:66 · AAO on strabismus and amblyopia |

## Ship review

QA rounds, the scores against the ship bar, and what changed each round (from `.work/qa/ship-review.md`).

Three QA rounds on the MP4, after two rounds of stills. qa.py: 24/24 checks pass (round 3).

| # | Item | Score | Evidence |
|---|---|---|---|
| 1 | The test, the hook and the answer | 8 | "Cross your eyes at these two hikers till there are THREE." ("your" in the first 8 words); frame 0 is him already cross-eyed under the card; THREE at 3.21 s; the answer at 4.24 s. Not tested: whether most viewers fuse the pair at phone size within a few seconds |
| 2 | Retention | 8 | nothing between hook and answer; no frozen face before 12 s (the XCU of his eyes moves and pops on THREE); no title card |
| 3 | Story | 9 | test → answer → stuck/fingertip → one picture per eye, glued → 3D glasses (snowball) → a mantis in 3D glasses strikes thin air → "Beaten by a bug? Again." sends the viewer back to the test |
| 4 | Show, don't tell | 9 | beams from each eye to one picture; the pictures slide together and get glued; the picture opens like a window and the hiker steps out; the cinema; the lab |
| 5 | Narration | 8 | performed v3 takes, a 0.55 s hold before "and he's not on your screen"; WER 6.1 %; nobody listened to it on a phone |
| 6 | Comedy | 8 | the answer line with the knock on his temple; the snowball on "glasses"; full silence, SNAP, "thin air", a cricket; the smug mantis lifting its glasses |
| 7 | Look | 8 | sunset light on the pass, the screen's light in the cinema, a desk lamp in the lab; the mantis and props in actor(), faces in paint(); colours measured (NOTES rule 13) |
| 7b | Safe area | 9 | ov/f_0000, f_0096, f_0222, f_0404, f_0468, f_0560, f_0760, f_0802 .safe.png and qa.py's safe_sheet.png (20 frames): the card, captions, labels and the "?" inside the key zone |
| 7c | Camera and light craft | 8 | 2 whips (cinema 18.1 s, lab 20.3 s), 2 punch-ins (DEPTH, SNAP), a tilt on "Stuck?", handheld on every shot, moods day → cold → day → warm → spot → warm → day, particles in 13 shots, a foreground layer in 3; mech_b/mech_c are one continuous framing split for timing |
| 7d | Acting and timing | 8 | snapRamp on the jolt, the gape, the turn, the knock, the flinch; brow beats on 3D, slides, DEPTH, glasses; a 4-frame hitstop with a layered hit on the SNAP; his eyes wobble while crossed, blink when not |
| 8 | Sound | 8 | 7 dead stops, full silence before the SNAP; voice clear of the mix: mean 21.3 dB, 0 % under 6 dB, min 9.4 dB; -14.02 LUFS, -1.82 dBTP; nobody heard it |
| 9 | Science | 9 | every claim with two sources in the README; "some people can't see depth this way" said in the description; no myth told as fact |
| 10 | Packaging | 8 | title 31 characters with a gap; the cover reads at thumbnail size (CROSS YOUR EYES / SEE 3 HIKERS?); description and Reel caption end on "How many did you see?" |
| 11 | The loop | 9 | nobody says subscribe, no pill (no-pill arm); 0.67 s from "Again." to the loop; the last frame against frame 0: 2.0/255; the score is 14 whole bars |
| 12 | The direction record | 8 | NOTES.md answers all 21 rules with times and numbers (qa.py: all 21 answered) |

**What changed, round by round**
- Stills, round 1: the finger shot read like "shh" (a vertical finger over his mouth): restaged on a diagonal with his mouth showing and his tongue out; the tweezers floated far above the tiny glasses: now they hold the glasses by the bridge; the pop-up was a muddle of slides: rebuilt; the eye-beam markers softened; the cinema screen doubled in red and cyan; the lab given props, the scientists put behind the table; the strike framed inside the shot.
- Stills, round 2: the pop-up still looked flat: the picture is now a window and the hiker steps out of it, bigger, his shadow on the frame; the white flash on the snowball shortened.
- Sound: the knock moved after "screen", the flash's out-whoosh removed (it covered "and"), the snowball's sounds filtered out of the speech band, the music held off "glasses" and "Beaten", the puzzle riff held off "till there are THREE", the four softest words lifted 3-6 dB.
- MP4, round 1 (qa.py 23/24): two caption chunks crossed a cut, so "glasses", "tiny" and "ones" never showed: split at the cuts; the six-word chunk split (rule 14); the beams shot made wider (three medium shots ran in a row).
- MP4, round 2 (24/24): "three-D" showed as THREE-D: the display mapping keyed by the whole caption line, now 3D.
- MP4, round 3 (24/24): clean.

## Rebuild

`src/build.sh` rebuilds the MP4 from scratch in about 10 minutes. It needs python3 (numpy, scipy, soundfile,
pyloudnorm, pillow, certifi; pedalboard for the studio mix chain, else the classic chain runs), node with
playwright-core and an installed Chrome, and ffmpeg with libx264/aac. The cinematic lighting runs on the graphics
chip through Chrome's WebGL2; without one the render falls back to the classic look and says so (`look: ...`). The JavaScript libraries the scenes use are
vendored in `src/web/vendor/` (MIT, licences inside). Recorded one-shots come from the repo's shared CC0 folder
`assets/sfx/` (`git sparse-checkout add assets/sfx`; credits in `assets/sfx/CREDITS.md`).
The narration takes are committed in `src/voice/`, so no API call is needed unless a line of `src/script.txt`
changes. For a changed line, run `src/build.sh --synth` with `ELEVENLABS_API_KEY` set.
