# Flight review

Game commit `14efefb` based on `2f65a918366aba12e5075463ea0f7f1ce6785914`. Only `orbital-lab-v65-art/` changes. Chromium 156.0.8078.79 on Linux, headless Playwright, SwiftShader enabled. No handset or native iOS performance measurement.

## Browser evidence

Each link opens a frame from a running browser. Baselines were captured before implementation. The paired captures freeze the animation scheduler and step the real update and draw functions at 1/60 s. Test profiles supply credits and XP, isolate each boss near the ship and invoke a blast and settlement for reproducible framing. They do not represent a naturally completed sortie. The live rows use real-time input from a clean profile. No test mode is shipped in the game.

| Scene | V6.5 | Art | Compact V6.5 | Compact Art |
| --- | --- | --- | --- | --- |
| fleet | [932×430](evidence/before/932/fleet.jpg) | [932×430](evidence/after/932/fleet.jpg) | [667×375](evidence/before/667/fleet.jpg) | [667×375](evidence/after/667/fleet.jpg) |
| equipment | [932×430](evidence/before/932/equipment.jpg) | [932×430](evidence/after/932/equipment.jpg) | [667×375](evidence/before/667/equipment.jpg) | [667×375](evidence/after/667/equipment.jpg) |
| slots | [932×430](evidence/before/932/slots.jpg) | [932×430](evidence/after/932/slots.jpg) | [667×375](evidence/before/667/slots.jpg) | [667×375](evidence/after/667/slots.jpg) |
| fighter | [932×430](evidence/before/932/fighter.jpg) | [932×430](evidence/after/932/fighter.jpg) | [667×375](evidence/before/667/fighter.jpg) | [667×375](evidence/after/667/fighter.jpg) |
| bomber | [932×430](evidence/before/932/bomber.jpg) | [932×430](evidence/after/932/bomber.jpg) | [667×375](evidence/before/667/bomber.jpg) | [667×375](evidence/after/667/bomber.jpg) |
| cruiser | [932×430](evidence/before/932/cruiser.jpg) | [932×430](evidence/after/932/cruiser.jpg) | [667×375](evidence/before/667/cruiser.jpg) | [667×375](evidence/after/667/cruiser.jpg) |
| razor | [932×430](evidence/before/932/razor.jpg) | [932×430](evidence/after/932/razor.jpg) | [667×375](evidence/before/667/razor.jpg) | [667×375](evidence/after/667/razor.jpg) |
| barrage | [932×430](evidence/before/932/barrage.jpg) | [932×430](evidence/after/932/barrage.jpg) | [667×375](evidence/before/667/barrage.jpg) | [667×375](evidence/after/667/barrage.jpg) |
| bastion | [932×430](evidence/before/932/bastion.jpg) | [932×430](evidence/after/932/bastion.jpg) | [667×375](evidence/before/667/bastion.jpg) | [667×375](evidence/after/667/bastion.jpg) |
| ironwing | [932×430](evidence/before/932/ironwing.jpg) | [932×430](evidence/after/932/ironwing.jpg) | [667×375](evidence/before/667/ironwing.jpg) | [667×375](evidence/after/667/ironwing.jpg) |
| salvo | [932×430](evidence/before/932/salvo.jpg) | [932×430](evidence/after/932/salvo.jpg) | [667×375](evidence/before/667/salvo.jpg) | [667×375](evidence/after/667/salvo.jpg) |
| pause | [932×430](evidence/before/932/pause.jpg) | [932×430](evidence/after/932/pause.jpg) | [667×375](evidence/before/667/pause.jpg) | [667×375](evidence/after/667/pause.jpg) |
| report | [932×430](evidence/before/932/report.jpg) | [932×430](evidence/after/932/report.jpg) | [667×375](evidence/before/667/report.jpg) | [667×375](evidence/after/667/report.jpg) |
| bomber-dock | — | [932×430](evidence/after/932/bomber-dock.jpg) | — | [667×375](evidence/after/667/bomber-dock.jpg) |
| cruiser-dock | — | [932×430](evidence/after/932/cruiser-dock.jpg) | — | [667×375](evidence/after/667/cruiser-dock.jpg) |
| audio | — | [932×430](evidence/after/932/audio.jpg) | — | [667×375](evidence/after/667/audio.jpg) |
| loss | — | [932×430](evidence/after/932/loss.jpg) | — | [667×375](evidence/after/667/loss.jpg) |
| fallback | — | [932×430](evidence/after/932/fallback.jpg) | — | [667×375](evidence/after/667/fallback.jpg) |
| live | — | [932×430](evidence/after/932/live.jpg) | — | [667×375](evidence/after/667/live.jpg) |

Bomber shows a missile, Barrage shows a beam and hostile rounds, and salvo shows the beam and blast. Fallback shows the cruiser with relief disabled. The separate regression suite also disables WebGL at initial load.

## Reproduction

Use Python with Playwright and Chromium, and start the server as in README. From the repository root run the following commands.

```sh
node --check orbital-lab-v65-art/game.js
python -B orbital-lab-v65-art/qa/check.py
python -B orbital-lab-v65-art/qa/events.py
python -B orbital-lab-v65-art/qa/live.py
python -B orbital-lab-v65-art/qa/screens.py
python -B orbital-lab-v65-art/qa/screens.py art
```

The screenshot scripts expect /usr/bin/chromium. The last two commands regenerate paired evidence. The panoramic experiment was a temporary stylesheet trial.

## Results

* Syntax passed. The logic suite recorded no page exceptions, failed requests, external requests or HTTP errors. Verified fresh profile, V6.5 preference, malformed V6.5 fallback to V6.4, byte-preserved source saves, upgrade and reload, purchase gates and prices, 3/4/5 slots, hull and quality upgrades, blueprint requirements and level retention.
* Verified 150 s warning and 180 s pursuit, all four contact cues and volleys, Bastion and Ironwing telegraphs, kills, guaranteed legendary pickup, extraction, interruption, loss, XP retention and duplicate settlement rejection. Tested shield break and recharge, rare pickup, voice saturation at 16, mute and volume persistence, and operation without Web Audio. Audio events and graph behavior were checked programmatically. No speaker listening test.
* Actual two-pointer touch events, release cooldown, resume, portrait guard and simulated visibility change passed. Live input runs used the real animation loop, tapped equipment and upgraded a gun, launched, moved with boost, paused, resumed and attempted extraction. Both recorded two kills in just over three seconds.
* Fixed seed 718, fresh profiles with the selected ship enabled, circular stick input, 11,100 steps per flight. Compared serialized RNG, coordinates, heading, hull, shield, kills, run, profile, enemies, bullets, loot and mounts every 60 steps. All 1,110 paired snapshots matched. Last sampled kills by ship were 90 / 94 / 95 with WebGL and 88 / 94 / 95 with 2D. V6.5 already distinguishes mount elevation between renderers. Comparisons use like-for-like renderers. No balance change for earlier cruiser failures.

### Frame intervals

Real requestAnimationFrame timestamps, 200 intervals after warmup. A live cruiser faced eight high-HP targets including the bosses, 90 additional long-lived shots and one extra blast every sixth frame. Separate desktop runs with mobile viewport sizes. These short samples do not establish sustained phone performance.

| Viewport | Requested DPR | Mean FPS | Median | p95 | Worst | Peak FX |
| --- | --- | --- | --- | --- | --- | --- |
| 932×430 | 1 | 59.7 | 16.7 ms | 16.8 ms | 33.3 ms | 132 |
| 667×375 | 2 (capped at 1.7) | 57.4 | 16.7 ms | 16.8 ms | 33.4 ms | 132 |

### Corrections and self-review

Initial review caught cropped boss atlas rows, isolated gun mounts, a radar mask hiding offscreen markers, compact slot wrapping, a strut variable error and cruiser replay divergence from reordering floating-point arithmetic. Corrected and reran checks. The final CSS also shortens slot labels and masks the report illustration beneath reward text.

| Area | Score | Evidence and remaining risk |
| --- | --- | --- |
| Cohesion | 22/25 | Dock lighting and gold stripes carry through three hulls. Inherited regular enemies and equipment icons remain visually distinct. |
| Usability | 17/20 | Two target layouts and live touches verified. Secondary labels remain small and long descriptions can scroll. Physical notch and thumb testing still needed. |
| Ship and environment | 18/20 | Seven distinct silhouettes, depth layers and thrust placement. Generated showcase and overhead views differ in fine panel and turret details. Relief is shallow geometry. |
| VFX and audio | 17/20 | Salvo, shield and pickup cues, capped voices, and hostile rounds drawn above explosions. Dense overlaps and speaker mix need human review. |
| Performance and stability | 13/15 | Matched replays and measured desktop performance. Real phones, Safari and long thermal runs remain untested. |

**87/100** provisional self-assessment. Human review and physical device testing remain release gates for a commercial build.
