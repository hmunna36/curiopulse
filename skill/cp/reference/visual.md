# Visual language: cinematic 2.5D, one hero, captions that pop

## The look

- **Canvas 1080×1920, 30 fps.** The main layer `ctx` sits under a half-resolution emissive layer `gctx`: anything
  drawn into `gctx` blooms (additive glow via `composeGlow`). Since 8 Oct 2026 the light stage lights the scene
  first and adds a lens pass after the vignette ("The light" below). Then come:
  - vignette;
  - film grain (4 noise plates, overlay 7 %);
  - optional grade, desaturation and tint;
  - motion blur, zoom blur;
  - VHS/glitch;
  - flash;
  - captions on top.
- **Light is the drama.** A dark, saturated world (night navy `#05060F`–`#1B2A4A`, warm lamp oranges, moonlight
  blues) lit by glowing things: lightning, nerves, orbs, screens, neon words.
- **Bloom is additive.** A silhouette in front of a bright light (the monkey in front of the moon) needs a black
  occluder drawn into `gctx` too. Otherwise the glow washes straight through it.
- **Depth:** parallax layers (`parallax(cam, p)`), soft bokeh (`softDot`), dust motes (`motes`), foreground props,
  and blur only on entries (it reads as a lens, not mush).
- It never looks like slides:
  - Every graphic shot has a slow camera push (`post.push`, 3–12 % over the shot) or a camera move.
  - Labels come in on beats (`E.outBack` pops).
  - A still frame longer than 1.5 s fails QA.

## The light (the cinematic look, since 8 Oct 2026)

A viewer wrote that the pictures looked like "one of those AI maker games on mobile"; the user chose cinematic
lighting from four directions and said go on 8 Oct 2026. Every Short is now lit: `publish.json` has `"look": "cine"`.
The scene still draws flat colour exactly as before. The engine (`web/shapemap.js`, `lightstage.js`, `look.js`, on the
Mac's graphics chip) adds the light:

- a **drawn shadow** on the side of every shape that faces away from the key light: two tones with a soft-crisp
  edge, as in cel animation, never a 3D-looking gradient;
- a **dropped shadow** from a shape drawn later onto the shapes drawn before it: hair on a forehead, a chin on a
  collar, an arm on a jacket, a knob on a panel;
- a **rim of light** on a character's outline, on the side of the back light and in its colour;
- **glow that spills**: whatever is in the glow layer `gctx` colours what is near it; only that layer blooms;
- the **set falls off** away from the hero, with a faint glow behind his head, so he is the brightest thing;
- a **lens**: a gentle film grade and a little colour fringing at the frame's edge.

Where the engine cannot tell what a picture is (a cached image, lettering, anything see-through) it leaves it exactly
as drawn. Captions, the subscribe cue and the watermark are drawn afterwards and are never lit.

**What the author does, in `scenes.js`.** Leaving these out still gives a safe picture; doing them gives the good one.

1. **Say the light of each place:** `setLights({hook: LIGHTS.lanterns, fluid: LIGHTS.inside, button: LIGHTS.lanterns})`,
   one entry per shot id. A shot left out gets `LIGHTS.room`.

   | Place | Use it for | Key light | Rim |
   |---|---|---|---|
   | `LIGHTS.room` | a lit interior (the house rig) | warm, upper left | cool, from the right |
   | `LIGHTS.lanterns` | a night outdoors under warm lamps (a market, a street, a campfire) | warm, from above | orange, from the right |
   | `LIGHTS.candle` | a dim room with one warm lamp and a window (a dinner, a study) | warm, from the left | cool blue |
   | `LIGHTS.day` | daylight, outdoors or by a big window | neutral, upper right | sky blue, from the left |
   | `LIGHTS.sunset` | a low sun on the right | warm, from the right | orange |
   | `LIGHTS.night` | moonlight, a dark bedroom | cool, upper left | cool |
   | `LIGHTS.inside` | inside the body | soft | pink |
   | `LIGHTS.screen` | a control room or a lab lit by monitors | greenish, from the left | magenta |
   | `LIGHTS.water` | under water | teal, from above | aqua |
   | `LIGHTS.diagram` | a graphic shot: labels, a chart, an x-ray board | soft, light shadows | faint |

   - Change what the place needs with a spread: `{...LIGHTS.night, rimFrom: [0.9, -0.25], rim: [1.0, 0.72, 0.42]}` is a
     dark bedroom with a lit doorway behind him on the right (knuckle-cracking). The fields are listed in `look.js`.
   - The key comes from where the scene's main lamp is drawn. When that lamp is on the other side, `flipLight(LIGHTS.day)`.
   - The rim takes the colour of the brightest thing behind him: a lit doorway, a lantern, the moon, a screen.
   - Never light a face from below, even when the lamp is low: keep the key above him and let the low lamp be the rim.
   - A light that changes inside a shot (a flash, a fire flaring) is a function:
     `setLights({burn: (lt, t) => ({...LIGHTS.lanterns, rimAmt: 1.3 + 2 * flare(t)})})`.
2. **Mark the other characters:** `actor(() => drawMum(c, x, y, s, t))`. A character gets the rim and the full drawn
   shadow; everything else is a prop (half the shadow, no rim). The hiker is a character already.
3. **Mark paint:** `paint(() => brainFace(c, look))` around a face, a label or a pattern drawn on something. Paint has
   no edge and drops no shadow. Without it, eyes get a shadow ring. The hiker's face is paint already.
4. **Every lamp goes into the glow layer** (`gctx`, as before). Bloom, halation and the spill follow that layer only: a
   bright shape that is not in it does not shine, and white paint (eyes, teeth, a shirt) never blooms.
5. **A sun or a bright window:** `sunRays(x, y, 1)` once, with the camera applied, at its world position. Rays show
   only where something stands in front of the source.

**What changed in how to draw.**

- Flat colour on limbs and props: no hand-painted shade side and no gloss streak (two shadows fight). `capsuleShaded`
  draws one flat limb in this look. A soft gradient on a big form (a head, a belly, a wall) is still fine.
- The set first, then the hero, then whatever is in front of him. The set gets its light at the moment he is drawn;
  what is drawn after him counts as in front of him. A part of him that is drawn separately and lies under him (seated
  legs) goes on his own layer: `charLayer(cam, st, t, {pre: (lc) => actor(() => legs(lc, ...))})`. Drawn on the main
  canvas before him it is set: dim, and out of focus in a close shot (why-we-cry, 10 Oct 2026).
- Shapes of the same colour drawn straight after each other are one thing (the two segments of a limb, the puffs
  of a cloud): the light puts no line between them. To part two things of one colour, draw something between them.
- **Dust, snow or a splash in front of him is not `paint`** (everest-sea-floor, 20 Dec 2026). Paint belongs to the surface
  under it, so the light keeps his outline and draws his legs' edge light straight through the cloud. Draw the puff plainly,
  its circles in one colour straight after each other: one cloud that hides what is behind it and gets its own soft light.
- **A window drawn over the hero needs one opaque fill of its shape first, outside any clip** (two-noses, 17 Oct 2026).
  Drawing inside `clip()` is left out of the shape map, so under a round window into his head the map still says "his
  head" and the light shades the window's picture with his head's outline. `ctx.arc(...); ctx.fill()` of the disc, then
  the clip and the picture.
- A cached image (`drawImage` of a canvas built in an `init…()`) is flat and unlit, and it hides what is under it. Walls,
  far backgrounds and desks may be cached. Anything that should catch the light (a character, a prop in his hand, the
  thing the Short is about) is drawn with shapes every frame.
- Pop or slide things in rather than fading them: a shape under 90 % opacity (and the character layer under 25 %)
  is drawn without its light, so a slow fade shows the shadows arriving late.
- A scene's own light on the character layer (`charLayer({ambient, light})`, a `source-atop` gradient) still works and
  adds to this. Keep it gentle.

**Check on the stills** (ship bar item 7).

- The shadows fall away from the lamp you named, on him and on the props.
- Eyes, teeth and lettering are clean; no shadow ring round an eye.
- Nothing has a bright line all the way round it.
- He is the brightest thing in the frame and the set is darker round him.
- Frame 0 is as clear as it was (when in doubt, compare with `CP_LOOK=classic node render.js … "0"`).

**The switch.** `"look": "classic"` in publish.json gives the picture as it was before 8 Oct 2026 (the engine then
does nothing). `CP_LOOK=classic` (or `cine`, or `bold`: a stronger setting with light shafts, not the house setting) in
front of `node render.js` overrides it for one call. render.js prints `look: …` every time. If the graphics chip is not
there, the render falls back to classic by itself and prints a WARNING, and qa.py's Look check warns: ship the Short
and say so in the report. Never hold a Short for the look: if a shot still looks wrong after two tries (`paint`, `actor`,
the light notes, drawing it with shapes), set `"look": "classic"` for this Short, re-run make_timeline.py, ship it and
report which shot and why. It costs 5–20 % more render time and no file size.

Lessons from building it (8 Oct 2026): a rounded 3D gradient on every part made him a mannequin, so shadows are drawn
two-tone; a blue multiply turned skin grey, so a shadow deepens the colour it falls on; bloom from anything bright
turned pupils grey, so bloom follows the glow layer; per-pixel film grain tripled the file size, so the grain stays
the engine's four plates; a rim in the gap between an arm and his side looked like stray lines, so the rim skips
small gaps; a cached desk in front of him was lit as his jacket, so images became flat things.

## The hero (character.js)

- One rig, the "hiker":
  - `drawCharacter(c, st, t, pal)` draws him (in the cinematic look his limbs and hands are flat colour and the light
    stage draws their shadow side; his face is paint);
  - `charLayer(cam, st, t, {pal, ambient, light, aura, post})` draws him lit and composited;
  - `st = {x, y, s, pose, face, blink, headDX, headDY, headRot, frizz, soot, noLegs, xray…}`.
- **Poses** (`POSES`): `stand flinch zap sit sleep jolt scratch fall sitThumb`.
  - Blend them with `lerpPose(a, b, k)`.
  - Add life with `twitch(pose, t, amt)`, `walkPose(t)`, and a breathing bob.
- **Faces** (`FACES`): `worried shock dazed grin nervous calm sleepy drowsy startled confused annoyed out yawn`.
  - `yawn` (2 Oct 2026) drops the jaw (the head stretches down), squeezes the eyes, raises the brows; it also takes
    `jaw`, `squeeze` and `tear` (0..1) on any face. `lerpFace` blends faces with different keys.
  - Blend them with `lerpFace`.
  - `blink ≥ 0.93` draws closed lashes.
- **Palettes:**
  - `PAL` is the default: yellow coat, teal straps, navy pants, red shoes.
  - `XPAL` is the x-ray outline.
  - Pajamas `PJ` are defined in hypnic-jerk's `bedroom.js`; the bare-shouldered bath `BARE` is in finger-wrinkles'
    `bath.js`.
  - Make a new outfit the same way: `Object.assign({}, PAL, {...})`. Only the clothes change; face, hair and
    proportions never do.
  - `shortSleeve: true` in a palette (3 Oct 2026, goosebumps' `HOMEPAL`) pushes the sleeves up: a cuff at the elbow and
    bare forearms in the skin colours. Use it whenever the story needs his skin (arm hair, a watch, a mosquito bite).
- **Gestures toward the camera don't read in 2D.** A finger pointing at the viewer looked like a ball, then like
  pointing at his own chin (yawning-contagious, 2 Oct 2026). Use a prop that reads in profile instead: he inspected the
  viewer through a magnifying glass (one giant suspicious eye) and it read at once. Never add a free-floating sleeve:
  move his own arm (`heroSeatPose(stretch, shrug, point)`) and draw the prop at the rig's wrist (`r.wrR`).
- A stretch passes through a T-pose if the forearm angle only interpolates; bend the elbows out halfway.
- Hands that hold something in front of his chest (a cat, a jar, a tub) are IK with the elbows out: `ikReach(..., -1)`.
  With +1 the forearms cross over the thing. What sits on his lap is drawn in his layer's `post` as an `actor`, and his
  forearms and hands are drawn again on top of it (cats-purr's `lngHero`).
- **A hand at his own face: say where the elbow and the wrist are** (blocked-nostril, 11 Oct 2026). With the rig's
  fixed bones `ikReach` puts the elbow up beside his ear (or across his chest) when the wrist is near his nose.
  `armAt(pose, side, elbow, wrist)` (character.js) takes the two joints and gives the arm the bone lengths they imply:
  shorter above the elbow, longer below, as an arm looks when it comes toward the camera. Blend between positions with
  `armMix`, not `lerpPose` (it drops the lengths). Whatever the hand holds or does in front of his head is drawn again
  in the layer's `post` (the head is drawn last): forearm, cuff, hand, finger.
- **When the topic is a part of his face, draw that part again, larger, in head units** (the nose: `mirNose` in
  blocked-nostril's `mirror.js`, drawn in `post` over the rig's own; wings that squash, nostrils that plug, flare or go
  red), and frame him tighter than usual (his head 600 px on frame 0, 760 px a third of a second later).
  If that part has to MOVE, give it room (one-eyebrow, 22 Oct 2026): the rig's brows sit right at its hairline, so a raised
  brow lands in the hair and vanishes. That Short drew his head again over the rig's (`ebHeadBase` in its brows.js: the same skin,
  the hair pushed back under a spa headband, the rig's face through `drawFace` with `noBrows`) and brows of its own that lift
  14 head units one at a time; `f.browL` / `f.browR` move the rig's own brows one at a time when that is enough.
- **One hand's shape** (funny-bone, 12 Oct 2026): `pose.handL` / `pose.handR` override `pose.hand` for that side, so one
  hand can be spread (zapped, reaching) while the other stays as it was.
- **He has almost no forehead** (honey-never-goes-off, 11 Nov 2026): the hair cap comes down to about y -26..-42 in head units, so
  lines drawn there sit ON his hair (forehead wrinkles on white hair read as a striped headband, on the cover too). To age him: crow's
  feet at the outer eye corners (x +-49..60), round glasses as paint, white hair through the palette (`hair`, `hairHi`), a beard and a
  moustache in head space after the face (that Short's `hn_cast.js`).
- Acting sells the joke. Examples:
  - a deadpan stare after the chaos;
  - a glance down at his own body ("Thanks, body.");
  - a shrug with a "?";
  - a sheepish grin;
  - wide eyes on the reveal;
  - a sweat drop and a pounding heart.
  Hold reactions in the narration gaps.

## Staging round him (funny-bone, 12 Oct 2026)

- **Bright things in the background go where his head is not.** A lamp painted behind his head, with its glow in the
  glow layer, bloomed through his face on frame 0. Put lamps and windows to one side of him, and keep what is behind a
  raised hand or arm dark.
- **A burst that marks a hit is drawn BEHIND him**, between what he hit and his body, so the part of him that hit it
  stays visible on top of it. Its word sits clear of his sleeve, inside the key zone.
- **Nothing crosses his face in the first second**: what flies up (washing, popcorn, water) leaves to one side.
- **A prop that IS the viewer's test goes in front of him** (mirror-eyes, 24 Oct 2026): a wall clock drawn before the hero counts
  as set, so the lens's depth of field softens it and the light pool dims it. Draw it after him (beside him, not over him): sharp.
- **Never clip to hide what is under water or behind a surface** (lake-natron, 24 Oct 2026): a clipped shape is left out of the
  shape map, so the light shades it as whatever is behind it, and it looks see-through. Draw it whole, then a soft patch of the
  surface's own colour over the hidden part (`nbWaterOver` in lake-natron's birds.js) and, on water, a faint mirrored copy.
- **Water over something that rises out of it is laid on as an IMAGE** (sharks-older-than-trees, 27 Oct 2026): paint the
  water's patch (in the sea's own gradient) into a canvas of its own and `drawImage` it. A see-through patch or a fill inside a
  clip is left out of the shape map, and the light stage then draws the hidden body's rim and shadow through the water; a solid
  image is one flat, unlit thing that hides what is under it (`skWaterFront` in sharks-older-than-trees' creatures.js).
- **Keep the sun (or any bright source) off the subject's silhouette:** bloom eats a white subject in front of it (lake-natron's
  statue): put the source in a corner of the frame and keep the glow layer's sun modest.
- **Several shapes as one outlined thing** (a see-through limb, a silhouette): stroke them all, then fill them all,
  with every subpath turning the same way; one outline, no seams.

## Camera grammar

(Since 7 Nov 2026 the cinema kit below adds the camera and light craft every shot needs: framings, whips, punch-ins,
handheld drift, moods, particles and depth. Read both.)

- **Frame 1 moves, and it is tight.** The hook starts mid-action (a plunge, a slurp, a chop) with a whip, shake or
  push, on a close shot: his head is about 350 px tall or more in the 1080×1920 frame, or his hand is that big,
  with the thing he is eating, drinking, cutting or touching (`story.md` §2, "The first picture";
  `reference/openings.jpg`). Measure it on the frame-0 still. Hold that for the first 1.5 s and pull back to the room
  only after it. Never open on a wide room, a still pose or a phone screen.
- **Travel to what's named.** Use `camKeys(t, [[t, x, y, zoom]…])` (or `sectionCam` for a cutaway) so the camera
  arrives at each thing as the narration names it: pores, then nerve, then vessel, then skin.
- **Dives and match cuts between scales:** window, head, brain; hand, fingertip, cutaway. Use a zoom blur on the
  way in (`zblur`) and a flash on the cut.
- **The way into a body is a window on it** (cats-purr, 10 Oct 2026): a small round window opens on the spot (her
  throat) with the next shot's subject already at work in it, small; the camera dives through it (`scaledCam` about
  that point, plus `cam.sx` / `cam.sy`) so that it ends where the next shot's subject is, at nearly its size. A zoom
  blur into a separate diagram is a cut to a diagram.
- **Reaction cuts are hard cuts** on the beat: the stare, the raisin thud. Explanations get smooth moves.
- **Split screen** for "what your brain thinks vs what's happening". Captions go to the seam with
  `post.capY = H / 2`.

## Camera and light craft (the cinema kit, since 7 Nov 2026)

**Why.** The owner, 7 Nov 2026: "use these learnings to improve all other engines too", after Mishapland's Shorts were
reworked to the camera grammar of Ricks Clips (@RicksClips3000: 153K subscribers, Shorts at 14M-32M views), studied
frame by frame. Our own Shorts of 6-7 Nov (lick-elbow, water-older-than-sun, finger-w) held one eye-level, front-on
framing for most of their length, kept one light per place, stood him against empty sky and hills, and had no whip and
no punch-in. Proof of the kit, before against after on the same seconds of lick-elbow: the repo's
`proof/2026-11-07-cinema-kit/`. We take the camera grammar only: never another channel's shots, lines or characters.

**The rules (every Short; ship bar item 7c).** They sit inside the approved format: the test still opens tight
(frame 0, the first 1.5 s untouched), the test stays on screen through 13 s, and the last frame is still frame 1.
1. **A new framing at almost every cut, never two alike in a row.** Shot sizes: extreme close-up (his eyes and mouth,
   or the hand doing the test), close-up, medium, wide only when size is the point. Change the side he stands on, and
   the camera's height: a **low angle** (the horizon drops, he stands against the sky: a confident line, a big claim),
   a **high angle** (the horizon rises, more ground behind him: he is small, puzzled, being explained to). In the canvas
   engine the camera's height is where the horizon sits: give the world's far camera a vertical offset for the shot
   (lick-elbow's proof: `EL_BGDY` in its elbow.js, -300 low to +240 high) and frame him to match.
2. **Whip pans at the story turns, at least two** (`CAMERA["whip"]`): the switch from the test to the answer, into the
   mechanism, into the weirdest fact. Never in the first 1.5 s. Before 13 s only between two framings of the same test
   (the 8-13 s rule). The incoming shot is sharp again 4 frames after the cut, so the next word lands on a clear picture.
3. **A punch-in on the punchline** (`CAMERA["punch"]`, 1.15-1.25): the answer line's last word, the pin, the miss, the
   sting. Only on his face or a hand: never on a shot whose point is the whole picture (a diagram, a circle, a crowd;
   lick-elbow's "INSIDE its circle" punch cropped the circle and was taken out).
4. **Handheld drift on every shot** (`CAMERA["hand"]`): 0.25 calm, 0.35 tense, 0.6 chaos; 0.3 when not listed. The loop
   shot takes the hook's amount, so the restart is one move.
5. **The light follows the stakes, and the colours stay vibrant** (`CAMERA["mood"]`): at least one change of mood. Hot
   day on the test, a cloud over the sun (`shade`), `storm` or `night` when it goes wrong, `warm` for the reveal, and
   back to frame 1's mood before the button (timeline_lib refuses a plan that ends in another mood: the loop). Moods:
   day, shade, dusk, night, storm, warm, cold, spot. **A mood changes the colour of the light, never its richness**
   (owner, 7 Nov 2026: "no, the before's colours were vibrant", on a first version whose moods greyed the frame: up to
   18 % less saturated and 24 % darker): every mood keeps the frame at least as saturated as the world drew it, and only
   darkens as much as it means (shade about 4 %, storm 8 %, night 13 %). Never wash a shot out, never grey it, never a
   violet or black face. The vibrant palette is part of the channel's look; nothing in the kit may dull it.
6. **Weather and particles in at least half the shots** (`CAMERA["air"]`): dust or pollen in sunlight, embers by a fire,
   drizzle or rain at night, snow, spray, sparkle on a reveal, haze in a big space. They suit the place and its light.
7. **Depth in front of the lens in at least half the shots** (`CAMERA["fg"]`): grass at the bottom, leaves or a branch
   hanging in from a top corner, a rock, a post or the bars of a gate at one side, bokeh of lamps or glints, a dark frame
   on both sides (looking through a gap). They stay in the corners and edges: never over his face, the key action or the
   caption band (y 1180-1480 in the middle). Two shots in a row with the same corner read as one: alternate. It fits
   the place (grass and leaves outdoors; a post, bars or lamp bokeh indoors). A punch-in crops what sits at the edges,
   the foreground too: a punched shot gets its depth from particles.
8. **Dressed sets, never an empty sky** (the world kit below adds depth layers, a flock, a crowd, mirror images). The hero's place has at least three things that belong there, with practical
   lights where the place has them: prayer flags across a mountain pass, lanterns and a kettle at a campsite, string
   lights and balloons at a party, a mug, a lamp and sticky notes on a desk, tiles, a towel and a steamy mirror in a
   bathroom. Lamps, windows, screens and candles go in the glow layer so they bloom; metal gets a highlight. Build them
   into the world file (a new world, or an `…Dress()` of an old one), drawn every frame so they catch the light.
9. **Light beams only against something dark**: a night sky, an interior, a storm (`sunRays`, `LIGHT.beams`). On a bright
   day sky they only haze the frame.
10. **Macro inserts for the reveal**: when the payoff is a detail (a tendon, a muscle, a bone), cut to it big.

**Check on the stills** (qa.md, "While building"): each mood's still next to the place's `day` still: the colours as rich
or richer, never greyer or washed out; the frames of each whip (2 before the cut, 1 and 3 after: the smear
must hide the cut, the incoming shot sharp by frame 4), each punch-in (just before and 0.3 s after: his face still inside
the key zone), one still per mood (faces readable), and every shot with a foreground layer under the safe-area mask.
Lessons from the proof (7 Nov 2026): a foreground drawn near-black read as a black blob, not leaves (plants are deep green
with a lighter green where light catches them); the first moods were a grey multiply, a dark pool and a desaturation, and
the owner saw at once that the after had lost the before's vibrant colours (measured: up to 18 % less saturated, 24 %
darker): moods are now a saturated soft-light tint with the richness put back; a punch-in on a diagram crops what the
shot is for.

## Acting and timing (since 8 Nov 2026; the video-quality research)

The research of 7 Nov 2026 (`~/Desktop/nightly routines/reports/CurioPulse video quality tools.md`) found that what still separated our
Shorts from top animated channels was motion: he was moved, not animated. These came in after a before/after the owner
approved. Most of it is automatic; the rest is one line in the plan.
- **Cleaner edges (automatic):** the drawing canvases are raster canvases (lib.js `CP_CTX2D`). On the M1 the default GPU
  canvas smooths edges with 4 samples a pixel, so hills and limbs crawl under the handheld drift; the raster canvas has
  exact edges at the same speed (218 against 226 ms a frame on lick-elbow). `CP_RASTER=gpu node render.js ...` shows the
  old canvases for an A/B.
- **His eyes are alive (automatic, web/acting.js):** blinks on a natural rhythm (2.4-4.6 s apart, sometimes double, one
  just after most cuts; 2 frames down, 1 held, 3 up), small eye darts (a 2-frame hop, held 0.5-1.6 s; smaller when the
  shot already aims his gaze), none in the first 0.7 s or the last 0.6 s (the loop). They hold off when the shot's face
  has its eyes shut or squinting (`blink` or `squeeze` over 0.3), dizzy (`cross`) or wide in shock (`eyeOpen` over 1.25).
  A blink a shot places by hand still works (the larger one wins). **Brow beats** are planned: `CAMERA["act"]["brow"]`
  = the cue times where he finds something out (the answer's turn, "Feel your...", "Now swing..."): up in 3 frames, held,
  eased down. **No blink on the key frame:** `CAMERA["act"]["noblink"]` = a list of `[from, to]` spans in seconds where he must
  not blink (same-way-circles, 20 Dec 2026: he blinked on "GO"; put one round the button and every punchline his face carries).
- **Snap on the big moves:** `snapRamp(t, a, b, {pre, ant, over})` in place of `ramp()` gives a move a small wind-up the
  other way and an overshoot that settles (what the Cartoon Animation Filter does). Use it on his reaches, swings, grabs
  and tosses and on props that land (a stamp, a pin); never on fades, colours or camera keys.
- **Hitstops on punchline impacts:** `CAMERA["hit"] = [[cue, 4]]` freezes the action for 4 frames on the impact frame
  while the camera shakes, then it snaps on. The impact frame is when the thing has landed: the stamp in, the word at full
  size (lick-elbow's first try froze CHOMP while it was still tiny). One or two per Short, on the answer's punchline and
  the miss or the sting. Give each its layered hit in audio.py (sound.md, "Hitstops").
- **Camera blur (automatic):** a punch-in streaks outward from his face while it zooms and a tilt smears round him while
  it turns, at a half-open shutter, so the face stays readable; the whip keeps its smear.
- **Not yet:** hair and strap swing needs the rig's motion over time, which a frame-by-frame engine does not keep (a
  pre-pass that records it is the planned way).

**Check on the stills** (qa.md): a frame inside one automatic blink, the 4 frames of each hitstop and the 2 after it, the
punch-in's middle frame (his face readable), and a still of each brow beat.

## The world kit (since 16 Nov 2026)

**Why.** The owner, 13 Nov 2026, on a 15-second showcase set on a lagoon (he stands on one leg on a mooring post, shuts
his eyes, falls in; a flamingo sleeps through it): "I loved this"; on 16 Nov its new visuals became the channel's
standard kit. What that Short had beyond the usual one is now `web/worldkit.js` (how it works: engine.md, "The world kit
in code"). Use what suits the place; a Short does not need all of it. The approved format does not move: frame 0 is
still the tight test, and nothing of the kit covers his face or the test.

| What | When to use it | One line |
|---|---|---|
| **Depth layers** | every outdoor place, and any room with a view: sky, sun, clouds, far hills, a shore, his plane; three layers or more read as depth (the curious kind asks for it, story.md §6) | `wkLayers(cam, {hz: 1060, dy: 0}, [[0.08, sun], [0.14, clouds], [0.3, hills]])` then his plane under `cam`; `dy: 230` is a low camera, `dy: -120` a high one (cinema-kit rule 1); `wkHorizon(cam, 0.3, o)` is where the sky ends |
| **Mirror images** | he or a prop stands in or by water, on a wet road, on ice, on a polished floor | a prop: `wkReflect(cam, waterY, t, (c) => drawBoat(c))`; him, as `charLayer` just drew him: `wkReflectHero(cam, waterY, t)`; a far shore or a skyline already on the picture: `wkReflectScreen(layerCam, waterY, t, {h: 150})` |
| **Glitter** | under the sun, the moon or a lamp on water or a wet road | `wkGlitter(t, {x: sunScreenX, y0: horizonScreenY, y1: H})`; a lamp: `{col: '#FFE9B0', glow: '#FFB84A'}` |
| **Ripples and rings** | a flat colour has to read as water; something stands in it | `wkRipples(cam, t, {hz: 1060})`; `wkRings(x, waterY, 120, t)` |
| **A splash** | something falls in | `wkSplash(cam, x, waterY, cu().splash, t, 2)` (2 = a person) |
| **Water on the lens** | after a splash, a wave, a sneeze, rain: the beads stay on the glass across the next cut and tie two shots together | make_timeline.py: `CAMERA["lens"] = [[cues["splash"], {}]]` (never in the first 1.5 s, dry before the loop) |
| **A flock** | a sky is empty (cinema-kit rule 8: never an empty sky) | `screenSpace(); wkFlock(t, {t0: -1.4, t1: 4.6, x0: 1300, y0: 520, x1: -330, y1: 440, loop: true})`; other flyers through `draw`, other colours through `pal` |
| **A crowd** | the place has people or animals in the distance: waders on a far shore, a beach, a street, a stand | `wkCrowd(ctx, t, {x0: 60, x1: 1040, y: 1352, n: 9, s: 1.5})`; `draw: wkWader` for birds; `mirror: 0.45` on water or a wet floor |
| **The loop score** | every Short | sound.md, "The loop score" |

- **Write props as functions of a canvas** (`function drawBoat(c, t) { ... c.fill() }`, called with `ctx` in the scene):
  the kit can then draw them again as their mirror image. A prop drawn straight onto `ctx` can only be mirrored with
  `wkReflectScreen`, which takes the whole picture above the line.
- **Order:** the set in layers, the props, him, the water in front of whatever stands in it, then the mirror images and
  the rings, then the splash. Mirror images are paint (see-through, unlit), so they never get a rim or a shadow.
- **A second character with one acting beat of its own** (the flamingo opened one eye at "does this", then slept on).
  It belongs to the place, it has one job in the story (it does without effort what he cannot, or it watches him fail),
  and its beat sits on a cue in a gap of the narration, 6-10 frames, never before 12 s if it is a held look (story.md
  §2). Draw it as an `actor`, its eyes as `paint`. It is often the running device of the direction sheet (rule 5).
- **Loop-safe:** everything in the kit runs on clocks that divide the Short's length; `loop: true` brings a flock round
  once a lap. Check the last frame next to frame 0 as always.
- **The colour check** (owner, 7 Nov 2026: the channel's colours stay vibrant). The kit has no grade, no multiply and no
  filter: it only adds things, and what it does not draw on stays as the scene drew it. What it adds (mirror images, a
  far flock, foam, beads) is paler than the open water or sky it covers, so a frame measures a little under the same
  frame without the kit. On the proof stills of 16 Nov (HSV saturation / brightness, 0-100): the day shore 66-67 / 79.5
  with the kit against 69 / 79.5 without; the night street 70 / 66 against 71.5 / 67; a sunset beach with a crowd
  57 / 88 against 57 / 89; and 63 / 81.5 against 68 / 80 for the half second a splash's foam fills a third of the
  frame. The approved showcase frames measure 67-72 / 77-79. Measure a new place the same way (a still with the kit
  and one without) and say the numbers in `NOTES.md` (direction.md rule 13). More than 3 points of saturation on a
  held shot, or more than 1 of brightness: lower the mirror images' `a`, thin the crowd, or give them the place's own
  colours (`tint`, `col`, `coats`). Never accept a paler frame.
- **Cost:** about 30 ms a frame with nearly all of it on at once (three mirror images, a far shore's mirror, a crowd
  with its own mirror, ripples, glitter: 13 stills in 3.4 s against 3.0 s without).

## Graphics on screen (fx.js)

- `bigWord(txt, x, y, size, col, k, rot)`: Anton, hard outline. Use it for the title card (HYPNIC / JERK) and
  stings (SQUEEZE!, BUCKLE!).
- `stamp(txt…)` (UNPROVEN), `bigX` (the myth crossed out), `card(...)` (STUDY A: HELPS / STUDY B: MEH),
  `speech(...)` / `thoughtBubble(...)` ("Are we FALLING?!"), `neonWord` (ON PURPOSE), `heartIcon`, `sweatDrop`,
  `shockLines` (its `k` is PROGRESS 0 to 1, never a popK: k = 1 draws nothing), `zzz`, `splashDrops`, `snowflakes`, `leader` lines from a label to its spot.
- `popK(t, t0, t1)` (13 Oct 2026): 0..1, in at t0 and out at t1. Bursts, tags and small stars pop in AND pop out with
  it; a shape that fades goes grey on the way (under 90 % opacity it is drawn without its light).
- `thinLeader(a, b, k, col)` (13 Oct 2026): a dashed leader with a small dot and no glow. kit.js's `leader()` ends in a
  40 px glowing dot, which blooms into a white blob on or near a face.
- Keep text to a few words, each tied to a narration beat. Never a paragraph, never a bullet slide. Numbers are big
  (70 %).

## Captions (main.js)

- Montserrat 900, 96 px, white with a dark stroke and drop shadow.
- Centred on x = 540, y = 1330: below the action, inside the key-content zone (see the safe area below). Maximum
  width 640 px (since 30 Sep 2026; it was 800 and ran under the like/comment column), so a line spans at most
  x 220–860; a longer line shrinks to fit. Keep lines short so they stay big: up to about 10 characters stay at
  96 px (RAISINS is 420 px wide), "SO NEXT TIME YOU" (16) comes out at about 60 px and "PEOPLE WITH DAMAGED" (19) at
  about 50 px: still readable on a phone, but split runs like that with "/" when the words allow.
- Word-by-word pop (`outBack`, a slight tilt), 1–2 lines of up to 4 words, and the chunk ends at a cut.
- Colour only the idea words (`COLOR` in make_timeline.py), using the palette `timeline_lib.PALETTE`:
  - Y yellow `#FFD447` (the key word / the reveal)
  - C cyan `#7FE9FF` (water, air, calm)
  - R red `#FF5A6E` (danger, blood, "no")
  - O orange `#FF9A3C` (nerves, energy, heat)
  - G green `#4DFFB4` (proof, "yes", healthy)
  - V violet `#C8A8FF` (the object of the joke: raisins)
  - B blue `#8FB8FF`, S ice `#BFF0FF`, P pink `#FF86A6`
- `post.noCaptions` for a title card that is itself the caption; `post.capY` to move them.
- **A cut ends the caption on screen** (timeline_lib ends a chunk at the next shot's start). A cut a moment after a chunk's first
  word makes it flash and leaves the rest of the line uncaptioned (tongue-nose, 24 Oct 2026: 1.3 s with no caption; qa.py warns
  "flash by"). Start a shot just before the first word of a chunk (`special = {"side": T.ws[i] - 0.06}`), not after it.

## The ending: the Short loops; the pill test's 23:30 Shorts end with a short pill (25 Oct–8 Nov 2026)

**User, 15 Oct 2026: "yes" (`analytics.md`, the rules of 15 Oct).** From 9 to 15 Oct the silent Subscribe pill below
played over the last 3.4 s; the Shorts lost a middle 24 % of their viewers in those last 4 s, against 13 % for the
Shorts that ended with nothing there, and subscribers per 1,000 views did not move (1.6–1.9 with or without it). So
from 16 Oct the button shot ended clean and cut back to frame 1. **User, 24 Oct 2026: "yes let's test it for 2
weeks"** (`analytics.md`, the pill test): subscribers per 1,000 views had fallen to 0.8 since. From 25 Oct 23:30 to
8 Nov 23:30 the arm in publish.json `"subscribe"` decides:
- **"none" (the 11:30 slots, and every slot outside the test):** no `sub_in` / `sub_tap` / `sub_out` cue (timeline_lib.py
  drops any), and qa.py FAILS a Short whose timeline has one. Captions stay at y 1330 throughout; the button shot
  needs nothing kept clear for a pill (the picture may use the lower third, inside the safe area).
- **"pill" (the 23:30 slots of the test):** timeline_lib.py sets the cues from the duration (in 2.4 s before the end,
  the click at 1.7 s, out at 0.85 s, gone 0.6 s before the end; about 1.8 s on screen); qa.py FAILS a Short without
  them or with other times. Plan the button shot for it as below (the face and the key action above y ≈ 1050 for the
  last 2.5 s, nothing busy in the lower third), and review the stills listed below.
- Either way the subscribe ask also lives in the Reel caption, the YouTube description and the comments
  (`publish.md`), and nobody says "subscribe".

### How the pill works (9–15 Oct 2026, and the pill test's 23:30 Shorts from 25 Oct)

- `web/subscribe.js` is an engine file, loaded by scene.html, drawn by main.js above the captions. It needs no shot
  code and no spoken line: its three cues come from the duration (make_timeline.py set them in 9–15 Oct, over the
  last 3.4 s; timeline_lib.py sets them in the pill test, over the last 2.4 s), on top of the end of the button line.
  Nobody says "subscribe" (`narration.md`, `analytics.md`). The times below are the 9–15 Oct ones; the pill test's
  are in brackets.
  - `cues.sub_in` (3.40 s before the end; test 2.4 s): the red SUBSCRIBE pill and the bell pop in (outBack, small tilt, bloom
    glow under it).
  - `cues.sub_tap` (1.25 s later; test 0.7 s): a cursor swoops in (never before the pill is there), presses (pill dips, ripple), the pill flips to a grey
    SUBSCRIBED with a green check, the bell turns yellow, rings and sparkles, confetti bursts.
  - `cues.sub_out` (1.3 s after the tap; test 0.85 s before the end): the pill and the bell pop out in 0.24 s. About
    2.8 s on screen in all (test about 1.8 s); the last 0.6 s of the Short are clean, for the loop.
  - Until 15 Oct, with no `sub_in` it fell back to the same last seconds; since 16 Oct no `sub_in` means no pill.
  - `SUB_LINE` at the top of subscribe.js draws one line of text under the pill. It is empty (the pill alone) unless
    the user has asked for a line; never fill it in for one Short.
- **It plays over the button shot, while the last line is spoken.** Plan that shot for it (`story.md` §5): for about
  3 s (test: 2.5 s) the pill owns y 1354–1486 and the captions sit at y 1150, so the hero's face and the key action stay above
  y ≈ 1050, and nothing important sits in the lower third. A busy sting (BUCKLE!, a title card) never shares those
  seconds with the pill. Don't use `noSubscribe: true` on that shot. The picture may play with the pill (he glances
  down at it, the click makes him jump); the words never mention it.
- **Captions:** every caption chunk that shares the screen with the cue at any moment is drawn at y = 1150 for its
  whole life (`subLift` in subscribe.js, asked by main.js), so a caption never sits under the pill and never jumps
  while it is being read. The chunk before the pop-in and the one after the pop-out can therefore sit high too.
- Safe area: pill + bell centred on x = 540 (pill x ≈ 221–701, bell x ≈ 727–859), y = 1420 (y ≈ 1354–1486): inside the
  key-content zone (x 100–870 below y 1000), clear of the button column (x ≥ 880 from y ≈ 1050) and of the bottom rows
  (Related chip from y ≈ 1680; the zone ends at 1640). Only the cursor's first 0.15 s (it swoops in from the upper
  right) and the ring marks after the tap cross x 870; both are decoration.
- Sound: none in the pill test (the pill is silent, so both arms sound the same; audio.py adds nothing for it). In
  9–15 Oct audio.py added a soft pop, a click and a bell ding, very quiet (−21…−32 dB), under the button's words.
- Review with stills: render frames at `sub_in − 0.5`, `sub_in + 0.3`, `sub_tap − 0.3`, `sub_tap + 0.3`,
  `sub_tap + 1.0`, `sub_out + 0.1` and `sub_out + 0.5`; Read the sheet. It must show the pill popping in, the click,
  SUBSCRIBED, the pill gone, and the hero and captions clear of it throughout.
- **The last shot ends on the picture of frame 1 (the loop; the rule in both arms):** bring the camera, the
  hero's pose and the props back to where the hook starts (him mid-test), in the last 0.3–0.5 s. Since 5 Nov 2026
  (the tight arm) the cut back comes within 0.7 s of the last word: no held look and no reaction shot after it. Ambient motion in that world (lights that
  blink, things that sway) runs on `loopW(w)` (fx.js), so it is in the same place on the last frame as on the first.

## The watermark (main.js, every Short; user, 6 Oct 2026)

- The engine draws the channel name "CurioPulse" on every frame (`drawWatermark` in main.js), so a re-upload still
  carries it. It needs no shot code and is never switched off.
- Small and translucent (Montserrat 800, 34 px, 42 % white with a dark edge) at y = 430: left (x 118) for 8 s, then
  right (x 962), swapping with a short fade, so one fixed crop or blur box cannot remove it. Both spots are inside the
  key-content zone.
- Keep a shot's own titles and labels off those two corners (x 110–330 and x 750–970 at y 405–455). The cover frame
  carries it too; that is fine. A wide sign, a chart's title pill and a pop-up window all ran into them in one Short
  (why-we-dream, 9 Oct 2026): start a shot's own titles at y 460 or lower, or keep them between x 330 and 750.

## The Shorts safe area (1080×1920)

Measured on 30 Sep 2026 from the user's iPhone screenshot of a live Short in the YouTube app's Shorts feed (94.5 % of
the lightning Short's views came from that feed). Frame coordinates:
- **Side crop:** the player fills the screen height, so about 52 px is lost off each side (taller phones crop more).
- **Top band y 0–375 is covered:** status bar (0–110), the "Shorts" header row (160–256), the Subscriptions/Live/Lens
  chip row (276–371).
- **Right column:** like/dislike/comment/save/share/remix with their labels, then the avatar/sound disc: x ≥ 880,
  y ≈ 1050–1890.
- **Bottom:** Related-video chip (≈ 1680–1740), channel row with avatar, @handle and Subscribe (≈ 1750–1835), title
  (≈ 1845–1890), progress bar at the edge.
- **Key-content zone: x 100–980 for y 400–1000, and x 100–870 for y 1000–1640.** Text, numbers, the hook, captions,
  labels, graphics that carry the idea, faces, key action and the subscribe cue stay inside it. Backgrounds and texture
  may bleed full-frame. Instagram's Reels UI also sits on the right and at the bottom; use the same zone for both.
- Captions (x 220–860 at y 1330, or 1150 under the cue) and the subscribe cue are inside it by construction; what each
  shot draws (titles, stings, labels, the hero's face) is checked with the mask: `qa.md`, "The safe-area mask".
- The old rule here ("bottom 380 px, right 140 px from y 900, x 60–940, y 180–1500") was too small at the top and
  the sides: title words at y 200–370 sit under the chip row, and anything past x 870 below y 1050 sits under the
  buttons.

## The cover (cover.jpg)

1080×1920 JPEG, under 2 MB. It is YouTube's custom thumbnail and Instagram's cover (`cover_url`).
- Pick the most intriguing frame, usually the reveal or the title card:
  - the HYPNIC JERK title (8.5 s);
  - the wide-eyed RAISINS frame (5.2 s).
- The face must read at thumbnail size. At most 2–3 big words, inside the centre 1080×1080 (Instagram crops the
  feed preview to the middle square).
- Render it from the timeline: `node src/render.js .work/timeline.json .work/cover <frame>`, then convert to JPEG
  (`ffmpeg -i f.png -q:v 3 cover.jpg`).
- You may render a dedicated cover frame with extra text (a `SC.cover` shot outside the timeline) if no moment
  works on its own.
  `src/cover.sh` (in the template since 9 Oct 2026) renders `SC.cover` from a one-shot copy of the timeline into
  `cover.jpg`; give the shot its light in `setLights({cover: ...})`. If it hangs (it did once, straight after a full
  render), stop it and run it again by itself.
