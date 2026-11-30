# Can You Flare Just ONE Nostril? 👃 — Short (29.7 s)

**Final file:** [`one-nostril-short.mp4`](one-nostril-short.mp4)
MP4 · H.264 High · 1080×1920 (9:16) · 30 fps · AAC 48 kHz stereo · 29.7 s · −14 LUFS integrated, ≤ −1 dBTP.
Captions for YouTube: [`one-nostril.srt`](one-nostril.srt). Cover: [`cover.jpg`](cover.jpg).

The hiker tries to flare one nostril at Sniff School, a training yard for sniffer dogs; both go. Two tiny doormen turn out to hold
his nostrils open, sharing one brass bell that rings just before each breath; the bloodhound instructor has two bells, until the
vet comes. Same narrator (Jessica), captions and bloom look as the channel's other Shorts.
The look: cinematic lighting (`publish.json` "look": "cine"): a bright morning key from the upper left with a cool rim on the close
shots (`ON_CLOSE`) and the wide ones (`ON_DAY`), a deeper pool for the vet (`ON_VETL`) (`setLights` in `src/web/scenes.js`).

**Direction record:** [`NOTES.md`](NOTES.md): the spine, the last line, and how this Short meets each of the 21 rules
of the direction sheet (the skill's `reference/direction.md`), written as it is built.

## The plan (written before any code)

- **Length:** tight arm, 25-30 s, 55-64 words (`yt.mjs next-slot`: slot 1 Dec 2026 11:30 IST, TEST · FACE OR ILLUSION,
  opening DEMO, no pill). The script: 60 words, 29.7 s with the tail.
- **Spine:** you think you can flare just one nostril, but both go (or neither), because they share one order, the one for your
  next breath (and a dog, who has two, can't hide what it thinks of the vet).
- **Hook formula:** The Direct Address, as the test (the candidates: The Direct Address "Flare just one of your nostrils."; The
  Mistake "You're about to flare BOTH nostrils."; The Question "Can you flare just one nostril?"; the last three Shorts: The Direct
  Address, The Question, The Impossible Claim). DEMO: an order of six words, "your" in it, nothing before it.
- **Answer (starts 3.40 s):** "Both went? Or nothing? They take orders from your BREATHING!" On BREATHING two tiny doormen fling both
  nostrils open and salute.
- **Mechanism, one picture on his nose (to 16 s; the viewer keeps trying):** "Each has its own doorman... but they share ONE bell."
  Then the test again, by hand: "Touch both sides and SNIFF! Feel both jump?"
- **Payoff:** "It rings just BEFORE you breathe in." DING, the doors swing open, 0.1 s EARLY, and only then the air's guests rush in.
- **Weirdest fact:** "Dogs? Two bells. In one study, new smells went right. The vet? ALWAYS... right!" (the pun: the vet is always right).
- **Button (sends them back into the test):** "Your turn. Pick a side." into "Flare just one of your nostrils."
- **Running device:** the bloodhound instructor: flares one nostril with ease (2.8 s, set up), plays his two bells (19.6 s, escalate),
  can only do the right one when the vet comes and ends up in the cone (24.4 to 28.3 s, reverse).
- **Flash-forward (rule 4):** at 4.77 s, over the end of "nothing?" and the pause after it, the hound's giant right nostril (26.86 s) in a round window beside his head.
- **Cover:** him straining, both nostrils flared, one ringed; FLARE JUST / ONE NOSTRIL.
- **Caption question:** "One, both or none?"
- **Worlds:** new `on_world.js` (Sniff School: the yard in layers, the bloodhound, the vet, the swab, the lemon, the scent) and
  `on_face.js` (his face with a nose whose nostrils flare, the doormen, the bell, the puffs of air with suitcases, his fingertips).

## Narration (60 words, performed)

Directed in [`src/script.txt`](src/script.txt), one take per block. The joke timing sits in the gaps between blocks.

> Flare just one of your nostrils.
> Both went? Or nothing? They take orders from your BREATHING!
> Each has its own doorman... but they share ONE bell.
> Touch both sides and SNIFF! Feel both jump?
> It rings just BEFORE you breathe in.
> Dogs? Two bells. In one study, new smells went right.
> The vet? ALWAYS... right!
> Your turn. Pick a side.

## Publishing

| Platform | Link | Release |
|---|---|---|
| YouTube Shorts | https://youtube.com/shorts/FGtu2f29H88 | 1 Dec 2026 11:30 IST (scheduled by the Data API; thumbnail, captions and the playlist Why Does Your Body Do That? set; cover.jpg also set in Studio's vertical slot) |
| Instagram Reels | (link once it is live) | 2 Dec 2026 21:00 IST (Business Suite, Instagram only, cover.jpg as the cover; the Facebook Page paused) |

**Title:** Can You Flare Just ONE Nostril? 👃

**Description:** in [`publish.json`](publish.json) (the story, the one-word question, the science with its sources, the next topic).

**Hashtags:** #Shorts #Science #HumanBody #Nose #Dogs #FunFacts #FaceTest
**Tags:** can you flare one nostril, flare one nostril, flare your nostrils, nostril flare, one nostril at a time, nose test, face test, nose muscles, dilator naris, how dogs smell, dog nose facts, body test, human body facts, science facts, fun facts, curiopulse
**Reels caption:** Flare just ONE nostril 👃 Both went? Or nothing? Your nostrils take orders from your breathing: touch both sides, sniff, and feel both jump. Dogs can do one at a time... and the vet is ALWAYS right 🐶 One, both or none? Follow @curio_pulse_tv for the next one: will your fingers flip to MIRROR? 🔔 #science #humanbody #nose #dogs #funfacts #reels
**"Next up" comment (posted by the pipeline once the Short is public; pinning is the user's tap):** Next up: will your fingers flip to MIRROR? 🪞 Subscribe so you don't miss it! / One, both or none? 👃
**Playlist:** Why Does Your Body Do That?
**Length arm:** tight (25–30 s, every Short for a slot from 10 Nov 2026), from `yt.mjs next-slot`: slot 1 Dec 2026 11:30 IST; topic kind TEST · FACE OR ILLUSION; opening arm DEMO; subscribe arm NONE.
**The viewer's test (rules of 15 Oct 2026):** flare only one nostril; for most people both go, or nothing moves; then touch both sides of the nose and sniff: both sides move.
**Answer line (spoken, starts by 5 s):** "Both went? Or nothing? They take orders from your BREATHING!" at 3.40 s.
**The loop:** the last line "Your turn. Pick a side." runs straight into the first line; nothing after it (0.7 s to the loop); no Subscribe pill, nobody says "subscribe"
**Cover:** [`cover.jpg`](cover.jpg), `SC.cover`: him straining, both nostrils flared, one ringed, FLARE JUST / ONE NOSTRIL in big words.

## Story and shots

| Time (s) | Shot | Picture |
|---|---|---|
| 0.00–1.53 | hook (CU, front; DEMO) | his face alone, one nostril ringed in cyan with an arrow, FLARE JUST / ONE NOSTRIL; he strains from 0.56 s; BOTH pop at 1.02 s and the ring goes red |
| 1.53–3.33 | yard (MS two-shot; cut_peek CU) | Sniff School opens up: both nostrils flap twice (FWUP!); at 2.64 s the bloodhound, close, flares just ONE, smugly |
| 3.33–4.07 | both (ECU, low) | the nose, both nostrils like barn doors |
| 4.07–5.30 | nothing (MCU, 3/4) | the nose goes flat, he strains, only his eyebrows jump; the flash-forward window (4.77 s) |
| 5.30–6.63 | answer (MCU to CU, high) | he looks down his own nose; tiny eyes blink in his nostrils; the camera pushes in |
| 6.63–8.00 | breath (CU, low) | BREATHING: two tiny doormen fling both nostrils open (hitstop, punch-in), puffs of air rush in, they salute |
| 8.00–9.63 | doors (ECU; cut_right) | the left doorman tips his hat; the right one |
| 9.63–12.30 | bell (CU, high; cut_one CU; cut_ding ECU) | the doors shut, all three look up; ONE brass bell drops onto the bridge of his nose; DING: both heave |
| 12.30–14.40 | touch (MCU, low) | his fingertips come in on both sides of the nose; the doormen lean away |
| 14.40–15.37 | sniff (ECU) | SNIFF! DING: both nostrils, both fingertips, both doormen jump |
| 15.37–16.70 | feel (CU, 3/4) | again: both jump; he grins |
| 16.70–18.27 | rings (CU, front) | the air's guests queue with their suitcases and an AIR sign; DING, the doors swing open; 0.1 s EARLY |
| 18.27–19.43 | air (ECU, low) | only then the guests rush in through both doors; the doormen tip their hats |
| 19.43–21.00 | dogs (CU) | the bloodhound's TWO bells, R and L: ding, dong, one nostril each |
| 21.00–22.33 | study (MS two-shot) | a swab with lemon; ONE STUDY: 30 DOGS, thirty little dogs; the hiker flares both along |
| 22.33–23.67 | newsmell (CU) | the smell goes up his right nostril only, its bell rings: NEW: HIS RIGHT |
| 23.67–24.37 | later (CU, the other side) | the left nostril takes over and its bell rings: LATER: HIS LEFT |
| 24.37–26.53 | vet (MS two-shot, low; the held shot) | the VET badge over him, the swab under his nose; his eyes go wide, his ears lift, the right nostril swells |
| 26.53–27.47 | right (ECU) | "right!": the right nostril, giant; the hat flies (hitstop, punch-in, the biggest hit) |
| 27.47–28.33 | button (MS, high) | the vet's gloved hands lower a clear cone on him; the hiker smirks |
| 28.33–29.73 | loop (CU, front) | the camera settles on frame 0: the face, the ring, the dare |

## Sound design

- **Beds:** a light breeze (brown noise under 200 Hz); a sparrow in the pauses.
- **Hits:** a soft low hit on frame 1; a thin rising strain; a double "fwup" (two puffs of air and a soft thud) at every flare; a cork
  pop and a brassy bwop-bwip for the hound's one nostril; a deflating hiss and eyebrow squeaks for "nothing"; whooshes into the cuts
  (louder on the three whips); steel-pan ting-ting for the doormen's salute; two tiny plinks for the eyes that blink in his nostrils; the brass desk bell (struck
  partials at 2,093 Hz; R at 1,975 Hz, L at 1,568 Hz) whole in the pauses, only its shimmer under words; a drumroll and two sniffs; the air's rush and a patter
  of suitcases; a low dread and one heartbeat for the vet, a balloon swelling, then the biggest hit (kick, cymbal, the alarm); a plastic bonk for the cone.
- **Score:** a bouncy march in F fitted to whole bars (14 bars at 113.0 BPM = 29.733 s: the bar line falls on the loop), his
  pizzicato hop every two bars, a shaker, claps, two pickup notes into bar 1; nine dead stops (3.07 s of no music under "The vet? ALWAYS...").
- **Mix:** voice first (leveler, gentle compression), effects duck under speech, −14 LUFS, true peak ≤ −1 dBTP
  after AAC. `src/qa.py`: see Ship review.

## Science notes

Every claim in the script or on screen, how sure science is, and where it comes from: two independent sources each
(direction sheet, rule 7). Hedged lines are said as hedges; a myth is said as a myth.

| Claim | Status | Sources (two, independent) |
|---|---|---|
| Each nostril is opened by its own small muscle, one on each side ("Each has its own doorman") | established | Kenhub, "Nasalis muscle" (one on each side of the midline; its alar part, dilator naris posterior, pulls the wing outward and dilates the nostril) · Wikipedia, "Dilator naris muscle" (after Gray's Anatomy; controls nostril width, including during breathing; facial nerve) |
| The nostril muscles work with breathing ("They take orders from your BREATHING") | established | Bruintjes, van Olphen, Hillen & Weijs, "Electromyography of the human nasal muscles", Eur Arch Otorhinolaryngol 1996;253:464-469 (17 volunteers: inspiratory activity during nasal and oral breathing in one or more of dilator naris, nasalis, apicis nasi; "strongly relates to respiration") · Strohl et al. 1980 (below) · Wikipedia, "Dilator naris muscle" (the brainstem's respiratory centre can use it) |
| They switch on before the air moves, by about a tenth of a second ("It rings just BEFORE you breathe in", 0.1 s EARLY) | established in small studies | Strohl, Hensley, Hallett, Saunders & Ingram, "Activation of upper airway muscles before onset of inspiration in normal humans", J Appl Physiol 1980;49:638-642 (alae nasi EMG led airflow by 92 ± 34 ms awake, more with CO2 and in sleep) · "Respiratory changes in nasal muscle length", J Appl Physiol 1985;59:453 (dogs: the muscle shortens 77 ± 18 ms before inspiratory flow) |
| In a flare on purpose both sides work alike; most people cannot work the nostrils separately ("Both went? Or nothing?", "they share ONE bell" as a cartoon of it) | established that they usually go together; nobody has measured how many people can do one (some can: the script asks, it does not say "nobody can") | Schmitt, DelloRusso & Fregosi, "Force-EMG changes during sustained contractions of a human upper airway muscle", J Neurophysiol 2009;101:558-568 (PMC2657067: the left and right nasal dilators' activity did not differ in voluntary flares; of 22 people brought in, 12 had good control of one) · PBS NOVA, Peter Tyson, "Dogs' Dazzling Sense of Smell" ("We can't wiggle our nostrils independently. Dogs can.") |
| A sniff moves both sides ("Touch both sides and SNIFF! Feel both jump?") | established (the viewer feels it): the dilators work harder with nasal airflow | Bruintjes et al. 1996 (activity rose with effort) · "Neural drive to nasal dilator muscles: influence of exercise intensity and oronasal flow partitioning", J Appl Physiol 1995;79:1330-1337 (the nostril muscles' activity is highly correlated with the airflow through the nose) |
| Dogs control each nostril separately ("Dogs? Two bells") | widely reported by researchers | PBS NOVA (above, with Brent Craven, Penn State) · NPR, Alexandra Horowitz, 4 Oct 2016 ("each nostril is controlled separately") |
| "In one study, new smells went right... The vet? ALWAYS right": 30 dogs sniffed new smells with the right nostril first and moved to the left as they got used to them; for their vet's sweat and for adrenaline they kept to the right one | one study, said as one study (on screen: ONE STUDY: 30 DOGS) | Siniscalchi, Sasso, Pepe, Dimatteo, Vallortigara & Quaranta, "Sniffing with the right nostril", Animal Behaviour 2011;82:399-404 · reported by Scientific American (Dog Spies; Not Bad Science: "the dogs always smelled them with their right nostrils") |
| The doormen, the eyes in the nostrils, the bell, the guests with suitcases, the R and L bells, the cone | cartoon pictures of the claims above, no claim of their own | — |

Not said: that nobody can flare one nostril, any share of people who can (the "30 % can flare" line on the web has no source), or that
the shared breathing order is proven to be WHY we can't (it is the likely reason; the script says only what the nostrils answer to).

## Ship review

`src/qa.py`: 24/24 checks pass. 29.73 s, −14.03 LUFS, −1.80 dBTP after AAC, voice clear of the mix 20.1 dB mean (lowest word
10.0 dB), whisper 0 % errors over 60 words, 25 shots, average 1.19 s, longest 2.17 s, cinematic look on.

`vcheck.py` (shared checks, advice): picture 0.6 s bars and no holds ok; cuts ok; sound no spike, no slam; words 82 % of the key
words land on a change; effects: the thud of his jump, the closing doors and the cone raised after it found them under the music.

Rounds:
1. Stills, then the whole film: the VET badge off frame, four arms while his fingers were at his nose, a gap under his jacket, a
   white flash window, guests over the captions; 5.5 to 6.7 s was a man looking down; the wide shot was too far; the sky too pale.
2. Tiny eyes in his nostrils on "orders", FWUP! at each flap, the hound nearer, a deeper sky and lawn (53.5 to 61.5 % saturation),
   caption chunks. A fresh viewer (pictures only) told the story right and asked for one more pass.
3. FLARE JUST / ONE NOSTRIL with a ring and an arrow, the nose collapses on "nothing", puffs of air on BREATHING, a different
   background in each close shot, a bigger second jump, the air's guests queue with a sign, the vet's swab under his nose, thirty dogs.
   A second fresh viewer told the story right from the sheet without captions and asked for one more pass.
4. The hound's nostril opens inside the black nose (it read as a pipe), the smell is a thin line of drops on its nostril's side (it
   read as gum), the bell in three framings, NEW: HIS RIGHT against LATER: HIS LEFT (its own shot), a clear cone in the vet's hands, a
   closer answer shot, 0.1 s EARLY on one line, the smirk held over the 16.7 s cut; the sound effects raised; the dare on the cover.

Ship bar (each item 8 or more to ship):

| # | Item | Score | Evidence |
|---|---|---|---|
| 1 | The test, the hook and the answer | 9 | flare one nostril, phone in hand; frame 0 is his straining face with one nostril ringed; both pop at 1.02 s; the answer starts at 3.40 s |
| 2 | Retention | 8 | the viewer keeps flaring to 12 s, then touches and sniffs (12.3 to 16.7 s); one picture on his nose; nothing is named aloud; weakest stretch 4.1 to 6.6 s, which the window, the eyes in the nostrils and the push now carry |
| 3 | Story | 9 | test, answer, doormen, one bell, his own fingers, the early bell, the dog's two bells, the vet, your turn |
| 4 | Show, don't tell | 9 | a fresh viewer told the story from the sheet without captions |
| 5 | Narration | 9 | whisper 0 % errors; every line picked from several takes |
| 6 | Comedy | 8 | "orders from your... BREATHING!" with the salute; "ALWAYS... right!" after 3.07 s without music; the cone |
| 7 | Look | 9 | cine light in every shot; hook 61.5 % saturation |
| 7c | Camera and light craft | 9 | 25 framings, 3 whips, 2 punch-ins, 3 tilts, day, warm, spot, day, storm, day |
| 7d | Acting and timing | 8 | blinks and darts, brow beats, snapRamp, 2 hitstops |
| 7b | Safe area | 9 | `safe_sheet.png`, 24 frames: nothing important under a covered zone |
| 8 | Sound | 8 | nine dead stops; voice 20.1 dB clear of the mix; heard by nobody |
| 9 | Science | 9 | two sources a claim; the dog study is said as one study |
| 10 | Packaging | 9 | 33-character title; the cover says the dare alone |
| 11 | The loop | 9 | "Pick a side." into "Flare just one of your nostrils."; 0.69 s |
| 12 | The direction record | 8 | NOTES.md, 21 lines; the weakest is the window (rule 4) |

## Rebuild

`src/build.sh` rebuilds the MP4 from scratch in about 10 minutes. It needs python3 (numpy, scipy, soundfile,
pyloudnorm, pillow, certifi; pedalboard for the studio mix chain, else the classic chain runs), node with
playwright-core and an installed Chrome, and ffmpeg with libx264/aac. The cinematic lighting runs on the graphics
chip through Chrome's WebGL2; without one the render falls back to the classic look and says so (`look: ...`). The JavaScript libraries the scenes use are
vendored in `src/web/vendor/` (MIT, licences inside). Recorded one-shots come from the repo's shared CC0 folder
`assets/sfx/` (`git sparse-checkout add assets/sfx`; credits in `assets/sfx/CREDITS.md`).
The narration takes are committed in `src/voice/`, so no API call is needed unless a line of `src/script.txt`
changes. For a changed line, run `src/build.sh --synth` with `ELEVENLABS_API_KEY` set.
