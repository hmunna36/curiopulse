---
name: cp
description: Produce a complete CurioPulse YouTube Short / Instagram Reel for a "why does…" science question: a 25–30 s 1080×1920 cinematic animated explainer, built around a test the viewer can do on themselves while watching (the rules of 15 Oct 2026), built entirely in code (procedural canvas scenes with the recurring hiker character, Jessica's performed ElevenLabs v3 narration with comedic timing, a synthesized score and sound design, word-pop captions), made just like the channel's lightning, hypnic-jerk and finger-wrinkles Shorts. It is QA'd and rebuilt in a loop until it clears the ship bar, pushed to github.com/hmunna36/curiopulse, then scheduled in the next free slots: YouTube at 11:30 AM or 11:30 PM IST (Data API) and Instagram at 18:30 or 21:00 IST, never before the YouTube release (Meta Business Suite in the user's Chrome; the API takes over if a token ever exists). Use when the user runs /cp <topic> or asks for a new CurioPulse Short; `/cp next` takes the next topic from topics.md.
argument-hint: <topic question> | next | next youtube-only
effort: max
---

# /cp <topic> — a CurioPulse Short, from question to scheduled release

The user gives a topic (`/cp why do onions make you cry`). Every run follows the user's loop (2026-09-29):

    create the Short → QA → not satisfied? fix the weak parts → QA again → … until satisfied
    → push to GitHub → upload + schedule: YouTube in the next free slot (11:30 or 23:30 IST, two a day), Instagram in its own next free slot (18:30 or 21:00 IST, two a day)

It must come out "just like the other 3 videos": same world, same hero, same narrator, same caption and bloom look,
same synthesized sound, same humour. Work autonomously from start to finish: no questions, no drafts, no
alternatives; if something is weak, fix it yourself. The upload and schedule are part of the job. The only question
allowed: no topic was given in a live session. `/cp next` takes one from `topics.md`.

## Hooks (binding since 9 Oct 2026)

Every video's opening follows `reference/hooks.md`: the five hook rules and one of its 21 formulas, named in the
README's plan and scored in the ship bar's hook item. Read it in the story step, before the script.

## Direction (binding since 16 Nov 2026)

Every Short follows `reference/direction.md`: 21 numbered rules for the story, the comedy, the picture, the sound, the
loop and the package (the owner, 16 Nov 2026, after a blind test of the sheet on another channel: add it to every
channel's daily and weekly runs). Read it in the story step, before the script, again before the picture, and before
every QA round. The owner's standing rules below win where they differ; the sheet's "Rule N here" lines say what is
kept. The record is the video's `NOTES.md`: one line for each rule (the template has them; ship bar item 12).

## The rules of 15 Oct 2026 (binding; user: "yes. let's do this.")

From the retention reading of 15 Oct (`reference/analytics.md`): the two breakouts (blocked nostril, knuckle cracking)
were the only Shorts that had the viewer do something to their own body while watching, the only Reels watched more
than 70 %, and the nostril was the only Short that never fell below YouTube's typical retention. Every Short is now
built like them (details in `reference/story.md`; it opens with the list):
1. **The topic is a test the viewer can do on themselves, on the spot, phone in hand, safely** (`topics.md`'s Queue
   holds only such topics; the others wait under Held).
2. **The hook is that test**, told to the viewer ("Pinch one nostril shut..."); frame 1 is him doing it, close.
3. **25–30 s, 55–64 words, every Short for a slot from 10 Nov 2026** (the rules of 5 Nov below; 30–35 s and 66–76
   words from 16 Oct to the 9 Nov slots; `yt.mjs next-slot` says "tight").
4. **The lesson keeps pointing back to the viewer's test, in everyday words**; no science word spoken in the first
   15 s. The 9 Oct "one continuous shot, no cut before 7 s" rule is gone (it failed its own test).
5. **The button runs into the hook and the Short loops, and nothing comes after it (the rules of 5 Nov). The pill test (25 Oct–8 Nov 2026): a Short for a 23:30 slot
   ends with a short silent Subscribe pill, one for an 11:30 slot with none** (`yt.mjs next-slot` says the arm;
   timeline_lib.py sets the pill; qa.py checks it).
6. **The caption and the description end with a one-word question about the test** ("Left or right?").
7. **No missed day** (step 1 checks the last Reels really went out) **and a hit is followed by its kin**
   (`story.md` §4).
8. **The 8–13 s rule (24 Oct 2026; user: "you do whatever you want i need more subscribers and views").** The test
   stays on screen and in the viewer's hands through 13 s: the switch to the explanation is where non-hits leak
   (about 5 % of viewers a second; hits about 4), and the steepest drops all land on a technical sentence. So up to
   13 s the viewer is still doing (or re-doing) the test, the mechanism is ONE picture they can see on their own body
   (a cord tying two fingers together, not "a shared tendon"), and no line before 13 s explains in words what a
   picture can show. The button sends them back to the test ("now try it with the other hand", "now slower"), so the
   Short is watched again; the target is a curve starting at 150 %+ (`story.md` §2–§3).
   A test Short that passes 5,000 YouTube views goes into the playlist "Try These Tests On Yourself" (the top
   row of the Home tab): `yt.mjs playlist-add "Try These Tests On Yourself" <videoId>` (`analytics.md`, 24 Oct).
9. **The topic test (25 Oct 23:30 to 8 Nov 23:30 IST; user, 24 Oct 2026: "this que for 1 slot and in another slot
   some other extremely curious topic not only about human body", then "yes", and "the animation should be of top
   most quality with extremely timed comedy").** Each day has one TEST Short (rules 1–2 as above) and one CURIOUS
   Short: an impossible-sounding true thing (since 5 Nov: a mind-bending comparison of time or size), told to "you", from
   `topics.md`'s Curious queue, made by `story.md` §6. The kind alternates by day across the two slots so it never
   lines up with the pill test (`KIND_TEST` in `bin/yt.mjs`; `next-slot` prints it; `new-short.sh` writes publish.json
   "kind"). Rules 3–8 hold for both kinds. Read on about 11 Nov with the pill test (`analytics.md`, the topic test); the
   alternation goes on after 8 Nov (the rules of 5 Nov).

## The rules of 5 Nov 2026 (binding; user: "yes")

From the reading of 5 Nov (`reference/analytics.md`): after the Vulcan wave, YouTube's Shorts feed fell from 342K views
(22–28 Oct) to 73K (29 Oct–4 Nov), daily views from 31.6K (29 Oct) to 5.4K (2 Nov). The Shorts that viewers watched to
the end and replayed were the ones YouTube kept pushing: every Short at 95 % viewed or more drew 7K–234K views; the
Shorts of 29 Oct–4 Nov averaged about 76 % and drew 84–7.7K, and those under 70 % almost nothing. They lost viewers in
the middle (62–80 % still there at half the Short, against 95–98 % for the hits) and in the last seconds (27–37 % at the
last second, against about 72 %), and fewer replayed them (the curve started at 1.26–1.44, against 1.64–1.69). It was not
the pill: both arms fell alike (82.3 % viewed with it, 82.6 % without). So, for every Short for a slot from 10 Nov:
1. **The topic is one of the two kinds that won** (`reference/story.md` §4 and §6; `topics.md` is sorted that way): a
   test with the hands or the face that most people can NOT do on the first try (the Vulcan salute, circle and line,
   tongue to nose, the ring finger, one eyebrow), and for the curious kind a mind-bending comparison of time or size the
   viewer can picture (sharks are older than trees, falling into Jupiter, a day on Venus). Not imagine-it tests (the
   lemon), speech tests (the tongue twister), or trivia about one animal or one thing (wombat cubes, glass rain).
2. **25–30 s, 55–64 words** (`yt.mjs next-slot` says "tight"): the cut comes out of the middle (one mechanism in one or
   two blocks; the payoff and the weirdest fact as one beat when they are one surprise), never out of the test, the
   answer or the comedic gaps.
3. **The end is the loop, and nothing comes after it:** the last line is the payoff's sting, or ONE short line after it
   (≤ 2.5 s) that sends the viewer back into the test or runs into the first line. No second tail line ("Drooling? …
   Not drooling? …"), no bridge ("Anyway…", "So yes…"), no held look. The template's tail is 0.7 s; qa.py wants at most
   1.0 s from the last word to the loop (warns to 1.5 s).
One test and one curious Short a day go on after the topic test ends on 8 Nov: `yt.mjs next-slot` keeps alternating the
kind by day (until the 19 Nov slots; from the 20 Nov slots the rules of 17 Nov below set the mix).

## The rules of 17 Nov 2026 (binding; the owner: "yes do both", "yes for all 3", then "go ahead" to the Fable review's version)

The reading of 17 Nov 2026 (YouTube to 14 Nov, Instagram to 17 Nov), reviewed by ChatGPT and by an independent Fable review that re-checked the numbers:
- **The tight rules of 5 Nov worked for tests and hurt curious Shorts.**
  - Tight tests were 96.9 % viewed against 85.3 %, with a median of 4.0K views against 2.1K.
  - Tight curious Shorts fell to 75.9 % viewed (from 84.0 %), and none passed 2.2K.
  - Stayed-to-watch fell only for curious (55.6 to 50.2 %); tests held at 54 %.
- **Instagram:**
  - One-hand finger tests made 5 of 6 Reels at 34K-1.27M; illusions put 3 of 6 above 12K.
  - No curious Reel has ever passed 4.2K.
  - The median skip rate is flat at 26-28 % since October.
- **YouTube:**
  - Face tests put 4 of 9 above 10K.
  - The curious hits were all about trees (23.3K, 23.1K, 19.9K); facts about one object or one number stayed under 1.5K.
  - Speech and mind tests peaked at 2.8K.
  - The slump since late October is channel-wide: the median Short was 8.5K on 16-28 Oct and about 1.5-2K since.

So, for every Short for a slot from 20 Nov:
1. **Of every 14 slots: 7 hand tests (one a day), 5 face or illusion tests, 2 curious.**
   - `yt.mjs next-slot` says which (`MIX` and `subOfSlot` in yt.mjs): "TEST · HAND", "TEST · FACE OR ILLUSION", or "CURIOUS" (the Wednesday and Sunday 23:30 slots).
   - On a curious day its 11:30 slot is the hand test; on other days the hand test alternates slots by day.
2. **A HAND test is the first `[ ]` line under `topics.md` "## Queue".**
   - One-hand finger tests come first, then two-hand coordination.
   - A FACE OR ILLUSION test is the first `[ ]` line under "## Face and illusion queue".
   - No speech, sound, mind, imagine-it, breath or swallow tests until the review of about 8 Dec 2026; they wait under Held.
   - Refill the Queue when fewer than 5 are left, and the face and illusion queue when fewer than 4 are left. Take leads from "Sources for the 17 Nov 2026 refill" first; illusions can come back from Held.
3. **A CURIOUS Short is picture-led:** one spectacular picture of nature on a giant scale, like the tree hits. It may run 30-35 s (next-slot prints the SHORT length arm for it), and it is never a fact about one object or one number.
   - **Stop rule:** if none of the next six curious Shorts passes 5K views, the curious slots go back to tests. Tell the owner.

4. **The opening test** (the owner: "yes" to "run the opening test"; the Fable review's version):
   - **Which Shorts:** FACE OR ILLUSION tests only, from the 20 Nov slots, alternating DEMO and CONTROL, 8 Shorts an arm (to about 11 Dec). Hand tests already skip least on Instagram (17-21 %).
   - `yt.mjs next-slot` prints the arm, and its `"opening"` block goes into publish.json.
   - DEMO follows `reference/story.md` §2, "The opening test of 17 Nov 2026"; CONTROL and NONE keep the usual opening.
   - **The verdict is the Instagram skip rate at 48 h** (the weekly report's ig_reels; `yt.mjs numbers` has the YouTube table). DEMO is adopted if its median skip rate is 3 points or more below CONTROL's and 5 of its 8 Reels skip at 22 % or less (at that level 11 of 15 Reels have passed 10K, above it 5 of 60).
   - YouTube's stayed to watch is only a cross-check: its rank correlation with views is 0.23, against 0.63 for % viewed.
5. **Facebook Page: PAUSED** (the owner: "yes" to "stop the Facebook uploads"; step 16.2). Instagram only.
6. **Long-form: PAUSED after "What Happens If You Stop Eating?"** (22 Nov 17:30; the owner: "yes" to "pause long videos"; seven long videos drew 2.8K views in all). Build no new CurioPulse long video (cp-long) until the owner says so.
7. **Two Shorts a day stays the maximum** (both reviews). Only 10 of 14 runs made a Short on 10-16 Nov, and the YouTube lead fell from 4.4-4.9 days to 2.0-2.9. Swapping a weak Short for a hand test is worth more than adding a third.

The rules of 5 Nov (25-30 s for tests, the loop end) stay. Read the mix about 1 Dec (medians per kind on both platforms) and the opening test when its 16th Reel is 48 h old (about mid-December).

## Deliverables

In `~/Desktop/nightly routines/curiopulse/videos/<slug>/` (slug = the topic's key words, lowercase with dashes, e.g. `brain-freeze`):

| File | Spec |
|---|---|
| `<slug>-short.mp4` | 1080×1920, 30 fps, H.264 High CRF 17 yuv420p bt709, AAC 256 k 48 kHz, 25–30 s (every Short for a slot from 10 Nov 2026, 30–35 s from 16 Oct; `yt.mjs next-slot` says the arm), −14 LUFS, ≤ −1 dBTP, < 95 MB |
| `cover.jpg` | 1080×1920 JPEG < 2 MB: the YouTube thumbnail and the Instagram cover |
| `<slug>.srt` | English captions from the word timings |
| `README.md` | script, publishing table + metadata, shot table, sound design, science notes with sources, ship review, rebuild |
| `publish.json` | title, description, tags, IG caption (with the follow line), `pinnedComment` (the draft of the "Next up" comment), the `playlist`, the `length` arm, schedule; the tools write back ids and links |
| `src/` | everything that rebuilds it (`build.sh`), including the cached voice takes |

Plus: committed and pushed to the repo, a row in the root README, **YouTube scheduled for the next free slot: 11:30 AM or 11:30 PM IST (two slots a day; user, 2 Oct 2026)** (thumbnail +
captions) and the **Instagram Reel scheduled for its next free slot: 18:30 or 21:00 IST (two slots a day; user,
15 Oct 2026, from when the viral nostril Reel's views ran fastest; 06:30 and 18:30 from 4 Oct)**, never before the
Short's YouTube release (Business Suite).

## Non-negotiables (details in `reference/brief.md`; the brief itself is `reference/master-context-prompt.md`)

- **Code-built only.** Procedural canvas animation plus synthesized sound. Never Higgsfield or other AI video, stock
  footage or generated images; the user was explicit. The narration is the only recorded element.
- **Human, performed narration:** Jessica (`cgSgspJ2msm6clMCkdW9`), `eleven_v3`, stability 0, v3 tags, comedy in the
  gaps. It must never sound like "someone READING A BOOK".
- **Hook on frame 1: the viewer's test** (15 Oct 2026): the first line tells the viewer to do something to their own
  body, or says they are doing it ("you"/"your" in the first eight words), and the strange thing happens to them by
  3 s; no intro, logo or "Did you know". **The first picture is a tight shot of him already doing that test** (7 Oct
  2026: openings of him doing something with his hands or mouth kept 64 % of viewers, wide or still ones 46–50 %;
  `reference/story.md` §2, `reference/openings.jpg`).
- **The answer by second 5** (5 Oct 2026, from the channel's retention curves; `reference/story.md`,
  `reference/analytics.md`): the line after the hook, the `answer` block, gives the answer as a plain, surprising
  claim or a metaphor ("Relax. Your ear just burped.") and STARTS by 5.0 s. The rest of the Short proves it. Never
  spend a spoken beat on the scientific name ("Doctors call it…", "It's called…") or on a bridge ("Here's the thing.",
  "So what's going on?") before it; a name worth having is an on-screen label.
- **Show, don't tell:** every statement has its visual; the camera travels to what's named; never static for more
  than 1–3 s; never slides.
- **Short and tight: 25–30 s, 55–64 spoken words, every Short for a slot from 10 Nov 2026** (user, 5 Nov 2026: the
  rules of 5 Nov; 30–35 s and 66–76 words from 16 Oct, 45–50 s from 1 Oct). `yt.mjs next-slot` says "tight". Cut the
  middle, don't rush: the test, the answer, one mechanism, the payoff (with the weirdest fact as one beat when it can
  be), the loop line, and nothing after it.
- **Funny and curious:** 2 laugh beats (the answer line and the button); the story escalates to the weirdest true
  fact; the button line reframes or undercuts, and runs into the hook when the Short loops.
- **No spoken subscribe cue; the Short loops** (user, 15 Oct 2026: "yes"; `reference/analytics.md`). **The pill test
  (user, 24 Oct 2026: "yes let's test it for 2 weeks"): from 25 Oct 23:30 to 8 Nov 2026 a Short released at 23:30
  ends with a short silent pill, one at 11:30 with none.** Subscriber conversion is still the goal (user, 30 Sep
  2026), and the ask lives in text:
  - nobody says "subscribe" (since 9 Oct 2026: in all ten Shorts that spoke the word, a quarter to a half of the
    viewers still watching left within three seconds of it); the script has no `sub` block and nothing that asks,
    teases or winds up. qa.py fails a spoken "subscribe";
  - the pill: none from 16 Oct 2026 (the silent pill of 9–15 Oct still lost a middle 24 % in the last 4 s, against
    13 % with nothing there, and subscribers per 1,000 views did not move); the pill test brings back a shorter one
    (about 1.8 s on screen instead of 2.8, gone 0.6 s before the loop, no sound at all) on the pill arm only. publish.json
    `"subscribe"` (from `yt.mjs next-slot`, written by new-short.sh) says the arm; timeline_lib.py sets the cues for
    the pill arm and drops them otherwise, so make_timeline.py never sets one; qa.py fails a pill in the no-pill arm
    and a missing or mistimed one in the pill arm. Keep the button line's picture readable around it (the pill sits
    at y 1354–1486; captions lift to y 1150 while it is up);
  - the Short ends on the button line and loops back to frame 1. The ask and the next topic live in text: the Reel
    caption and the description end on a one-word question about the test, then the follow / subscribe line; the
    "Next up" comment asks the same question.
  Details: `reference/brief.md`, `narration.md`, `visual.md`, `qa.md`, `publish.md`.
- **Camera and light craft (the cinema kit, 7 Nov 2026; owner: "use these learnings to improve all other engines too"):**
  every Short plans its camera and light in make_timeline.py's `CAMERA` (`reference/visual.md`, "Camera and light
  craft"; `reference/engine.md`, "The cinema kit in code"): a new framing at almost every cut (size, side, a low or high
  angle), at least two whip pans at story turns, a punch-in on the punchline, handheld drift on every shot, a light that
  follows the stakes and comes back for the loop (its colour changes, never its richness: the channel's colours stay
  vibrant; owner, 7 Nov 2026), particles and a foreground layer for depth, and a dressed place, never an empty sky.
  Since 8 Nov 2026 (the video-quality research, after the owner approved a before/after): he acts on his own (blinks,
  eye darts; brow beats in `CAMERA["act"]`), his big moves use `snapRamp`, the answer's punchline gets a hitstop with a
  layered hit (`CAMERA["hit"]`), and the camera blurs on punch-ins and tilts (`reference/visual.md`, "Acting and
  timing"; ship bar item 7d). The approved format does not move: frame 0 and the first 1.5 s stay the tight test, the test stays on
  screen through 13 s, the last frame is frame 1. Ship bar item 7c.
- **The world kit (16 Nov 2026; owner, on the lagoon showcase of 13 Nov: "I loved this"):** a place has depth layers,
  and where it suits it water that mirrors him and the props, a light's glitter, a flock or a crowd behind him, a
  splash that wets the lens, a second character with one acting beat of its own, and a score fitted to whole bars so
  the music loops with the picture (`reference/visual.md`, "The world kit"; `reference/sound.md`, "The loop score").
  It never greys or darkens a frame.
- **Watermarked:** the engine puts the channel name on every frame of every Short (user, 6 Oct 2026; `reference/visual.md`). Never remove it; check it is there on the QA sheets.
- **The hiker** is the hero: the same rig, only the outfit changes.
- **Scientifically responsible:** claims are sourced; uncertain ones are hedged ("Scientists think…", "One idea…").
- **Ship only above the bar** (`reference/qa.md`): `qa.py` clean and every ship-bar item scoring 8 or more.

## Workflow

Read each reference file when you reach its phase. They are short; don't skip them.

### A. Create

1. **Preflight** (`reference/pipeline.md`):
   - Take the lock: `~/.claude/skills/cp/bin/run-lock.sh acquire <slug>`.
     - Exit 3 means another /cp run is working on this repo: say which and stop.
     - A /va run at the same time is normal; the pipelines run in parallel.
     - Run `run-lock.sh release` whenever the run ends, stops or fails.
   - Disk: `df -h /System/Volumes/Data` needs ≥ 5 GB free. `bin/cleanup.sh` frees whatever an earlier run left on
     this Mac.
   - Voice: `node ~/.claude/skills/cp/bin/quota.mjs` (exit 2 = less than ≈1,000 characters left).
   - Calendar: `node ~/.claude/skills/cp/bin/yt.mjs upcoming` and `node ~/.claude/skills/cp/bin/ig.mjs upcoming`.
   - **Numbers** (`reference/analytics.md`): `node ~/.claude/skills/cp/bin/yt.mjs numbers` logs the channel's numbers
     and rewrites `numbers.md` in this skill. Read the "since 16 Oct" row against the length test's short arm, and
     the newest rows. **A hit:** if a Short released in the last 3 days has five times the middle views per Short or
     more, take its closest kin from the Queue first (`reference/story.md` §4) and say so in the report. If Analytics
     fails, the report says so: carry on, and put the reason in the final report (it needs the user).
   - **Length arm and subscribe arm:** `node ~/.claude/skills/cp/bin/yt.mjs next-slot` prints the YouTube slot this
     Short will take, the length it must be built to (TIGHT, 25–30 s, 55–64 words, for every slot from 10 Nov 2026)
     and, during the pill test (25 Oct–8 Nov 2026), whether it gets the pill (23:30 slots) or none (11:30 slots). The
     word budget, `publish.json`'s `length` and `subscribe`, the pill and qa.py's checks all follow it. Upload takes
     the next free slot of the Short's own arm, so a pill Short never lands in an 11:30 slot.
   - **The "Next up" comment** (`reference/publish.md`): `node ~/.claude/skills/cp/bin/yt.mjs comments-due` posts the
     queued comment on every Short that has gone public since it was uploaded: one comment per Short, and nothing
     else is ever done with comments. Put what it prints into the final report. If it fails, carry on.
   - **Did the last Reels really go out?** **(15 Oct 2026: three scheduled Reels, chalkboard, funny bone and eye-rubbing
     stars, vanished from Business Suite's schedule when Facebook locked the user's account, and nobody noticed for
     two days.)** If Chrome is connected, open Business Suite → Content → Published (open it the way `reference/publish.md` says: never from a saved `asset_id=` link)
     and check that every Reel scheduled for the last 48 hours is there (the profile's post count is a quick
     cross-check). A missing one is a pending Reel: schedule it first, in the next free slot, and put it at the top of
     the report.
   - **Catch up Instagram:** an earlier Short whose Reel is still pending (its publish.json has no
     `instagram.scheduledVia`, no `"skip": true`, and its slot is still ahead, or it was found missing above) gets
     scheduled first, if Chrome is connected. A missed night never leaves a Reel behind. (If the slot slips past while you work, `ig.mjs prepare`
     moves the Reel to the next free slot and says so in the sheet's `note`: write that time into publish.json.) Its
     folder lives on GitHub only: bring it back with
     `git -C ~/Desktop/nightly routines/curiopulse sparse-checkout add videos/<slug>` before `ig.mjs prepare`. The cleanup at the end
     of the run removes it again.
   - Instagram route: Business Suite in Claude in Chrome, always (user, 22 Oct 2026; `ig.mjs route` may still print
     `api`: ignore it, the token is only used for checks like `ig.mjs whoami`). It needs Chrome connected at ship time.
   - Skim `reference/videos.md` for what's been done and learned.
2. **Research + story** (`reference/story.md`):
   - the direction sheet (`reference/direction.md`, part A) first: the spine in one sentence, the button line written
     before the rest, the running device and its three beats, the moment the flash-forward will show, each
     punchline's setup, beat and picture;
   - sources and a claims table (two independent sources for every claim);
   - the test the viewer does, and the hook sentence that tells them (`reference/story.md` §2: "you"/"your", the
     strange thing by 3 s), the answer line (started by 5 s), the beats (hook, answer, mechanism pointing back to the
     test in everyday words, payoff, the weirdest fact, a button that runs into the hook), the jokes, and the one-word
     question for the caption;
   - the world(s), and what to borrow from past videos;
   - for the text teasers (the "Next up" comment, description, Reel caption) the next `[ ]` entry of `topics.md` (the
     one after this Short's);
   - the cover moment.
3. **Scaffold:** `~/.claude/skills/cp/bin/new-short.sh <slug> "<Title>"` creates
   `~/Desktop/nightly routines/curiopulse/videos/<slug>` from `template/`. Put the plan and the claims table into its README
   first, and the spine, the button line and the running device into its `NOTES.md` (the direction record: fill a
   rule's line when that rule is met, not at the end). The script writes the length arm and the subscribe arm into its `publish.json` (`"length"` and
   `"subscribe"`, from `yt.mjs next-slot`) and prints them: check they are the arms the preflight gave. If it says it
   could not, put the objects there by hand.
4. **Narration** (`reference/narration.md`):
   - write `src/script.txt` (the block id `answer` is required; there is no `sub` block; 55–64 words on the tight arm);
   - run `$PYTHON voice.py ../.work --synth`;
   - do the listening pass plus whisper;
   - retake or rewrite blocks until the performance is right. Timing edits (gap, tempo, tighten) are free.
5. **Timeline:** in `src/make_timeline.py`, write SHOTS (anchored to phrases), CHUNKS, COLOR, DISPLAY and a cue for
   every beat. Worked example: `reference/examples/make_timeline.finger-wrinkles.py`. Read what it prints and fix it
   now: `rhythm:` (an average shot of 2.2 s or less, none over 3.2 s: direction.md rule 11) and the flash-forward
   (`CAMERA["flash"]`, rule 4). Then the first swipe check (rule 20).
6. **Picture** (`reference/visual.md`, `reference/engine.md`), shot by shot:
   - write the world files and `SC.<shot>` in `src/web/`, and list them in `scene.html`;
   - the direction sheet's picture rules (direction.md, parts B and C): the sizes alternate, two extreme close-ups, a
     reason for every camera move, a reaction in every shot; and the world kit for a place with depth and life
     (visual.md, "The world kit": layers, mirror images, glitter, a flock or a crowd, a second character's own beat);
   - the camera and the light of the story (visual.md, "Camera and light craft"; the cinema kit since 7 Nov 2026): plan
     each shot's framing (size, side, height) so no two cuts in a row match, dress the place (three or more things that
     belong there, practical lights in the glow layer), and write `CAMERA` in make_timeline.py: whips at the story turns,
     the punch-in on the punchline, tilts where it goes wrong, the moods (back to frame 1's by the button), handheld, the
     foreground layer and particles; check the stills qa.md lists for it;
   - the light (visual.md, "The light"; the cinematic look since 8 Oct 2026): `setLights({...})` with the place of
     every shot, `actor(...)` round every character that is not the hiker, `paint(...)` round faces and labels, every
     lamp in the glow layer;
   - render stills, tile a contact sheet, Read it, fix;
   - the hook first, then in order;
   - then the cover frame (`cover.jpg`).
7. **Sound** (`reference/sound.md`): `src/audio.py` gets beds, hits on every beat, the loop score (`loop_groove`: the
   bar line falls on the loop) by section, the comedy stops (direction.md rule 16: four dead stops or more, full
   silence before the payoff, then the biggest hit), then `master()`. Run `qc_audio.py` and fix the masked words now.
8. **Pre-render sweep** (`reference/qa.md`): stills every 1 s across the whole timeline. Fix everything visible now.
   Put the safe-area mask on the hook, title/label and caption stills and the last 3 s (`bin/safe-area.py overlay`,
   qa.md): nothing important under a covered zone. Check the loop: the last frame next to frame 0. Do the silent test (qa.md:
   the caption-free sheet, one still every 1.5 s; direction.md rule 15) and the second swipe check (rule 20).
9. **Render** in the background with a log and an EXIT marker (≈8 min), then `make_srt.py`. Wait for the marker
   inside the turn; never end the turn to wait for it (see "If interrupted": max effort ends with the turn).

### B. The quality loop (repeat until satisfied)

10. **QA the MP4:**
    - `$PYTHON qa.py ../.work ../<slug>-short.mp4` must have no FAIL;
    - read every contact sheet and crop the risky moments;
    - score the ship bar (15 items, incl. the test (1), the safe area (7b), camera and light craft (7c), acting and timing (7d), the loop (11) and the direction record (12)), with evidence;
    - read `reference/direction.md` again and bring `NOTES.md` up to date: one line for each of the 21 rules;
    - log the round in `.work/qa/ship-review.md`.
11. **Not satisfied? Fix the weak parts:**
    - name the cause of each item under 8;
    - make a targeted fix: re-voice only the changed blocks, re-time with gaps (free), restage or relight a shot,
      re-cut the hook, remix;
    - re-render and go back to 10.
    - If the same item fails twice, rethink the beat instead of polishing it.
    - A hard blocker (quota, disk) means no weaker upload: report it.
12. **Satisfied:**
    - `qa.py` clean and every item 8+;
    - `NOTES.md` answers every numbered rule of the direction sheet, and says what nobody could verify;
    - copy the final scores and the list of changes into the README's "Ship review";
    - prove the folder rebuilds: `src/build.sh` from the cached takes must reproduce the MP4 (compare with
      ffprobe duration and qa.py numbers). Skip this only if time is short; say so.

### C. Ship (`reference/publish.md`)

13. **Package:**
    - fill in `publish.json`: title, description, tags, IG caption, `coverTime`, `pinnedComment` (the "Next up"
      line and the one-word question about the test) and `youtube.playlist` (one of the channel's three playlists,
      `reference/publish.md`). The IG caption and the description end their story part with that question;
    - write the README's metadata;
    - add the row to the root `README.md` table (YouTube date filled in after step 15);
    - run `node ~/.claude/skills/cp/bin/yt.mjs upload videos/<slug>/publish.json --dry-run`.
14. **GitHub:** write a commit message file ("Add the <topic> Short (NN s)" + a one-line summary + your attribution
    trailer), then run `~/.claude/skills/cp/bin/publish-short.sh <slug> <msg-file>`.
15. **YouTube:** `node ~/.claude/skills/cp/bin/yt.mjs upload videos/<slug>/publish.json --schedule=auto`. It takes the
    next free YouTube slot (11:30 or 23:30 IST), sets the thumbnail and the captions, and writes the Reel's slot (the
    next free one at 18:30 or 21:00 IST that is not before the YouTube release) into `instagram.publishAt`. Confirm with
    `yt.mjs status <id>`, then check the Short's own thumbnail in Studio and upload cover.jpg there if the slot shows
    anything else (`reference/publish.md`, step 2).
16. **Meta: Instagram by Business Suite, the Facebook Page by API (the user, 22 Oct 2026: "github is not working properly",
    after the GitHub publisher posted the 18:30 Reels 2+ hours late and missed whole days; route C is OFF). Every Short gets a
    Reel on both, in the slot from `instagram.publishAt` (18:30 or 21:00 IST), unless publish.json says `"skip": true`.** The
    Short's folder must already be pushed (step 14): the Page API fetches the MP4 from its public GitHub address.
    1. **Instagram: schedule it in Meta Business Suite (Claude in Chrome), Instagram ONLY.** Never `ig.mjs queue` (nothing
       publishes that queue any more).
       1. `node ~/.claude/skills/cp/bin/ig.mjs prepare videos/<slug>/publish.json --out <scratchpad>/ig-<slug>` builds the
          Reel-spec copy and splits it into parts of <= 9 MB. Its suggested slot can be wrong; use `instagram.publishAt`.
       2. In Claude in Chrome open `https://business.facebook.com/latest/home`, `find` "Create Reel" and click it BY REF.
       3. **Post to:** click the drop-down by ref, untick "CurioPulse" (the Page; fb.mjs posts it), click empty space, and
          zoom to read back `curio_pulse_tv` alone.
       4. Build the collector input, `file_upload` ONE part per call, reassemble, check size and SHA-256 inside the page, arm
          the click hook, click Add video (`reference/publish.md`, Route A, step 3).
       5. TYPE the caption a line at a time (Return between lines), click the "Reel details" heading, read it back from JS.
          Wait for the upload bar to say 100 %.
       6. **THE SHARE TRAP (22 Oct 2026: dominant-eye went out at once instead of the next day).** In this composer ONE
          "Next" goes straight to the Share step, and its "Share" button (publishes NOW) sits exactly where "Next" was.
          So: `find` "Next" and click it ONCE by ref; then `find` the "Schedule" option inside "Scheduling options" and
          click it by ref; check the bottom button now reads "Schedule". Never click Next/Share/Schedule by coordinates
          (the viewport flips between 685 and 746 px high).
       7. Date: coordinate-click the date field, screenshot the calendar, click the day. Time: `find` the hours and minutes
          spinbuttons, type them by ref, Tab, screenshot to read date and time back. Then `find` the bottom "Schedule"
          button and click it by ref. The dialog must say "scheduled to publish on <day>".
       8. `node ~/.claude/skills/cp/bin/ig.mjs busy <YYYY-MM-DD>T<HH:MM>` records the slot (yt.mjs counts it), and put
          `instagram.scheduledVia: "business-suite"` in publish.json.
       9. Content → Scheduled must list the row with the Instagram badge and the caption as its title.
       - If Chrome isn't connected, the window is hidden (`requestAnimationFrame` never fires) or Business Suite wants a
         password: don't guess. Report "Instagram still to schedule" with the prepared sheet; YouTube goes ahead.
    2. **Facebook Page: PAUSED since 17 Nov 2026** (the owner: "yes" to "stop the Facebook uploads"; every Page Reel since
       17 Oct had 0 views and 0 impressions, the Facebook-only test Reel of 7 Nov too: memory `facebook-zero-views`). Skip
       this step: don't run `fb.mjs reel` (it prints "PAUSED" and uploads nothing), never tick the Page in step 1.3 as a
       fallback, and write no `facebook` block into publish.json. The Reel goes to Instagram only. It comes back only on the
       owner's word. (Before 17 Nov: `fb.mjs reel videos/<slug>/publish.json` uploaded and scheduled the Reel natively,
       then `fb.mjs status <videoId>` had to read `scheduled`.)
    5. **Be gentle with both accounts** (they were suspended once, 16 Oct 2026): one upload per run, never bulk edits,
       never edit the Instagram profile (link, bio, name), never create or change Meta apps, users or tokens.
17. **Record:**
    - put the YouTube link, both release times and the queue status into the README and the root table;
    - commit and push again with publish-short.sh. Nothing may stay uncommitted, or the cleanup refuses.
18. **Deliver** (keep it short):
    - `SendUserFile` the MP4 and `cover.jpg` (`display: "render"`); files over 30 MB do not reach the owner's phone, so also
      send a smaller copy made in the scratchpad (H.264 main, crf 22, about 15 MB);
    - a message that starts with what nobody could verify (direction.md rule 21: nobody heard the mix, nobody
      watched it at speed on a phone), then the title, length and length arm, loudness, the YouTube link and release time, the Instagram
      release time, the story in one line, the test the viewer does, when the answer starts (seconds), the QA rounds
      and what changed, the direction record (the weakest rule and any "Rule N here" that bit), the playlist it went into, any "Next up" comment this run posted, the ElevenLabs characters
      left, and anything pending.
19. **Remember:** add the Short to `reference/videos.md` (and a lesson if there was one), a memory note, and a line
    in `MEMORY.md`. In `/cp next`, mark the topic `[x]` too. Then back up the skill, which carries videos.md,
    topics.md and the numbers log (`numbers.md`, `numbers.jsonl`): `bin/backup-skill.sh <msg-file>`.
20. **Clean up** (the user's standing rule since 30 Sep 2026: everything lives in git, and only light things stay on
    the Mac). After the files are sent, run `~/.claude/skills/cp/bin/cleanup.sh`.
    - It changes nothing unless everything is committed and on GitHub: no uncommitted or untracked files, no unpushed
      commits, no stashes, no key files.
    - Then it deletes `.work/`, the fetched fonts and the other ignored scratch, checks out only `skill/` and the
      top-level files (the Short's folder goes; it's on GitHub), and re-clones `.git` light when it holds pushed
      media. The Instagram copies live outside the repo, in the scratchpad and `~/.cache/cp/ig-spool`, so it
      doesn't touch them.
    - Report its before → after line. If it refuses, fix the cause (usually an unpushed change: run
      publish-short.sh again) and rerun it. Never delete files by hand.
    - Then `run-lock.sh release`.

## `/cp next` (queue mode; the daily routine)

The scheduled task `curiopulse-daily-short` runs `/cp next` every night at 00:00 IST (created 2026-09-29 at the
user's request).
- It runs **in parallel with the va skill's midnight routine**, on purpose. The user runs both pipelines side by
  side, and they share no files: different repos, work folders and locks.
- Each build is somewhat slower while both run. That's fine; don't start a third heavy job.
- To change what gets made, edit `topics.md`, not the routine.

1. Take the first `[~]` line of `~/.claude/skills/cp/topics.md` and resume it, or else run `yt.mjs next-slot` and take
   the first `[ ]` line under `## Queue` when it prints "topic kind: TEST · HAND" (or plain "TEST"), under `## Face and illusion queue` when it prints "TEST · FACE OR ILLUSION", or under `## Curious queue` when it prints
   "CURIOUS" (rule 9; never one under `## Held`: those have no test the viewer can do yet). Mark it
   in progress: `- [~] Why do onions make you cry? — onion-tears — started 2026-10-01`. If the queue is empty, report
   that and stop.
2. Gates before building anything; if one fails, report the fix and stop, and a new topic goes back to `[ ]`:
   - `run-lock.sh acquire`;
   - for a new topic, `bin/cleanup.sh` first. It frees what an earlier run left, and does nothing when the checkout
     is already light. If it refuses because of unsaved work that isn't the `[~]` topic's, report the files and stop;
     never delete them;
   - disk ≥ 8 GB free;
   - `quota.mjs` exits 0;
   - `yt.mjs whoami` says CurioPulse;
   - `yt.mjs numbers`, then `yt.mjs next-slot` (the length arm and the subscribe arm; never build without knowing
     them), then
     `yt.mjs comments-due` (the "Next up" comment on Shorts that have gone public);
   - Instagram: Claude in Chrome is connected (Business Suite schedules every Reel since 22 Oct 2026). If not, build and schedule YouTube anyway, and report Instagram as pending.
3. Run A → B → C exactly as for `/cp <topic>`, including the direction sheet (`reference/direction.md`: read in the
   story step, recorded rule by rule in the video's `NOTES.md`, ship bar item 12) and the cleanup (step 20).
4. Close out: in step 19, mark the line `[x]` with its links and release day and move it under Done (the skill backup
   carries it). The lock is released after the cleanup.
5. Nobody is watching a scheduled run: never ask. When blocked, leave the line `[~]`, release the lock, and report
   exactly what's done and what's blocking. The next run resumes it.

## Also on request

- **Move a release:**
  - YouTube: `yt.mjs reschedule <id> 2026-10-05T23:30:00+05:30`.
  - Instagram: in Business Suite, Content → Scheduled → ⋯ → Reschedule.
- **Publish a Reel right now (only when the user asks for that Reel):** `ig.mjs publish-now <slug>` if it is in the queue,
  else Business Suite → Share now.
- **Revisit an old Short:** `git -C ~/Desktop/nightly routines/curiopulse sparse-checkout add videos/<slug>`, then `src/build.sh`
  (the toolchain in `~/.cache/cp` is picked up automatically). When you're done, push any change, then run
  `bin/cleanup.sh`.
- **Repo size:** publish-short.sh prints it. Past ~3.5 GB, propose moving old MP4s to GitHub Releases.

## Keep the skill improving

When the user corrects something, or you find a better way, fold it in during the same session:
- rules go in `reference/*.md`;
- engine code goes in `template/src/`;
- the lesson goes in `reference/videos.md`.

Then back up with `~/.claude/skills/cp/bin/backup-skill.sh <msg-file>`, which copies the skill to the repo's
`skill/cp/` and pushes.

## If interrupted

State exactly what's done and what the user must do (free disk, add a key, re-authorize with `yt.mjs auth` or
`ig.mjs token`). On "continue", resume from the saved state without redoing work:
- cached voice takes in `src/voice/`;
- `.work/` (timeline, mix, stills, qa rounds);
- `publish.json` (youtube.id, instagram.queued);
- the Instagram sheet from `ig.mjs prepare` (route A) or the queue (route B).

cleanup.sh never touches unsaved work, so an interrupted Short's folder stays on the Mac until it's pushed.

**Max effort ends with the turn** (found 8 Oct 2026: 4 of the last 12 routine runs did part of their work at
medium). The `effort: max` in this skill's frontmatter holds until the turn ends. A turn that starts later in the
same chat ("continue", a question from the user, a job that reports after the run had paused) runs at the chat's
own level, which in a routine run is medium. So:
- never end the turn while a render, an upload or another job of this run is still working; wait for it inside
  the turn;
- when a run is continued by a later message, call the Skill tool with skill `max-effort` before any other step. It
  puts the rest of that turn back at max and starts nothing; then resume as above. In a routine run a typed message
  brings an automatic reminder (`~/.claude/bin/routine-max-effort.py`, a UserPromptSubmit hook in
  `~/Desktop/.claude/settings.local.json`); do it without the reminder too.

## Files

- `reference/master-context-prompt.md`: the user's channel brief, verbatim (also at the repo root)
- `reference/brief.md`: the brief distilled, plus the user's later decisions (they win)
- `reference/direction.md`: the direction sheet (16 Nov 2026): 21 rules for story, comedy, picture, sound, the loop and the package, with the lines where an owner rule wins; the record goes in the video's `NOTES.md`
- `reference/story.md`: the rules of 15 Oct, research, angle, the test and the hook, the first picture, the answer by 5 s, the lesson, the beat shape (25–30 s), topic picking, the one-page plan
- `reference/openings.jpg`: the openings that kept the most viewers (top row) and the fewest (bottom row); compare every new frame 0 with it
- `reference/analytics.md`: the numbers log, what the numbers said on 5 Oct 2026, the length test and how to read it
- `numbers.md`, `numbers.jsonl`: written by `yt.mjs numbers` on every run (the report and its history); never edit by hand
- `reference/narration.md`: Jessica, script.txt, voice.py, quota, the listening pass
- `reference/visual.md`: the look, the light (cinematic lighting: `setLights`, `actor`, `paint`), the ending (no subscribe cue since 16 Oct), the hero rig, camera grammar, the world kit (depth layers, mirror images, glitter, a flock, a crowd, water on the lens), graphics, captions, safe area, the cover
- `reference/engine.md`: files, data flow, writing shots, the world kit and the flash-forward in code, borrowing world files from past videos, rendering
- `reference/sound.md`: buses, the sfxkit vocabulary, the loop score, mix rules, commands
- `reference/qa.md`: checks while building, the silent test, the qa.py gate, the ship bar (with the direction record), the loop
- `reference/publish.md`: packaging, GitHub → YouTube → Instagram, the calendar, one-time setup, troubleshooting
- `reference/pipeline.md`: where everything lives, the order of commands, this Mac's limits and gotchas
- `reference/videos.md`: every Short so far, its links, and what it taught
- `reference/instagram-api-notes.md`: the Instagram API research (endpoints, limits, unverified points, sources)
- `reference/examples/`: finger-wrinkles' script, timeline, audio, scenes and README, as working references
- `template/`: the video folder every Short starts from (engine + skeletons + README + NOTES.md, the direction record + publish.json)
- `topics.md`: the topic queue for `/cp next`
- `bin/new-short.sh`, `bin/publish-short.sh`, `bin/backup-skill.sh`, `bin/run-lock.sh`, `bin/cp-env.sh`
- `bin/render-gate.sh`: the render gate for /cp (wait until no other pipeline is rendering; an idle open Blender does not count)
- `bin/scene-smoke.js`: run a Short's shots in Node with a mock canvas while the gate is shut (no picture, no browser: it finds
  crashes and bad cues before the first stills; `pipeline.md`)
- `bin/svgshot.js`: draw a Short's shots as SVG in Node (no browser, no render gate, about 3 s for ten frames; staging, sizes and labels, not the light): stage the whole film and show storyboards to fresh viewers while the gate or the run lock is held (`pipeline.md`)
- `bin/gag-levels.py`: how loud each gag lands next to the voice, and how silent the hush before the payoff is (`sound.md`)
- `bin/film-diff.py`: are two renders the same film, frame by frame, sound included (the rebuild proof of step 12, about 10 s)
- `bin/word-stamps.py`: do the narration's word stamps sit where the words are (suspects listed, the voice drawn with every stamp);
  `T.stamp(...)` in timeline_lib.py puts a wrong one right (`reference/narration.md`)
- `bin/cleanup.sh`: back to the light checkout (`skill/` + top-level files) once everything is on GitHub
- `bin/yt.mjs`: YouTube Data API (auth · whoami · upcoming · next-free · next-slot · upload · reschedule · unschedule (a replaced upload: private, no publish time) · status · stats ·
  comments-due · queue-comment · comments-inbox · comments-mine · comment-reply · comment-hide · channel-info · playlists · playlist-create ·
  playlist-add · channel-set · section-add)
  and YouTube Analytics (`numbers`: the log every run starts with; `analytics [n] [--curve <videoId>]`: stayed to
  watch, average % viewed, subscribers per 1,000 views, one video's retention curve). The length arms, the test's
  dates and the arm since are the constants `LENGTH_ARMS`, `LENGTH_TEST` and `HOUSE_ARM` at its top.
- `bin/fb.mjs`: the Facebook Page by API: token --system · whoami · reel <publish.json> · status <video_id> (native scheduling; ~/.config/cp/facebook.json)
- `bin/ig.mjs`: Instagram. Route A (fallback): prepare · busy · route. Route B, the API (the normal route): token · whoami · refresh · queue · upcoming · run-due · publish-now · cancel ·
  test-container · install-job). Route C, the cloud (GitHub Actions `ig-publish.yml`): cloud-setup · cloud-enable · pull-results · refresh-weekly
- `bin/quota.mjs`: ElevenLabs characters left per account (exit 2 = not enough for a Short)

## Two Shorts a day (the user's decision via Claude, 2 Oct 2026: a 14-day test, review 17 Oct)

- Two routines: `curiopulse-daily-short` (00:00 IST) and `curiopulse-second-short` (06:00 IST). **Both run `/cp next`
  and both schedule a Reel** (user, 4 Oct 2026: "update curioPulse - second daily short to schedule a reel to
  instagram too. 12 hours apart from 1st reel"). From 2 to 4 Oct the second run was YouTube-only, so goosebumps and
  sun-sneeze have no Reel.
- YouTube takes the next free slot (11:30 AM or 11:30 PM IST), so the two runs fill both slots of a day.
- **Instagram takes the next free slot too: 18:30 or 21:00 IST** (user, 15 Oct 2026; the nostril Reel's views ran
  fastest 21:30-03:30 IST and slowest 12:30-16:30; 06:30 and 18:30 from 4 Oct), and never before the Short's own
  YouTube release (`yt.mjs` picks it; the times taken are in `~/.config/cp/ig-queue.json`; a slot counts as taken
  when another Reel is within 2 hours of it). Both Reels of a day go out in the evening, 2.5 hours apart.
- **youtube-only** mode still exists for a one-off (`/cp <topic> youtube-only`, or when the user asks): the same
  pipeline and ship bar, but set `"instagram": {"skip": true}` in publish.json and skip every Instagram step (no
  ig-queue entry, no Business Suite). No routine uses it now.
- **A teaser says "Next up: …", never "tomorrow"**: the next Short is about 12 hours away. Since 5 Oct 2026 the
  teaser lives in text only (the "Next up" comment, description, Reel caption); nothing spoken teases or asks.
- **Queue refill:** if fewer than 7 `[ ]` topics remain in the Queue, research and append 10 new ones first: each a
  test the viewer can do on themselves while watching, safely, in a few seconds, with the hands or the face, that most
  people can NOT do on the first try (the rules of 5 Nov; `reference/story.md` §4), with a
  sourced mechanism, a weird true fact and a one-word answer the caption can ask for; no repeats of done topics. Then
  take the next one. The Curious queue the same way when fewer than 4 are left: 8 new mind-bending comparisons of
  time or size the viewer can picture (`story.md` §6).
- **Review on 17 Oct:** compare views per Short and subscribers (AM vs PM, run 1 vs run 2). If the average views per
  Short over the last 7 days drop below ~800, or quality slips, go back to one Short a day and say so. From 6 to
  16 Oct the two slots also differed in length (the length test below), so read AM vs PM with `numbers.md`'s
  "before" rows; since 16 Oct both are 30–35 s.

## The 5 Oct 2026 changes, the length test and the rules of 15 Oct (user: "yes" each time)

What the numbers showed, the rules that came out of them and how they are read: `reference/analytics.md`. In short:
- **Opening:** the viewer's test (15 Oct), "you"/"your" in the first line; the answer starts by 5 s; no spoken jargon
  beat. The 9 Oct "one continuous shot, no cut before 7 s" rule was dropped on 15 Oct (it failed its own test); no
  shot of his frozen face before 12 s and no title card in the first 15 s stay (`reference/story.md`).
- **Subscribe:** nobody says the word (9 Oct); the silent pill of 9–15 Oct was gone from 16 Oct; the Short ends on
  the button and loops (`reference/narration.md`, `reference/visual.md`). **Pill test `pill-2026-10`, 25 Oct 23:30 to
  8 Nov 23:30:** 23:30 slots get a shorter silent pill, 11:30 slots none, 14 Shorts an arm; `yt.mjs` carries it as
  `PILL_TEST`, `numbers` keeps a row for each arm, the verdict is read about 11 Nov (`reference/analytics.md`).
- **Length test `length-2026-10`, 6 Oct 23:30 to 16 Oct 11:30:** a Short for a 23:30 slot was 30–35 s, one for an
  11:30 slot 45–50 s. Its readings (14 and 15 Oct) favoured 30–35 s; the user chose it for every slot. `yt.mjs`
  carries it as `LENGTH_TEST.end` and `HOUSE_ARM`; `numbers` keeps the test's rows and adds "since 16 Oct".
- **The rules of 5 Nov 2026** (above): the tight arm `tight-2026-11`, 25–30 s, for every slot from 10 Nov; `yt.mjs`
  carries it as `TIGHT`, and `numbers` adds the row "since 10 Nov · 25-30 s"; the kind keeps alternating after 8 Nov.
- qa.py checks it on the delivered MP4: the length band (25–30 s on the tight arm), the end (at most 1.0 s after the
  last word, tight arm), the answer by 5 s, "you" in the first line (a
  warning), no spoken "subscribe", the pill as the subscribe arm says.
