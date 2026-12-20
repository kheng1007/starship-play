# Starship Evolution · Kepler Reach

V6.5 Art Director Edition · Issue #1 · branch `art/kepler-v65`

![Flight deck](evidence/after/932/fleet.jpg)
![Ironwing encounter](evidence/after/932/salvo.jpg)

## Play

From the repository root run `python3 -m http.server 4173` and open [the flight deck](http://localhost:4173/orbital-lab-v65-art/) in landscape. [Original V6.5](http://localhost:4173/orbital-lab-v65/) remains available. Serve the parent directory so the two equipment icons in `../assets/` resolve. No build, CDN, account, ad or paid service is needed.

Select a ship, spend credits on hull or fixed equipment, and launch. Steer with the left stick or WASD / arrows. Hold the playfield with a second finger or use Space for boost. The guns track automatically. Collect dropped loot. Tap Extract and avoid damage for five seconds. Ironwing begins pursuit at 03:00 unless already engaged or destroyed. Audio controls are in the header and pause menu.

Same-origin local storage is required to see an earlier save. The game reads `starship.evolution.v65.art`, its backup, then V6.5 and V6.4 with backups, then the older V6.5 import chain. Only the new profile and its backup are written. Audio uses `starship.sfx.v65.art` and `kepler.volume`. A new origin, including a separate cloud preview, normally starts fresh.

## Changes and review

* Replaced the three-panel dock with a lit bay, a hero view per hull, a two-tab refit area and a consistent launch position. The [alternative panoramic direction](evidence/alternative.jpg) offered more scenery, but three horizontal cards left little room for prices on compact displays. The final side list keeps equipment and fleet actions in the same thumb zone.
* Pale armor, graphite machinery, amber actions and teal readiness markers carry from dock to flight. AEGIS uses a spear nose, RAPTOR exposed twin nacelles and VANGUARD a split bow. The opposing silhouettes are a crescent, paired missile blocks, an armored disc and serrated wings. The planet, stars and nearby rocks move at separate rates.
* Retained the Canvas game loop and cached WebGL player relief with Canvas fallback. Enemies use shared sprites in both paths. The original dimensions and operation order in mountPos preserve firing geometry. The boss alert, exhaust, shield pulses, layered explosions and pickup sparks use no new gameplay random draws. Bastion's aiming lines now match its existing ±0.12 radian spread.
* Added volume, contact and recharge sounds, layered weapon transients and visibility pause. Reused the V6.5 synthesized effects and their independent noise seed. No music. The pause screen includes control help.

[Verification, screenshots and self-review](TEST_REPORT.md)

## Asset inventory

| Files | Origin and commercial-use status |
| --- | --- |
| art/dock.webp, reach.webp, ship0–5.webp, boss0–3.webp, asteroid_1–3.webp, plume.webp | Created for this build with OpenAI image generation. Local atlas slicing and WebP encoding via ImageMagick. Commercial use subject to the applicable OpenAI terms. No purchased or externally downloaded art. Exclusivity and trademark clearance are unverified. |
| art/enemy.webp and explosion_00–05.webp | Extracted from the specified V6.5 HTML. Original repository materials. |
| ../assets/gun_barrel.png and missile_pod.png | Existing repository icons, referenced in place. |
| SVG insignia and controls, generated effects, shaders and SFX | New drawing and synthesis code plus modifications to V6.5 project code, including inherited laser and shield icons. No third-party audio samples or bundled fonts. |

The checkout has no standalone license establishing commercial rights for inherited project materials. Confirm those rights before outside distribution. QA tools and screenshots are separate from runtime assets.
