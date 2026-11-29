# Can You Smile With Just ONE Side? 🤠 — Short (28.6 s)

**Final file:** [`one-side-smile-short.mp4`](one-side-smile-short.mp4)
MP4 · H.264 High · 1080×1920 (9:16) · 30 fps · AAC 48 kHz stereo · 28.6 s · −14 LUFS integrated, ≤ −1 dBTP.
Captions for YouTube: [`one-side-smile.srt`](one-side-smile.srt). Cover: [`cover.jpg`](cover.jpg).

The hiker, in a cowboy hat, sits for his WANTED poster at a Wild West photographer's studio and tries a one-sided outlaw smirk; the other side of his mouth keeps joining in. The bulldog photographer (elvis-lip's diner dog, in a flat cap) fires the flash pan, holds up SMILE! and finally puts on joke glasses. Same narrator (Jessica), captions and bloom look as the channel's other Shorts.
The look: cinematic lighting (`publish.json` "look": "cine"): the studio's warm lamp key with a warm rim on the close shots (`OS_L`), window daylight on the wide ones (`OS_WIDE_L`), an inside-the-body rig for the glass-cheek shots (`OS_GLASS_L`) (`setLights` in `src/web/scenes.js`).

**Direction record:** [`NOTES.md`](NOTES.md): the spine, the last line, and how this Short meets each of the 21 rules
of the direction sheet (the skill's `reference/direction.md`), written as it is built.

## The plan (written before any code)

- **Length:** tight arm, 25-30 s, 55-64 words (`yt.mjs next-slot`: slot 30 Nov 2026 23:30 IST, TEST · FACE OR ILLUSION,
  opening CONTROL, no pill). The script: 60 words, 28.6 s with the tail.
- **Spine:** you think you can smile with one side, but the other side tags along, because your brain pulls both smile
  strings together, and the smile a joke makes runs on different wiring altogether.
- **Hook formula:** The Direct Address, as the test (the last three: The Direct Address, The Impossible Claim, The Question).
  "Smile with just your LEFT side. Keep the right side still." Frame 0: him close in a cowboy hat at a Wild West photo
  studio, his left mouth corner (screen-right) already up in a smirk, the right corner straining flat; it creeps up by
  itself at about 0.8 s (the strange thing, by 3 s, while the viewer tries it).
- **Answer (starts 4.31 s):** "Other side joined in? Your face hates smiling... ALONE." On "ALONE." the bulldog
  photographer fires the flash pan: photo 1, a WANTED poster with a full friendly smile, stamped TOO NICE.
- **Mechanism, one picture on his face (to 15 s; the viewer keeps trying):** "Again, slowly. Each corner has its own
  string..." his cheeks turn to glass: one red string (the smile muscle) from each mouth corner up to the cheekbone;
  "but your brain pulls BOTH." the strings run up to ONE wooden puppet bar that a tiny brain holds on his hat: it tilts
  it to lift the left, and the right string rises too. Flash 2: poster 2, TOO NICE again.
- **Payoff and weirdest fact (one beat):** "A REAL smile? Different wiring." A second, gold bar (JOKE) drops in beside
  the first (ON PURPOSE). "After some strokes, one side won't smile when asked..." (the held shot) the blue bar's right
  string goes slack; the bulldog's sign says SMILE! and only one corner lifts. "but crack a joke... and BOTH sides grin."
  The bulldog pops up in joke glasses; the gold bar yanks both strings: the biggest grin, the biggest hit; flash 3.
- **Button (sends them back into the test):** "Now try it... without laughing." The third poster (TOO NICE three times),
  then frame 0's framing: he fights the giggle back into the one-sided smirk. The last frame is frame 0.
- **Running device:** the WANTED posters on the studio wall, each stamped TOO NICE: one after the answer (set up), a
  second after BOTH (escalate), the third after the joke grin, the most friendly outlaw ever (reverse: the wanted look
  is hopeless once he laughs). The bulldog photographer is the second character (the flash pan, the SMILE! sign, the
  joke glasses).
- **Flash-forward (rule 4):** at about 5.6 s, after "joined in?", the gold bar's full grin (about 23.8 s) in a round window
  beside his face for 0.55 s.
- **Cover:** frame 0's smirk, big words "ONE SIDE ONLY".
- **Caption question:** "Could you do one side?"
- **Worlds:** new `os_world.js` (the frontier photo studio: plank walls, the painted desert backdrop, oil lamps, a window
  on the main street, a wagon wheel, a potted cactus, the bellows camera on its tripod, the poster wall), the bulldog
  borrowed from elvis-lip's `el_world.js` (with a flat cap), and a new face `os_face.js` built on elvis-lip's `elface.js`
  (one-sided closed smiles per side, the full grin, the cheek strings, the hat).

## Narration (60 words, performed)

Directed in [`src/script.txt`](src/script.txt), one take per block. The joke timing sits in the gaps between blocks.

> Smile with just your LEFT side. Keep the right side still.
> Other side joined in? Your face hates smiling... ALONE.
> Again, slowly. Each corner has its own string... but your brain pulls BOTH.
> A REAL smile? Different wiring.
> After some strokes, one side won't smile when asked... but crack a joke... and BOTH sides grin.
> *[mischievously]* Now try it... without laughing.

## Publishing

| Platform | Link | Release |
|---|---|---|
| YouTube Shorts | https://youtube.com/shorts/eUHWUBbBQSo | 30 Nov 2026 23:30 IST (scheduled by the Data API; thumbnail, captions and the playlist Why Does Your Body Do That? set; cover.jpg also set in Studio's vertical slot) |
| Instagram Reels | (link once it is live) | 2 Dec 2026 18:30 IST (Business Suite, Instagram only, cover.jpg as the cover; the Facebook Page paused) |

**Title:** Can You Smile With Just ONE Side? 🤠

**Description:**
Smile with just your LEFT side. Keep the right side still. Other side joined in? Your face hates smiling... alone. Each corner of your mouth has its own string, but your brain pulls both. And a REAL smile? Different wiring: after some strokes, one side won't smile when asked... but crack a joke, and BOTH sides grin. Now try it... without laughing.

Could you do one side?

The science: each corner of your mouth is pulled up and out by its own smile muscle (zygomaticus major), running from the cheekbone to the corner, one on each side. When healthy people try to move just one side of the face on purpose, other muscles often join in: the other side mirrors it, or that eye narrows (motor overflow, seen in a study of 89 adults doing one-sided moves including a closed smile: Citron et al., Facial Plastic Surgery & Aesthetic Medicine, 2022; it fades as one-sided control improves, so practice helps). The smile you make on purpose and the smile a joke sets off reach the face by separate nerve routes from the brain, which is why some strokes weaken one side of a smile on command while the same side still smiles at something funny (Töpper et al., Journal of Neurology, Neurosurgery & Psychiatry, 1995; Hopf et al., Neurology, 1992). The posters, the strings and the little brain on his hat are cartoons of that, not anatomy.

Next up: can you flare just ONE nostril? 👃

Subscribe for a new strange question every day.

#Shorts #Science #HumanBody #Face #Smile #FunFacts #FaceTest

**Hashtags:** #Shorts #Science #HumanBody #Face #Smile #FunFacts #FaceTest
**Tags:** can you smile with one side, one sided smile, smile with one side, half smile test, smirk test, face test, smile muscle, zygomaticus major, motor overflow, real smile vs fake smile, body test, human body facts, science facts, fun facts, curiopulse
**Reels caption:** Smile with just your LEFT side. Keep the right side still 🤠 Other side joined in? Your face hates smiling... alone. Each corner has its own string, but your brain pulls both. Now try it... without laughing. Could you do one side? Follow @curio_pulse_tv for the next one: can you flare just ONE nostril? 🔔 #science #humanbody #face #smile #funfacts #reels
**"Next up" comment (posted by the pipeline once the Short is public; pinning is the user's tap):** Next up: can you flare just ONE nostril? 👃 Subscribe so you don't miss it! / Could you do one side? 🤠
**Playlist:** Why Does Your Body Do That?
**Length arm:** tight (25–30 s, every Short for a slot from 10 Nov 2026), from `yt.mjs next-slot`: slot 30 Nov 2026 23:30 IST; topic kind TEST · FACE OR ILLUSION; opening arm CONTROL; subscribe arm NONE.
**The viewer's test (rules of 15 Oct 2026):** smile with only the left side of the mouth and hold the right side still; for many people the other corner (or that eye) joins in.
**Answer line (spoken, starts by 5 s):** "Other side joined in? Your face hates smiling... ALONE." at 4.33 s.
**The loop:** the last line "Now try it... without laughing." runs straight into the first line; nothing after it (0.69 s to the loop); no Subscribe pill, nobody says "subscribe"
**Cover:** [`cover.jpg`](cover.jpg), `SC.cover`: frame 0's smirk with ONE SIDE / ONLY? in big words.

## Story and shots

| Time (s) | Shot | Picture |
|---|---|---|
| 0.00–2.53 | hook (CU, front) | his face in a cowboy hat before the painted desert backdrop, the left corner up, the right held flat (sweat bead, raised brow); it creeps up by itself from 0.87 s |
| 2.53–4.27 | keep (ECU, low) | the mouth: he forces the right corner down on "Keep", it twitches back up on "still." (tilt 2.5°) |
| 4.27–5.77 | joined (MCU, high) | it slides all the way up on "joined in?"; he glances at the photographer; the flash-forward window beside his cheek (5.17 s) shows the payoff's grin |
| 5.77–7.07 | face (CU, low, 3/4) | "Your face hates": the joined corner hops even higher and he squints down at it |
| 7.07–9.27 | alone (MCU, front) | the bulldog's paw raises the flash pan; "ALONE.": both corners snap into a cheesy smile, punch-in, FOOMP, hitstop |
| 9.27–10.77 | poster (MS) | WANTED poster 1 slapped onto the backdrop's frame and stamped TOO NICE; he tries again, slowly |
| 10.77–12.60 | strings (CU) | his cheeks show a red cord from each mouth corner over a brass pulley on the cheekbone; the left cord tugs |
| 12.60–15.27 | bar (MCU low; cut_both CU) | the cords run up to ONE blue puppet bar a tiny brain holds on his hat; it heaves the left end and on BOTH the right corner pops too; FOOMP 2, poster 2 slides into the corner |
| 15.27–17.93 | real (MS low; cut_wiring MCU) | the gold JOKE bar drops in on its spring above; the labels ON PURPOSE / JOKE; gold strings run down beside the red cords |
| 17.93–19.93 | strokes (ECU) | his right cheek: that cord comes loose with a spark and hangs slack and grey |
| 19.93–22.80 | asked (MCU two-shot, held) | the bulldog holds up SMILE!: only the left corner lifts; then it swaps the sign for joke glasses and waggles the brows (tilt -3°) |
| 22.80–25.13 | grin (CU) | full silence, then the gold bar YANKS both cords: the full laughing grin, the biggest hit, punch-in, hitstop; FOOMP 3 |
| 25.13–26.67 | button (MS wide) | poster 3 slapped on, TOO NICE stamped three times, REWARD: A HUG; he is still giggling; the bulldog in its glasses |
| 26.67–28.63 | loop (CU, front) | "without laughing.": he bites the giggle back and settles into frame 0's smirk; the camera settles on frame 0's framing |

## Sound design

- **Beds:** a warm room tone (brown noise under 180 Hz) and the street outside (under 240 Hz); a horse's clip-clop passing far off (highs only) in the hook's pause.
- **Hits:** a soft low hit on frame 1; a thin rising squeak as the corner creeps, a thud and a squeak down on "Keep", a twitch on "still."; a whoosh into each cut (louder on the three whips); the window's whoosh and thud; the magnesium FOOMP (a fizz, a burst, a low thump, the smoke's hiss) on each photo, the layered hitstop hits; the poster slaps and the rubber stamps' thunks; plucked-string twangs as the cords show and go taut; the bar's creak; the gold bar's spring boing; a slide whistle down for the slack cord; a squeeze-horn HONK for the joke glasses; the yank (a kick, a cymbal, a high twang) as the biggest hit.
- **Score:** a cowboy shuffle in G fitted to whole bars (14 bars at 117.3 BPM = 28.633 s: the bar line falls on the loop), his twangy guitar lick every two bars, the bulldog's low pizzicato bum-bum after each FOOMP, the brain's marimba blip, a shaker and claps, two pickup notes into bar 1; six dead stops (the hook's first word, "Keep", ALONE, BOTH through "A REAL", full silence before the yank, the button).
- **Mix:** voice first (leveler, gentle compression), effects duck under speech, −14 LUFS, true peak ≤ −1 dBTP
  after AAC. `src/qa.py`: 23/23 (round 1: −14.05 LUFS, −1.69 dBTP, voice 19.0 dB clear of the mix on content words, WER 0 %).

## Science notes

Every claim in the script or on screen, how sure science is, and where it comes from: two independent sources each
(direction sheet, rule 7). Hedged lines are said as hedges; a myth is said as a myth.

| Claim | Status | Sources (two, independent) |
|---|---|---|
| Each corner of the mouth is pulled up and out by its own smile muscle, one on each side (zygomaticus major, from the cheekbone to the mouth's corner) | established | Wikipedia, "Zygomaticus major muscle" (after Gray's Anatomy: "draws the angle of the mouth superiorly and posteriorly to allow one to smile") · Kenhub, "Zygomaticus major muscle" (a paired muscle from the zygomatic bone to the angle of the mouth; pulls it superolaterally) |
| When healthy people try to move one side of the face, other muscles often join in (the other side mirrors it, or the same side's eye narrows): "Other side joined in? Your face hates smiling alone" | established in healthy adults (motor overflow); the share for a one-sided smile itself is not reported, so no number is said | Citron, Thomson, Pescarini et al., "Descriptive Study of Facial Motor Cocontractions During Voluntary Facial Movement in a Healthy Population", Facial Plast Surg Aesthet Med 2022, PMID 36083281 (89 adults doing a one-sided brow raise, wink, snarl and closed smile; mirror movements in 96 % during a one-eye closure and 86 % during a brow raise; stereotyped overflow) · Raman, Lehn, Samuel et al., "Characterization of Snarl Types in Healthy Individuals", J Craniofac Surg 2025, PMID 40762653 (a one-sided snarl co-activates the same-side brow and eyelid in 50 healthy adults) |
| "Your brain pulls BOTH" (the picture: one bar for both strings) | a metaphor for the claim above, said as a cartoon, not as anatomy: the face's movements tend to come as a pair, and a smile made with feeling uses both sides | Citron et al. 2022 (overflow falls as one-sided control improves: practice helps) · spontaneous smiles are less lopsided in the lip corners than deliberate ones (Hager & Ekman 1997; Skinner & Mullen 1991, a meta-analysis; as cited in PMC2668537; the line goes back to Ekman, Hager & Friesen, "The symmetry of emotional and deliberate facial actions", Psychophysiology 1981) |
| "A REAL smile? Different wiring." The smile you make on purpose and the one a joke sets off travel on separate nerve routes from the brain | established | Töpper, Kosinski, Mull, "Volitional type of facial palsy associated with pontine ischaemia", J Neurol Neurosurg Psychiatry 1995;58:732-734 (voluntary and emotional commands to the same mouth muscle run separately as far as the pons) · Hopf, Müller-Forell, Hopf, "Localization of emotional and volitional facial paresis", Neurology 1992;42:1918-1923 · the review "Emotional facial palsy: an unusual and rarely explored neurological sign" (Neurol Sci 2022, PMC9616739: the fibres for the spontaneous smile descend separately from those for voluntary movement) |
| "After some strokes, one side won't smile when asked... but crack a joke, and BOTH sides grin." | established (volitional facial paresis: the lower face on one side is weak on command and moves with emotion); the reverse also exists and is rarer | Töpper et al. 1995 (voluntary innervation of the mouth muscle affected, emotionally induced innervation of the same muscle spared) · Wikipedia, "Central facial palsy" (most patients lose voluntary control of the lower face, while the muscles of spontaneous emotional expression often remain intact) · the 2022 review above (the "automatic-voluntary dissociation" widely reported in stroke) |
| The picture: TOO NICE stamps, the puppet bars, the brain on his hat, the bulldog photographer's joke glasses | cartoon pictures of the claims above, no claim of their own | — |

Not said: any share of people who can or cannot smile with one side (the 2022 study's figure for the closed smile is behind a
paywall and was not read: nobody here has measured it), that one side of the face is "better" at it, or the contempt link of
a one-sided smirk (hedged in the queue, left out for length).

## Ship review

Six rounds; qa.py 24/24 on the shipped MP4 (−14.05 LUFS, −1.80 dBTP after AAC, voice 18.9 dB clear of the mix on content words,
WER 0 %, every caption word on screen). Full log: `.work/qa/ship-review.md` (not committed: .work is scratch).

| Item | Score |
|---|---|
| 1 test, hook, answer · 2 retention · 3 story · 4 show, don't tell · 5 narration · 6 comedy | 8 each |
| 7 look · 7b safe area · 7c camera and light · 7d acting and timing · 8 sound · 10 packaging · 12 direction record | 8 each |
| 9 science · 11 the loop | 9 each |

What changed: stills rounds before the render (the glass cheeks read as sunglasses and became red cords over brass pulleys; faces too
small; posters bigger; labels and the SMILE! sign inside the frame); round 2, the second poster moved onto "BOTH"; round 3, a tooth
sparkle on "grin."; a fresh reviewer's second look (ONE MORE PASS) led to round 4: a clearer creep in the hook, a new close-up at 5.8 s,
the flash-forward window beside his cheek, the flash pan in frame, the gold JOKE bar outlined and in frame at the payoff with its tag,
the blue bar no longer levelling, laughing eyes, the bulldog in frame; its re-check found "side won't smile" uncaptioned (a chunk cut
short by the cut: re-chunked in round 5, and qa.py now fails a word that pops after its chunk ends) and "NOW TRY IT" over the bulldog
(lifted in round 6). The silent test (the reviewer, before seeing the script) told the spine from the pictures alone.
The rebuild proof: `WORK=../.work-build bash src/build.sh` from the cached takes reproduced timeline.json, mix.wav and the MP4 byte for byte.

## Rebuild

`src/build.sh` rebuilds the MP4 from scratch in about 10 minutes. It needs python3 (numpy, scipy, soundfile,
pyloudnorm, pillow, certifi; pedalboard for the studio mix chain, else the classic chain runs), node with
playwright-core and an installed Chrome, and ffmpeg with libx264/aac. The cinematic lighting runs on the graphics
chip through Chrome's WebGL2; without one the render falls back to the classic look and says so (`look: ...`). The JavaScript libraries the scenes use are
vendored in `src/web/vendor/` (MIT, licences inside). Recorded one-shots come from the repo's shared CC0 folder
`assets/sfx/` (`git sparse-checkout add assets/sfx`; credits in `assets/sfx/CREDITS.md`).
The narration takes are committed in `src/voice/`, so no API call is needed unless a line of `src/script.txt`
changes. For a changed line, run `src/build.sh --synth` with `ELEVENLABS_API_KEY` set.
