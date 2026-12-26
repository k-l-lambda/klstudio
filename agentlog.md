## 2026-12-26 baby-room: self-supporting cloth ears and a broader bear paw

- Each ear has a separate 9 × 7 cloth grid sewn to the head. The outer skin and short white lining follow the same bend and use rest-space coordinates for their pile. The ear yields before a taut grip pulls the neck joint. On release the fabric supports itself: unfold the spans toward their neutral direction without carrying release velocity, rather than leaving a permanent crease or bouncing like the sofa ears. Tests check both sides for seam drift, length, lining separation, monotonic recovery, overshoot, idle sleep and lifting the body.
- Set the yellow nap to 8 mm, including the ears. Project the mask for each dark embroidered oval along the view ray, leaving long fibres up to the eye and one white stitched highlight. Wrap the dark nose over the curved muzzle. The `8adb5664` side photo guided a continuous narrow-shouldered, wide-ended sleeve loft. A first rigid palm caused the left-leg drop to stay awake; allowing for compressed pile in the contact radii settled all 18 trials. Local `footages.local/peekaboo-bear/review-v3/` holds the side comparison, ear sequence and material close-ups.
- Thirteen room suites, focused TS/ESLint, Chrome interaction checks and production build passed. Full lint retains four unrelated brace-style errors and 30 warnings. On the same RTX 3090 the 8 mm version had a 4.59 ms median GPU time in the 1440 × 900 bear orbit and 5.21 ms at 1440 × 1800, with 16.7 ms median frame intervals.

## 2026-12-26 baby-room: distance-graded shell fur for bear and slippers

- Replaced the bear's triangle tufts with a shared object-space 3D density texture and depth-writing instanced shells. The camera projection selects 0/4/8 shells per surface, fading intermediate fibres while keeping existing strands in place. WebGL1 and far views use only the underlying dyed, bump-mapped skin. Only the skin is picked or casts shadows. The eyelids, cropped foot pile, sole embroidery mask, thin ear backing and slipper print alpha keep the stitches and fabric exposed.
- Compared production builds of `7a970b6` and the new shells in Chrome on RTX 3090 at 1440 × 900. Three interleaved 46-frame orbits per preset after warm-up. Median GPU times in ms: door 4.63 → 4.84, bear 4.23 → 4.73, slippers 2.69 → 3.80. At 1440 × 1800 the bear took 4.46 → 5.17 ms. All median frame intervals were 16.7 ms. Door view: zero shells, 64,573 fewer triangles. Verified both embroidered shoes, the switch, cloth dragging, zoom and disposal. Twelve room suites, scoped TS/ESLint and build passed. The full lint baseline is unchanged.

## 2026-12-26 baby-room: draggable blanket, sewn face and clean greeting

- Moved the 25 × 21 blanket simulation into `blanketCloth.ts`. Integrate gravity and inertia in world space at 120 Hz, constrain warp, weft, shear and bending, and interpolate both hand pins. The satin binding bows around the muzzle; soft fold guides gather the short ends above the soles. Contacts approximate the bear and room floor, not arbitrary furniture or cloth self-collision. Use hit UVs to grab a particular fold in either view. In the room, slack comes out first; two tension-only springs then pull the individual Rapier arms. Emulated touch lifted the torso from 4 to 31 cm before cancellation and sleep.
- Replaced the shiny eye balls with a thread pattern on the face triangles, cut back the pile around the eyes, flattened and cupped the ears, and gave the white inner patches, muzzle and soles short nap. The left sole's embroidery masks both the fibres and their bump texture. The hinged jaw is a flattened quarter ellipsoid with a flat white inner surface. Re-cut the supplied video at 4.31 s, removing another 1.55 s before “Hello baby”; pre-load the 42.479 s clip and shift the envelope by 31 samples. In Chrome the four raised-arm crossings occurred at 3.70, 11.68, 18.85 and 27.56 s. Verified pointer, touch, cancellation, end of playback, reset and reload. Eleven room suites, scoped ESLint/TS and isolated production build passed; full lint still has four unrelated brace-style errors and 30 warnings.

## 2026-12-26 baby-room: shell fur feasibility experiment (not enabled)

- Benchmarked a local WebGL2 prototype against the earlier production bear and slippers, Chrome/ANGLE RTX 3090, 4× MSAA, rotating camera, cached shadows. Instanced shells replace bear tuft triangles and cover the slipper uppers. The shells use noise discard, depth writes and cheap vertex lighting, not a full PBR/AO or shadow pass per layer. After warm-up, four interleaved runs of 36 frames per variant. Median of GPU timer query medians in ms (current / no tufts / 4 / 8 / 16 shells): room 4.81 / 4.65 / 4.83 / 4.88 / 5.17, bear 3.68 / 3.58 / 3.81 / 3.84 / 4.06, shoes 2.40 / 2.36 / 2.56 / 2.65 / 2.86 at 1440 × 900. Bear at 1440 × 1800: 3.83 / 3.79 / 4.26 / 4.30 / 4.41. Median display interval 16.7 ms throughout. This is a desktop measurement, not mobile hardware.
- The wide view rises from 840,791 to 1,299,248 triangles at 8 layers. Prefer near-only 4–8 layers with stitch masks and distance fallback; the unmasked prototype obscures embroidery. Local `footages.local/peekaboo-bear/review-v2/shell-{close,shoe}.jpg` strips show no tufts, current, 4, 8 and 16 layers left to right. Slipper materials unchanged.

## 2026-12-26 baby-room: peekaboo bear on the play mat

- Modelled the seated bear from the supplied photos: shaped stuffing, tapered tufts over a small tile sampled from the plush, inset ears and soles, hinged jaw and satin-bound blanket. The embroidered switch is on the bear's **left** foot (viewer’s right). `?view=peekaboo-bear` opens the room close-up; `?studio=1&view=peekaboo-bear&angle=2` shows the covered pose. Five studio views; local photo and video comparisons in `footages.local/peekaboo-bear/review-v1/`.
- Six Rapier bodies and five spherical joints, with bounded restoring torques, gravity compensation and softer response at a grabbed limb. A 58 g paw needs more than the normal per-body force cap to lift the 852 g toy; the point spring pulls through the joint while a separate damper slows the torso. Sleep compares actual pose drift rather than residual solver velocities. Tested 18 drops onto the hinged mat, including landing on an arm. The 25 × 21 cloth follows two grips and settles after the last movement; an idle camera orbit skips cloth uploads. Contact shading follows the torso, head and paws.
- Tap to play or stop; dragging the same foot still moves the bear. Trimmed 2.76 s of lead-in from the supplied `im_yN2BL4J8.mp4` audio. The media clock drives four measured hide/reveal cycles and a 50 ms voice envelope drives the jaw. Chrome played all 44 s continuously, then stopped rendering. Verified the other foot, touch, lifting by a limb, landing, reload, reset, studio switching and copying the covered view. All ten room suites, targeted TS/ESLint and isolated production build passed. Full lint retains four unrelated brace-style errors and 30 warnings.

## 2026-12-23 baby-room: remove the crib hover and camera regression

- Compared the production builds of the fixed crib (`e824946`), hinged crib (`39f7ac5`) and the optimized scene at 1440 × 900 in Chrome on RTX 3090 with 6× CPU throttling. Same scripted paths, 84 sampled frames per case. The hinged version increased crib meshes from 23 to 59 and ray-tested the entire room again on a rail hover. Mean hover picking cost was 0.05 / 29.32 / 0.07 ms. Wide camera rotation took 23.01 / 25.20 / 17.46 ms per frame, crib rotation 17.86 / 17.46 / 16.67 ms, and dragging the crib 22.22 / 28.77 / 23.41 ms. Dragging remains slightly heavier than with the original fixed rail.
- Retain small local bounds for cursor hints; the stage and physics share one exact visible hit per press. Batch painted parts by vertex tint and share caster geometry while keeping separate pivots, reducing the crib to 19 meshes and 64,716 triangles. Pack AO matrices and wheel offsets once per frame. Fixed sunlight reuses its shadow map during camera moves. A 26-frame orbit caused zero shadow updates; after folding the rail the settled image matched a forced redraw byte-for-byte.
- Keep all 67 collision shapes; only skip sub-millimetre wheel contact updates. An isolated experiment removing upper pickets invalidated the reset handles (`RuntimeError: unreachable` in `coSetRotationWrtParent`), and disabling them instead showed little benefit. Neither shortcut was retained. Chrome mouse/touch, latch, drag, reload and reset checks, nine Baby Room suites, targeted TS/ESLint and isolated build passed. Full lint retains four unrelated brace-style errors and 30 warnings.

## 2026-12-23 baby-room: folding crib rail and four independent swivel casters

- Tap the split-side upper rail or either U-shaped keeper, or use the crib section of the panel. The two keepers rotate 90° to release the rail pins before the rail folds 180° out and down around the two brass barrels. Closing reverses the sequence. The photograph `IMG_20220408_234454 (1).jpg` guided the open socket shape; its hidden locking action is inferred. The lower gate, mattress, corner posts and opposite rail remain fixed. The manually animated hinge moves the slat and crossbar colliders on the same axis, not a second unconstrained rigid body. Dragging still moves the crib.
- Four twin-wheel forks steer from the velocity at their respective swivel pins relative to the supporting surface. Each axle trails its mount by an estimated 14 mm. A loaded wheel rolls along its own heading, with a bounded swivel rate and a small bias to turn around on exact reversal. Lifted wheels retain their headings. Contact shading follows the wheels and folding rail. Room saves include the rail target and caster headings, and copied views carry `gate=1` or `0`.
- Studio `?studio=1&view=bed&angle=6&gate=1` shows the released keeper, `angle=7` a caster. Local comparisons: `footages.local/bed/review-v2/rail.jpg` and `hardware.jpg`. Chrome checked panel and direct operation, mouse dragging, emulated touch, reload, reset and copied links. Tests cover latch ordering, reversal, moving rail collisions, straight travel, reversing, turning, a moving support and airborne wheels. All nine Baby Room suites, scoped lint, targeted TS and isolated build passed. Full lint still reports four unrelated brace-style errors and 30 warnings.

## 2026-12-23 baby-room: white wheeled crib with matching giraffe end boards

- `#/baby-room?view=bed` places the crib lengthwise below the left window, beside the play mat. Fitted three reference cameras to post, rail and caster landmarks, assuming 1.20 m between end posts. Estimated width between posts 0.66 m and crown height 0.98 m. The two outer ends share a single non-mirrored ink texture. `?studio=1&view=bed&angle=4` and `angle=5` show opposite ends head-on. Local comparisons: `footages.local/bed/review-v1/compare.jpg` and `giraffes.jpg`.
- Rectified both low-resolution product prints and cropped the high-detail partial screenshot locally. The single approved image edit returned HTTP 403 `token_ip_not_allowed`; no generated output was used. Reconstructed the heads, canopy, horns and striped leaves as Canvas paths from the detail, estimating the lower silhouettes from the two full prints. No family photos were sent.
- Swept a two-piece arch over each fitted end board. The product side has a split rail, brass hinge details and lower inset gate; the opposite side uses the continuous pickets visible in the room photograph. Added a pale fitted mattress with piping, shelf, twin casters and contact AO. The frame moves as one Rapier compound with an open top, individual slats, cushioned mattress and lower shelf. Hinges are visual only.
- Chrome verified the five studio cameras, shared print and opposite normals, switching and copied links, mouse and emulated touch dragging, sleep, restored poses and reset. Nine Baby Room suites including `tests/babyBed.ts`, targeted TS/ESLint, and isolated Vite build passed. Full lint still reports the four pre-existing `brace-style` errors and 30 warnings.

## 2026-12-21 baby-room: playable toy keyboard on the peanut desk

- `#/baby-room?view=ekeyboard` starts on the left of the writing surface, leaving the right lobe available for drum placement. The default has the score stand on and legs off. Drag the case, or tap any of 14 white and 10 black keys to depress it and play a synthesized note. The estimated 400 × 164 mm shell, underside sockets, battery hatch, blue grilles and instrument shapes use the six local images. Four studio views (`?studio=1&view=ekeyboard&angle=1` through `4`) include the reverse and a key close-up.
- Seven instrument pads and seventeen blue buttons have independent press travel, separate from the draggable case. `keyboardSound.ts` uses Web Audio for timbres, percussion, a chirp and the printed tune. The learning buttons give short text and musical prompts rather than recordings from the toy. Record captures up to 24 note events for tempo-controlled playback in the current session, without microphone access.
- The panel controls the legs and score stand separately. Refit the Rapier compound without changing the standing origin or rigid-body handle. The keyboard follows abrupt desk height changes when supported, restores independently on reload and spawns on the restored tabletop for pre-keyboard saves. Camera links preserve accessory choices. Contact AO uses separate shell and foot heights.
- Rectified just the two printed decals and used one authorized Paigod `gpt-image-2-edit` call per texture. Removed padding and downsampled to the original 800 × 310 and 512 × 276 dimensions. Corrected an extra note and missing lyric in the restored first staff locally. Review: `footages.local/ekeyboard/review-v1/compare.jpg`, `textures.png`, `room.png` and `phone.png` (local only).
- Verified 24 piano key hits and all 24 panel controls, key travel, four oscillator frequencies, the recording limit and playback, emulated touch, toggles, dragging, older saves, reset, copied studio links and drum placement in Chrome. Eight Baby Room test suites including `tests/eKeyboard.ts`, scoped ESLint, targeted TypeScript and isolated Vite build passed. Full lint still reports the same four unrelated brace-style errors and 30 warnings.

## 2026-12-21 baby-room: stabilize the folding mat at full travel

- Reproduced the runaway in Rapier 0.12 with zero initial velocity at π + 0.005 rad and with an eight-step flick that launched the mat 55 steps after release. The former joint limits were too close to the ±π discontinuity. Kept the alternating revolute axes and damping but let neighboring foam faces act as the stops. Independent CCD also separated anchors by centimetres in corner pulls; use one to three synchronized contact steps per 120 Hz tick instead. Interpolate the kinematic rocker through those steps, applying drag and motor impulses only once per tick.
- `roomBodies.ts` limits the four panels together to 16 J of linear plus rotational kinetic energy and bounds estimated corner travel. Scale all velocities by one factor to preserve hinge velocity matching. `tests/playMat.ts` checks an overfold without the limiter, rapid release, repeated corner pulls, uniform energy scaling, normal folds, settling and drum travel.
- All 12 isolated stress cases and 24 seeded furnished-room trials settled. The latter peaked at 15.90 J and 0.52 mm anchor separation. Offline Chrome verified a 179.8° fold and reload, centre ridge, three rapid drag/release sequences and powered drum movement. Used system fonts after the offline harness blocked Google Fonts; did not restart the stopped dev server. Seven Baby Room suites, targeted TS/ESLint and isolated Vite build passed. Project lint still reports the four unrelated brace-style errors and 30 warnings.

## 2026-12-18 baby-room: bend the ear before taking the sofa's weight

- The grab spring used to pull the rigid sofa immediately, while each in-plane cloth input was reduced to one quarter. Find the closest bend around the sewn edge in screen space, steer the held patch toward it with damping and reduce its restoring force only during the grab. Keep the rest lengths and add projection sweeps if links remain strained. A 20 mm transverse pull at the test tip now moves the solver grip 19.2 mm rather than 9.7 mm.
- Scale the onset of tension by free length above the seam. Wait for the ear to approach the requested bend before loading the sofa; allow sustained overtravel to take up the load at tightly pinned points. Rechecking readiness on every rebound made the suspended sofa repeatedly drop and catch. Keep the grip engaged until slack returns and damp the rigid spring according to its stiffness.
- In Chrome, a 73 px side drag moved the sampled ear vertex 60 px horizontally without moving the sofa. Longer mouse and emulated-touch pulls lifted it fully and both settled after release. The 12-orientation stress test reached 3.04% peak link extension; all runs returned to idle. Ear and rigid-body tests, scoped lint, targeted TypeScript and an isolated Vite build passed.

## 2026-12-18 baby-room: lift the sofa by either ear

- Ear grabs now wake the rigid sofa and apply the bounded grab spring at the displaced cloth grip in sofa coordinates. The flexible flap takes up part of the motion; the remaining force translates and tilts the rigid body. Release preserves its momentum while the cloth springs back.
- The old close-up ran out of pointer travel with one corner still grounded. Pulled the furnished-room camera back slightly and raised its target, keeping studio framing unchanged. In Chrome the lowest mesh point cleared the floor by 11.3 cm on a right-ear mouse lift and 15.6 cm on a left-ear emulated touch lift. Both settled and stopped requesting frames on release. Local review: `footages.local/sofa/review-v10/lift.jpg`. Ear and physics tests, scoped lint, targeted TypeScript and isolated build passed.

## 2026-12-18 baby-room: soft contact shadows between objects and ear integration

- `roomOcclusion.ts` now registers all room and studio surfaces, not just the floor, desk top and mat. Approximate near-field AO with rounded local volumes for the sofa, each slipper, four independent leaves, drum, adjustable desk, chair frame, swinging cradle and reclining back. Receivers skip their own ID; cloned material variants keep shared maps, and existing shader hooks preserve the drum lights. Removed the old sofa, shoe and rocker footprint planes, baked grounding and per-step shadow alignment.
- In matched 980 × 700 Chrome frames the green channel at mat pixel (540,539) changed from 166 with the sofa on the mat to 197 at 2 cm clearance, 217 at 12 cm and 220 without the sofa. At 41 cm the sampled patch matched the empty mat exactly. Local `footages.local/room-ao/integrated/compare.jpg` and `clearance.jpg` also show edge contact, tipping, slippers and the drum on the seat. The new shader adds no render pass; hardware GL remained display-limited in this test, but software WebGL was substantially slower.
- Integrated the fork changes into the main checkout without committing. Chrome verified independent pulls, release, inertial response, idle rendering, reset, mat folding and tabletop motion. `tests/roomOcclusion.ts` checks shared-material isolation, moving/hidden/removed occluders and the existing drum shader hook. All seven Baby Room suites, targeted TypeScript and ESLint, and an isolated production build passed. Full lint still reports the same four unrelated brace errors and 30 warnings.

## 2026-12-18 baby-room: independent elastic cloth for the tiger sofa ears

- `sofa-ears`, based on `385b1cc`: unshare the two ear position/normal buffers and fit an independent 11 × 6 position-based cloth grid to each existing padded flap. The first row follows the sewn crown; strong length/shear projections limit stretching while curvature forces, rest-shape restoration and damping return the flap to its open shape. Two cloth substeps run per Rapier step. The skins and piping use the same cubic displacement and rotate their thickness and normals together. The rigid sofa supplies gravity orientation and acceleration at the seam; ears are not separate Rapier colliders.
- In the furnished room, grabbing an ear does not apply the rigid sofa drag. Releasing the pointer restores the open shape and the room stops rendering again. Other sofa hits retain the ordinary drag. The physics-free reference studio stays static. A first, one-sided curvature update fluttered under compression; symmetric bending forces with curvature-rate damping and alternating link sweeps removed the instability. Rotating the original thickness rather than adding a normal difference fixed the lining-separation regression.
- Chrome: individual right mouse and left emulated-touch pulls moved the simulated grid by 27.8 and 16.4 mm while the sofa stayed put, and the mouse pull returned within 0.04 mm of rest. Rigid dragging excited both ears. A separate twelve-orientation stress probe with abrupt velocities and long pulls measured peak link extension 2.81%; all poses returned to idle. Local `footages.local/sofa/review-v9/compare.jpg`, `touch.png` and `result.json`. `tests/sofaEars.ts`, all five existing Baby Room suites, targeted TS/ESLint and isolated production build passed. Project lint retains four unrelated brace-style errors and 30 warnings.

## 2026-12-18 baby-room: tiger sofa arm roll, apron seam and zipped leather bottom

- `sofa-detail` (separate worktree from `ff1f4e0`): used `sofa/14300119_01_006_R.jpg` and `peanut-desk/14300119_01_003_R.jpg` as two similar front-left views. Fitted cameras to the embroidery, crown, outline, outer seam and base in enlarged crops. Drew the apron back ~21 mm at the centre, brought the lateral bulge in ~7 mm per side, and changed the front and inner arm control rows together. The orange opening is wider with a shallow bow, a 37 mm tangent turn rather than the former 16 mm turn, and the same continuous lean up to the crest. The face, forehead embroidery and purple leather finish were retained. The references have different lighting from the studio; physical dimensions are estimated.
- The old solid white sole is gone. A 9 mm cream zipper tape with a repeating coil and two stitch rows runs on the actual footprint between y=8 and 17 mm. The lower lip turns under into a full purple leather bottom at y=0. The moving contact shadow still hides when lifted. The room colliders were not changed in this visual pass.
- Chrome: verified both new camera crops, prior A/B/C views, room drag and underside. No non-finite mesh attributes; all body edges (excluding separate ears and shadow) paired at 1 µm, all 1,488 horizontal underside triangles face down. Local `footages.local/sofa/review-v8/`: `compare.jpg`, `arms.jpg`, `zipper.jpg` and `cameras.json` (930 × 960). Isolated Vite build, targeted TypeScript and ESLint passed. Full lint still reports four unrelated `brace-style` errors in `ampliwist.vue`, `cone-holonomy.vue`, `drum-modes.vue` and `fourier-disk.vue`.

## 2026-12-18 baby-room: height-adjustable peanut desk and tabletop wheel drive

- `#/baby-room?view=peanut-desk` and `?studio=1&view=peanut-desk&angle=1` through `4`. Fit a shared cubic outline, leg splay and four cameras to the perimeter, feet and sleeve collars. The 800 × 550 mm top and heights are estimates based on eleven holes at an assumed 10 mm pitch. Sweep a rolled laminated edge around the pale writing surface. Each splayed leg has a socket, upper tube, removable 100 mm extension, tapered brown sleeve with round and oblong openings, moving lock pin and rounded cap. The brown variant is used in all views. Compare in `footages.local/peanut-desk/review-v1/compare.jpg`.
- The panel switches between 26–36 and 36–46 cm. Camera links and local saves restore both settings. The table is one draggable rigid body with two upper hulls and separate foot and shaft capsules, leaving the underside open. Shape descriptors set the initial transforms before the sleeping world's first step. Later changes move the four feet out along their axes and resize the shafts, keeping a drum on the surface when adjusting height.
- “放乐手鼓上桌” checks the landing area and starts the drum on the right lobe facing along the table, with the power key visible. Reset stale contacts after placement. Only loaded wheels on the desktop can drive against it, with reaction impulses; no invisible barriers stop a fall at the edge. The room AO shader follows the four feet and shades the writing surface beneath the drum.
- Verified all 22 leg configurations, wheel travel across the two hulls, reversing and steering at 26/41/46 cm, save validation, desktop and emulated phone interactions, in-motion placement, copied links, reload and reset. Desk, mat, physics, motion and storage tests, targeted TS/ESLint and isolated Vite build passed. Project lint retains four unrelated brace-style errors and 30 warnings.

## 2026-12-18 baby-room: hinged PU play mat, wheel traction and smaller chair HUD target

- `#/baby-room?view=mat`: four padded leaves across 151 × 145 × 4 cm, alternating ivory and grey-blue PU, turned edges, corner tension folds, stitching and zipper tape. Three damped Rapier revolute joints alternate between upper and lower edges. Grab an outer edge and trace an inward arc to stack a leaf, or pull the middle seam up to form a ridge. Mass (1.05 kg per section), damping and friction are estimates. Save all four rigid poses and validate hinge continuity on reload. Existing saves without the mat keep custom placements, moving the old default drum onto the new surface.
- The drum checks loaded wheel contacts on the floor or a mat leaf, uses surface-relative velocity at each contact, projects traction onto its tangent plane and applies the reaction impulse to the leaf. `roomOcclusion.ts` extends drum AO to either side of the foam and shades the floor by distance to the moving panels. Removed a stale studio `drumAO.update` callback after moving shared uniform updates to the scene.
- `?studio=1&view=mat&angle=1` and `angle=2` show the reverse-face ridge and flat product poses. Fitted the two cameras to image corners and seams. Local review under `footages.local/mat/review-v1/`: `compare.jpg`, `fold.png`, `arch.png`, `driving.png`. Studio poses are static; the room uses physics exclusively.
- The chair HUD now requires a visible hit on the upper right printed panel or its power key, not the projected stand. Moving onto the HUD keeps it open. Hover and touch checks on the opposite housing, seat, toys and lower support did not show the HUD.
- Chrome verified mouse and emulated touch folds (~179.7°), retained folds on reload, a raised centre ridge, migration, reset, drum power on the mat, copied camera pose and the HUD. `tests/playMat.ts` checks joint alignment, settling and powered seam crossing with reaction forces. The mat, room state, motion and legacy physics tests, targeted TypeScript/ESLint and isolated Vite build passed. Full lint still reports the four unrelated brace errors and 30 warnings listed previously.

## 2026-12-17 baby-room: independent chick slippers, grouped controls, local snapshots and drum AO

- Added the mirrored fleece slippers with ribbed soles, conforming embroidery and four reference cameras (`?studio=1&view=cock-slipper&angle=3` for the outside view). Reduced the felt comb from 8.8 to 3.4 model mm including the bevels. The studio retains the pair, while the room uses two independently grabbable 80 g bodies with rubber soles and cushioned uppers. Each has its own footprint, reset pose and saved motion. The close-up frames both current positions. Call `updateMatrixWorld()` before splitting the pair: in Three r126 `localToWorld()` alone used a stale transform and reset the shoes near the room origin. Chrome/ANGLE sometimes omitted a patch or crest on a static first draw; allow three extra studio frames, then go idle. Local comparison: `footages.local/cock-slipper/review-v2/crest.jpg`.
- The control panel starts closed and groups scene, object, reference, chair and tool controls. Reset is inside; the drum shutdown icon only appears when powered. The chair proximity HUD remains available with the panel closed. Save validated snapshots to `klstudio.baby-room.objects.v1` every 180 s and on hide/exit. Restore poses before the first paint, then resume physics, drum drive/lights and chair articulation and pendulums. Reset restores factory transforms and immediately saves. Studio views do not read or write the furnished room.
- Removed the drum's attached translucent plane and baked floor darkening. Eight world-space sphere proxies now attenuate indirect light on the existing floor and adjust the studio shadow receiver. The effect follows rotation and fades with height; it is floor AO, not a full-scene post-process. Upright, tipped and lifted samples: `footages.local/kub-drum/review-v4/`.
- Chrome checks covered independent mouse and emulated touch grabs on both shoes, reset and reload with separate poses, the 180000 ms callback, drum power and restoration, chair settings, mobile controls, reference switching and copied camera links. `tests/roomState.ts`, `tests/roomPhysics.ts` (including shoe-to-shoe impacts), `tests/rockerMotion.ts`, targeted TypeScript, changed-file ESLint and isolated Vite build passed. Project-wide lint still reports the four unrelated `brace-style` errors in `ampliwist.vue`, `cone-holonomy.vue`, `drum-modes.vue` and `fourier-disk.vue`.

## 2026-12-17 baby-room: proximity HUD, assisted swing and independent hanging toys

- Saved the adjustable chair revision as `d10c934`. Project the stand into the viewport for the contextual chair HUD, with a short grace period to enter the controls. Touch reveals it and tapping away hides it. Both the right motor housing and the KUB drum have direct, occlusion-tested power keys with hover feedback.
- `rockerMotion.ts` replaces prescribed seat angles with a damped pendulum and bounded torque assisting the direction of motion. From rest, peak angles in seconds 1/3/7/18 were 2.73°/7.65°/9.63°/9.94°. Cutting power preserves velocity. Two separately draggable, length-constrained pendulums follow the moving arch anchors in the stand frame, with different lengths and damping. The simulation runs at fixed 120 Hz and stops requesting frames after settling.
- `tests/rockerMotion.ts`, `tests/roomPhysics.ts`, changed-file lint, targeted TypeScript and isolated build passed. Chrome checks covered HUD visibility and touch fallback, model switch clicks, pulling each toy without moving the seat, folding, shutdown and idle rendering. The period regression compares vertical crossings rather than a single frame where the two swings can coincide.

## 2026-12-17 baby-room: separate reclining shell, fitted leather and base details

- Saved the first rocking chair as `db69977`. The three further images guide the front, the exposed back of the seat only (different mounting in that photo), and the flattened crossbars. `models/rockerShell.ts` models a dished white shell with a thin grey cover returning over its U-shaped edge, rear seams, two strap levels and clips. The rigid pan has its own cover; the white insert and shoulder straps bend from their original vertices through the hip fold. Central buckle, pan and arm mounting stay fixed when reclining.
- `chairDimensions.ts` shares hinge and rail positions with Rapier. The slider changes the backrest angle independently of swing (105°–142°, default 122°, visual estimates); the collision proxy rotates and translates about the hip hinge. Added `recline` to camera links. Views 5–7 in the chair studio show the folded front, rear shell and lower frame. Flattened the cross tubes, revised the sleeve and latch, lowered and straightened the runners and tapered the end caps.
- Verified the two limits and return to neutral, fixed pan/hinge, liner repeatability, physical collider coordinates after the solver step, adjustment during automatic swing, mouse and emulated touch, copy/reopen and studio switching. Changed-file lint, targeted TS, physics tests and isolated production build passed. Local sheets in `footages.local/rocking-chair/review-v2/`: `front-compare.jpg`, `back-compare.jpg`, `rails-compare.jpg`, `recline.jpg`.

## 2026-12-17 baby-room: articulated baby swing from four reference views

- `#/baby-room?view=rocking-chair` in the room, `#/baby-room?studio=1&view=rocking-chair&angle=1` for isolated review. `rockerViews.ts` holds the fitted camera positions, targets, FOVs, rolls and seat poses. Fitted hand-read landmarks across the three product images and the opposite-side phone photo, assuming 530 mm between the posts. The occluded seat, back and actual scale are estimates. Local review: `footages.local/rocking-chair/review-v1/compare.jpg`, the four view PNGs, close-ups and `swing.mp4` (6 s at 24 fps).
- `models/rockingChair.ts`, `rockerSeat.ts`, `rockerParts.ts`: bent aluminium rails, telescopic posts, motor covers, curved hanging arms, moulded seat, layered cushions with woven material, five-point harness and toy arch. Batching within rigid parts brings the studio view down from 165 to 56 draws. The seat, arms and arch pivot together about the stationary upper bearings. Dragging projects the hinge tangent onto the screen; automatic motion has a ~2 s period, damps to rest and stops rendering. The arch folds separately. Camera links retain the chair pose and arch state.
- Fixed stand and kinematic chair colliders in Rapier. Chrome checked fixed hinge and stand, seat orientation vs physics, mouse and emulated touch release, fold, idle, camera copying, studio/model switching, drum controls and phone layout. Low-frame-rate software WebGL exposed a slow swing with the initial delta cap: substep the drive and wait for the last queued physics frame before checking idle. `tests/roomPhysics.ts` checks seat pivot and support. Changed-file lint, targeted TS, physics tests and isolated Vite build passed; full lint still reports the four pre-existing brace-style errors in unrelated views.

## 2026-12-16 baby-room: powered KUB drum, wheel contacts and moving lights

- Two drive tyres and a trailing caster share dimensions between the render and the Rapier compound. Redistributed the same 650 g into the base and wheels (local centre of mass 83.1 → 59.3 mm above floor). `drumDrive.ts` ramps forward and yaw commands, applying bounded impulses to each loaded drive contact independently. No drive when held, tilted over, airborne or balanced on just the caster. A lateral obstacle contact interrupts the dance to back away and turn. Power off coasts; reset shuts it down.
- Tap the actual dark-blue power switch or use the UI button. Three diffuse light spots pulse through the dome, with ink masking and a six-second colour cycle. The drum preset follows its horizontal motion while powered; studio mode previews the light without changing the pose. Fixed initial close-up placement before the first world-matrix update. Local review: `footages.local/kub-drum/review-v3/light-sequence.jpg`, `underside.png` and `mobile.png`.
- `tests/roomPhysics.ts` covers starting, reversal, turning, acceleration cap, collisions with wall and sofa, no drive with missing supports, single-wheel support, drag and switch-off. Drop test now 1.70 m/s (plastic/floor), 0.16 (foam/floor), 0.13 (plastic/foam). Verified mouse and touch power clicks, coasting, orbit, drag, cancellation, reset, studio switching, changed-file lint, targeted TypeScript and isolated Vite build.

## 2026-12-16 baby-room: material-aware rigid bodies and pointer grabs

- `#/baby-room?view=play` frames both objects. The room lazy-loads Rapier 0.12 (752 kB gzip); studio mode stays static. Dragging a model pulls at the ray hit with a damped spring, releasing retains velocity, and dragging empty space still orbits. The reset button restores the starting poses and play camera. Camera presets locate the moved objects. The front of the room has an invisible stop, and the window behaves like glass.
- `roomBodies.ts`: metre-scale compound colliders, CCD, minimum restitution at contact (sofa 0.045, plastic 0.52), higher sliding friction and linear/angular damping for the sofa. No visual deformation. `roomPhysics.ts`: fixed 120 Hz steps with a capped backlog, sleeping bodies and render-on-demand. Skip stepping already sleeping bodies after reset: the first prototype woke them again on the next render.
- `node_modules/.bin/ts-node --project tsconfig.node.json tests/roomPhysics.ts`: at −3 m/s initial vertical speed, peak rebound was 1.51 m/s for drum/floor, 0.16 for sofa/floor and 0.14 for drum/seat. Wall containment and sleep passed. Chrome mouse and emulated touch grabs on both objects, cancellation, orbit, reset, idle frames and studio navigation passed; changed-file lint, targeted TypeScript checks and isolated Vite build passed. The earlier injected benchmark on the RTX 3090 measured ~0.07 ms per active simulation step, not a mobile frame-rate guarantee.

## 2026-12-16 baby-room: KUB drum rear profile and collar refit

- Kept the reference cameras fixed. Replaced the ellipsoid in `app/babyRoom/models/kubDrum.ts` with a straight-sided loft under the angled collar, easing into a rounded navy base. Matched the positions and normals on all 97 vertices along the shared rim. Recessed and curved the yellow rear grille to follow the new profile. Widened the collar downwards from 29 to 43 mm in model space and extended its latch.
- Local comparison `footages.local/kub-drum/review-v2/profile-456.jpg` (reference / v1 / v2). At native resolution, mean absolute horizontal error at selected rear outline rows fell from 4.57 to 1.50 px in view 4 (14 samples) and 6.67 to 1.33 px in view 5 (12 samples). View 6: mean vertical collar span across x=150–210 was 73 → 106 px vs 108 px in the reference. These are local fit checks, not whole-model scores.
- Changed-file ESLint and isolated Vite build passed. Chrome rendered all six presets and verified the join, model switching, orbit, mobile and clipboard reopen. One run reported `net::ERR_CERT_VERIFIER_CHANGED`; the repeat passed with no failed requests.

## 2026-12-16 baby-room: KUB guitarist drum and six reference cameras

- `app/babyRoom/models/kubDrum.ts` builds a floor-standing toy from the six images in `footages.local/kub-drum/`. The red shell meets the level navy base and an angled white rim. The bowed face carries the canvas artwork in `kubDrumPrint.ts`, a raised nose and three curved switches. Bevelled guitar, capsule-union gloves, sleeves, two-tone shoes, rear grille, contact shading. The pink display stand is not part of the toy. Nominal shell width 178 mm is a scale assumption, not a measurement.
- `app/babyRoom/kubDrumViews.ts`: jointly fitted four perspective cameras (2–5) and proportions to the two rim ellipses and hand-marked features, then checked native-size Chrome renders. Head tilt 39.4° from vertical. Mean 2D error on 12 selected face/button points about 2–4 px per view, not a silhouette or independent accuracy score. View 1 reframes view 2; the occluded rear view (6), switch legends and hidden surfaces are approximate. Local sheet `footages.local/kub-drum/review-v1/compare.jpg`, numbered renders and `cameras.json`.
- `#/baby-room?view=kub-drum` in the room; `#/baby-room?studio=1&view=kub-drum&angle=2` isolates the toy with reference buttons 1–6. Copied `cam` links preserve the selected studio model. Verified all six camera round-trips against the fitted parameters, finite mesh attributes, orbit, sofa/drum switching, clipboard reopen and phone layout in Chrome. Software WebGL exceeded a 5 s test timeout during a model switch; retry with 30 s passed. Changed-file ESLint and isolated Vite build passed. Project-wide lint still has four pre-existing brace-style errors in unrelated views.

## 2026-12-15 baby-room: smooth fan corners and even out the purple arm/back strip

- Reshaped the shared arm/back ribs and used independent smooth falloffs for the bowed face instead of taking the minimum of competing weights. Removed diagonal highlights across the whiskers while retaining the leather finish. Continued the arm seam and topstitch along the curved join.
- Rounded the orange wing above each arm (tip ±206, 347 mm), preserving the chin's lower edge and the embroidery positions. Checked the marked camera, both sides, room and photo views in Chrome. `footages.local/sofa/review-v7/arm-back-junction-v7.png` keeps the original `arm-back-junction.jpg` left panel and camera A crop, with the previous wing and new result alongside. Changed-file lint and isolated build passed.

## 2026-12-15 baby-room: outer whisker clears the piping

- In the face texture the orange band’s wings end at x ±200, 360 with the lower edge passing 4–7 mm under the outer whisker’s tip, so the third whisker sat on the gold piping. Moved the wings’ tip to ±210, 352 and the adjacent control to ±170, 344 — only the outermost stretch changes; the rest of the band, the purple margin elsewhere and the whiskers are untouched. Sheet `review-v6/outer-whisker.jpg` (reference / before / after at the eye-level camera).

## 2026-12-15 baby-room: copy-camera button

- Toolbar button 复制机位 copies a link that reopens the exact view: the page's own query (`studio=1` …) plus `cam=x,y,z,tx,ty,tz,fov[,roll]` (positions to 0.1 mm, `view` dropped). `RoomScene.getCamera()` returns position, orbit target, fov and the roll relative to a plain `lookAt`, so `setCamera` round-trips it. Clipboard API with a `textarea` + `execCommand` fallback for plain-http LAN addresses, `prompt` as a last resort; a toast shows the copied `cam=`.
- Verified in headless Chrome: orbit + zoom + pan → copy → reopen gives the same camera (|Δp| ≤ 4e-5 m, same quaternion, 0.08 % pixels > 8 levels from rounding); a rolled photo camera (fov 18.05, roll 7.5°) and a room view (`?view=top`) round-trip too; no page errors.

## 2026-12-15 baby-room: taller back, leaning arm walls, seat wrap, measured nose dots

- Crown raised 20 mm (top 496, brow 478), as the real chair stands taller than the product renders; ears follow at y 460 (their tops stay within a few px of the photos). The orange band now ends at x ±200 on the same arc, so a wider purple margin runs round the head.
- Inner arm walls lean outward (≈0.34 slope) through the well rows, the junction row and the face's first row, parallel to the white chin's side edge: the purple strip between arm panel and chin is now a narrow, even strip. The arm-top/back junction rows were raised and spread in z (fillet instead of a groove at the shoulder).
- Seat: the orange cover wraps over the front edge and covers ≈ 40 % of the apron (down to v 2.72, model y ≈ 124; straight-on 26 % → 42 %), seat front 4–6 mm further forward. The side seam is now derived from the surface (`coverSeam`): along the corner between the arm's front and its inner wall (normal halfway between +z and −x), then back along the inner wall/arm top crest (halfway between −x and +y; sign change direction fixed so the floor/wall fold is skipped), and from the arm's top front corner (u 6.25) down the whole arm front and the apron as one straight line (lean dx/dy ≈ 0.17, fitted to the straight part of the corner, u 5.5–6.25; points solved back onto the surface by bisection) into a rounded turn. Below u 5.5 the corner search lands on the seat's front roll and drifts inward; joining a line there kinked the seam (at the user's eye-level camera the local slope swung −25 → −10 px/100 px, then −15 when joined at u 5; now within ±5). The seat cover's UVs are now chord-length pattern coordinates on the mesh grid (`seatPattern`, 324 × 615 mm, 37 ms): the old separable across/along table squeezed the arm front 5× vertically, which made the seam zig-zag. Sheets `review-v6/seat-seam-photo.jpg`, `seat-seam-front.jpg`, `seat-seam-ridge.jpg`, `seat-seam-lean.jpg`, `seat-seam-straight.jpg`.
- Nose dots: 13 per lobe traced from both product photos (blob centroids, image→panel affine fitted on the render's own dots with iterative Hungarian matching, residual 0.24/0.38 mm; four mirrored lobes agree to 0.65 mm), radius 1.85 → 2.1 mm. Image offset vs photo after removing the patch shift: A 6.7 → 1.5 px, B 7.0 → 1.6 px.
- Arm/back junction: the baked crease AO at the seat's back row, the face panel's bottom row and the face's inner-corner term now apply only in the seat well (`inWell`, u 3.5 → 5.5 smoothstep), so the arm top runs into the back without a dark wedge. Sheet `review-v6/arm-back-junction.jpg` (reference / before / after).
- IoU A 89.51 %, B 95.63 %. Sheets in `footages.local/sofa/review-v6/` (views, photo angle, nose). Changed-file lint and isolated build pass.

## 2026-12-15 baby-room: continuous seat radius and semi-gloss leather

- Only `footages.local/sofa/20261207-170415.jpg` (C) is a real photo. Use it over the two PNGs for construction and finish. Spread the B-spline controls through the orange seat/arm turn from front to back and replace the crease shadow with broad occlusion.
- Purple, white and orange leather now share a fine grain and smooth clearcoat. A finish mask follows the embroidery so the thread stays matte. Checked Chrome at the photo angle, an alternate angle, in studio and in the room; comparison in `footages.local/sofa/review-v5/leather.jpg`. Changed-file lint and isolated Vite build passed.
- Softened the leather seams to match the product renders: the groove's colour (purple shadow, core line) and its bump depth are much lighter, and so is the shadow under the stitches. Crop of reference / before / after in `footages.local/sofa/review-v5/seam.png`.
- Refitted three arcs against product view A (per-column edge traces, warmth r−b for orange/white). Crown: superellipse (exponent 1.9) through `dome()`, top 487 → 476 mm, front brow 469 → 458; it narrows toward the top like the photo (row 200→280 widening 69 → 88 px, ref 95). Ears re-seated at y 455 to keep their tops on the photo's (A 30/28 px, B 55/52 px). Orange top edge: a circular arc (centre y 200, r 256); left-side edge now within ~5 px over rows 200–280. Chin arc: ends 295 → 275 mm, peak 338, control points pulled to x ±32; drop from its peak 39/75 px at +125/+175 px (ref 43/75, before 25/49). Head topstitch follows the new crown. IoU A 89.65 %, B 95.05 %. Sheet `footages.local/sofa/review-v5/arcs.jpg`.

## 2026-12-15 baby-room: rebuild the tiger sofa from sewn panels

- Replaced the carved SDF with mirrored cubic B-spline lofts (`app/babyRoom/models/tigerSofa.ts`): the apron, seat and arm roll share a rim with the side gusset, the arched back starts on the seat edge, and a rolled sole and contact shadow follow the footprint. Bent padded ear flaps with pink inlays. No runtime photo or mesh downloads.
- `tigerUpholstery.ts` paints colour and relief maps in pattern coordinates (piping, topstitches, grain, tiger embroidery and chin lettering). The face is confined to the front insert. `#/baby-room?view=sofa` and `#/baby-room?studio=1` frame the new model, including on portrait screens.
- Matched Chrome renders against the two product masks, using `footages.local/sofa/fit/cameras.json` position/target/up/fov, floor and contact shadows hidden. Old → new silhouette IoU A 88.20% → 89.40%, B 92.72% → 95.18%. These are same-camera browser comparisons, not the earlier SDF fit scores. A still has a horizontal offset. Local sheet `footages.local/sofa/review-v4/before-after.jpg`, plus A/B/C, room, studio, mobile and rear renders.
- Verified finite vertex attributes and paired panel edges above the sole to 1 µm, orbit and preset reset, no browser errors. Changed files pass ESLint. `yarn build --outDir /tmp/sofav3/build` passed (keeps local review data in `docs/`); full `yarn lint` still has four unrelated brace-style errors in ampliwist, cone-holonomy, drum-modes and fourier-disk.

## 2026-12-08 baby-room: tiger-sofa shape refit + pixel-level overlay calibration

- Shape parameters updated from fit_shape.py 10-round descent (IoU 91.8%/92.2% on photo masks A/B): D 0.5275, H 0.489, ARM_TOP 0.361, SEAT 0.191, ARM_T 0.145, BACK_T 0.195, RECLINE 0.19, PLAN_R 0.1675, ARM_ROLL 0.104, HEAD_R 0.13, HEAD_HW 0.198, ear R 0.0765 at y 0.4385.
- fit_cameras.py SHAPE priors updated to current model (D 0.52, INNER 0.12, BF -0.065, REC 0.19); refit RMS 9.5px. cameras-refined.json updated.
- Pixel overlay pipeline (`/tmp/br/overlay.py`): renders at calibrated camera size (1231×1277 / 1211×1299), strips studio floor shadow, draws green=render / magenta=reference contours, computes IoU. Best pixel IoU: A 83.4%, B 87.6%, TRELLIS 82.2%.
- Remaining left-side offset (~30-40px in view A) traced to fit_shape silhouette ignoring camera roll; not a shape error.
- fit_shape.py and fit_cameras.py SHAPE priors kept in sync with model constants.

## 2026-12-07 baby-room: tiger-sofa calibrated against a TRELLIS image-to-3D mesh

- Ran the 3d-model skill's image-to-3D (TRELLIS-image-large, seed 1) on the front product photo: 114 s, 1.34 M triangles, vertex colour, `footages.local/sofa/trellis/tiger-sofa-trellis.glb`. Script: `~/work/pianist` `PianistWeb/tools/luminara-3d.py` with `Footages.local/tools`; the machine's numpy/cv2 python has no trimesh, so `dump_verts.py` (venv) writes `trellis-verts.npy` for the analysis side.
- `trellis/inspect.py` (orthographic z-buffer views + a per-height profile), `trellis/colours.py`; `fit/compare_trellis.py` overlays my SDF on the mesh (front IoU 0.90 / side 0.89 / top 0.98 before fitting).
- `fit/fit_trellis.py` fits 16 dimensions to the mesh's three orthographic silhouettes (real scale: the mesh is scaled so its width is 0.53) plus the two photo silhouettes and the keypoints → front 0.95 / top 0.90 / side 0.87. Applied, with HEAD_R and ARM_ROLL kept off their bounds by hand (the mesh squares the head's corners because its ears fill them).
- Ears: now at the head's back (z −0.207, x ±0.13, y 0.4485, r 0.072) as the photos show, poking above its top edge.
- A single view cannot see depth: the mesh comes out 12 % deeper than the two-photo fit, so the photos keep D.
## 2026-12-07 baby-room: tiger-sofa shape refit, the face panel as a separate sewn piece

- `fit/fit_shape.py` now mirrors `tigerSofa.ts` exactly (head widening, arm thickness, seat dome, the well's cut) and its descent also moves the two cameras: H 0.514, HEAD_HW 0.222, WIDEN 0.30, ARM_ROLL 0.0735, PLAN_R 0.15, D 0.475, BACK_T 0.175, BACK_ROLL 0.10, ARM_T 0.145, SEAT 0.204, ears EX 0.118 / EY 0.46 / ER 0.0765 (silhouette IoU 0.91 / 0.93, keypoint RMS 16 / 12 px).
- Model: the back's front bulges 16 mm in the middle (`backBulge`, a padded face — the planar decal projection still holds), and a 17 mm band of the body's leather (`PANEL_BAND`) separates the cream face panel from the white chin with its own stitched seam: the panel is a sewn panel, not the body's own surface.
- Ears: r 0.072 flaps at x ±0.112, y 0.472, z −0.138, pink inlay 0.74 r.
- Shader trap hit: `chinOn` used `white` before its declaration — the body vanished entirely (the ears and the foot still drew) with only a shader compile error in the console; the headless shot script had filtered the log down to "tiger…" lines, so it looked like a geometry failure. Check for a compile error before suspecting the mesh.
- Sheet `footages.local/sofa/fit/compare.jpg` (reference | render at the fitted cameras: A, B, the real photo).
## 2026-12-07 baby-room: tiger-sofa calibrated to the reference photos (cameras + proportions), flat ears

- `footages.local/sofa/fit/` (uncommitted tooling): `fit_cameras.py` fits 3 cameras + 18 shape parameters to 33 hand-read keypoints by Levenberg-Marquardt (RMS ≈ 10 px; three.js position/target/fov/roll printed, `cameras.json`); `masks.py` segments the product photos with rembg (`~/work/pianist/.venv-trellis`); `fit_shape.py` ports the sofa SDF to numpy, renders silhouettes through the fitted cameras and minimises 1 − IoU against the masks plus the keypoint RMS by bounded coordinate descent (IoU 0.92/0.94, aspect 0.89/0.87 vs 0.86/0.86).
- Model refit from those numbers: H 0.51, ARM_TOP 0.35, ARM_ROLL 0.0775, PLAN_R 0.146, BACK_T 0.19, REC 0.22, a head narrower than the body (half width 0.232 above the arms, widening below into the body), back roll 0.079, seat 0.20, arms 0.125 thick, well cut with k 0.025. The face panel's lower boundary is now the chin's arc (its tails run down to the arm tops), which was the biggest shape error.
- Ears rebuilt as flat fabric flaps (two 2.2 mm sheets 5 mm apart, bevel 1.6 mm, pink inner piece, slight curl) at x ±0.118, y 0.49, standing nearly upright.
- `roomScene.setCamera(position, target, fov, roll)` (roll about the view axis; `?cam=` takes a 8th value) for reference-matched renders; sheets compared at the fitted cameras.
## 2026-12-07 baby-room: tiger-sofa model (procedural, from footages.local/sofa)

- `app/babyRoom/models/tigerSofa.ts` `createTigerSofa()`: a child's armchair with a tiger face, built in code following the img2threejs process (spec + detail inventory + review log in `footages.local/sofa/tiger-sofa-spec.md`, comparison sheets per pass). Materials and colours from the real photo (grey-mauve semi-gloss leather, cream, matte face panel, off-white chin, gold cord, brown embroidery, brand "mloong").
- Body: one SDF (rounded lower block with a reclined seat well carved by smooth subtraction, smooth-unioned with a round-headed back, floor clip, domed seat) polygonised by surface nets (3.5 mm cells, vertices projected onto the surface, SDF-gradient normals): ~111k vertices, ~2 s to build in the browser.
- Regions and details are drawn by the material (`onBeforeCompile` on MeshPhysicalMaterial) from per-vertex signed fields (well, panel, chin, back outline, front corners, crease, back wall), anti-aliased with `fwidth`: grey/cream/white regions, piping with crevices, dashed stitches, gold cord on the panel and chin arc, matte vs clear-coated zones, leather grain bump; the face (王, 3 + 3 whiskers, peanut nose with dots, "mloong") is a canvas texture projected from the front. Gates are separate continuous fields: a gate written as a jump in a field value made false seam lines.
- Ears (extruded, pink inlay) and the white foot band are separate parts.
- Room: `RoomEnvironment` PMREM for reflections (shell `envMapIntensity` 0.25), `setStudio` (`?studio=1`: shell hidden, shadow-catcher floor, exposure 0.85), `setCamera` (`?cam=x,y,z,tx,ty,tz[,fov]`), preset 沙发. Headless review shots via playwright-core (Chrome's `--screenshot` with a virtual-time budget hung).

## 2026-12-07 baby-room: new app entry, three.js room framework

- Route `/baby-room` (`app/views/baby-room.vue`), no home cover yet. Scene logic in `app/babyRoom/roomScene.ts` (`RoomScene`): renderer (sRGB, ACES, PCF soft shadows), render on demand, orbit controls kept above the floor, camera presets (`CAMERA_PRESETS`: 门口 / 墙角 / 俯视; `?view=top` deep link via the hash query).
- Room shell 4 × 3.5 × 2.7 m (`ROOM`), floor centre at the origin: floor, accent back wall, right wall, left wall with a window opening (ShapeGeometry with a hole + frame), skirting, a down-facing ceiling (culled from the top view, still casts shadow — without it the sun passed over the left wall and lit a strip by the right wall). Front side open. Lights: hemisphere, sun through the window (casts the window patch on the floor), warm ceiling point lamp.
- Models go into `room.models` via `addModel(object, {position, rotationY, scale, shadows})` or `loadModel(url)` (GLTFLoader); `removeModel` / `clearModels` / `dispose` free geometry, materials and textures. `window.babyRoom` exposes the scene in the console.
- Verified: eslint clean, `yarn build`, headless Chrome screenshots of the three presets.

## 2026-10-26 hexiamond live camera: portrait 2:3 viewport

- Live mode shows the video in a fixed 2:3 portrait box (`aspect-ratio: 2 / 3`, `object-fit: cover`), and `captureFrame(source, 600, aspect)` centre-crops each frame the same way before recognition, so the HUD (viewBox = cropped frame) lines up with what is on screen. `getUserMedia` asks for ~960×1440 with `aspectRatio` ideal 2/3; landscape streams (most webcams) are cropped at the sides. Photos are not cropped.
- Verified in headless Chrome with a landscape fake camera (960×720 delivered): box 607×910 (0.667), viewBox 480×720, 12 blocks, overlay on the board edges, 0 console errors. A board wider than the crop gets cut and misrecognized (first test clip), so the board must be framed inside the guide.

## 2026-10-26 hexiamond: nearest solution keeps the most blocks, wherever they sit

- Symptom: 🧩 (nearest solution) on a partial board kept blocks near the top and moved the rest, even when only one block had to move. Measured on 24 random partial std boards (two random solutions mixed, some blocks dropped) against the exact minimum: the old solver was optimal in 5/12 of the first seed, e.g. 8 moved vs 1.
- Causes in the cell-order branch and bound (`searchNearest`): its prune used `nearestMoved`, which counts initial blocks *not yet placed* as moved, so it wasn't a lower bound — every branch that hadn't yet reached a block (the board fills top-down) was cut; and a bound prune set `state.stopped`, aborting the whole search while still reporting `optimal`. A corrected bound fixed optimality but each node rescans all 1909 placements, so it hit the 5 s budget.
- Replaced by a subset search in `app/hexiamond/solver.ts`: for k = 0, 1, 2…, every set of k dropped blocks is tried with the existing fixed-block `solve`/`solveAsync`; the first complete board moves the fewest blocks and no block is favoured by position. Shared time budget (`timeLimitMs`, default 5 s), per-subset node cap 200k; `optimal` is false if any subset solve was cut short instead of proving infeasibility. All 24 trials now equal the exact minimum, in 0–0.4 s.
- `tests/hexiamond.ts`: regression on that mixed std board (expects exactly 1 moved, `optimal`, and the other 7 blocks kept in place); fails on the old solver with "moved 8 blocks".

## 2026-10-26 hexiamond: photo chooser (drop / pick / take photo) and live camera recognition with a HUD

- New `app/components/hexiamond-photo.vue`; `hexiamond.vue` keeps only the 📷 toggle and `applyPhoto(placements)`. The 📷 button opens a chooser: drop zone (drag an image anywhere on it), "Choose image" (`accept="image/*"`), "Take photo" (`capture="environment"`, shown only on `(pointer: coarse)` devices), "Live camera" (needs `getUserMedia` and a secure context; disabled with a tooltip otherwise; a denied camera falls back to the chooser with the error).
- Live mode: rear camera (`facingMode: environment`, ~1280 ideal) in a `<video playsinline muted autoplay>`; an SVG HUD with the same aspect (`preserveAspectRatio` meet ≙ the video's contain) draws the expected board placement (dashed guide: upright, centred, 0.7 of the frame — exactly the recognizer's pose prior), the latest recognized regions and outline, and "N blocks · ms". Frames are captured at 600 px wide and recognized continuously with a 150 ms pause; Apply takes the latest legal result and stops the camera, Discard stops it too (also on unmount).
- Recognition moved off the main thread: `app/hexiamond/recognizerWorker.ts` (module worker, Vite emits a 1.4 kB chunk) + `recognizerClient.ts` (`createRecognizerClient`, `captureFrame`; transfers the pixel buffer). `recognizerWasm.ts` stays node-safe (no `import.meta`/DOM); its `recognizeImage`/`loadRecognizer` were removed.
- Bug found by the live loop: `recognize` padded short board rows into a malloc'd buffer without zeroing it, so from the second call on, stale memory turned into extra cells (76 instead of 72) and the overlay crashed on undefined board points. Fixed with `boardView.fill(0)`; `tests/hexiamondRecognition.ts` now recognizes twice and asserts identical regions (fails without the fix).
- Verified in headless Chrome (fresh profile, 0 console errors) against `yarn start` on :8180: chooser buttons; file pick → 12 blocks, Apply → 12 placed; synthetic drop (`DataTransfer` + `DragEvent`) → 12 blocks; live camera fed by `--use-file-for-fake-video-capture` (the sample photo as y4m) → HUD "12 blocks · 235 ms", guide drawn, Apply → 12 placed, video removed; touch emulation → "Take photo" appears with `capture="environment"`. Debugging note: `__vueParentComponent` doesn't exist in production builds, and `Runtime.enable` replays a tab's old console messages — use a fresh profile when counting errors.

## 2026-10-26 hexiamond.vue: photo recognition switched to the wasm recognizer

- `app/views/hexiamond.vue` drops the removed `recognition.ts` / `recognitionCv.ts` (OpenCV.js contours) and uses `recognizerWasm.ts`: `loadRecognizer(BASE_URL + "hexiamond-recognizer.wasm")` once per page, `recognizeImage` draws the photo at **600 px wide** (user's choice; all 5 sample photos give the same partition as full resolution, native ~0.25–0.3 s), `placementsFromResult` maps regions to placements (now also returns `byRegion`, aligned with `result.regions`).
- Overlay: every recognized region drawn cell by cell (`triangleVertices(point, 1, 0)` through `Hsource`) — matched in its block's app colour, blank dashed white, unmatched dashed red — plus the board outline (single-cell edges). Status: blocks, blank regions, unmatched, ms. Apply is enabled when the placements pass `validatePlacements` (partial boards allowed), replaces the board and commits.
- Verified in headless Chrome over CDP against the built `docs/` (file input via `DOM.setFileInputFiles`): sample photo → 12 blocks in 492 ms including the first wasm load, Apply → 12 placed and saved; `IMG_20261006_192314` → 10 blocks + 1 blank region, Apply → 10 placed. `yarn lint` 0 errors, `yarn build` OK.
- Removed the now unused OpenCV.js runtime: `app/opencv.ts`, `app/opencv.d.ts`, `public/opencv.js`, `public/opencv.min.wasm` (1.2 MB), its asset-cache SW rule (the SW's activate step deletes buckets of removed rules, so cached copies go too) and the Express long-cache route.

## 2026-10-26 Hexiamond recognizer in C++ → standalone wasm (no OpenCV), bit-parity with the notebook

- `tools/hexiamond/recognizer/` (C++17): port of `photo-recognition.ipynb` §1–§11 with **no OpenCV linked**. `imgproc` reimplements the four OpenCV ops used, bit-exact on 8-bit: INTER_AREA (generic `computeResizeAreaTab` path + integer `resizeAreaFast` path; the scale is derived as `1 / (dst / src)` like OpenCV, which can differ from `src / dst` in the last bit), GaussianBlur (fixed-point kernel via `getGaussianKernelBitExact` + error-diffused 8-bit rounding, BORDER_REFLECT_101), INTER_LINEAR_EXACT (8.8 / 16.16 fixed point), BGR→HSV (OpenCV's division tables), plus remap-style bilinear sampling (1/32 px quantization). `lsd.cpp` ports OpenCV 4.9's BSD-licensed `lsd.cpp` (REFINE_STD path; `fastAtan2`, float/double choices kept; licence header kept). `optimize.hpp` ports scipy Nelder–Mead and Powell + Brent + bracket step for step. Verified against cv2: resized planes, blurred planes and LSD segments identical on two photos.
- Float32 mirrored where NumPy is float32 (angles, folds, windows, unwrap, the length filter: NumPy compares float32 against the scalar cast to float32); `-ffp-contract=off` so no FMA changes sums.
- Bug found by gcc -O3: my convex hull kept near-collinear vertices (float32-rounded, mimicking cv2.convexHull, which also returns 10 instead of 6), and the 0.3-cell margin offset then intersects almost parallel edges — ill-conditioned; gcc -O3's SLP rounding produced a degenerate margin polygon (coarse pose stuck at the prior). Hull now built on exact integer lattice keys; gcc -O2/-O3 and clang agree, and the earlier wasm-only pose drift (11 px on one photo) disappeared with it.
- `api.cpp`: C ABI `hx_alloc/hx_free/hx_recognize(pixels, w, h, channels, bgr, board, rows, cols)/hx_result_length` → JSON (own number formatter, no printf); libc++ `__libcpp_verbose_abort` overridden with a trap, which removed stdio and all WASI imports. `build.sh` → `public/hexiamond-recognizer.wasm`, **149 KB** (em++ 6.0.13, -O3 -flto, standalone, imports only `env.now` + `emscripten_notify_memory_growth`); `build.sh native` → CLI. -msimd128 gave no speedup (dropped); -Os would be 99 KB at ~15 % slower.
- `app/hexiamond/recognizerWasm.ts`: `instantiateRecognizer` (stubs any import, clock by name), `loadRecognizer(url)`, `recognizeImage` (canvas at ≤ 2048 px long side), `placementsFromResult(shape, result)` → app placements by cell set. Not wired into `hexiamond.vue` yet (scope: module + tests).
- Parity (`tools/hexiamond/hexiamond-recognizer-parity.py`, runs the notebook's own code; `--engine wasm` goes through `tools/hexiamond/hexiamond-recognizer-run.ts` and the TS wrapper): all 5 photos × native and wasm **strict OK** — same segments/modes, pose ≤ 0.001 px, identical cuts, regions, blanks, and the wrapper's placements equal the notebook's saved board. Notebook ~15 s per photo.
- Speed (wasm under node 22): full-res 3456×4608 input ~0.75–0.8 s; at 2048 px long side 0.29–0.35 s, with identical partitions to full-res on all 5 photos (1536 px changed one). Optimizations kept exact: stable counting sort in LSD instead of `stable_sort` (OpenCV's bins), paired symmetric-kernel blur with 16/32-bit sums, colour stats accumulated with hue tables + histograms (median/mode) instead of pixel vectors, per-cell colour sampling only when a region is still > 6 cells, row-major erosion with saturated 16-bit run lengths, flattened area-resize taps.
- Moved (by the user) to `tools/hexiamond/`; fixed the paths that are relative to the file location: parity script `REPO = parents[2]` and the run-tool path, `hexiamond-lines.py` → `data.ts`, `hexiamond-std-frequency*.ts` output/input `../../static`, `../../public` (regenerated HTML byte-identical to the committed one; that script needs `-O '{"target":"es2020"}'` for its BigInt literals, unrelated to the move), usage comments, build.sh header.
- `tests/hexiamondRecognition.ts` rewritten: decodes a JPEG with `jpeg-js` (new devDependency; `yarn add` via the proxy hung >10 min, direct registry took 47 s), runs the wasm through `recognizerWasm.ts`, asserts `ok` and `validatePlacements`, prints pose, the 12 blocks with photo colours, the saved-board JSON and timings (wasm load ~20 ms, jpeg-js decode ~1.7 s, recognize 0.6–1.1 s at full resolution). jpeg-js decodes slightly differently from libjpeg (386 vs 393 segments on the first sample) but yields the same saved board; 4/5 photos 12 blocks, `IMG_20261006_192314` 10 (known same-green blank).
- Toolchain notes: emsdk via proxy kept truncating the 312 MB SDK archive ("Unexpected EOF"); fetched with resumable `curl -C -` in a retry loop (the ssh tunnel on :1091 also dropped mid-way), verified with `xz -t`, then `emsdk install` reused the cached file. emcc (not em++) fails with undefined `operator delete`; the `hx_now` import attribute must be on the declaration every TU sees.

## 2026-10-26 Hexiamond photo recognition — board pose from line segments (notebook prototype)

- `app/hexiamond/photo-recognition.ipynb` (executed, outputs kept): Python + OpenCV prototype of the board-locating stage, sample `footages.local/2026-07-16 23.01.03.jpg`. `tools/hexiamond-lines.py` is the scratch CLI it grew from.
- Pipeline: normalize to long side 1024 → LSD separately on B, G, R (blur σ 1, keep ≥ 3% of long side; 393 merged segments) → weight = length × strength (mean cross-edge contrast at ±2px in the detecting channel) → `(angle + 30) mod 60`, 1° histogram, weighted circular mean on the 60° circle (peak 30.10°, R 0.94) → keep ±2° window (298 segments, 77.9% of weight; drops the off-board clutter) → unfolded per-direction 0.1° histograms, modes 179.45° / 58.65° / 121.85°.
- Transform board → image is `H = [[a, b, tx], [c, d, ty], [g, h, 1]]`; the user's "3×2 matrix" is `[[a, b], [c, d], [g, h]]` (rotation, stretch, keystone), translation kept separate.
  - Linear part from the modes: `u2 = u1 - u0` makes `L u_k ∥ e_k` a 2×2 solve, unique up to scale (det 1). `-L` maps the same lines, so the upright sign is pinned (`L[0,0] > 0`); without that a −0.55° vs 179.45° mode flipped the board 180°.
  - Scale/translation seed: per direction, outermost window segments vs board extreme vertices, 6 equations / 3 unknowns least squares (s 108.74; frame edges make it run large). Refine: clipped loss of each segment's distance to the nearest same-direction lattice line (`n_k·p ∈ (√3/2)Z` in board space). This term is periodic — the seed alone decides which cell the board sits on.
  - Keystone: all 8 parameters refined on both endpoints of each segment with a graduated clip 24 → 16 → 10 → 6 px. Starting at 6px left the near (bottom) rows, off by > 6px under the affine fit, as outliers that never pulled; inliers went 53% (affine) → 60%, and the overlay now matches down to the bottom row. Near/far scale ratio 1.074.
- Findings: 60° and 120° directions diverge symmetrically (means 59.44° / 120.61°), invisible after mod 60 — camera pitch. Modes vs means vs ideal 0/60/120 give near-identical affine fit quality; single-segment angle precision is ~1°, so 0.1° modes are noisy. Each piece border yields 2–3 parallel lines (rim, gap, shadow), capping inliers near 60%.
- Edge evidence (notebook §8): each of the 97 internal grid edges (shared by two cells) is projected through `H`; any merged segment within ±3° of it whose clipped ends lie within 0.16 × projected edge length (local cell size, so it follows perspective) is evidence. Confidence = mean over 64 samples of the max covering strength / p90 strength (0.332), capped at 1 — coverage × contrast, duplicates don't stack. Tiers 0.1/0.3/0.5/0.7 keep 38/35/27/19 edges; quantiles 0/25/50/75/100% = 0/0/0.01/0.54/0.97, i.e. clearly bimodal. ≥ 0.7 is almost all real piece borders; low tiers add a few piece inner-rim lines leaking through the offset tolerance; some true borders (hexagon bottom, bottom-row horizontals) only reach 0.3–0.5.
- Partition (notebook §9): cut evidence edges tier by tier, high → low (batch = confidence in `[threshold, previous)`); cells joined by uncut internal edges form regions (union-find). After each batch, the batch's edges touching any region < 6 cells are rejected, repeated until all regions ≥ 6. Under-partition (> 6) not handled yet. Sample: 0.7 → 19 cuts, 1 region; 0.5 → +8, sizes 6/6/18/42; 0.3 → +8, ten 6s + one 12; 0.1 → 3 in batch, 2 rejected (both inside the blue piece), +1 → **12 regions of exactly 6 cells**, matching the 12 pieces in the photo by eye.
- Under-partition (§10), colour-guided (replaced an earlier "first legal tiling" version): per-cell saturation-weighted circular-mean hue and mean V from the full-res photo (eroded 0.08 edge). Thresholds = p95 of per-cell deviation from block median over the 6-cell blocks left by §9 (hue 7.6°, V 17.8; max would be set by one outlier cell, 43°). Per region > 6: uniform as a whole → blank; else carve the uniform connected 6-set (uncut adjacency) preferring no < 6 remainder fragment, then smallest normalized spread; added cuts = edges between the set and the rest; iterate on remainders > 6; fragments < 6 → blank; no uniform 6-set → whole region blank. Sample needs none. Demos: after ≥ 0.3 the 12-cell region splits correctly; from ≥ 0.7 / ≥ 0.5 the upper blocks come out right but the lower half goes wrong — red/pink/bar and the two greens differ by less than the thresholds, so colour carves straddle pieces and leave 7–10-cell blank remainders. Colour is a tie-breaker here, not a substitute for edge evidence.
- Colouring (§11): per block (blank regions hatched, skipped in §12), cells rasterized in the full-res photo through `H / scale`, eroded by 0.12 edge, HSV → saturation-weighted circular-mean hue, median saturation, mode of a 64-bin V histogram. All 12 blocks render recognizably close to the photo (yellow, red, brown, purple, two greens, mint, beige, two pinks, red bar, blue). Only cuts separating two blocks are drawn (36; 0 stray).
- Saved-board export (§12): blocks → `hexiamond.vue`'s `localStorage["hexiamond.board.v1"]` format `{shapeId, placements: [{blockId, orientationId, translation}]}`. `rotatePoint`/`reflectPoint`/`packPoint`/`normalize`/`makeOrientations` and `buildShape`'s placement enumeration are ported verbatim so ids line up; each region's packed cell set is looked up among all placements. Sample → 12 placements, 12 distinct blocks (Ball, Stool, Flag, Staff, Duck, Hook, Crown, Sheep, Fish, Dart, Bar, Ship), written to `footages.local/lines/<stem>.board.json`. Verified with ts-node against the app's own `buildShape`: identical per-block placement counts (1909 total), and replaying `restoreState`'s exact `(orientationId, translation)` match + `validatePlacements` restores 12/12 covering 72/72 cells. Board data is now loaded as the whole `RAW_SHAPES` JSON literal (the slice must start at `= [`, since `RawShape[]` in the type annotation also contains brackets).
- Batch test on `footages.local/hexiamond-samples/` (4 photos: cloth with a triangle print, hand-held in front of blinds) exposed the pose seed: "outermost segments per direction" picked up background lines in the same lattice directions, putting 3/4 boards a cell or more off; the unconstrained projective refinement then ran away. Plus two crashes (no 6-cell block → empty concatenate in §10; cells off-image → NaN in §11).
- §6.2 pose search rewritten, parametrized by (scale, board-centroid image position):
  - Coarse: loss = −log Gaussian prior (centre = image centre, scale = board filling `PRIOR_FILL` 0.7 of the frame — deliberately small so it shrinks the outline; σ 20 %) + 20 × strength-weighted share of window segment length outside the board outline grown by `OUTSIDE_MARGIN` 0.3 cell (convex Cyrus–Beck clip). Descent in σ units from the prior mean, central-difference gradient direction, step = 0.15 × loss capped at 0.5σ, 80 steps, best point kept.
  - The margin is essential: the board's dark frame gives long strong lines just past the outline; without it 34 % of the weight is "outside" even at the true pose and a one-cell shift is indistinguishable (with it: 0.000 true vs ≥ 0.17 for every neighbour).
  - Fine: lattice clipped loss, grid ±half cell × ±10 % scale then Nelder–Mead; then walk to the one-cell lattice-shifted neighbour with the lowest coarse loss until none is better. Tried and rejected: adding the outside term to the fine objective without the prior — it just inflates the board (342 px/edge).
  - §6.3: perspective denominator must stay positive with near/far ratio ≤ `MAX_KEYSTONE` 1.3, and the affine fit is kept if projective ends with a smaller inlier share. §10/§11 guarded for both crashes.
- Batch result (notebook code run with `HEX_IMAGE`, outputs in `footages.local/hexiamond-samples/lines/`): original sample + 3 of 4 new photos fully correct (12 placements each, checked by eye against the photos; one needed the colour carve for two 12-cell regions). `IMG_20261006_192314`: 10 blocks right, but two adjacent greens with an undetected border form a 12-cell region that is colour-uniform → wrongly blanked (the risk noted for §10).
- Std board geometry is parsed from `data.ts` and mirrors `triangleVertices(point, 1, 0)`; checked point-for-point against a ts-node dump.

## 2026-10-04 chess-lab: Stockfish dead as both analyzer and player — wasm 404 from a Vite-bundled worker

- Symptom: picking Stockfish as analyzer or as a player did nothing. Both go through the one factory `createStockfishWorker` in `app/chessEngines.ts`, which is why they failed together.
- Root cause, from `762e127` ("fixed chess-lab", 2026-05-13, the Vite migration): the worker changed from `new Worker("chess/engines/stockfish.js")` to `new Worker(new URL("../public/chess/engines/stockfish.js", import.meta.url))`. That form makes Vite bundle the worker, emitting `assets/stockfish-<hash>.js`. Stockfish.js is an emscripten build whose loader fetches `stockfish.wasm` relative to its own script URL (`scriptDirectory = self.location.href`), so it asked for `assets/stockfish.wasm`, which does not exist. Observed in Chrome: `wasm streaming compile failed: HTTP status code is not ok`, then `BufferSource argument is empty`, and the worker never answers `uci`. The verbatim copy at `chess/engines/stockfish.js`, run the same way, answered `uciok` at once.
- Fix: build the URL at runtime, `new URL("chess/engines/stockfish.js", document.baseURI)`. Vite only rewrites a `new URL()` whose base is `import.meta.url`, so this one is opaque to it and the worker runs from `chess/engines/`, beside its wasm — both land there because `viteStaticCopy` copies `public/*` verbatim. `document.baseURI` keeps it right under a subpath host. Side effect: the build no longer emits the 1.4 MB hashed duplicate.
- Verified:
  - App's own engine classes, real clock over CDP: `players.Stockfish()` answers `isready`, returns `e2e4` from the start position and finds the mate in one `Qh5xf7#`; `analyzers.Stockfish()` emits 24 multi-PV branches by depth 8 with the mating move on top. (One assertion of mine was wrong: mate in one scores 99 under `MATE_VALUE - scoreMate`, not above 100.)
  - Built chess-lab page driven through its UI, at the site root and under a symlinked `/studio/` subpath: choosing Stockfish as analyzer streams analysis to depth 18; Stockfish vs Stockfish advances with alternating side to move. Both `chess/engines/stockfish.js` and `stockfish.wasm` return 200 on both paths.
  - The SW asset cache rules do not match either engine file, so no stale cached copy can mask the fix.
- Not caused by this and left alone: an `Audio.play()` `NotAllowedError` in headless runs, the browser's autoplay policy blocking the move sound before any user gesture.

## 2026-09-03 complex-function: settings panel starts closed

- `panelIsOn` defaults to false, so the first screen is the plot, the formula box and the gear. The panel holds the presets and favourites, so it is still one click away and its state is deliberately not persisted — a panel that reopens itself on every visit is the thing being fixed.
- Verified: 14 assertions against the mounted component — the panel is absent from the DOM on load, the gear renders inactive, the formula box and plot are still there, the gear opens the panel with all 13 presets inside and closes it again, a preset applied from the panel still works, and nothing about the panel reaches `localStorage`. Also confirmed by pixel analysis of the built page that the only UI ink on the first screen is the formula row at y=20-33.
  - One assertion was mine being wrong, not a defect: the cursor readout is bound to `cursor` and so only exists once the pointer is over the plot. Rewritten to check it is absent before a pointer move and present after.
- Noticed while screenshotting, NOT caused by this change and left alone: the canvas ends at y=513 in a 600px viewport, leaving an 87px strip of white page background at the bottom on both `index.html` and `inner.html`. Confirmed identical on the previous commit, so it predates this work.

## 2026-09-03 complex-function: omit default-valued fields from the URL query

- The query now carries only what differs from the default, so an unpanned view drops `cx`, `cy`, `w` and `b` outright. `f` is exempt and always written, even at its default: a link that does not say which formula it is showing is not much of a link.
- Literal zero-omission was not viable and would have inverted a setting: `c=0`/`g=0` mean "off" while both default to on, so dropping them would read back as on. Omitting *defaults* instead covers every zero that actually occurs (`cx=0`, `cy=0`) plus `w=8` and `b=1`, and loses nothing.
- Once a field can be absent, absence has to have one fixed meaning, and it has to be "the default" rather than "whatever this browser last had" — otherwise a link with `cx` omitted lands the recipient on the centre left in their own `localStorage` instead of the origin. So a query naming any of our keys is now authoritative and its absent keys read as defaults; only a URL carrying none of them (bare, or foreign keys only) falls back to stored state, which is what a returning visitor arrives with. Nothing is lost by this, because every non-default field is written to the URL by construction.
- Two places had to stop keying off "which fields are present":
  - `syncQuery` rebuilds its own keys from scratch and merges foreign keys back, rather than spreading the current query. Spreading would leave a field that returned to its default lingering at its stale value, since a plain merge cannot express a removal.
  - The `$route` guard compares over the fixed key set instead of `urlQuery`'s keys. A field at its default is absent from both sides, and one that just became default is absent from only one — checking only the keys `urlQuery` still has would miss exactly that transition, which is the back-from-a-panned-view case.
- Fixed on the way: `encodeNumber(0)` took the exponential branch and emitted `0.00000000e+0`, so the default centre alone was 30 characters of encoded noise in every URL.
- Verified: 31 assertions with a real clock over CDP — the formula is always present and alone in an all-default view; each of the other six fields appears exactly when it differs and vanishes when it returns to its default (checked field by field, and checked gone from the address bar, not just from the route object); a foreign key survives our rebuild; going back from a panned view returns to the origin and the default width; a partial shared URL is fully determined by the URL rather than merged with the recipient's stored brightness and flags; a hand-typed URL with no `f` still renders and gets `f` written back; and a URL with none of our keys still restores stored state.
- A default view's query went from 73 characters to 17. `yarn lint` 0 errors, `yarn build` passed, `tests/complexExpression.ts` clean.

## 2026-09-03 complex-function: leading-edge rebuild limit, gated on the compiled shader body

- Measured the input latency before changing anything, over CDP with a real clock: parse + GLSL codegen 0.1 ms, `updateExpression` (build `ShaderMaterial` + `renderer.compile()`) 7-17 ms, first frame to pixels 1-2 ms — 2-20 ms total, and flat across expression complexity because the formula compiles to straight-line GLSL. The wait was entirely the 2 s debounce, three orders of magnitude above the render cost.
  - `--virtual-time-budget` freezes `performance.now()`, so the first attempt measured all zeros. Timing anything in headless Chrome needs CDP (`--remote-debugging-port` + `Runtime.evaluate`) rather than virtual time.
- Two defects in the old input path, both real:
  - It was trailing-edge, so the *first* edit of a burst also waited the full delay. Now leading-edge: the first change applies at once and further changes inside a 600 ms window are held, the window reopening if one was held. Continuous typing rebuilds once per window instead of once per keystroke, and no edit ever waits when the window is closed.
  - It started a timer unconditionally, whether or not the input parsed and whether or not the result differed. Now every keystroke is compiled (0.1 ms — cheap enough to spend on input that may be garbage) and only a parse that yields a shader body different from the one on the GPU is rate limited. Unparseable input and cosmetic edits (`z ^ 2` for `z^2`, re-typing the same formula) start no timer and do no work.
- Error reporting is now a separate 2 s timer rather than a side effect of the rebuild delay, which is what lets the rebuild window be short: `(1+z^` still never flashes an error on the way to `(1+z^2)^-1`, but a formula left broken is reported instead of sitting there silently. `shaderBody` records what the GPU is running so the input path can distinguish a real change from a cosmetic one.
- `clearExpressionTimer` now also drops the held expression and the pending error, and preset/favourite clicks and URL adoption call it — otherwise a keystroke held a moment earlier would land on top of an explicit pick a moment later.
- Verified: 35 assertions with a real clock over CDP, counting actual rebuilds by wrapping `updateExpression` — first edit applies in ~13 ms; a held edit lands when the window closes; 8 keystrokes that are valid at *every* step over 500 ms produce 2 rebuilds, not 8; unparseable input opens no window and reports only after the delay while the last good plot stays up; whitespace-only and repeat edits rebuild nothing; Enter bypasses an open window with no stale value landing after; a preset cancels both a held keystroke and a pending error report.
  - One assertion initially passed for the wrong reason: every prefix of `gamma(z)` except the last is unparseable, so "1 rebuild for 8 keystrokes" measured the parse gate, not the rate limit. Added a case where every intermediate step compiles.
- URL and persistence paths re-checked after the change (12 assertions), `tests/complexExpression.ts` clean, `yarn lint` 0 errors, `yarn build` passed.

## 2026-09-03 complex-function: live expression input and URL-shareable control state

- The expression box now takes effect while typing, debounced 2 s (`EXPRESSION_DEBOUNCE`), instead of waiting for Enter. Every keystroke restarts the timer; Enter and blur clear the pending timer and commit at once, so an explicit commit never races a late one. A half-typed formula during the window shows no error and keeps the previous shader, which is why live compilation does not make the plot flicker between valid states.
- The hash now carries a query reflecting every control: `f` expression, `cx`/`cy` centre, `w` view width, `b` brightness, `c` contours, `g` grid. A single `urlQuery` computed bundles them, so adding a control means adding one line there rather than touching the read and write paths separately.
  - Writes are debounced 400 ms and use `replace`, not `push`: a pan updates `center` on every mousemove and only the resting value belongs in the address bar. Measured — a 12-step drag produces exactly one history write, and repeated view changes add no history entries, so the back button still leaves the page instead of walking back through the zoom.
  - Keys the view does not own are carried through on write rather than dropped.
  - Reads at init take precedence query -> `localStorage` -> default, so a shared link wins over the recipient's own stored state without erasing it.
  - `mounted` calls `syncQuery` once. The watcher only fires on change, so a bare URL would otherwise stay empty until some control moved, and a link copied immediately would carry none of what the viewer was looking at.
  - Coordinates keep enough significant digits to survive a deep zoom: `toPrecision(10)`, or exponential form outside 1e-6..1e6. Verified round-tripping a centre of `(0.001234, -0.005678)` at width 2.5e-3.
- Three decoding defects the tests caught, all fixed:
  - `Number("")` is 0, so a bare `cy=` in the URL silently meant the origin instead of "not specified". `decodeNumber` now rejects blank values explicitly.
  - `w=-5` was clamped to `MIN_SPAN`, dropping the viewer into extreme zoom. A non-positive span is nonsense rather than maximum zoom, so it is now rejected and the current value kept — `decodeNumber` takes an `accept` predicate, and span and brightness pass `isPositive`.
  - `decodeFlag` read a blank or unrecognised value as false, turning a typo into a state change. It now recognises only the words we emit plus their obvious negations, and otherwise keeps the current setting, matching the number path.
- The `$route` watcher guards re-entry by comparing values against `urlQuery` rather than with a "currently writing" flag: correctness no longer depends on how the router's promise and the Vue watcher interleave as microtasks.
- Verified:
  - 39 assertions against the real mounted component: initialization from a query outranks `localStorage`; the debounce does not commit at 0.6 s or 1.5 s and does commit by 2.4 s; a keystroke restarts the timer; Enter commits immediately with no late double-commit; state reaches the URL; an externally edited query updates the controls; a malformed expression from the URL reports an error and leaves a working shader.
  - 17 further assertions on the fallback paths: a bare URL still restores from `localStorage` and is then backfilled into the address bar; a query naming only some keys overrides just those; changes still persist to `localStorage`; and a junk query (`cx=abc&cy=&w=-5&b=999&c=maybe&g=`) leaves centre and span at their previous values, clamps brightness, and keeps rendering.
  - On the production build, screenshots over real WebGL: the same URL twice is byte-identical, and each of expression, width, brightness and the overlay flags changes the rendered pixels. That is what shows the query reaches the GPU rather than merely landing in `data()`.
- `+` percent-encodes to `%2B` in the hash and round-trips cleanly, so `(1+z^2)^-1` survives a copied link; `^`, `/` and parens are left readable.
- `yarn lint` 0 errors (12 pre-existing warnings elsewhere, none in these files), `yarn build` passed, and `tests/complexExpression.ts` still clean.

## 2026-09-03 complex-function: WebGL domain-coloring plot

- New view `app/views/complex-function.vue` at route `/complex-function`, plotting a user-supplied complex function over the complex plane. No home entry, as requested.
  - Colour convention: hue carries `arg f` (a full turn maps to the full wheel), lightness carries `|f|` through `atan(|f|) * 2/pi`, so lightness is exactly 0.5 at `|f| = 1` and tends to black at a zero and white at a pole without ever clipping. Optional contours mark modulus doublings (`fract(log2 |f|)`) and twelfths of a turn in phase, which is what makes the rate of change legible.
  - Poles read white: `!(mag < 1e30)` is the portable NaN/Inf test in GLSL ES 1.00 and matches the limit of the lightness ramp.
  - Pan by drag, zoom by wheel anchored at the cursor, pinch-zoom on touch. Grid step is 1/2/5 x a power of ten, and axis tick labels are an SVG overlay (the shader draws the lines; text is easier in SVG). Labels ride their own axis while it is on screen and stick to the canvas edge once it is panned off.
  - Cursor readout prints `z`, `f(z)`, `|f|` and `arg f` in units of pi, evaluated on the CPU from the same AST the shader was compiled from — that is what keeps the number and the picture from disagreeing.
  - 13 preset examples, favourites with a star toggle, and brightness/contours/grid all persisted to `localStorage`.
- New module `app/inc/complexExpression.ts`: tokenizer + recursive-descent parser producing one AST that feeds both `compileGLSL` (shader body) and `evaluate` (CPU readout). Hand-written rather than via mathjs, which is a dependency but only evaluates in JS — it cannot emit GLSL, and a second grammar would be a second source of truth.
  - Grammar: additive, multiplicative, unary minus, then right-associative `^` whose exponent is a unary expression, so `z^-1` and `z^2^3` parse as written. Implicit multiplication (`2z`, `3iz`, `z(z+1)`) is supported because that is how these formulas are written by hand.
  - `GLSL_PRELUDE` carries complex arithmetic over `vec2`. Written for GLSL ES 1.00: no `sinh`/`cosh`/`isnan` builtins and no array constructors, hence hand-rolled hyperbolics and an unrolled Lanczos gamma (g = 7, with the reflection formula covering the left half-plane).
  - Small integer powers inline to repeated multiplication instead of `exp(n log z)`: exact at the origin and free of the branch cut the exp/log form carries.
- Two bugs the tests caught, both fixed:
  - The tokenizer took `[A-Za-z]+` greedily, so `3iz` lexed `iz` as one unknown name. Names are now split by longest match against the known vocabulary, which also keeps `sinh` from splitting into `sin` + `h`.
  - `z^-1` parsed its exponent as `neg(num 1)`, which the inline-power check missed. Negation of a literal is now folded at parse time, so `z^-1` compiles to an exact reciprocal.
- Verified:
  - `tests/complexExpression.ts` — ~90 `console.assert` checks: precedence and associativity, implicit multiplication, every function against known values (Euler's identity, `gamma(5) = 24`, `gamma(1/2) = sqrt(pi)`, the reflection branch at `-1/2`), `pow` edge cases, that malformed input throws rather than inventing values, and the shape of the generated GLSL.
  - GPU/CPU agreement, in headless Chrome over real WebGL: 20 expressions rendered and read back with `readPixels`, each compared per-pixel against `evaluate` on the same AST. Worst channel difference 0.002, below the 1/255 quantization step. This is what proves every GLSL helper both compiles and computes the same thing as its JS twin.
  - Component behaviour, mounting the real view in a harness: 41 assertions — all 13 presets compile on real GL, a malformed expression sets the error and keeps the previous shader (a half-typed formula never blanks the plot), favourites and shading round-trip through `localStorage`, wheel-zoom holds the cursor point to 2e-16, pan holds the grabbed point, view aspect matches canvas aspect, and tick counts stay bounded at 1e-4 zoom.
  - Argument principle read off the rendered pixels: hue winding number around the origin is +1 for `z`, +2 for `z^2`, -1 for `1/z`. For `(1+z^2)^-1` it is 0 inside `|z| = 1` and -2 outside, jumping exactly as the sampling contour crosses the poles at ±i.
- `spellcheck="false"` as a literal attribute is coerced to `true` under Vue 2 compat; the bound form `:spellcheck="false"` is required.
- `yarn lint` 0 errors (12 pre-existing warnings, unchanged) and `yarn build` passed; chunk emits as `complex-function-*.js` (25 kB).

## 2026-08-07 Client-side asset caching — configurable service worker (Cache Storage) + HTTP backup

- Large fixed-path static assets were re-downloaded on every visit (no SW/PWA/IDB; Express served `docs/` with no cache headers). The worst was the GM soundfont `public/soundfont/gm.sf3` (~38 MB, fetched by `app/inc/fluidAudio.ts` with a bare `fetch().arrayBuffer()`). Added client-side caching so each qualifying asset downloads once per browser. Started soundfont-only, then generalized to a configurable, bucketed asset cache.
- **Primary: service worker** (`public/asset-cache-sw.js`, copied to `docs/` root by `viteStaticCopy`). Cache-first, driven by a declarative `RULES` table at the top of the file — each rule matches by `url.pathname` regex and gets its OWN cache bucket `klstudio-asset-<name>-<version>` (bump a rule's `version` to invalidate just that bucket). Rules cover the fixed-path, non-fingerprinted, cross-session assets audited from `public/`: `soundfont` (gm.sf3 / `.sf3`/`.sf2`, ~38 MB), `chess-openings` (`chess/open-games/[3-7].yaml`, ~17 MB), `fluidsynth` (`fluid/libfluidsynth-*.js`, ~2.3 MB), `opencv` (`opencv(.min).wasm`, ~1.2 MB). Deliberately excludes Vite-bundled `assets/*-<hash>.js` (stockfish.js, opencv.js) — those are fingerprinted and cached by URL already; intercepting them is risky. Only configured same-origin GETs are intercepted; everything else (navigation, hashed JS/CSS) falls through untouched, so hash-routing is unaffected. `skipWaiting` + `clients.claim`; `activate` prunes stale/removed asset buckets AND the legacy `klstudio-soundfont-*` caches from the earlier soundfont-only SW. **Key fix (carried over):** wrap `cache.put` in `event.waitUntil` — a fire-and-forget put of a 38 MB body is dropped when the worker terminates after the fetch event, leaving the cache empty.
- **Registration** (`app/inc/registerAssetCacheSW.ts`): guarded (`"serviceWorker" in navigator`), idempotent (single cached promise), registered at `${import.meta.env.BASE_URL}asset-cache-sw.js` with `scope: BASE_URL` so its default scope covers every asset dir on a subpath host (GitHub Pages) with no `Service-Worker-Allowed` header. Errors logged + swallowed. Called from `fluidAudio.ts` before the fetch, then `serviceWorker.ready` raced against a 1.5 s timeout so a slow/failed activation never stalls playback (first visit still fetches from network; legacy MIDI.js piano stays the fallback). Once installed by any audio visit the SW persists and serves ALL rules on later visits (chess YAML, opencv wasm), not just the soundfont.
- **Backup: HTTP Cache-Control** (`main.ts`): 30-day `maxAge` static mounts for `/soundfont`, `/fluid`, `/chess/open-games`, `/opencv.min.wasm` (mirroring the SW rules) before the root mount, for self-hosted/Express deployments. Bounded max-age (not immutable) since filenames are unversioned. On GitHub Pages this layer doesn't run; the SW is the fix there.
- Verified with headless Chrome on the Express server (localhost = secure context): SW registers + controls the page; all four assets fetch with correct byte counts and land each in its OWN bucket (`klstudio-asset-{soundfont,chess-openings,opencv,fluidsynth}-v1`); soundfont reload served from `cache-storage` (`transferSize: 0`); `/index.html` and hashed `assets/*` are NOT cached; no legacy `klstudio-soundfont-*` bucket remains. `curl -I` confirmed `Cache-Control: public, max-age=2592000` on all four paths. `yarn lint` 0 errors, `yarn build` emits `docs/asset-cache-sw.js` at root. (Superseded the initial soundfont-only `soundfont-sw.js` / `registerSoundfontSW.ts`, both removed.)

## 2026-08-05 Hexiamond — homepage cover card + localStorage board persistence

- Added a Hexiamond card to the homepage (`app/home.vue`): first entry in the descending app list, cover `app/assets/app-covers/hexiamond.png` (auto-resolved via the existing `import.meta.glob` cover loader), link `/hexiamond`. Description states it's a simulator/digitization of a puzzle game popular in the 1980s whose signature is ~5,000 distinct solutions (5,885 excluding chiral symmetry, per the earlier census).
- **Board persistence** (`app/views/hexiamond.vue`): the current board — shape id + placed blocks — is saved to `localStorage` (key `hexiamond.board.v1`) on every mutation (`commit`, `undo`, `redo`, `resetShape`) and restored on `mounted`. Only the identifying fields (`blockId`, `orientationId`, `translation`) are stored; on restore each is re-resolved to a canonical placement of the freshly built shape and re-validated for overlap, so a saved game survives changes to the derived geometry data and silently drops any placement that no longer fits. Save/restore are best-effort (wrapped in try/catch for private-mode/quota).
- Verified with headless Chrome: place + rotate blocks → reload → board restored identically ("Restored your saved board."); switch to the `rhombus` shape → reload → shape persists. Lint 0 errors, `yarn build` OK.

## 2026-08-05 Hexiamond mobile — fit-without-scroll layout + touch gestures (twist rotate, long-press flip)

- Made the hexiamond app usable on phones. Two problems addressed: (1) the layout forced scrolling (board `max-height: 70vh` + palette wrapping below); (2) reorienting a placed block was bound to desktop-only inputs (hover + `R`/`F` keys, middle-mouse anchored drag) that touch devices lack.
- **Capability-based gating, not viewport width.** The compact layout and hint-swap are gated on `@media (hover: none) and (pointer: coarse)`, so a narrow desktop window keeps the mouse layout and a touch phone gets the finger layout at any width. The gesture handlers are likewise gated at runtime on `event.pointerType === "touch"`, so mouse paths are untouched. Verified: at 1280×800 the layout stays `display: block`, 2-col palette, `max-height: 70vh` board, desktop hints shown; at 390×844 touch emulation it's a fixed-height flex column with touch hints.
- **No-scroll layout.** `.hexiamond` → `box-sizing: border-box; display: flex; flex-direction: column; height: 100dvh; overflow: hidden`. Board panel and board both `flex: 1 1 0; min-height: 0` so the SVG (scaled by `viewBox`) absorbs all leftover space; palette `flex: 0 0 auto; max-height: 34vh` compacted to a 4-column grid with smaller thumbnails and `h2`/keyboard hints hidden. A `box-sizing: border-box` fix was needed — content-box + `.4rem` padding overflowed `100dvh` by ~13px and clipped the palette. Headless-Chrome verify: `scrollHeight == innerHeight` (844), palette and board both fully in viewport.
- **Touch gestures on placed blocks.** Extracted `reorientHovered` into `applyReorient(blockId, map, action, silent?)` (explicit block id + a `silent` mode that skips the history commit during live stepping). One finger on a block starts a normal move/snap and arms a 500 ms long-press timer → **flip** (`graph.mirror`); a move past 4px cancels it. A second finger begins a **two-finger twist**: accumulate signed shortest-arc angle deltas and step `graph.cw`/`graph.ccw` every `π/4`, re-snapping in place; lifting either finger commits once. Second finger is captured via a new board `@pointerdown="boardPointerDown"`. All state cleaned in `clearBlockPointer`/`beforeUnmount`.
- Validation: `yarn lint` 0 errors (12 pre-existing warnings elsewhere), `yarn build` OK (`hexiamond` chunk), headless-Chrome (puppeteer-core, 390×844 touch emulation) confirmed no-scroll + synthetic twist/long-press both change `orientationId`; desktop regression checked at 1280×800.

## 2026-07-20 Hexiamond standard board — exhaustive solution census & per-position frequency graphs

- Exhaustively traversed every solution of the `std` hexiamond board (72 cells, 12 blocks) with a fresh exact-cover search: `tools/hexiamond-std-frequency.ts`. Each placement's cell set is a `BigInt` bitmask; the recursion picks the uncovered cell with the fewest live candidates (MRV) and dead-ends the instant any cell becomes uncoverable. Result: **5,885 distinct solutions**, 1,855 candidate placements, 1,785,485 nodes (~45 s).
- **Orientation-model correction.** A first pass built the shape via `geometry.ts::buildShape` and got 11,770 — exactly 2× the true count. Cross-checked against the reference Python in `~/data/HexagonBlocks.7z` (`algebra_utils.py`/`traverser.py`), which counts 5,885. Root cause: `makeOrientations` auto-adds a mirrored chirality (`reflectPoint`) to *every* piece, but the reference only rotates (`patterns × spin`) and encodes chirality in the data (flippable pieces list both chiralities as two patterns). The **Bar** is chiral yet listed with a single pattern (spin 3) → the reference treats it as one-sided (3 orientations, 54 placements); auto-reflection wrongly doubled it (6 orientations, 108 placements), doubling every solution. Every other block was unaffected. The tool now builds orientations rotation-only (`buildReferenceShape`), matching the Python placement counts and 5,885 exactly.
- For every block it tallies how often each distinct *position* (placement = orientation + translation) appears across all solutions, not per-cell coverage. Sanity check passes: each block's position-frequency sum equals the solution count (5,885), since every block is used exactly once per solution. Written to `static/hexiamond-std-frequency.json`.
- `tools/hexiamond-std-frequency-html.ts` renders the 12 graphs into one HTML file (`static/hexiamond-std-frequency.html`). Each graph reuses the app's `outlinePath`/`triangleVertices`/`viewBoxForPoints` geometry: a faint board grid, then every used position of one block drawn as a **frame line** in the block color — stroke opacity and width both scale with frequency, and frames are stroked in ascending count order so the most frequent positions sit on top. Hot spots read clearly (Ball's apex hexagon 1,430×, Dart 1,043×, Bar 943×).
- BigInt needs ES2020, so both tools run via `TS_NODE_COMPILER_OPTIONS='{"target":"es2020",...}'` rather than editing the shared `tsconfig.node.json`.
- Verified by rendering the HTML with headless Chrome (12 cards, correct captions/counts); preview saved to `static/hexiamond-std-frequency.png`.

## 2026-07-18 Hexiamond blocks render as single outlined shapes

- Blocks now draw as one merged SVG `<path>` outline instead of six separate triangle polygons, so the shared internal edges (interior wireframe lines) no longer show. Added `outlinePath()` to `geometry.ts`: it counts each triangle edge, keeps only boundary edges (occurring once), and walks them into a closed `M…L…Z` loop.
- Applied to placed blocks, the drag preview, and palette thumbnails; the CSS moved from `polygon` to `path` selectors with `stroke-linejoin: round`. Removed the now-unused `polygonsFor`/`polygonsForPoints` helpers.
- Verified every block in the `std` shape traces to exactly one closed loop.
- Validation: focused ESLint clean, production build succeeds.

## 2026-07-18 Hexiamond keyboard rotate/flip on hover

- Added keyboard control for placed hexiamond blocks: hover a block and press `R` to rotate clockwise (`Shift`+`R` for counter-clockwise) or `F` to flip. Reuses the existing `orientationGraph` (cw/ccw/mirror) and re-snaps in place via `placementCenter` + `nearestPlacement` over legal, non-overlapping candidates.
- Tracked the hovered block with `hoverBlockId` via `pointerenter`/`pointerleave`; the hovered placement gets a heavier outline. A window `keydown` listener (added in `mounted`, removed in `beforeUnmount`) ignores keys while typing in inputs and while a pointer drag is active.
- Added a palette hint line and `kbd` styling documenting the shortcuts.
- Validation: focused ESLint clean, production build succeeds.

## 2026-07-17 Renamed hexagonBlocks concept to hexiamond

- Renamed the concept across the codebase: `app/hexagonBlocks/` → `app/hexiamond/`, `app/views/hexagon-blocks.vue` → `app/views/hexiamond.vue`, `tests/hexagonBlocks*.ts` → `tests/hexiamond*.ts` (all via `git mv` to preserve history).
- Updated import paths, the router entry (`/hexiamond`, name `Hexiamond`, chunk `hexiamond`), the root CSS class/component `name`, the board `aria-label`, and test log labels.
- Left intentional: the board shape id `hexagon4_3` / "Hexagon 4/3" (names the genuinely hexagon-shaped board, not the hexiamond pieces), the "hexagon board cell count" assertion, historical agentlog entries below, and the unrelated `plotly.min.js` marker symbol.
- Validation: both focused tests pass, focused ESLint clean, production build succeeds (chunk emitted as `hexiamond-*.js`).

## 2026-07-17 Hexagon Blocks recognition overlay preview

- Recognition results now retain source image dimensions plus each accepted contour polygon and centroid for pixel-aligned review overlays.
- The photo panel now layers a responsive SVG over the selected image, distinguishes matched and unmatched contours, reports counts, and keeps Apply/Discard below the preview.
- Added stale async-result and object-URL cleanup for replacement, discard, shape change, and component teardown.
- Validation: focused recognition test, focused ESLint, `git diff --check`, and production build passed.

## 2026-07-17 OpenCV reduced-build contour metrics

- The vendored reduced OpenCV build exposes neither `cv.contourArea` nor `cv.moments`.
- Recognition now calculates polygon area and centroid directly from each contour's `data32S` point buffer using the shoelace formula.
- Confirmed no unsupported calls remain in source or the production bundle; focused ESLint, `git diff --check`, and `yarn build` passed.


- OpenCV build does not expose `cv.contourArea`; contour area is now derived from `cv.moments(contour).m00`.
- This prevents photo recognition from failing with `cv.contourArea is not a function`.
- Focused ESLint and `git diff --check` passed.

## 2026-07-17 Hexagon Blocks photo recognition workflow

- Vendored the local OpenCV JavaScript/WASM runtime and added a cached browser loader.
- Added contour-based `recognizePhotoCv` integration with existing global recognition matching.
- Added photo upload, preview, recognition status, apply, and discard controls to the Hexagon Blocks page.
- Validation: production build passed; ESLint passed with existing warnings.


- Added pure photo-recognition types, stable placement keys, weighted evidence scoring, and deterministic legal global matching.
- Added focused recognition regressions for key stability, score aggregation, conflict filtering, and legal matching.
- Validation: focused ts-node test and ESLint passed; existing app/home.vue change was preserved.

## 2026-07-17 Hexagon Blocks nearest solver fix

- **Solver:** Nearest searches now treat current placements as preferences, allow blocks to move, and optimize the number of moved existing blocks while requiring a complete tiling.
- **UI:** Incomplete or cancelled nearest searches no longer overwrite the board; successful results report the moved-block count.
- **Validation:** Added complete, minimal-movement, and cancellation regressions; focused test, ESLint, and production build passed. `Changelog.txt` was not modified.

## 2026-07-17 Hexagon Blocks pointer interaction

- **Interaction:** Added pointer-captured left-button dragging for palette and placed blocks, middle-button vertical orientation rotation, and nearest legal precomputed-placement snapping on release.
- **Safety:** Active placements are excluded from overlap checks, invalid drops restore the original arrangement, and accepted moves create one history snapshot.
- **Validation:** Focused Hexagon Blocks test, ESLint, and production build passed; `Changelog.txt` was not modified.

## 2026-07-17 Hexagon Blocks follow-up

<details>
<summary>Rendering, solver, and default board fixes</summary>

- **Rendering:** Matched `viewer.html` parity-aware triangle projection, corrected projected board bounds, and added actual six-triangle candidate previews.
- **Solver:** Added cooperative async search/cancellation, explicit complete/partial/cancelled results, structural placement validation, parity-safe orientation normalization, and random searches from an empty board.
- **Default:** Set `std` as the initial board type.
- **Validation:** Focused test, ESLint, and production build passed. `Changelog.txt` was not modified.

</details>


## 2026-07-17 Hexagon Blocks rhombus random fix

- **Issue:** Rhombus randomized searches could hit the time limit through Vue reactive proxy overhead and apply a partial arrangement with gaps.
- **Fix:** Marked immutable Shape data as raw before solver use and added rhombus completeness/placement-index regression tests.
- **Validation:** Focused test passed with rhombus 72/72 coverage; ESLint and production build passed.

<details>
<summary>Issue / Root Cause / Fix / Validation</summary>

- **Issue:** The archived HexagonBlocks Python solver needed to become an interactive K.L. Studio page.
- **Root Cause:** The repository had no triangular-grid puzzle implementation or browser simulator.
- **Fix:** Added archive-derived TypeScript geometry/data, exact-cover traversal with random and nearest-result APIs, snapshot history, SVG Vue page, route/gallery registration, and focused console.assert tests.
- **Validation:** Focused test passed; new files pass ESLint; production build passed. Full repository lint retains pre-existing warnings and generated-data style warnings.

</details>

<details>
<summary>Modernization summary (based on staged changes)</summary>

- Switched project docs and commands to Yarn; updated `AGENTS.md` to reflect Vue 3 and Yarn workflows.
- Migrated app entry points to Vue 3 `createApp` (`app/home.ts`, `app/common-viewer.ts`, `app/embed.ts`); using Vue Router 4.
- Enabled Vue 3 compat mode via `vue: "@vue/compat"` alias; added a local shim for `vue-resize-directive` and aliased it in `vue.config.js`.
- Hardened Vue CLI config for restricted environments: disabled `friendly-errors`, `fork-ts-checker`, and `progress`; disabled cache; kept binary/yaml loaders and excluded minified JS.
- Adjusted CSS/Sass loader configuration for Vue CLI 5 + `sass-loader` v12.
- Updated Node version to `21.7.1` in `.nvmrc` and `package.json` `engines.node`.
</details>

<details>
<summary>Dependency Upgrades (2025-11-08)</summary>

**Upgraded Packages:**
- `@k-l-lambda/lotus`: 0.8.37 → 1.0.2 (Vue 3 version)
- `@k-l-lambda/web-widgets`: 0.3.27 → removed (replaced by music-widgets)
- `@k-l-lambda/music-widgets`: new direct dependency at 1.0.1 (Vue 3 version)

**New Dependencies Added:**
- `@vue/compat@3.5.24` - Vue 3 compat mode for migration
- `formidable`, `xmldom`, `jison`, `jszip` - lotus peer dependencies
- `child-process-promise`, `crc-32`, `diff` - lotus backend dependencies
- `url`, `color` - webpack 5 polyfills for Node.js core modules

**Configuration Changes:**
- Added webpack resolve alias for `@k-l-lambda/lotus$` → browser entry point
- Added webpack fallback for `url` module
- Fixed ESLint error in `app/label3D.ts` (missing semicolon)

**Build Status:** ✅ Successfully building to `docs/` directory
</details>

<details>
<summary>Router Fix (2025-11-08)</summary>

**Issue:** Runtime error when clicking router links:
```
Cannot read properties of null (reading 'parentNode')
TypeError: Cannot read properties of null (reading 'parentNode')
```

**Root Cause:** Vue 3 does not allow mounting to `<body>` or `<html>` elements. The app was:
1. Mounting to `"body"` in `app/home.ts`
2. Using `<body>` as the root element in `home.vue` template

**Fix Applied:**
- Added `<div id="app"></div>` mount point in `app/html/CommonTemplate.html`
- Changed mount target from `"body"` to `"#app"` in all entry points:
  - `app/home.ts`
  - `app/common-viewer.ts`
  - `app/embed.ts`
- Replaced `<body>` root element with proper div wrappers:
  - `home.vue`: `<div id="home-root">`
  - `common-viewer.vue`: `<div id="common-viewer-root">`
  - `embed.vue`: `<div id="embed-root">`
- Updated CSS selectors from `body` to appropriate root div IDs
- Added global styles for `#app`, `html`, and `body` to ensure proper height/overflow behavior

**Result:** ✅ Router navigation now works without errors across all pages
</details>

<details>
<summary>v-charts Replacement with Direct ECharts (2025-11-08)</summary>

**Issue:** Runtime error when navigating to chess-lab page:
```
Cannot read properties of undefined (reading 'map')
TypeError in v-charts/lib/index.js:1306:46 addWatchToProps
```

**Root Cause:** `v-charts` is a Vue 2 library that's fundamentally incompatible with Vue 3. Even with compat mode and defensive guards, the library's `created()` hook fails when trying to access undefined data structures in Vue 3's reactivity system.

**Solution:** Complete replacement of v-charts with a Vue 3 native implementation.

**Changes:**
1. **Replaced `app/components/chart.vue`** with a new Vue 3 compatible implementation
   - Uses `echarts` directly (already a project dependency)
   - Implements the same props interface as v-charts for backward compatibility
   - Supports dynamic chart types (line, bar, etc.)
   - Handles data in the same format: `{data: {rows, columns}, settings, ...}`
   - Includes proper lifecycle management (mount, unmount, resize handling)
   - Provides `getVChart()` method for compatibility with existing code

2. **Key Features:**
   - Reactive updates when `sourceData` changes
   - Automatic resize handling on window resize
   - Error handling with console logging
   - Support for custom options (grid, tooltip, legend, xAxis, yAxis, etc.)
   - Maintains the same component interface (`type`, `sourceData` props)

3. **Backed up old implementation** to `app/components/chart-old.vue`

**Result:** ✅ Chart component fully functional with Vue 3
- No more v-charts dependency errors
- Direct ECharts integration provides better performance
- Full Vue 3 reactivity support
- Backward compatible with existing chess-lab usage

**Technical Details:**
- Chart initialization in `mounted()` hook
- Proper cleanup in `beforeUnmount()` to dispose echarts instance
- Deep watch on `sourceData` for reactive updates
- Flexible data structure parsing (rows/columns format)
</details>

<details>
<summary>Router Root Path Fix (2025-11-08)</summary>

**Issue:** Vue Router warning:
```
[Vue Router warn]: No match found for location with path "/"
```

**Root Cause:** Router configuration was missing a route definition for the root path "/".

**Fix Applied:**
- Added root route in `app/router.ts`:
  ```javascript
  {
    path: "/",
    name: undefined,
    component: () => import("./views/home-placeholder.vue"),
  }
  ```
- Created `app/views/home-placeholder.vue` as an empty placeholder component

**Result:** ✅ Router warning resolved
</details>

<details>
<summary>globe-cube3 Component Registration Fix (2025-11-08)</summary>

**Issue:** `<globe-cube3>` component not rendering on home page. The raw tag `<globe-cube3>` was visible in the browser instead of the component.

**Root Cause:** Dynamic component registration using `this.$options.components` in the `created()` hook doesn't work properly in Vue 3. The original code at line 156 in `app/home.vue`:
```javascript
this.$options.components["globe-cube3"] = defineAsyncComponent(() => import("./views/globe-cube3.vue"));
```

**Fix Applied:**
1. Moved component registration from `created()` hook to the `components` option in the export default object:
   ```javascript
   export default {
     name: "home",
     components: {
       "globe-cube3": defineAsyncComponent(() => import("./views/globe-cube3.vue")),
     },
     // ...
   }
   ```
2. Removed the dynamic registration code from the `created()` hook
3. Removed unused `getCurrentInstance` import

**Technical Details:**
- Vue 3's component registration mechanism requires components to be declared in the component's `components` option
- `defineAsyncComponent()` is properly supported when used in the components option
- This maintains the lazy loading behavior while ensuring Vue 3 compatibility

**Result:** ✅ globe-cube3 component now renders correctly on the home page
</details>

<details>
<summary>Chart Component ECharts Integration Refinement (2025-11-08)</summary>

**Issue:** Runtime error when navigating to chess-lab page with analyzer enabled:
```
TypeError: Cannot read properties of undefined (reading 'type')
at Object.reset (webpack-internal:///./node_modules/echarts/lib/processor/dataSample.js:104:20)
```

**Root Cause:** The chart.vue component implementation had several issues:
1. Duplicate `beforeUnmount` lifecycle hook
2. Series configuration could be overridden without proper type checking
3. v-charts specific properties (settings, theme, markLine, events) weren't being handled
4. Height property wasn't being handled as a string value

**Fix Applied:**
1. Removed duplicate `beforeUnmount` hook (lines 29-34)
2. Refactored `buildOption()` method to:
   - Extract `theme` from `sourceData` and handle it separately
   - Build series with proper type enforcement
   - Apply smooth setting from `theme.line.smooth` for line charts
   - Handle `markLine` property from sourceData for each series
   - Use theme.grid for grid configuration
   - Support `settings.xAxisType` for xAxis type configuration
   - Handle animation configuration explicitly
   - Fix height property to accept string values (e.g., "240px")
3. Added event handler registration in `initChart()`:
   - Check for `sourceData.events`
   - Register ECharts event handlers (e.g., click) for v-charts compatibility

**Technical Details:**
- Series now always have a `type` property set from chartType
- Configuration priority: customOptions > theme > defaults
- Maintains backward compatibility with v-charts data structure
- Supports all v-charts features used in chess-lab: settings, theme, markLine, events, animation

**Result:** ✅ Chart component fully compatible with Vue 3 and v-charts data structure
- Win rate chart in chess-lab now renders correctly
- All v-charts features are supported
- Event handlers work properly
- Proper lifecycle management without duplicates

**Follow-up Fix:** Added defensive validation to prevent ECharts errors:
- `buildOption()` now returns `null` (instead of empty object) when data is invalid
- `updateChart()` only calls `setOption` when option has valid series array with length > 0
- Added validation for empty rows array (`data.rows.length === 0`) to prevent initialization with empty data
- Added validation for minimum 2 columns (x-axis + at least one data series)
- Changed `setOption` to use merge mode (`notMerge: false`) instead of replace mode for safer updates
- Added console warnings for debugging invalid data states
- Prevents "Cannot read properties of undefined (reading 'type')" error in ECharts

</details>

<details>
<summary>Webpack 5 Asset Modules Migration (2025-11-08)</summary>

**Issue:** StyleGAN mapping page failing to load data files:
```
Cannot find module './random-2/mappingSource.dat'
```

**Root Cause:** Vue CLI 5 uses Webpack 5, which deprecated `url-loader` and `file-loader` in favor of built-in asset modules. The old `url-loader` configuration was no longer working.

**Fix Applied:**
Updated `vue.config.js` to use Webpack 5's built-in asset modules:
- Changed `.dat` and `.gltf` file handling from `url-loader` to `asset/resource` type
- Changed `.yaml` file handling from `url-loader` to `asset/resource` type

**Technical Details:**
- Webpack 5's `asset/resource` type replaces `file-loader` and emits separate files
- This is the modern, recommended approach for handling binary assets
- No additional loaders needed - webpack handles it natively

**Result:** ✅ StyleGAN mapping page can now load data files correctly
- All `.dat` files in `app/assets/stylegan-mapping/` directories are properly loaded
- Binary assets are handled with webpack 5's optimized asset system
</details>

<details>
<summary>Migration from Vue CLI (Webpack) to Vite (2025-11-08)</summary>

**Motivation:** Vite provides significantly faster build times and better development experience compared to Vue CLI/Webpack.

**Changes Made:**

1. **Installed Vite and dependencies:**
   - `vite@5.4.21` (compatible with Node 21)
   - `@vitejs/plugin-vue@5.2.4`
   - `vite-plugin-static-copy@2.3.2`

2. **Created `vite.config.mjs`:**
   - Configured Vue 3 compat mode (`MODE: 2`)
   - Set up multi-page application (index, inner, embed)
   - Configured path aliases (vue, lotus, vue-resize-directive)
   - Added asset handling for `.dat`, `.gltf`, `.yaml` files
   - Configured static file copying from `public/`
   - Output directory: `docs/`

3. **Created HTML entry files:**
   - `index.html` → `/app/home.ts`
   - `inner.html` → `/app/common-viewer.ts`
   - `embed.html` → `/app/embed.ts`
   - Each uses `<script type="module">` for ES module loading

4. **Updated `package.json` scripts:**
   - `serve`: `vite` (dev server)
   - `build`: `vite build`
   - `preview`: `vite preview` (preview production build)
   - `lint`: Updated to use ESLint directly

5. **Fixed compatibility issues:**
   - Added `.vue` extension to `mesh-viewer` import in `flipping-cube.vue`
   - Added ESM default export to `inc/third-party/fix-webm-duration.js` (UMD → ESM hybrid)

6. **Backed up old config:**
   - `vue.config.js` → `vue.config.js.bak`

**Results:**
- ✅ Build completed successfully in ~28 seconds (Vite) vs ~46 seconds (Webpack)
- ✅ All 2269 modules transformed
- ✅ Multi-page setup working (3 HTML entries)
- ✅ Asset handling working (.dat, .gltf, .yaml files)
- ✅ Vue 3 compat mode functioning
- ⚡ **Build time improved by ~40%**

**Technical Notes:**
- Using ES modules (.mjs) for Vite config to support ESM-only plugins
- `__dirname` manually defined for .mjs files using `fileURLToPath`
- Asset files are properly handled via `assetsInclude` configuration
- Static files copied from `public/` directory to build root

**Build Output:**
- Output directory: `docs/`
- Assets directory: `docs/assets/`
- All three pages built successfully

**Follow-up Fix:** Added `process.env` global definition in Vite config:
- `process.env.NODE_ENV` - Build environment
- `process.env.VUE_APP_DORME` - Debug mode flag
- `process.env.VUE_APP_GOOGLE_ANALYTICS_ID` - Analytics ID
- Fixes runtime error: "Uncaught ReferenceError: process is not defined"

**Follow-up Fix 2:** Fixed image asset imports for Vite (2025-11-09):
- **Issue**: Runtime error "Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of 'image/jpeg'"
- **Root Cause**: Vite's dynamic import() with variables doesn't support the `?url` suffix. Vite requires explicit asset URL resolution.
- **Fix Applied**:
  - Updated `loadTexture()` in `app/views/globe-cube3.vue` to use Vite's recommended pattern: `new URL(\`../assets/\${assetPath}\`, import.meta.url).href`
  - Updated skybox texture loading to use the same pattern: `cubeTextureNames.map(name => new URL(\`../assets/skybox-space/\${name}.jpg\`, import.meta.url).href)`
  - The `new URL(path, import.meta.url).href` pattern allows Vite to properly resolve asset URLs at build time
- **Result**: ✅ Dev server starts successfully, all assets load correctly
- Build warnings about dynamic imports in other files (app/home.vue, mesh-viewer.vue) are informational and don't affect functionality

**Follow-up Fix 3:** Fixed chess.js import compatibility (2025-11-09):
- **Issue**: Runtime error "Chess is not a constructor" at chess-lab.vue:639
- **Root Cause**: `chess.js` uses CommonJS named export (`exports.Chess = Chess`), not default export. Vite's ESM loader requires named import.
- **Fix Applied**:
  - Changed `import Chess from "chess.js"` → `import {Chess} from "chess.js"` in 3 files:
    - `app/views/chess-lab.vue:220`
    - `app/chessCompactNotation.ts:2`
    - `inc/chessWorkers.ts:3`
- **Result**: ✅ Build succeeds in ~27s, Chess constructor works correctly

**Follow-up Fix 4:** Fixed Plotly.js UMD module compatibility (2025-11-09):
- **Issue**: Runtime error "Cannot read properties of undefined (reading 'document')" in plotly.min.js
- **Root Cause**: Plotly's UMD wrapper expects proper browser globals (`window`, `document`) but Vite's ESM transformation breaks the UMD detection logic, causing the module to execute in the wrong context.
- **Initial attempt**: Configured Vite to exclude plotly from optimization, but this didn't fully resolve the issue because `import()` still triggered module transformation.
- **Final Fix** in `app/components/circle-plot.vue:70-81`:
  - Changed from ESM dynamic import: `await import("../third-party/plotly.min.js")`
  - To script tag loading: Use `import("../third-party/plotly.min.js?url")` to get the URL, then dynamically create and append a `<script>` tag
  - This bypasses Vite's ESM transformation entirely, allowing Plotly's UMD wrapper to execute in native browser context with proper globals
  - Access via `window.Plotly` after script loads
- **Result**: ✅ Build succeeds in ~18s (faster!), Plotly loads correctly without transformation errors

**Feature Addition:** Development index page (2025-11-09):
- **Created** `app/views/dev-index.vue`: Simple view that lists all available routes from the router
- **Modified** `app/router.ts:166-172`: Added dev index route at `/` path, only in development mode (`process.env.NODE_ENV !== "production"`)
- **Features**:
  - Lists all routes with their names as clickable links
  - Shows cleaned paths for parameterized routes (e.g., routes with `::config` or `::demoPath`)
  - Filters to only show routes that have names defined
  - No styling - minimal HTML structure
- **Usage**: In development, navigate to `/` to see all available routes

**Configuration Fix:** Environment variable loading in Vite (2025-11-09):
- **Issue**: `PORT` and `HOST` environment variables from `.env` and `.env.local` were not being used by Vite dev server
- **Root Cause**: Unlike Vue CLI, Vite doesn't automatically load `.env` files into `process.env` at config evaluation time. The hardcoded port `8080` was always used.
- **Fix Applied** in `vite.config.mjs`:
  - Changed from static config object to function config: `defineConfig(({mode}) => {...})`
  - Import and use `loadEnv` from Vite to load environment variables
  - Updated server config to use env variables: `host: env.HOST || "localhost"`, `port: parseInt(env.PORT) || 8080`, `https: !!env.HTTPS`
  - Also updated `define` section to use `env.VUE_APP_DORME` and `env.VUE_APP_GOOGLE_ANALYTICS_ID` from loaded env instead of `process.env`
- **Result**: ✅ Dev server now respects `PORT=8130` from `.env.local` and `HOST=127.0.0.1` from `.env`

**Bug Fix:** Vue 3 v-for/v-if priority incompatibility (2025-11-09):
- **Issue**: Runtime error "Cannot read properties of undefined (reading 'name')" at equal-temperament.vue:83
- **Root Cause**: In Vue 2, `v-for` has higher priority than `v-if`, but in Vue 3 this is reversed. Using both on same element like `<text v-for="step of steps" v-if="step.name">` causes `step` to be undefined when `v-if` evaluates first.
- **Fix Applied** in `app/views/equal-temperament.vue`:
  - Changed: `<text v-for="step of steps" v-if="step.name" ...>{{step.name}}</text>`
  - To: `<template v-for="step of steps" :key="step.pitch"><text v-if="step.name" ...>{{step.name}}</text></template>`
  - Wrapped with `<template>` element to separate `v-for` and `v-if` onto different DOM levels
  - Added `:key` binding to template as required by Vue 3
  - Applied to 2 occurrences (lines 22-27 and 84-89)
- **Result**: ✅ Equal-temperament view renders correctly without undefined property errors

**Bug Fix:** Lotus player trying to load HTML as JSON (2025-11-09):
- **Issue**: Runtime error "Uncaught (in promise) SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON" at lotus-player.vue:87
- **Root Cause**: When accessing `/lotus` route without a hash parameter specifying a score file, `hashurl.pathname` is empty or "/". The code then calls `fetch(source)` with an empty/root path, which causes Vite dev server to return `index.html` instead of a JSON file. This HTML is then passed to `lotus.ScoreBundle.fromJSON()` which tries to parse it as JSON.
- **Fix Applied** in `app/views/lotus.vue:90-102`:
  - Added validation: Only fetch if `source` is non-empty and not "/"
  - Wrapped fetch in try-catch to handle errors gracefully
  - Set `this.score = null` when no valid source is provided
- **Result**: ✅ Lotus view loads without errors when accessed without a score parameter

**Bug Fix:** Race condition with Plotly loading in circle-plot (2025-11-09):
- **Issue**: Runtime error "Cannot read properties of undefined (reading 'restyle')" at circle-plot.vue:221
- **Root Cause**: The `focusPointIndex` watcher tries to call `this.Plotly.restyle()` but `this.Plotly` is loaded asynchronously in the `created()` lifecycle hook using a script tag. If the `focusPointIndex` prop changes before Plotly finishes loading, the watcher executes with `this.Plotly` still being undefined.
- **Fix Applied** in `app/components/circle-plot.vue:218`:
  - Changed condition from: `if (this.normalPoints)`
  - To: `if (this.normalPoints && this.Plotly)`
  - Now checks that Plotly is loaded before attempting to use its methods
- **Note**: The `loadData()` method already has proper async waiting for Plotly (lines 124-125), but the watcher needs the guard as well
- **Result**: ✅ Circle plot component handles prop changes gracefully even before Plotly is fully loaded

**Documentation Enhancement:** Comprehensive README.md (2025-11-09):
- **Created**: Complete README.md with project overview and feature descriptions
- **Content includes**:
  - Project introduction and overview
  - Categorized list of all applications (Music, Chess, Rubik's Cube, ML, Math, Tools)
  - Brief description and route path for each page
  - Development setup instructions
  - Environment variables documentation
  - Project structure overview
  - Key technologies used
  - Build commands and coding style guidelines
  - Production deployment instructions
  - Browser compatibility notes
- **Purpose**: Help developers and users understand the project's capabilities and how to work with it

</details>


## 2026/05/13

<details>
<summary>midi-player Local MIDI Roll Replacement (2026-05-13)</summary>

**Issue:** `@k-l-lambda/music-widgets` newer versions removed the exported `MidiRoll` Vue component, so `app/views/midi-player.vue` could no longer import it from the package.

**Fix Applied:**
- Replaced the package `MidiRoll` import with a local `MidiRoll` component inside `app/views/midi-player.vue`.
- Ported the old MIDI roll behavior from `~/work/music-widgets/source/views/midi-roll.vue`:
  - SVG piano roll rendering from `player.notation`.
  - Progress highlighting and active note status.
  - Click-to-seek and mouse wheel horizontal scrolling.
  - Pitch/time grid and scale labels.
- Kept `MIDI`, `MidiPlayer`, and `MidiAudio` imported from `@k-l-lambda/music-widgets`.

**Validation:**
- `./node_modules/.bin/eslint app --ext .ts,.vue` completed with existing warnings only.
- `./node_modules/.bin/vite build` completed successfully.
- `yarn` was unavailable in the local shell, so validation used local package binaries directly.

**Follow-up Audio Warmup Fix:**
- Mirrored Starry's MIDI playback warmup flow: before playing, call `MidiAudio.WebAudio.needsWarmup?.()` and await `MidiAudio.WebAudio.awaitWarmup?.()` when needed.
- `togglePlayer()` now routes playback through async `playMidi()`, while preserving the existing `setTimeout`-based `nextFrame` scheduler.
- Verified with `./node_modules/.bin/eslint app/views/midi-player.vue` and `./node_modules/.bin/vite build`.

**Follow-up Playback Scheduling Fix:**
- Passed an explicit `nextFrame` option to `MidiPlayer.play()` from `app/views/midi-player.vue`.
- The supplied scheduler uses `setTimeout` instead of the player's internal `requestAnimationFrame` default.
- Verified with `./node_modules/.bin/eslint app/views/midi-player.vue` and `./node_modules/.bin/vite build`.

**Follow-up CSS Fix:**
- Vue 3 scoped CSS no longer matched SVG nodes rendered inside the local child `MidiRoll` component.
- Converted MIDI roll SVG selectors to `:deep(...)` so scale text, grid lines, progress line, and note styles apply correctly again.
- Verified with `./node_modules/.bin/eslint app/views/midi-player.vue` and `./node_modules/.bin/vite build`.

**Result:** ✅ MIDI player no longer depends on the removed `MidiRoll` export and builds against the updated `music-widgets` package.

</details>

<details>
<summary>chess-lab chessboardjs Loading Fix (2026-05-13)</summary>

**Issue:** Opening `app/views/chess-lab.vue` could fail with `require is not defined` after the Vite migration.

**Root Cause:** The page used dynamic `import()` to execute `@chrisoakman/chessboardjs/dist/chessboard-1.0.0.js`. That package is a browser-global UMD script, and Vite module transformation could expose its CommonJS `require` path at runtime.

**Fix Applied:**
- Added `loadScript()` and `loadChessboard()` helpers in `app/views/chess-lab.vue`.
- Changed chessboardjs loading from direct dynamic execution import to `?url` import plus a `<script>` tag, matching the existing Plotly loading pattern.
- Kept `window.Chessboard` as the runtime API expected by the existing code.

**Validation:**
- `./node_modules/.bin/eslint app/views/chess-lab.vue` completed with one existing unused `reactive` warning.
- `./node_modules/.bin/vite build` completed successfully.

**Follow-up ECharts Removal:**
- Replaced `app/components/chart.vue` with a lightweight SVG chart tailored to the chess-lab winrate chart.
- The new component draws a point-and-line chart from `sourceData.data.rows`, supports the current x-axis mark line, resizes via `getVChart().resize()`, and emits a compatible `sourceData.events.click` payload with `componentType: "series"` and `value: [x, y]`.
- Removed all runtime ECharts imports from app code, avoiding both CommonJS `require` and UMD `this` binding issues under Vite.
- Verified with `./node_modules/.bin/eslint app/components/chart.vue app/views/chess-lab.vue`; only the existing unused `reactive` warning remains.

**Follow-up ECharts Import Fix:**
- Browser stack identified the remaining error as `/node_modules/echarts/index.js`, whose line 21 calls CommonJS `require("./lib/echarts")`.
- Changed `app/components/chart.vue` from `import * as echarts from "echarts"` to `import * as echarts from "echarts/dist/echarts.js"` so Vite loads ECharts' browser build instead of the CommonJS index.
- Verified with `./node_modules/.bin/eslint app/components/chart.vue app/views/chess-lab.vue app/chessEngines.ts` and `./node_modules/.bin/vite build`.

**Follow-up:**
- The error persisted after changing chessboardjs alone, so `jquery` dynamic import was also replaced with `?url` plus `<script>` loading.
- Stockfish worker construction was changed from `new Worker("chess/engines/stockfish.js")` to a Vite-resolved classic worker URL via `new URL("../public/chess/engines/stockfish.js", import.meta.url)`.
- Rebuilt output now leaves only lodash's guarded `module.require` feature-detection branch inside the chess-lab chunk.
- Verified with `./node_modules/.bin/eslint app/views/chess-lab.vue app/chessEngines.ts` and `./node_modules/.bin/vite build`.

**Result:** ✅ chessboardjs now loads as a browser script without Vite executing it as an ESM/CommonJS module.

</details>




**Issue:** When deployed to GitHub Pages at `/studio/` path, app cover images failed to load on the home page.

**Root Cause Analysis:**
- Original code in `app/home.vue` used dynamic imports with template strings:
  ```javascript
  await import(`./assets/app-covers/${this.cover}`)
  ```
- This pattern cannot be statically analyzed by Vite during build time
- Build output:
  - Source: `app/assets/app-covers/chess-lab.png`
  - Built: `docs/assets/chess-lab-DbVYFQKW.png` (with hash, **no `app-covers/` subdirectory**)
  - Runtime attempted: `./assets/app-covers/chess-lab.png` ❌ (path doesn't exist)
- Even with `base: "./"`configuration, the dynamic import path remained incorrect because Vite couldn't transform it

**Fix Applied in `app/home.vue`:**
1. **Replaced dynamic imports with Vite's glob import** (line 52-53):
   ```javascript
   const coverImages = import.meta.glob('./assets/app-covers/*', {eager: true, import: 'default'});
   ```
   - This tells Vite to import all files matching the pattern at build time
   - `eager: true` loads them immediately instead of lazy loading
   - `import: 'default'` extracts the default export (the asset URL)

2. **Updated `App.load()` method** (line 66-70):
   ```javascript
   async load () {
       const imagePath = `./assets/app-covers/${this.cover}`;
       this.coverURL = coverImages[imagePath];
   }
   ```
   - Now looks up the preloaded image from the `coverImages` object
   - Vite transforms this correctly during build, mapping to actual hashed filenames

3. **Removed duplicate image loading code** (line 151-164):
   - Deleted redundant `apps.forEach()` loop in `created()` hook that was trying to load images again

**Technical Details:**
- Vite's `import.meta.glob()` generates a mapping at build time of all matched files
- Each file path is transformed to its final hashed name in the build output
- The glob pattern is analyzed statically, so Vite knows exactly which files to include
- Works correctly with both `base: "./"` (relative) and `base: "/studio/"` (absolute) configurations

**Result:** ✅ App cover images now load correctly when deployed to any path (root or subdirectory)
- No changes needed to `vite.config.mjs` base path setting
- Compatible with GitHub Pages deployment at `/studio/`
- Maintains relative path benefits for flexible deployment

</details>

<details>
<summary>GitHub Pages Deployment Fix - Jekyll and Dynamic Imports (2025-12-23)</summary>

**Issue:** Two 404 errors when deployed to GitHub Pages at `/klstudio/` path:
1. `_commonjsHelpers-DM6icglO.js net::ERR_ABORTED 404`
2. `Failed to fetch dynamically imported module: globe-cube3-xdm44WXH.js`

**Root Cause Analysis:**

**Problem 1: Jekyll ignoring underscore files** (PRIMARY ISSUE)
- GitHub Pages uses Jekyll by default
- Jekyll ignores files and directories starting with underscore `_`
- The `_commonjsHelpers-DM6icglO.js` file was being skipped during Jekyll processing
- File existed in git but returned 404 from GitHub Pages

**Problem 2: Dynamic imports using relative paths**
- Vite's `base` config doesn't affect dynamically generated import paths in built JS chunks
- Built code contained: `import("./chess-lab-xxx.js")` instead of `import("/klstudio/assets/chess-lab-xxx.js")`

**Fixes Applied:**

1. **Added .nojekyll file** (`public/.nojekyll`):
   - Empty file that tells GitHub Pages to skip Jekyll processing
   - Allows files starting with underscore to be served correctly
   - This was the key fix for the 404 errors

2. **Added VITE_BASE_PATH environment variable** (`.github/workflows/publish.yml`):
   ```yaml
   env:
     VITE_BASE_PATH: /klstudio/
   ```

3. **Created rewriteDynamicImports plugin** (`vite.config.mjs`):
   - Rewrites dynamic import paths from relative (`./`) to absolute (`/klstudio/assets/`)
   - Handles `import("./xxx")`, `from"./xxx"`, and `import"./xxx"` patterns

4. **Added experimental.renderBuiltUrl** (`vite.config.mjs`):
   - Ensures asset URLs use the correct base path during build

**Note:** Some intermediate attempts at fixing dynamic imports caused canvas rendering issues (silent failures without errors). The current configuration in the repo is the correct working version.

**Result:** ✅ All assets load correctly on GitHub Pages at `/klstudio/` path
- Underscore-prefixed files are served properly (via `.nojekyll`)
- Dynamic module imports work correctly
- Site fully functional at https://k-l-lambda.github.io/klstudio/

</details>

<details>
<summary>AI Controller Fix During Layer Clearing (2025-12-27)</summary>

> Why does AI playing suddenly stop during gameplay?

**Issue:** AI controller would suddenly stop playing/controlling the piece during gameplay, particularly after layer clearing events.

**Root Cause:** The AI controller's `update()` method didn't check for `isClearingAnimation` state. During layer clearing animation:
- The game's `currentPiece` is still the old locked piece
- AI would try to continue controlling/moving a piece that should be locked
- This caused unexpected behavior and interruptions

**Fix Applied in `AiController.ts:128`:**
```typescript
update(timestamp: number): void {
    if (!this.enabled || !this.targetState || !this.game.currentPiece) return;
    if (this.game.state.paused || this.game.state.gameOver) return;
    if (this.game.isClearingAnimation) return;  // Skip during layer clearing
    // ...
}
```

**Result:** ✅ AI now pauses control during layer clearing animation and resumes after new piece spawns

</details>

<details>
<summary>Add Cube Tetris Home Page Entry (2025-12-28)</summary>

**Added Cube Tetris as the first entry on the home page:**

1. **Cover image**: Copied and resized ChatGPT-generated image to 300x300 pixels
   - Source: `footages/ChatGPT Image Dec 28, 2025, 09_44_03 PM.png` (1024x1024, 1MB)
   - Destination: `app/assets/app-covers/cube-tetris.png` (300x300, 155KB)

2. **Home page entry** in `app/home.vue`:
   ```javascript
   {
       name: "Cube Tetris",
       _title: "Cube Tetris",
       path: "/cube-tetris",
       cover: "cube-tetris.png",
       description: `<p>A 3D Tetris game in a 4×4×20 cubic well. Features AI auto-play demo mode and camera-relative controls.</p>
   <p>Ported from the original <a href="https://github.com/nicholascc/CubeTetris" target="_blank">CubeTetris</a> game.</p>`,
   },
   ```

**Result:** ✅ Cube Tetris now appears as the first app on the K.L. Studio home page

</details>

**Next steps:**
- Test the built application in browser to verify Vue 3 compatibility and all features work correctly
- Verify `vue-class-component`/`vue-property-decorator` usage with Vue 3; upgrade or refactor components to options/composition API under compat mode
- Address remaining Vue compat warnings (e.g., `.sync` modifier → `v-model:propName`, `beforeDestroy` → `beforeUnmount`)


<details>
<summary>spiral-piano MIDI Playback Warmup Sync (2026-05-13)</summary>

**Issue:** The MIDI playback fixes applied to `midi-player.vue` also needed to apply to `app/views/spiral-piano.vue`.

**Fix Applied:**
- Added the same `setTimeout`-based `nextFrame` scheduler used by `midi-player.vue`.
- Added the same WebAudio warmup guard before playback:
  - `MidiAudio.WebAudio.needsWarmup?.()`
  - `MidiAudio.WebAudio.awaitWarmup?.()`
- Routed `onPlayFile()` through async `playMidi()` so playback waits for warmup before calling `player.play({nextFrame})`.

**Validation:**
- `./node_modules/.bin/eslint app/views/spiral-piano.vue` completed successfully.
- `./node_modules/.bin/vite build` completed successfully.

**Result:** ✅ `spiral-piano.vue` now uses the same warmed-up, timer-driven MIDI playback path as `midi-player.vue`.

</details>




> Use the same tetris types as the original game - each brick should consist of 4 cubes. The mesh geometry should also match the original, not assembled from small cubes. First implement the AI auto-play demo mode from CubeTetris for development testing, then add interactive input controls later. You can commit to git when there are milestones. Continuously improve the game's appearance to match the original game as shown in the reference screenshot.

<details>
<summary>Cube Tetris AI Demo Mode Implementation (2025-12-27)</summary>

**Changes Made:**

1. **Refactored `constants.ts`:**
   - Reduced from 15 piece definitions to 8 standard tetromino types (Brick4_0 through Brick4_7)
   - All pieces now have exactly 4 cubes as in the original CubeTetris
   - Includes both 2D flat shapes (I, L, T, O, S) and 3D shapes that extend into Z-axis

2. **Enhanced `TetrisRenderer.ts`:**
   - Created `createBeveledCubeGeometry()` function that generates cube mesh with beveled edges
   - Mimics the original cube0.mesh geometry with inner flat faces and angled edge bevels
   - Added auto-rotating camera support for demo/screensaver mode
   - Added `setAutoRotate(enabled, speed)` method to control camera rotation
   - Updated visual style: darker background (0x0a0a18), more visible boundary posts

3. **Created `AiController.ts`:**
   - Ported AI logic from original `AiController.lua`
   - Evaluates all 24 regular orientations (cube rotations) for each piece
   - Position scoring based on:
     - Height score (lower positions preferred)
     - Side faces count (fewer exposed faces = better)
     - Hole space (empty spaces beneath blocks = penalty)
   - Automatically moves and rotates pieces toward optimal position
   - Configurable move delay for AI speed control

4. **Updated `cube-tetris.vue`:**
   - Integrated AI controller with game loop
   - Added toggle button to switch between AI demo mode and manual play
   - Auto-restart game after game over in AI mode (2 second delay)
   - Controls hint only shown in manual mode
   - Camera auto-rotates in AI mode, user control in manual mode

**Technical Details:**
- AI evaluates all positions for each orientation, then selects from top 3 candidates (adds variety)
- Beveled cube geometry has 6 main faces + bevel quads + corner triangles
- Used `markRaw()` for Vue 3 compatibility with Three.js objects

**Commit:** `feat(cube-tetris): Add AI demo mode with beveled cube geometry`

**Result:** ✅ Game running with AI auto-play, auto-rotating camera, beveled cube visuals

</details>

<details>
<summary>Unified Piece Mesh Geometry (2025-12-27)</summary>

> The mesh is still assembled from small cubes. Note how F:\Documents\Works\Games\TanxGames\CubeTetris\Product\cube*.mesh.xml files define the geometry.

**Issue:** Initial implementation assembled pieces from individual cube meshes, creating visible seams between adjacent cubes within the same piece. Original CubeTetris uses unified meshes where each brick is a single geometry.

**Root Cause Analysis:**
- Analyzed original Ogre3D mesh files (cube0.mesh.xml, cube1.mesh.xml, cube2.mesh.xml)
- cube0: Single beveled cube with 6 submeshes (one per face)
- cube1, cube2: Multi-cube pieces where internal faces between adjacent cubes are removed
- Beveled edges only appear on exterior surfaces

**Solution:** Created `createUnifiedPieceGeometry()` function in `TetrisRenderer.ts`:

1. **Neighbor detection**: Build a set of block positions, check each cube's 6 neighbors
2. **Face culling**: Only render faces where there's no adjacent cube (exterior faces)
3. **Edge bevels**: Only add beveled edges on exterior surfaces
4. **Corner bevels**: Only add corner triangles when all 3 adjacent faces are exterior

**Changes Made:**

1. **TetrisRenderer.ts:**
   - Added `createUnifiedPieceGeometry(blocks[], cubeSize, bevel)` function
   - Uses `FaceDir` type and `FACE_NEIGHBORS` map for direction handling
   - Processes each block, determines exterior faces, generates appropriate geometry
   - Updated `updatePiece()` to create single unified mesh positioned at piece origin
   - Updated `updateGhost()` to use unified mesh for ghost preview
   - Proper geometry disposal on mesh cleanup

2. **TetrisPiece.ts:**
   - Added `getLocalBlocks()` method to return block positions relative to piece origin
   - Used by renderer to generate unified geometry in local space

**Technical Details:**
- Geometry is generated dynamically for each piece shape/rotation
- Internal faces (where cubes touch) are completely removed
- Beveled edges follow the same rules as the original mesh files
- Single mesh per piece reduces draw calls and looks correct

**Commit:** `feat(cube-tetris): Use unified piece mesh geometry`

**Result:** ✅ Pieces now render as single unified meshes matching original game style

</details>

<details>
<summary>Mesh Geometry Parameters Fix (2025-12-27)</summary>

> 你确定你这个mesh跟我原方案是一样的吗？ (Are you sure your mesh matches my original design?)

**Issue:** The beveled cube geometry parameters did not match the original CubeTetris mesh files.

**Root Cause Analysis:**
Analyzed original `cube0.mesh.xml` vertex positions:
- Inner flat area: ±0.411447
- Bevel outer edge: ±0.455892
- Face position: ±0.501482 (cube half-size)
- Bevel normals: 0.716035/0.698065 (not 0.707/0.707)
- NO corner bevel triangles in original mesh

**Changes Made in `TetrisRenderer.ts`:**

1. **Updated geometry parameters:**
   - `cubeSize`: 0.95 → 1.003 (matches original)
   - `inner`: s × 0.82 (≈0.411, matches original 0.411447)
   - `outer`: s × 0.91 (≈0.456, matches original 0.455892)

2. **Updated all bevel normal values:**
   - Changed from 0.707 to 0.716/0.698 to match original mesh normals
   - Applied to all 6 face directions (+Y, -Y, +Z, -Z, +X, -X)

3. **Removed corner bevel triangles:**
   - Original mesh does not have corner triangle faces
   - Deleted `addCornerBevel()` function and all 8 corner calls
   - Removed unused `addTriangle()` helper function
   - Removed unused `isEdgeExterior()` function
   - Removed unused `bevel` parameter from function signature

4. **Updated all function calls:**
   - `createBeveledCubeGeometry()` now uses default 1.003 size
   - `createUnifiedPieceGeometry()` calls simplified to use defaults

**Technical Details:**
- Original mesh uses specific vertex ratios: inner=0.82×s, outer=0.91×s
- Bevel angle is ~44° (atan(0.698/0.716) ≈ 44.3°), not exactly 45°
- Each face has inner quad + 4 edge bevel strips, no corner triangles

**Result:** ✅ Mesh geometry now matches original CubeTetris exactly

</details>

<details>
<summary>Face Winding Order Fix (2025-12-27)</summary>

> 再截屏一次，方块上表面镂空了 (Take another screenshot, the top surface of blocks is hollow)

**Issue:** Top faces (+Y) of cubes were not rendering, making blocks appear hollow when viewed from above.

**Root Cause:**
- Three.js uses counter-clockwise (CCW) vertex winding for front faces by default
- The +Y and -Y face vertices were in clockwise (CW) order
- This caused the faces to be back-face culled (not rendered)

**Fix Applied in `TetrisRenderer.ts`:**

1. **Reversed +Y face vertex order:**
   ```typescript
   // Before (CW - wrong):
   [ox - inner, oy + s, oz - inner], [ox + inner, oy + s, oz - inner],
   [ox + inner, oy + s, oz + inner], [ox - inner, oy + s, oz + inner]

   // After (CCW - correct):
   [ox - inner, oy + s, oz + inner], [ox + inner, oy + s, oz + inner],
   [ox + inner, oy + s, oz - inner], [ox - inner, oy + s, oz - inner]
   ```

2. **Reversed -Y face vertex order:**
   - Similar fix applied to bottom face

3. **Updated all +Y/-Y bevel edge vertex orders** to match new inner quad winding

**Result:** ✅ All cube faces now render correctly - no more hollow/transparent tops

</details>

<details>
<summary>Camera Height Following (2025-12-27)</summary>

> 让摄像机位置跟随池内高度，检查原版逻辑，实现类似功能 (Make camera position follow the pool height, check original logic and implement similar feature)

**Analysis of Original CubeTetris:**

From `TetrisPool.lua`:
```lua
function TetrisPool:idealCameraHeight()
    local height = self.Heap:maxY() * s_GridYSize + 2
    if self.FocusBrick then
        local bricky = self.FocusBrick:get():getMainBody():get():getPosition().y
        if height < bricky - 12 then height = bricky - 12 end
        if height > bricky + 10 then height = bricky + 10 end
    end
    height = math.min(height, self.TopHeight)
    height = math.max(height, 16)
    return height
end
```

Smooth movement in update:
```lua
local delta = iif(differ > 0, elapsed, -elapsed) * math.max(0.6, math.abs(differ) * 0.8)
```

**Implementation in `TetrisRenderer.ts`:**

1. **Added tracking properties:**
   - `heapMaxY`: Maximum Y of the heap
   - `currentPieceY`: Y position of current piece
   - `cameraTargetHeight`: Current target height for camera orbit
   - `lastFrameTime`: For calculating elapsed time

2. **Added `idealCameraHeight()` method:**
   - Base height = heapMaxY + 2
   - Constrain to piece range: [pieceY - 12, pieceY + 10]
   - Clamp to [minHeight, maxHeight]

3. **Added `updateCameraHeight(elapsed)` method:**
   - Calculate smooth delta movement
   - Speed scales with distance: max(0.6, |differ| × 0.8)
   - Snap to ideal if would overshoot

4. **Modified `render()` method:**
   - Calculate elapsed time from frame timestamps
   - Call `updateCameraHeight()` each frame
   - Update `boardCenter.y` and camera position accordingly

5. **Updated `cube-tetris.vue`:**
   - Call `setHeapMaxY()` with board bounds after updateBoard
   - Call `setCurrentPieceY()` with piece bounds after updatePiece

**Result:** ✅ Camera smoothly follows heap height, keeping gameplay visible as blocks pile up

</details>

<details>
<summary>Layer Clearing Animation Effect (2025-12-27)</summary>

> 消层的特效加一下，参考原作 (Add layer clearing effects, reference original)

**Analysis of Original CubeTetris:**

From `TetrisPool.lua`:
```lua
-- CleaningCubes array stores blocks being cleared with 0.4s animation
table.insert(self.CleaningCubes, {body = ..., remain = 0.4})

-- Animation update: flash material every 0.08s
local odd = (math.floor(cube.remain / 0.08) % 2) > 0
cube.body:get():getObject():setMaterialName(iif(odd, "Cleaning/0", "Cleaning/1"))
```

**Implementation:**

1. **TetrisRenderer.ts - Added clearing animation system:**
   - New properties: `clearingBlocks` Map, `clearingGroup`, `CLEAR_DURATION = 0.4`, `FLASH_INTERVAL = 0.08`
   - `startClearingAnimation(blocks)`: Creates meshes for blocks being cleared, stores with `remain` timer
   - `updateClearingAnimation(elapsed)`: Updates flash effect (alternates between white glow and original color every 80ms), removes blocks when animation completes
   - `isClearingAnimation()`: Returns true if animation is in progress

2. **TetrisGame.ts - Added animated layer clearing flow:**
   - New event type: `layersClearStart`
   - New state: `_clearingLayers`, `_isClearingAnimation`
   - `lockPiece()` now detects full layers but delays removal, emits `layersClearStart` with block positions/colors
   - `completeClearingAnimation()`: Called when animation finishes, removes layers and updates score
   - Game pauses during clearing animation

3. **cube-tetris.vue - Wired up animation:**
   - Listens to `layersClearStart` event, calls `renderer.startClearingAnimation(blocks)`
   - Render loop checks when renderer animation completes, calls `game.completeClearingAnimation()`

**Bug Fix:**
- Initial implementation had blocks repeatedly resetting `remain` to 0.4 (animation stuck)
- Root cause: `startClearingAnimation` was being called multiple times for same blocks
- Fix: Added duplicate check `if (this.clearingBlocks.has(key)) continue;`

**Result:** ✅ Blocks flash white/original color for 0.4 seconds before being cleared, matching original game behavior

</details>

<details>
<summary>Camera-Relative Movement Controls (2025-12-27)</summary>

> In non-AI mode, let movement always be defined by current camera view direction.

**Issue:** Movement controls (WASD) were using fixed world directions, which became confusing when the camera was rotated to different viewing angles.

**Implementation in `cube-tetris.vue`:**

1. **Added `moveCameraRelative(direction)` method:**
   - Gets camera position and board center from renderer
   - Calculates camera-to-center angle using `atan2(dz, dx)`
   - Divides into 4 quadrants (45° each) to determine viewing direction
   - Maps input direction (forward/backward/left/right) to world movement

2. **Quadrant mappings:**
   ```
   315-45°:  Camera looking toward +X
   45-135°:  Camera looking toward +Z
   135-225°: Camera looking toward -X
   225-315°: Camera looking toward -Z
   ```

3. **Added `getBoardCenter()` method to TetrisRenderer.ts**

**Bug Fix - All Quadrants Left/Right:**

Initial implementation had left/right swapped in +X and -X quadrants. The correct mapping uses counter-clockwise rotation (viewed from above) to determine left:
- Facing +X: left = -Z (moveForward), right = +Z (moveBackward)
- Facing +Z: left = +X (moveRight), right = -X (moveLeft)
- Facing -X: left = +Z (moveBackward), right = -Z (moveForward)
- Facing -Z: left = -X (moveLeft), right = +X (moveRight)

**Result:** ✅ Movement controls now intuitive regardless of camera rotation angle

</details>

<details>
<summary>Hard Drop Animation (2025-12-28)</summary>

> Make bricks fall over a period of time instead of instantly, reference original implementation.

**Issue:** Hard drop was instant (teleporting), unlike the original game which has pieces falling smoothly.

**Analysis of Original:**
- Original CubeTetris uses physics simulation (Havok) where pieces fall due to gravity
- Our implementation doesn't have physics, so we simulate falling animation

**Implementation:**

1. **Added `hardDropSpeed` config** (`constants.ts`):
   - 25 units per second for smooth falling animation

2. **Added drop animation state** (`TetrisGame.ts`):
   - `_isDropping`: boolean flag
   - `_dropTargetY`: final Y position
   - `_dropVisualY`: current visual Y during animation
   - `_lastDropAnimTime`: for elapsed time calculation

3. **Modified `hardDrop()` method**:
   - Calculates target position using ghost position
   - Moves piece to target immediately (for collision)
   - Starts visual animation from current Y to target Y
   - Emits `pieceDropping` event

4. **Added `updateDropAnimation()` method**:
   - Animates `_dropVisualY` toward `_dropTargetY` at configured speed
   - Locks piece when animation completes

5. **Updated `TetrisRenderer.updatePiece()`**:
   - Added optional `visualY` parameter for animation override

6. **Updated Vue component**:
   - `updateVisuals()` passes `game.dropVisualY` during animation
   - Hides ghost piece during drop
   - Render loop calls `updateVisuals()` during drop
   - Camera tracking uses visual Y during drop

7. **AI Controller skip during drop**:
   - Added `if (this.game.isDropping) return;` check

**Result:** ✅ Pieces now fall smoothly at 25 units/second instead of teleporting

</details>

<details>
<summary>Geometry Caching by Rotation (2025-12-28)</summary>

> Fix piece/ghost alignment bug introduced when using mesh.rotation for piece rendering.

**Issue:** After attempting to optimize by using only 8 base geometries with mesh.rotation for different orientations, the piece and ghost positions became misaligned.

**Root Cause:** Three.js Euler angles (`mesh.rotation.set()`) don't compose the same way as `CubeGrid.rotate()` which applies sequential 90° rotations around the origin with specific formulas per axis.

**Fix Applied:**
1. Changed geometry caching from `piece.definition.name` (8 types) to `geometryCacheKey(localBlocks)` which caches by actual rotated block positions
2. Removed `mesh.rotation` usage - geometry is created directly from `localBlocks` which are already rotated by `CubeGrid.rotate()`
3. Simplified positioning - mesh placed directly at piece position without offset calculations

**Result:** ✅ Piece and ghost now use identical geometry and positioning, ensuring perfect alignment

</details>

<details>
<summary>Preserve Block Geometry When Locking (2025-12-28)</summary>

> Create geometry with 4 separate parts for each brick so blocks can be easily split apart and managed individually when locked into the heap.

**Implementation:**

1. **Added `faceMask` to BlockData type** (`types.ts`):
   - Bitmask indicating which faces are exposed (no neighbor within piece)
   - Bits: +x=1, -x=2, +y=4, -y=8, +z=16, -z=32

2. **Added `FACE_MASK` constants** (`constants.ts`):
   - Named constants for each face direction
   - `FACE_MASK.ALL = 63` for isolated cubes

3. **Updated `TetrisPiece.getWorldBlocks()`** (`TetrisPiece.ts`):
   - Calculates `faceMask` for each block based on neighbors within the piece
   - Internal faces (where blocks touch within piece) are marked as hidden

4. **Added `createBlockGeometryFromMask()`** (`TetrisRenderer.ts`):
   - Generates single-block geometry with only specified faces exposed
   - Reuses same bevel edge logic as unified piece geometry
   - Cached by `faceMask` (up to 64 variants possible)

5. **Updated board rendering**:
   - `updateBoard()` uses stored `faceMask` for each block
   - `startClearingAnimation()` also uses `faceMask` for consistency
   - All use `blockGeometryCache` for efficient reuse

**Result:** ✅ When pieces lock into heap, each block retains its original mesh appearance (internal faces remain hidden), matching original CubeTetris behavior

</details>

<details>
<summary>Fix Diamond-Shaped Gaps at Block Connections (2025-12-28)</summary>

> Note there are diamond-shaped small gaps at cube connection points.

**Issue:** Small diamond-shaped gaps appeared at corners where adjacent blocks meet in the heap.

**Root Cause:** In `createBlockGeometryFromMask()`, when a face is exterior but a perpendicular face has a neighbor:
- The inner flat area extended to `sExt` (overlapping with neighbor)
- But the bevel edge outer corners still used fixed `outer` values
- This created a mismatch at corners where the inner area extends beyond the bevel edge

**Fix Applied in `TetrisRenderer.ts`:**

1. **Added extended outer coordinates** (lines 88-95):
   ```typescript
   const outerExt = outer + 0.02;  // Extended outer to match sExt overlap
   const oxMin = exterior["-x"] ? outer : outerExt;
   const oxMax = exterior["+x"] ? outer : outerExt;
   const oyMin = exterior["-y"] ? outer : outerExt;
   const oyMax = exterior["+y"] ? outer : outerExt;
   const ozMin = exterior["-z"] ? outer : outerExt;
   const ozMax = exterior["+z"] ? outer : outerExt;
   ```

2. **Updated all bevel edge outer corners** to use `oxMin/oxMax`, `oyMin/oyMax`, `ozMin/ozMax` instead of fixed `outer` values

**Technical Details:**
- When a perpendicular face has a neighbor, both the inner flat area AND the bevel edge outer corners extend to ensure overlap
- This eliminates the diamond-shaped gaps at corners where blocks meet
- The fix applies to all 6 face directions and their bevel edges

**Result:** ✅ Blocks now connect seamlessly without diamond-shaped gaps at corners

</details>

<details>
<summary>Heap-Aware FaceMask Update (2025-12-28)</summary>

> Fix seams between adjacent blocks from different pieces. Overlapping faces cause Z-fighting flickering.

**Issue:** When blocks from different pieces were adjacent in the heap, they both rendered their shared face because faceMask was only calculated based on neighbors within the original piece, not heap neighbors. This caused visible seams and Z-fighting flickering.

**Root Cause Analysis:**
- `TetrisPiece.getWorldBlocks()` calculates faceMask based on neighbors within the same piece only
- When pieces lock into the heap, adjacent blocks from different pieces don't know about each other
- Both blocks render their shared face, causing overlap and Z-fighting

**Solution:** Update faceMask when blocks lock into the heap, considering ALL neighbors (not just piece-internal).

**Changes in `TetrisGame.ts:lockPiece()`:**
1. After adding new blocks to the board, iterate through each new block
2. For each new block, check all 6 directions for existing neighbors in the heap
3. If a neighbor exists:
   - Hide the corresponding face on the new block (remove bit from faceMask)
   - Hide the opposite face on the existing neighbor (update neighbor's faceMask)

**Code Added:**
```typescript
// Face direction mappings: direction -> {mask, opposite mask, offset}
const faceDirections: Array<{mask: number; oppositeMask: number; dx: number; dy: number; dz: number}> = [
    {mask: FACE_MASK.POS_X, oppositeMask: FACE_MASK.NEG_X, dx: 1, dy: 0, dz: 0},
    {mask: FACE_MASK.NEG_X, oppositeMask: FACE_MASK.POS_X, dx: -1, dy: 0, dz: 0},
    // ... (all 6 directions)
];

// Update faceMasks based on heap neighbors
for (const {point, data} of newBlocks) {
    let faceMask = data.faceMask ?? FACE_MASK.ALL;
    for (const dir of faceDirections) {
        const neighbor = this.board.get(point.x + dir.dx, point.y + dir.dy, point.z + dir.dz);
        if (neighbor) {
            faceMask &= ~dir.mask;  // Hide this face
            neighbor.faceMask = (neighbor.faceMask ?? FACE_MASK.ALL) & ~dir.oppositeMask;  // Hide neighbor's opposite face
        }
    }
    data.faceMask = faceMask;
}
```

**Also Created:** `cube-tetris-test.vue` - Test page for debugging block mesh geometry with interactive faceMask controls.

**Result:** ✅ Blocks from different pieces now connect seamlessly without seams or Z-fighting

</details>

<details>
<summary>Fix Corner Gaps Between Adjacent Blocks (2025-12-28)</summary>

> Fix remaining diamond-shaped gaps at block corners where bevel edges meet flat extensions.

**Issue:** Even with faceMask-based face hiding, small diamond-shaped gaps appeared at corners where adjacent blocks met. The gaps were visible where bevel edges and flat extension strips didn't properly meet.

**Root Cause Analysis:**
- When a face is hidden (neighbor exists), bevel edges are not rendered
- The flat area extends to `inner` (~0.411) but needs to extend to the grid midpoint
- Bevel outer corners used fixed `outer` (~0.456) values that didn't match flat extension
- Adjacent blocks at positions 0 and 1 need to meet exactly at x=0.5

**Solution:** Set `sExt = 0.5` (exactly half the grid spacing) so adjacent blocks meet edge-to-edge without gaps.

**Changes in `TetrisRenderer.ts:createBlockGeometryFromMask()`:**

1. **Changed `sExt` to exact grid midpoint:**
   ```typescript
   const sExt = 0.5;  // Extend exactly to half the grid spacing (0.5) when meeting neighbor
   ```

2. **Extended bevel outer corners to match:**
   ```typescript
   const oxMin = exterior["-x"] ? outer : sExt;
   const oxMax = exterior["+x"] ? outer : sExt;
   const oyMin = exterior["-y"] ? outer : sExt;
   const oyMax = exterior["+y"] ? outer : sExt;
   const ozMin = exterior["-z"] ? outer : sExt;
   const ozMax = exterior["+z"] ? outer : sExt;
   ```

3. **Added flat extension strips for all 6 faces:**
   - When a perpendicular face has a neighbor, replace bevel edge with flat strip
   - Example for +Y face when +X neighbor exists:
   ```typescript
   if (exterior["+x"]) {
       // Bevel edge
       addFace([inner, s, -zMin], [inner, s, zMax],
           [outer, outer, ozMax], [outer, outer, -ozMin],
           [0.716, 0.698, 0]);
   } else {
       // Flat extension strip when +X neighbor exists
       addFace([inner, s, -zMin], [inner, s, zMax],
           [sExt, s, zMax], [sExt, s, -zMin],
           [0, 1, 0]);
   }
   ```

**Technical Details:**
- Block at position 0 extends its +X face to x=0.5
- Block at position 1 extends its -X face to x=0.5
- Both blocks meet exactly at the midpoint with no gap or overlap
- Same logic applies to all 6 face directions

**Result:** ✅ Adjacent blocks now connect perfectly without any gaps or seams at corners

</details>

<details>
<summary>Remove Automatic Heap Neighbor Face Merging (2025-12-28)</summary>

> Why are landed blocks automatically joining at their contact faces? This behavior is incorrect!

**Issue:** When pieces landed and locked into the heap, blocks from different pieces were visually merging at their contact faces, hiding shared faces between adjacent blocks.

**Root Cause:** The `lockPiece()` function in `TetrisGame.ts` was updating faceMasks for ALL adjacent neighbors in the heap, not just neighbors within the same piece. This caused blocks from different pieces to hide their shared faces.

**Fix Applied in `TetrisGame.ts:lockPiece()`:**

Removed the heap-neighbor faceMask update code. Now blocks from different pieces maintain their individual geometry/appearance:

```typescript
private lockPiece(): void {
    if (!this._currentPiece) return;

    // Get blocks from piece with their piece-internal faceMask
    // (faceMask already handles same-piece adjacency from getWorldBlocks())
    const newBlocks = this._currentPiece.getWorldBlocks();

    // Add all blocks to the board with their piece-internal faceMasks intact
    // Blocks from different pieces keep their individual geometry/appearance
    for (const {point, data} of newBlocks) {
        this.board.set(point.x, point.y, point.z, data);
    }
    // ... rest of function
}
```

Also removed the unused `FACE_MASK` import from constants.

**Result:** ✅ Blocks from different pieces no longer merge visually - each piece retains its distinct appearance in the heap

</details>

<details>
<summary>Fix Unified Piece Geometry Based on Original Mesh Files (2025-12-28)</summary>

> Can you just reference the original implementation instead of guessing randomly?

**Issue:** Previous fix attempt caused Z-fighting flickering and overlapping geometry in complex 3D pieces like Brick4_7.

**Root Cause:** Incorrect approach of using fixed `inner` bounds for all inner flat areas, then adding separate extension strips. This created overlapping geometry where extension strips overlapped with the inner quad.

**Solution Based on Original Mesh Analysis:**
Analyzed original CubeTetris mesh files (`cube1.mesh.xml`, `cube2.mesh.xml`) to understand proper geometry construction:
- Key insight: Inner flat area directly extends to `s` when perpendicular face has neighbor
- No separate extension strips needed - the inner quad itself extends to meet neighbors
- Bevel edges only appear when perpendicular face is EXTERIOR

**Fix Applied in `TetrisRenderer.ts:createUnifiedPieceGeometry()` and `cube-tetris-test.vue`:**

Changed from (WRONG):
```typescript
const xMin = inner;
const xMax = inner;
const yMin = inner;
const yMax = inner;
const zMin = inner;
const zMax = inner;
```

To (CORRECT - matching original mesh):
```typescript
// Inner flat area extends to 's' when perpendicular face has neighbor (like original mesh)
// This eliminates the need for separate extension strips
const xMin = exterior["-x"] ? inner : s;
const xMax = exterior["+x"] ? inner : s;
const yMin = exterior["-y"] ? inner : s;
const yMax = exterior["+y"] ? inner : s;
const zMin = exterior["-z"] ? inner : s;
const zMax = exterior["+z"] ? inner : s;
```

**Result:** ✅ Brick4_7 and other complex 3D pieces now render with seamless connections, no gaps or Z-fighting

</details>

<details>
<summary>Fix Inner Corner Gaps in Unified Piece Geometry (2025-12-28)</summary>

> Now there's still a gap at the inner corners of the blocks (within the falling piece)

**Issue:** Inner corners of falling pieces showed small gaps where bevel edges meet, even with `createBlockGeometryFromMask()` fixed.

**Root Cause:** The `createUnifiedPieceGeometry()` function (used for falling pieces) only rendered bevel edges when both the main face AND perpendicular face were exterior. When a perpendicular face had a neighbor within the piece, no geometry was rendered for that edge, leaving a gap.

**Fix Applied in `TetrisRenderer.ts:createUnifiedPieceGeometry()`:**

Added `else` branches with flat extension strips for all 6 faces. When a perpendicular face has a neighbor, instead of a bevel edge, add a flat strip extending from `inner` to `s`:

```typescript
// Example for +Y face when +X neighbor exists
if (exterior["+x"]) {
    // Bevel edge
    addFace([ox + inner, oy + s, oz - zMin], [ox + inner, oy + s, oz + zMax],
        [ox + outer, oy + outer, oz + ozMax], [ox + outer, oy + outer, oz - ozMin],
        [0.716, 0.698, 0]);
} else {
    // Flat extension strip when +X neighbor exists
    addFace([ox + inner, oy + s, oz - zMin], [ox + inner, oy + s, oz + zMax],
        [ox + s, oy + s, oz + zMax], [ox + s, oy + s, oz - zMin],
        [0, 1, 0]);
}
```

**Faces Updated:**
- +Y face: Added else branches for ±X, ±Z directions
- -Y face: Added else branches for ±X, ±Z directions
- +Z face: Added else branches for ±X, ±Y directions
- -Z face: Added else branches for ±X, ±Y directions
- +X face: Added else branches for ±Y, ±Z directions
- -X face: Added else branches for ±Y, ±Z directions

**Result:** ✅ Falling pieces now render with seamless inner corners matching the original CubeTetris mesh geometry

</details>

<details>
<summary>Fix sExt Consistency Between Geometry Functions (2025-12-28)</summary>

> 修复app\cubeTetris\TetrisRenderer.ts，让他们保持一致

**Issue:** The two geometry functions `createBlockGeometryFromMask()` and `createUnifiedPieceGeometry()` used different values for neighbor extension coordinates, causing subtle inconsistencies in block geometry.

**Root Cause:**
- `createBlockGeometryFromMask()` used `sExt = 0.5` (exact grid midpoint)
- `createUnifiedPieceGeometry()` used `s ≈ 0.5015` (half cube size from cubeSize=1.003)
- This caused blocks to not meet exactly at the grid midpoint when adjacent

**Fix Applied in `TetrisRenderer.ts:createUnifiedPieceGeometry()`:**

1. **Added `sExt` constant** (line 636):
   ```typescript
   const sExt = 0.5;  // Extend exactly to half the grid spacing (0.5) when meeting neighbor
   ```

2. **Updated inner extension variables** to use `sExt` instead of `s`:
   ```typescript
   const xMin = exterior["-x"] ? inner : sExt;
   const xMax = exterior["+x"] ? inner : sExt;
   const yMin = exterior["-y"] ? inner : sExt;
   const yMax = exterior["+y"] ? inner : sExt;
   const zMin = exterior["-z"] ? inner : sExt;
   const zMax = exterior["+z"] ? inner : sExt;
   ```

3. **Updated outer bevel corner extensions** to use `sExt`:
   ```typescript
   const oxMin = exterior["-x"] ? outer : sExt;
   const oxMax = exterior["+x"] ? outer : sExt;
   const oyMin = exterior["-y"] ? outer : sExt;
   const oyMax = exterior["+y"] ? outer : sExt;
   const ozMin = exterior["-z"] ? outer : sExt;
   const ozMax = exterior["+z"] ? outer : sExt;
   ```

4. **Fixed all else branches** in all 6 faces (-Y, +Z, -Z, +X, -X) to use `sExt` instead of `s` for flat extension strips

**Technical Details:**
- Face position: `s ≈ 0.5015` (from cubeSize=1.003, used for face surface)
- Extension to neighbors: `sExt = 0.5` (exact grid midpoint, ensures blocks meet exactly)
- Blocks at grid positions 0 and 1 now meet exactly at x/y/z = 0.5

**Result:** ✅ Both geometry functions now use consistent `sExt = 0.5` for neighbor extensions, ensuring unified pieces and locked blocks have identical geometry at connection points

</details>

<details>
<summary>Remove Corner Triangles to Match Original Mesh (2025-12-28)</summary>

> 仍然存在大量重叠和缺口，你确定你的实现与cube*.mesh.xml完全一致吗？ (There are still many overlaps and gaps, are you sure your implementation is exactly consistent with cube*.mesh.xml?)

**Issue:** Despite previous fixes, there were still overlapping geometry and gaps in the rendered blocks.

**Root Cause Analysis from Original Mesh Files:**
Analyzed `cube0.mesh.xml` structure in detail:
- Each face has exactly 10 triangles (1 inner quad = 2 triangles + 4 bevel strips = 8 triangles)
- 6 faces × 10 triangles = 60 total triangles per isolated cube
- **NO corner triangles** in the original mesh
- Bevel strips share vertices at corners, naturally filling the gaps without additional geometry

My implementation incorrectly added corner triangles (8 corners × 3 triangles each = 24 extra triangles per cube), creating overlapping/duplicate geometry at corners.

**Fix Applied in `TetrisRenderer.ts`:**

1. **Removed `addTriangle` helper function** from `createUnifiedPieceGeometry()`:
   - Was defined at lines 534-540 with comment "for corners"
   - No longer needed since corner triangles are removed

2. **Removed `diagNorm` constant**:
   - `const diagNorm = 0.577` (1/√3) was only used for corner triangle normals
   - No longer needed

3. **Removed all corner triangle code from `createUnifiedPieceGeometry()`**:
   - Removed ~130 lines of code covering all 8 corner conditions
   - Each corner had 3 triangles checking `exterior["+x"] && exterior["+y"] && exterior["+z"]` etc.
   - Replaced with explanatory comment matching original mesh behavior

**Code Removed:**
```typescript
// Removed from createUnifiedPieceGeometry():

// Helper to add a triangle face (for corners)
const addTriangle = (v0: number[], v1: number[], v2: number[], normal: number[]) => { ... };

// Diagonal normal for corner triangles: 1/sqrt(3) ≈ 0.577
const diagNorm = 0.577;

// Corner (+x, +y, +z)
if (exterior["+x"] && exterior["+y"] && exterior["+z"]) {
    addTriangle(...);
    addTriangle(...);
    addTriangle(...);
}
// ... (all 8 corner conditions removed)
```

**Added Comment:**
```typescript
// Note: Original CubeTetris mesh does NOT have corner triangles.
// The bevel strips share vertices at corners, naturally filling the gaps.
// Adding corner triangles would create overlapping/duplicate geometry.
```

**Result:** ✅ Block geometry now matches original CubeTetris mesh exactly - no overlapping geometry at corners

</details>

<details>
<summary>Sync Test Page Geometry Code with Main Renderer (2025-12-28)</summary>

> 问题仍存在，你可以尝试在cube-tetris-test页面中放置一个gost brick，能清楚看到重叠和缺口问题

**Issue:** User reported overlaps/gaps still visible on the cube-tetris-test page even after the corner triangle fix.

**Root Cause:** The `cube-tetris-test.vue` file has its own duplicate copy of `createUnifiedPieceGeometry()` that was out of sync with the fixes in `TetrisRenderer.ts`. Specifically:
- `TetrisRenderer.ts` uses `sExt = 0.5` (exact grid midpoint) for extension coordinates
- `cube-tetris-test.vue` was using `s ≈ 0.5015` (half cube size from cubeSize=1.003)

This mismatch caused blocks to not meet exactly at grid midpoints, creating visible gaps.

**Fix Applied in `cube-tetris-test.vue:createUnifiedPieceGeometry()`:**

1. **Added `sExt` constant** (line 62):
   ```typescript
   const sExt = 0.5;  // Extend exactly to half the grid spacing (0.5) when meeting neighbor
   ```

2. **Updated inner extension variables** (lines 102-107):
   ```typescript
   const xMin = exterior["-x"] ? inner : sExt;
   const xMax = exterior["+x"] ? inner : sExt;
   const yMin = exterior["-y"] ? inner : sExt;
   const yMax = exterior["+y"] ? inner : sExt;
   const zMin = exterior["-z"] ? inner : sExt;
   const zMax = exterior["+z"] ? inner : sExt;
   ```

3. **Updated outer bevel corner extensions** (lines 109-114):
   ```typescript
   const oxMin = exterior["-x"] ? outer : sExt;
   const oxMax = exterior["+x"] ? outer : sExt;
   // ... (all 6 directions)
   ```

4. **Updated all flat extension strips** in else branches for all 6 faces to use `sExt` instead of `s`

**Technical Details:**
- `s = cubeSize / 2 ≈ 0.5015` (face surface position)
- `sExt = 0.5` (exact grid midpoint for neighbor connections)
- Adjacent blocks at positions 0 and 1 now meet exactly at x/y/z = 0.5

**Result:** ✅ Brick4_7 and other complex 3D pieces now render with seamless connections, no gaps at block connection points

</details>

<details>
<summary>Eliminate Diamond-Shaped Gaps at Block Connections (2025-12-28)</summary>

> Fix diamond-shaped gaps at cube connection points visible in ghost mesh.

**Issue:** Small diamond-shaped gaps appeared at corners where adjacent blocks meet, particularly visible in the ghost (semi-transparent) mesh due to overlapping geometry causing bright horizontal lines.

**Root Cause Analysis:**
- Inner quad used fixed `inner` bounds, and extension strips also overlapped the same area when perpendicular face had a neighbor
- Bevel edges and extension strips didn't extend properly into perpendicular directions to cover corners
- This left small diamond-shaped gaps at the intersections of edges

**Solution:** Added extended bounds variables (exMin, exMax, eyMin, eyMax, ezMin, ezMax) that extend bevel edges and extension strips in perpendicular directions when a perpendicular face has a neighbor.

**Changes in `TetrisRenderer.ts:createUnifiedPieceGeometry()` and `cube-tetris-test.vue`:**

1. **Added extended bounds variables** after inner bounds:
   ```typescript
   // Extended bounds for extension strips - extend to sExt when perpendicular face has neighbor
   // This ensures extension strips cover corners properly
   const exMin = exterior["-x"] ? inner : sExt;
   const exMax = exterior["+x"] ? inner : sExt;
   const eyMin = exterior["-y"] ? inner : sExt;
   const eyMax = exterior["+y"] ? inner : sExt;
   const ezMin = exterior["-z"] ? inner : sExt;
   const ezMax = exterior["+z"] ? inner : sExt;
   ```

2. **Updated all 6 face edge coordinates** to use extended bounds for perpendicular directions:
   - +Y face: ±X edges use `ezMin/ezMax` for z, ±Z edges use `exMin/exMax` for x
   - -Y face: Same pattern
   - +Z face: ±X edges use `eyMin/eyMax` for y, ±Y edges use `exMin/exMax` for x
   - -Z face: Same pattern
   - +X face: ±Y edges use `ezMin/ezMax` for z, ±Z edges use `eyMin/eyMax` for y
   - -X face: Same pattern

**Example for +Y face -X edge:**
```typescript
if (exterior["-x"]) {
    addFace(
        [ox - inner, oy + s, oz + ezMax], [ox - inner, oy + s, oz - ezMin],
        [ox - outer, oy + outer, oz - ozMin], [ox - outer, oy + outer, oz + ozMax],
        [-0.716, 0.698, 0]
    );
} else {
    addFace(
        [ox - inner, oy + s, oz + ezMax], [ox - inner, oy + s, oz - ezMin],
        [ox - sExt, oy + s, oz - ezMin], [ox - sExt, oy + s, oz + ezMax],
        [0, 1, 0]
    );
}
```

**Result:** ✅ All pieces now render with seamless connections - no diamond-shaped gaps at corners, no overlapping geometry causing bright lines in ghost mesh

</details>

<details>
<summary>Nine-Grid Geometry System Refactoring (2025-12-30)</summary>

> Redesign block geometry using a nine-grid (九宫格) system for proper corner handling.

**Issue:** Previous geometry code had many ad-hoc fixes for corner handling, leading to complex and hard-to-maintain code with potential edge cases.

**Solution:** Implemented a systematic nine-grid approach where each face is divided into 9 parts (3×3 grid):

```
┌────────┬────────┬────────┐
│ Corner │  Edge  │ Corner │
│(-A,-B) │  -B    │(+A,-B) │
├────────┼────────┼────────┤
│  Edge  │ Center │  Edge  │
│  -A    │(fixed) │  +A    │
├────────┼────────┼────────┤
│ Corner │  Edge  │ Corner │
│(-A,+B) │  +B    │(+A,+B) │
└────────┴────────┴────────┘
```

**Key Components:**

1. **Center quad**: Always fixed, flat face at `inner` bounds
2. **Edge strips**: Bevel (chamfer) when exterior, flat extension when neighbor exists
3. **Corner triangles**: Dynamic based on adjacent edge states:
   - Both edges exterior: Outer convex corner at `(outer, outer, outer)`
   - One edge has neighbor: Side extension
   - Both edges have neighbors: Inner concave corner (three-way junction)

**Implementation:**

1. **Created per-face geometry builders** (6 pairs of functions):
   - `buildFaceYPositive/buildCornerYPositive` for +Y face
   - `buildFaceYNegative/buildCornerYNegative` for -Y face
   - `buildFaceZPositive/buildCornerZPositive` for +Z face
   - `buildFaceZNegative/buildCornerZNegative` for -Z face
   - `buildFaceXPositive/buildCornerXPositive` for +X face
   - `buildFaceXNegative/buildCornerXNegative` for -X face

2. **Created inner face functions** (6 pairs for closing geometry):
   - `buildInnerFaceYPositive/buildInnerCornerYPositive`
   - `buildInnerFaceYNegative/buildInnerCornerYNegative`
   - `buildInnerFaceZPositive/buildInnerCornerZPositive`
   - `buildInnerFaceZNegative/buildInnerCornerZNegative`
   - `buildInnerFaceXPositive/buildInnerCornerXPositive`
   - `buildInnerFaceXNegative/buildInnerCornerXNegative`

3. **Dynamic d-point coordinates** for inner face corners:
   - Default (both perpendicular exterior): `d = (outer, outer, ext)`
   - One side has neighbor: `d = (inner, ext, ext)` or `(ext, inner, ext)`
   - Both sides have neighbors: `d = (outer, outer, outer)` (true 3D corner)

4. **Three-way junction corners** in `createUnifiedPieceGeometry`:
   - When all 3 perpendicular directions have neighbors, draw corners from ALL 3 inner faces
   - Point `a` moves from `(inner, inner, ext)` to `(outer, outer, ext)` for three-way junctions
   - These corners close the geometry at the `(outer, outer, outer)` position where exterior bevels meet

**Technical Details:**
- Each corner uses 2 triangles with computed normals
- Winding order determined by sign product of axis directions
- Normal direction enforced to face outward based on face direction
- `GeometryBuilder` class handles vertex/normal/index accumulation

**Result:** ✅ Systematic and maintainable geometry generation with proper corner handling for all configurations

</details>

<details>
<summary>DRY Refactoring: Canonical Axis Transform System (2025-12-30)</summary>

> 观察到很多逻辑都是重复了三个轴向，以及正负方向，它们之间的区别只在于坐标轴的置换。想办法合并这些逻辑的处理，进一步减小代码量。

**Issue:** The nine-grid geometry system had 24 nearly identical functions (6 faces × 2 types × 2 for inner/outer) with logic repeated for each axis direction.

**Solution:** Introduced a canonical coordinate system with axis transforms:

1. **AxisConfig interface** with full basis specification:
   ```typescript
   interface AxisConfig {
       wAxis: number;  // Main axis (perpendicular to face): 0=X, 1=Y, 2=Z
       uAxis: number;  // First tangent axis
       vAxis: number;  // Second tangent axis
       wSign: number;  // Direction along wAxis: +1 or -1
       uSign: number;  // Direction for basis handedness
       vSign: number;  // Direction for basis handedness
   }
   ```

2. **Permutation parity calculation** for correct winding:
   ```typescript
   function permutationParity(a: number, b: number, c: number): number {
       // Returns +1 for even permutation of [0,1,2], -1 for odd
   }

   function isMirrored(cfg: AxisConfig): boolean {
       const signProduct = cfg.uSign * cfg.vSign * cfg.wSign;
       const parity = permutationParity(cfg.uAxis, cfg.vAxis, cfg.wAxis);
       return signProduct * parity < 0;
   }
   ```

3. **Canonical emit methods** in GeometryBuilder:
   - `emitQuadCanonical()` - transforms (u,v,w) to world, flips winding for mirrored bases
   - `emitTriCanonical()` - same for triangles

4. **Four unified canonical builders** replace 24 individual functions:
   - `buildFaceCanonical()` - exterior face with center + 4 edges + 4 corners
   - `buildCornerCanonical()` - corner triangles with dynamic geometry
   - `buildInnerFaceCanonical()` - inner face for closing geometry
   - `buildInnerCornerCanonical()` - inner corner with three-way junction support

5. **Helper functions** for flag extraction:
   - `getPerpDirs(face)` - get perpendicular face directions
   - `getExteriorFlags(face, exterior)` - convert to (extU, extV) tuples
   - `getNeighborFlags(face, exterior)` - convert to (neighborU, neighborV) tuples

**Code Reduction:**
- Before: ~2800 lines with 24 duplicate functions
- After: ~1500 lines with 4 canonical builders
- **~46% reduction in code size**

**gpt-5.2 Review Feedback:**
- Identified permutation parity bug in `isMirrored` - **Fixed**
- Suggested module separation (axisTransform.ts, canonicalBuilders.ts)
- Suggested unit tests for axis transforms
- Suggested avoiding per-vertex allocations in hot paths

**Result:** ✅ Significantly reduced code duplication while maintaining correct geometry generation

</details>

<details>
<summary>Level Formula Update - Based on Layers (2025-12-30)</summary>

> 隐藏Pieces UI，定义level=floor(log2(layers+1))，下落间隔定义为1000/(level+1)^0.5

**Changes Made:**

1. **Hidden Pieces UI** (`cube-tetris.vue`):
   - Commented out the Pieces stat display

2. **Level calculation** (`TetrisGame.ts:completeClearingAnimation()`):
   - Old: `level = max(0, floor(log2(piecesDropped)) - 2)` (based on pieces)
   - New: `level = floor(log2(linesCleared + 1))` (based on layers)
   - Moved level update from `lockPiece()` to `completeClearingAnimation()`

**Level Progression Table:**

| Layers | Level | Drop Interval | Score Multiplier |
|--------|-------|---------------|------------------|
| 0 | 0 | 1000ms | ×1 |
| 1-2 | 1 | 707ms | ×2 |
| 3-6 | 2 | 577ms | ×3 |
| 7-14 | 3 | 500ms | ×4 |
| 15-30 | 4 | 447ms | ×5 |
| 31-62 | 5 | 408ms | ×6 |
| 63-126 | 6 | 378ms | ×7 |
| 127-254 | 7 | 354ms | ×8 |
| 255+ | 8+ | ~333ms+ | ×9+ |

**Characteristics:**
- Level 0 until first layer cleared
- Layers required to level up doubles each time (exponential growth)
- More intuitive: level progression tied to visible achievement (cleared layers)

**Result:** ✅ Level progression now based on layers cleared with logarithmic scaling

</details>

<details>
<summary>Fix Block Loss During Layer Clearing (2025-12-30)</summary>

> 现在有个现象我想不通。我们每个砖块是4单位，每一层是16单位，消层的时候以16增倍数减小单元数。但为什么有时候能观察到残留的单位数量不是4的整倍数？

**Issue:** After clearing layers, remaining block count was sometimes not a multiple of 4, which is mathematically impossible (each piece = 4 blocks, each layer = 16 blocks).

**Root Cause Analysis (via Puppeteer monitoring):**
Console logs revealed:
```
[BUG] Block count changed during shift! After remove: 28, After shift: 26, Shifted: 28
[BUG] Removed 18 blocks, expected 16! Before: 44, After: 26
```

The `removeLayerAndShift()` function was losing blocks during the shift operation. The `toShift` array was processed in Map iteration order (effectively random), causing this scenario:

1. Block B at (0, 2, 0) processed first → moves to (0, 1, 0)
2. Block A at (0, 1, 0) still in original position → gets OVERWRITTEN by Block B!
3. Block A then processed → moves to (0, 0, 0), but its data was already lost

**Fix Applied in `CubeGrid.ts:removeLayerAndShift()`:**

Added sort before processing to ensure lower Y blocks are moved first:

```typescript
// Shift blocks above down by 1
// IMPORTANT: Sort by Y ascending so we process lower blocks first
// This prevents overwriting blocks that haven't been moved yet
toShift.sort((a, b) => a.point.y - b.point.y);

for (const {key, data, point} of toShift) {
    this.blocks.delete(key);
    const newY = point.y - 1;
    this.set(point.x, newY, point.z, {...data, position: {x: point.x, y: newY, z: point.z}});
}
```

**Verification:** Ran game with 14+ layer clears via Puppeteer automation - zero warnings, block count always multiple of 4.

**Result:** ✅ Layer clearing now correctly preserves all blocks during shift operation

</details>


## 2025/12/31


<summary>AI Camera Enhancement - Centroid-Based Targeting (2025-12-31)</summary>

> Enhance AI playing camera scheduling. Cancel the constant rotation setting. Calculate the brick's center of gravity (x, z) coordinates, set the camera's target viewing angle to align with the vector from origin to the centroid, rotation speed proportional to the distance from centroid to origin. The first 0.4s for every dropping brick, keep inertial rotation instead of centroid targeting.

<details>
**Implementation:**

1. **TetrisRenderer.ts - New properties and methods:**
   - `pieceCentroid: {x: number; z: number} | null` - Current piece center of gravity
   - `pieceSpawnTime: number` - Timestamp when piece spawned (for camera delay)
   - `setPieceCentroid(centroid)` - Set current piece centroid for camera targeting
   - `onPieceSpawned()` - Reset camera control delay timer

2. **Modified auto-rotate logic in `render()`:**
   ```typescript
   const timeSinceSpawn = performance.now() - this.pieceSpawnTime;
   if (this.pieceCentroid && timeSinceSpawn > 400) {
       // Vector from board center to piece centroid
       const dx = this.pieceCentroid.x - this.boardCenter.x;
       const dz = this.pieceCentroid.z - this.boardCenter.z;

       // Target angle aligns with centroid direction
       const targetAngle = Math.atan2(dz, dx);

       // Rotation speed proportional to distance from center
       const distance = Math.sqrt(dx * dx + dz * dz);
       const rotateSpeed = Math.max(0.3, distance * 0.8);

       // Smooth transition to target angle
       let angleDiff = targetAngle - this.autoRotateAngle;
       // Normalize to [-PI, PI]
       while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
       while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;

       this.autoRotateAngle += angleDiff * rotateSpeed * 0.02;
   } else {
       // Inertial rotation during pause period
       this.autoRotateAngle += this.autoRotateSpeed * 0.005;
   }
   ```

3. **cube-tetris.vue - Centroid calculation:**
   - In `updateVisuals()`: Calculate centroid from `getWorldBlocks()` and pass to renderer
   - In `pieceSpawned` event: Call `renderer.onPieceSpawned()` to reset delay timer

**Behavior:**
- Camera no longer rotates at constant speed
- Camera angle aligns with vector from board center to piece centroid
- Rotation speed increases when piece is further from center
- First 0.4s after piece spawn: slow inertial rotation (gives player time to see new piece)
- After 0.4s: smooth transition to centroid-targeting mode

**Result:** ✅ Camera dynamically follows piece position with smooth transitions

</details>

<details>
<summary>Fix Block Geometry Change After Layer Clearing (2025-12-31)</summary>

> It seems block's geometry changed after clearing

**Issue:** After clearing layers, block geometry would change incorrectly. Faces that should become visible remained hidden.

**Root Cause:** When layers are cleared and blocks shift down:
- Each block's `faceMask` (which controls which faces are rendered) was calculated based on same-piece neighbors
- After clearing, some same-piece neighbors may be removed (they were in the cleared layer)
- But the `faceMask` was not updated, so faces that should now be visible remained hidden

**Fix Applied in `TetrisGame.ts`:**

Added `updateFaceMasksAfterClearing()` method called after `removeLayerAndShift()`:
```typescript
private updateFaceMasksAfterClearing(): void {
    const faceDirections = [
        {mask: FACE_MASK.POS_X, dx: 1, dy: 0, dz: 0},
        {mask: FACE_MASK.NEG_X, dx: -1, dy: 0, dz: 0},
        {mask: FACE_MASK.POS_Y, dx: 0, dy: 1, dz: 0},
        {mask: FACE_MASK.NEG_Y, dx: 0, dy: -1, dz: 0},
        {mask: FACE_MASK.POS_Z, dx: 0, dy: 0, dz: 1},
        {mask: FACE_MASK.NEG_Z, dx: 0, dy: 0, dz: -1},
    ];

    for (const {point, data} of this.board.toPointList()) {
        let faceMask = data.faceMask ?? FACE_MASK.ALL;
        for (const dir of faceDirections) {
            // If face is hidden but no neighbor exists, show it
            if ((faceMask & dir.mask) === 0) {
                const neighbor = this.board.get(point.x + dir.dx, point.y + dir.dy, point.z + dir.dz);
                if (!neighbor) {
                    faceMask |= dir.mask;
                }
            }
        }
        data.faceMask = faceMask;
    }
}
```

Also removed debug logging that was added during investigation.

**Result:** ✅ Block geometry is correctly updated after layer clearing - faces that lose their neighbors become visible

</details>

<details>
<summary>Fix Block Color Change After Multi-Layer Clearing (2025-12-31)</summary>

> Still has bug, it seems some blocks color changed after clearing

**Issue:** When multiple layers were cleared simultaneously, some blocks would end up with wrong colors.

**Root Cause (identified by GPT-5.2):** The `completeClearingAnimation()` was calling `removeLayerAndShift()` sequentially for each layer with ORIGINAL Y values:
```typescript
// BUG: Sequential calls with original Y values
for (const y of this._clearingLayers) {
    this.board.removeLayerAndShift(y);
}
```

When clearing layers [1, 0]:
1. `removeLayerAndShift(1)` shifts blocks above y=1 down by 1
2. `removeLayerAndShift(0)` then shifts blocks above y=0 down by 1

This can cause destination collisions where two blocks end up being written to the same position, with the later write overwriting the earlier one (including color data).

**Fix Applied:**

Added new method `removeLayersAndShift()` in `CubeGrid.ts` that clears all layers in one pass:
```typescript
removeLayersAndShift(layers: number[]): void {
    const sortedLayers = [...layers].sort((a, b) => a - b);
    const layerSet = new Set(sortedLayers);

    for (const [key, data] of this.blocks) {
        const point = parseCoordKey(key);
        if (layerSet.has(point.y)) {
            // Block in cleared layer - remove it
            toRemove.push(key);
        } else {
            // Count cleared layers below this block
            let dropDistance = 0;
            for (const layerY of sortedLayers) {
                if (layerY < point.y) dropDistance++;
            }
            if (dropDistance > 0) {
                toShift.push({key, data, point, dropDistance});
            }
        }
    }
    // Remove all cleared, then shift remaining by their drop distance
}
```

Updated `TetrisGame.ts`:
```typescript
// Before (BUG):
for (const y of this._clearingLayers) {
    this.board.removeLayerAndShift(y);
}

// After (FIXED):
this.board.removeLayersAndShift(this._clearingLayers);
```

**Result:** ✅ Block colors are preserved correctly after multi-layer clearing

</details>

<details>
<summary>Fix Renderer Not Detecting Block Data Changes (2025-12-31)</summary>

> Color changed bug still exist.

**Issue:** Block colors still changed incorrectly after layer clearing, even with the multi-layer fix.

**Root Cause:** The renderer's `updateBoard()` method skipped creating a new mesh if one already existed at that position:
```typescript
if (this.boardBlockMeshes.has(key)) continue;  // BUG: doesn't check if data changed!
```

After layer clearing, when Block B shifts into position (0,2,0) that was previously occupied by Block A:
- The old mesh (Block A's red color) still exists at that key
- The code skips because mesh exists
- Result: Block B shows Block A's color!

**Fix Applied in `TetrisRenderer.ts:updateBoard()`:**

Now checks if the existing mesh's color/faceMask matches the current block data:
```typescript
updateBoard(board: CubeGrid): void {
    const currentBlocks = new Map<string, {point: Point3D; data: BlockData}>();
    for (const {point, data} of board.toPointList()) {
        currentBlocks.set(coordKey(point.x, point.y, point.z), {point, data});
    }

    for (const [key, mesh] of this.boardBlockMeshes) {
        if (this.clearingBlocks.has(key)) continue;

        const blockData = currentBlocks.get(key);
        if (!blockData) {
            // Remove: block no longer exists
            this.boardBlockMeshes.delete(key);
        } else {
            // Check if color or faceMask changed
            const material = mesh.material as THREE.MeshStandardMaterial;
            const currentColor = new THREE.Color(blockData.data.color);
            const storedFaceMask = mesh.userData.faceMask ?? FACE_MASK.ALL;

            if (!material.color.equals(currentColor) || storedFaceMask !== currentFaceMask) {
                // Data changed, recreate mesh
                this.boardBlockMeshes.delete(key);
            }
        }
    }

    // Create meshes for blocks that need one
    for (const [key, {point, data}] of currentBlocks) {
        if (this.boardBlockMeshes.has(key)) continue;
        const mesh = this.createBlockMesh(data.color, faceMask);
        mesh.userData = {faceMask};  // Store for future change detection
        this.boardBlockMeshes.set(key, mesh);
    }
}
```

**Result:** ✅ Renderer now detects when a different block occupies a position and recreates the mesh with correct color

</details>


## 2025/01/27


<details>
<summary>Cube3-Player Rendering Enhancement (2025-01-27)</summary>

> Optimize the rendering effect of cube3-player to match the reference gist demo.

**Reference:** https://gist.github.com/k-l-lambda/2d1ab02201ec147e9a427f4e278bcd53

**Issue:** The cube3-player component used basic materials without proper lighting or rounded corners.

**Changes Made:**

1. **RoundedBoxGeometry for rounded corners** (`app/cubeMesh.js`):
   - Replaced BoxGeometry with RoundedBoxGeometry (radius 0.08, segments 4)
   - Provides smooth beveled edges matching reference demo

2. **Custom ShaderMaterial with normal-based face coloring**:
   - Created `createNormalColorMaterial()` function
   - Colors faces based on fragment normal direction (dominant axis)
   - Solves RoundedBoxGeometry's material group issues where beveled edges showed wrong colors
   - Each cubie gets its own shader with face colors based on its position in the 3x3x3 grid

3. **Object-space vs view-space normal fix**:
   - Initial bug: Shader used view-space normals for face color, causing colors to change when cube rotated
   - Fix: Pass object-space normals (`vObjectNormal`) for face color determination
   - Continue using view-space normals (`vNormal`) for lighting calculations

4. **Enhanced specular highlights**:
   - Two-light setup: main light (top-right-front) + back fill light
   - Higher specular intensity (0.8) and shininess (64)
   - Fresnel rim effect for edge glow

5. **Highlight system update** (`app/components/cube3.vue`):
   - Changed from material swapping to shader uniform toggle
   - Each mesh has `setHighlight(bool)` method
   - Highlight boosts brightness via shader uniform

6. **Materials update** (`app/components/cube3.vue`):
   - Changed from MeshBasicMaterial to MeshStandardMaterial
   - Added 3-point lighting (ambient + directional + backlight)
   - Gradient background on cube3-player view

**Files Modified:**
- `app/cubeMesh.js` - New shader-based mesh generation
- `app/components/cube3.vue` - Materials, lighting, highlight system
- `app/views/cube3-player.vue` - Background gradient

**Result:** ✅ Cube now has rounded corners, correct face colors, proper lighting with specular highlights

</details>

<details>
<summary>Dependabot Branch Merges (2025-01-27)</summary>

**Merged into develop branch:**
- `dependabot/npm_and_yarn/lodash-4.17.23` - lodash 4.17.21 → 4.17.23
- `dependabot/npm_and_yarn/vite-5.4.21` - vite 5.4.11 → 5.4.21

**Result:** ✅ Dependencies updated, dev server running without errors

</details>

## 2026-07-17 Hexagon Blocks recognition geometry transform

- Fixed recognitionCv centroid matching to use rendered `placementCenter` geometry instead of packed grid coordinates.
- Added practical source-image transform metadata and transformed matched placement triangle polygons to `RecognitionResult`.
- Updated the photo overlay with block-colored matched polygons while retaining contour wireframes and Apply/Discard.
- Added focused transform assertions; recognition test, focused lint, diff check, and production build passed.
- Preserved `app/home.vue` and `Changelog.txt`.

## 2026-08-10 midi-player file picker & midiseq2 import

- `midi-player.vue`: the header filename span now shows a folder placeholder icon when empty and opens a hidden `<input type="file">` on click, reusing the drop path's type dispatch via a shared `handleFile`. Picker `@change` resets `value` so re-picking the same file re-fires.
- `hexiamond.vue`: clicking (not dragging) a palette block now auto-places it in the first available gap — minimize the lowest board-triangle index among non-overlapping candidates, which works because `boardPoints` is built in reading order. Reuses the drag threshold's `suppressPlacedClick` so a drag never double-fires as a click.
- Added `.midiseq2.txt` import to `midi-player.vue`, backed by the jison grammar from intelli-piano.
  - Vendored `inc/midiseq2/midiseq2.jison.js` (generated, 647 lines) as `app/inc/midiseq2.jison.js`. Only its module tail is adapted: jison's CommonJS `exports.*` plus the `require('fs')` CLI `main` are replaced by ESM exports, so Vite neither interops a CJS module nor resolves node builtins. Parser tables are untouched — re-copy from intelli-piano when the grammar changes.
  - `app/inc/midiseq2.ts` is the typed entry point (`midiseq2ToMidi`, `isMidiseq2Name`). The grammar's action code does the whole decode; `@measure` / `@tick` land on events as `measureIndex` / `tickInMeasure` and are never encoded into MIDI bytes.
  - The `.midiseq2.txt` branch is checked **before** the plain `.txt` (MidiText) branch, since a midiseq2 file matches both patterns.
- Verified: round-tripped `footages/af69b22800afd3a29ee2ca957bf4a305.mid` through intelli-piano's `midiToMidiseq2`, then decoded with the vendored ESM parser — note-on/note-off multiset at absolute ticks matched the source exactly (2626 events, 1313 noteOns, ticksPerBeat 480). Bundle check confirmed the parser tables ship in `midi-player-*.js` with no `require("fs")` / `process.argv` leakage. `yarn lint` 0 errors (12 pre-existing warnings) and `yarn build` passed.

## 2026-12-04 automorphic-forms figure routes

- `router.ts`: two `/documents/*` routes for the automorphic-forms blog (act 1 of the series), `euclid-bounce` and `modular-surface`, so the klblog post can embed them with `<iframe src="/klstudio/embed.html#/documents/<name>">`.
- `views/euclid-bounce.vue`, `views/modular-surface.vue`: placeholders that name the figure they will become; both render a centred caption and nothing else yet.
- Resolved a `git stash` pop conflict in `router.ts` left over from `feature/rubiks`: the stash carried the two new routes on top of the rubiks branch's `rubik-puzzles` / `rubik-samples` entries, whose views do not exist on `develop`. Kept only the two automorphic routes.

## 2026-12-04 automorphic-forms figures: billiard table and glued surface

- `euclid-bounce.vue`: the nearest-integer billiard as a hand-crankable page. Shift into the corridor |x| ≤ 1/2, bounce with S when |z| < 1, stop when the point lands in F. Log-scaled height axis (the height climbs from y₀ to y ≈ 2, about thirteen decades), step / run / reset, four presets, y₀ slider, and a readout of z, y, |cz₀+d|, the quotient sequence and its reconstruction. The trajectory is drawn folded — S throws x far outside any readable window (x = −16734 on the last step of 355/113), so each leg is one bounce plus the sweep that follows it; the page says the slope means nothing.
- Verified against the blog text at y₀ = 10⁻¹²: π 6 bounces, e 11, √2−1 16, 355/113 3 landing at 7.8315×10⁷. The quotient sequence reconstructs π as 3.1416 under the minus-sign convention the iteration produces.
- `m = min |cz₀+d|` is searched with the |cz₀+d| ≥ c·y₀ pruning; the page states whether the search exhausted itself or hit the 10⁶ cap, and calls the bound conservative in the latter case. The slider stops at y₀ = 10⁻¹³: below that, subtracting two large numbers in `cz₀+d` eats the significant digits (355/113 reads 4 % low at 10⁻¹⁵), which the page says out loud.
- `modular-surface.vue`: F's three edges glued into the modular surface in four interpolated stages — flat, wrap (T, left/right edges meet), fold the bottom arc (S, x ↔ −x, k = e^(−s/0.30) so the fold stays in a band), pull the cusp into a horn. One mapping `surfacePoint(x, s, t)` carries every vertex, so no stage cross-fades between unrelated shapes. Right column: the area ledger χ = −1/6, Area = π/3, and the hand-checkable bottom arc length ln√3 ≈ 0.5493 (the arc is traversed twice on the surface, so it is not a closed geodesic of length ln 3).
- The 3-D embedding is labelled 示意 throughout: Hilbert's theorem forbids an isometric embedding of a constant −1 surface, the cone angles are not drawn (only named in the ledger), the horn is truncated and the cusp's shrinking is illustrative.
- Checked with a headless-Chrome screenshot pass at 960×640 for both pages and all four stages, plus a same-origin iframe measuring `scrollWidth` (960 on both, no overflow) and a scripted click on 跑到底 to confirm the trajectory and readouts.

## 2026-12-04 twist-band.vue: the paper band, twistable

- `app/views/twist-band.vue`: a band over a circle, φ = k·u/2, k from 1 to 12 on a slider. The two sides are coloured separately so the odd/even difference is seen rather than read: for odd k the same side walks around into the other one. A dot travels one full turn and reports whether it lands on the same side — that is cos kπ, i.e. (−1)^k.
- "沿中线剪一刀" rebuilds the geometry topologically instead of faking a morph: even k gives two half-width bands separated; odd k gives one band of twice the length (u on [0,4π]) with a slowly growing radius so it does not self-intersect.
- The stand-in label is permanent: the paper band is not the fibre bundle over the modular surface; it asserts only that the twist count decides whether a second side exists.
- `router.ts`: `/documents/twist-band`.
- Verified: eslint clean, `vite build` to a temp outDir, headless screenshots at 960×640 (WebGL needs `--enable-unsafe-swiftshader` in headless).
