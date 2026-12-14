# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this repo is
A Claude skill (`SKILL.md`) that makes vertical 9:16 animated Shorts with real 3D characters in three.js, rendered frame by frame in headless Chrome.

- `engine/main.js`: all scenes and shots. Shots are registered with `shot(t0, (t) => { …; look(camPos, target, fov, roll); })` into `SHOTS`. Each shot runs until the next shot's `t0`.
- `engine/stickrig.js`: character builder (heads, faces, bodies, outfits, noodle limbs, IK).
- `engine/world.js`, `engine/post.js`: sets, lighting, post chain (DOF, bloom, AO, grade).
- `engine/render.cjs`: `node render.cjs <out.mp4> W H fps` renders the full video. `node render.cjs <out.mp4> W H fps t1 t2 …` writes **stills only**, as `still-<t>.jpg` in the folder of `<out.mp4>`.
- `tools/sheet.py`: `python3 tools/sheet.py <dir> <out.jpg> [cols]` tiles every `still-<t>.jpg` in `<dir>`, sorted by time, into one contact sheet (216×384 per tile, default 10 columns).
- `tools/tts.mjs`, `tools/fit.py`, `tools/captions.py`: voice, tempo fit, captions.

Follow `SKILL.md` for the story, character, look and shot rules. The rules below come on top of it and take precedence over anything that would let a render skip QA.

## MANDATORY visual quality control before any final render

**You MUST NOT render the final MP4 (a `render.cjs` call without still times, or the final ffmpeg mux with captions and voice) until every scene has passed the visual QA gate below.** This applies to every new video, every re-cut and every change to `main.js`, `stickrig.js`, `world.js` or `post.js` that can change what is on screen. No exceptions for "small" edits, deadlines or "it looked fine last time".

### Step 1: Render stills for every shot
1. List every shot in the active scene with its start `t0` and end (the next shot's `t0`, or `DUR` for the last one). Resolve `wt()`/`L()`/`E()` timings from `film/words.json` and `film/lines.json`.
2. For **every** shot, take at least these times:
   - start: `t0 + 0.05` (just after the cut; also after the cross-fade);
   - middle of the move;
   - end: next `t0 − 0.05`;
   - plus one extra still for each scripted action beat (gesture, head turn, face change, prop contact, whip pan, snap-zoom, dolly-zoom) and for each shot longer than 2.5 s, one more every ~1 s.
3. Render the stills at the final resolution, with the same `XQ`, `LOOK`, `STYLE` and `PAGE` settings as the final render, into a clean QA folder:
   ```bash
   cd engine
   rm -rf out/qa && mkdir -p out/qa
   XQ="&viewer=1&skit=1" node render.cjs out/qa/x.mp4 1080 1920 30 0.05 0.5 0.9 …
   ```
   Always empty the folder first: `sheet.py` picks up every `still-*.jpg` in it, and stale stills from an earlier pass hide real defects.

### Step 2: Build contact sheets
```bash
python3 ../tools/sheet.py out/qa out/qa/sheet.jpg 6
```
- Keep to at most ~30 stills per sheet; for longer videos make one sheet per scene/section (separate folders), so every tile stays readable.
- Use the printed time list to map each tile back to its shot.

### Step 3: Inspect every scene, every tile
Open each contact sheet with the Read tool and look at **every single tile**. A tile is 216×384, so for any tile where something is unclear (hands, hat edges, contact with furniture, eyes), open the full-size `still-<t>.jpg` too. Never sign off on a scene you have not actually looked at.

Check each shot for all of these defect classes:

1. **Camera framing**
   - Subject and action are inside the 9:16 frame; no heads, faces or hands cut by the frame edge unless it is an intended ECU.
   - Headroom and lead room are sensible; nothing important hides under the caption band (`CAP_Y`) or the Shorts UI (bottom ~20 %, right edge).
   - Camera is not inside or behind a wall, ceiling, prop or character; no near-plane clipping; no foreground object blocking the subject by accident.
   - The move matches the shot plan (push, pan, crane, whip, dolly-zoom) and DOF focus is on the subject.
2. **Character clipping and intersection**
   - No body, limb, mitten, hat, tie or outfit detail passing into furniture, walls, floors, doors, desks, screens or other characters.
   - Feet on the floor (no sinking, no hovering); seated characters actually on the seat; hands on a mouse/prop actually touching it.
   - No hat intersecting a head; no details floating off the body (see `SKILL.md` §6).
3. **Eye-line and gaze direction**
   - Each character's head and eyes point at what the script says they look at (the speaker, the screen, the object, the camera only when intended).
   - Speakers and listeners look at each other; reactions (`yawTo`, `face(c, …)`) are aimed at the right target, not at empty space or the wrong person.
   - Screen direction stays consistent across cuts (180° rule): if A looks right at B in one shot, A does not look left at B in the next.
4. **Movement outside the script**
   - No gestures, walks, turns, pose snaps, jitter, popping, limb twisting or IK flips that the script and shot plan do not call for.
   - No character teleporting within a shot; idle motion stays subtle.
   - Every voice line has its matching action on screen, and no action happens that the line does not motivate.
5. **Continuity**
   - Across cuts: same positions, facing, outfits, hats, props, moods and lighting unless the script changes them.
   - Characters hidden with `root.visible = false` are not needed in that shot, and are visible again when they should be.
   - Props, screen content (canvas textures) and time of day match from shot to shot; no props appearing/vanishing.
   - Mood faces change only on the scripted beat.
6. Also re-check the existing `SKILL.md` §6 checklist (head size, outline, luma ~100–130, captions clear of faces/UI).

### Step 4: Fix, re-render, re-inspect
- Record every defect as `shot t0 / still time → defect → fix`.
- Fix the cause in the scene code (camera position/target/fov, `place()` coordinates, `yawTo` target, pose, visibility, timing). Do not "fix" a defect by hiding it with captions, blur or a cut-away unless the script allows it.
- Re-render stills for **every affected shot plus the shots on both sides of it** (to catch new continuity breaks), rebuild the sheet and inspect again.
- Repeat until a full pass finds **zero** defects. If a change touched shared code (`stickrig.js`, `world.js`, `post.js`, shared helpers in `main.js`), redo the full Step 1–3 pass for the whole video.

### Step 5: Gate and report
Only when the latest full pass over every scene has zero open defects may you run the final render and mux. Before rendering, state in your reply:
- which sheets were inspected (paths) and how many stills/shots they cover;
- the defects found and how each one was fixed and verified;
- an explicit line: `Visual QA passed: all N shots inspected, 0 open defects.`

If you cannot inspect the stills (render failure, missing browser/assets), **stop and report it**. Do not render the final video "blind", and never claim QA passed when it did not.

After the final render, spot-check the MP4 itself: extract a few frames per scene with ffmpeg into a fresh folder named `still-<t>.jpg`, build a sheet with `tools/sheet.py`, and confirm it matches the approved stills (captions and cross-fades included).
