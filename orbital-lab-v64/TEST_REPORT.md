# Starship Evolution V6.4 — balance test report
Base: dfd822d7432bc50f0452b9bb52f509556b4c741b. V6.3 untouched. No new assets or SDK; existing v4 profile schema maintained, isolated v64 save key with v63 fallback.
## Balance targets (not measured player outcomes)
- Ship 2: level 4, 850 credits; ship 3: level 8, 2500 credits. Starting 80 credits. 20 regular kills + Razor = 320 gross credits, 520 XP before actual pickup/death; target 3–5 successful sorties to buy bomber with modest upgrades, cruiser later. Not guaranteed.
- Upgrade levels 1–10: 14% multiplicative per level; hull +0–10: 14% per level, armor +2 percentage points per level (max 20%). Shield recharge 10%/s +1.2 percentage points per quality, 4s delay.
- Level cost 35 * 1.40^(level-1) * ship economy multiplier (1 / 1.6 / 2.5), rounded upward to five. Hull starts 70. Quality green/blue/purple 80/180/380 times ship economy multiplier. Orange/red are drop-only blueprints, per vessel; level preserved. Orange 0.15% regular, 2.5% elite, 5%/12%/22% miniboss, guaranteed super boss; red 7% super boss. Rates conditional on kill, loot pickup and settlement still required.
- Regular HP 90, reward 12; elite HP 260, reward 36; mini HP 650/1900/4800, reward 80/220/480; super boss HP 22000, reward 1000. XP 20/65/120/260/500/850. Same 3-minute hunt and voluntary extraction.
- Max fighter slot level cost 1735 credits; hull 4910. Full maxing not required to buy next ship.
## Future curve (math projection only; tier 4–10 not implemented)
Tier | base HP | max hull HP | mythic L10 gun damage per shot
---|---:|---:|---:
1 | 100 | 371 | 79
2 | 180 | 667 | 130
3 | 300 | 1112 | 213
4 | 900 | 3336 | 640
5 | 2700 | 10009 | 1920
6 | 8100 | 30028 | 5761
7 | 24300 | 90085 | 17282
8 | 72900 | 270256 | 51847
9 | 218700 | 810769 | 155540
10 | 656100 | 2432308 | 466619
## Verification
JavaScript parsed using new Function; 34/34 mocked DOM/storage logic checks passed:
- valid fresh profile
- 3/4/5 slots
- all fresh items common level one
- ship unlocks
- normal HP
- positive ascending quality
- v63 profile imports unchanged
- malformed new save falls back
- insufficient ship purchase rejected
- first weapon upgrade
- weapon cost monotonic
- hull cost monotonic
- hull cost agrees with charge
- shield grows separately
- orange unavailable without blueprint
- orange blueprint retains level
- red unavailable without red blueprint
- ship purchase charges exact cost
- cruiser purchase fresh equipment
- old ship progress preserved
- launch succeeds
- boss hp and mini hierarchy
- boss speed capped
- normal reward
- mini reward and count
- boss guaranteed orange and credit drop
- loss settlement
- duplicate settlement blocked
- second launch
- extraction settlement
- saved profile valid
- future tier 10 hull >1M at max
- future tier 10 base gun max >100k
- three scripted flight simulations finite
Three scripted flights, fixed circular movement, automatic fire, mocked canvas and storage, up to 180 seconds each:
```json
[
  {
    "ship": "fighter",
    "elapsed": 180,
    "kills": 26,
    "coins": 144,
    "xp": 520,
    "miniKills": 0,
    "hull": 100,
    "shield": 65,
    "ended": false
  },
  {
    "ship": "bomber",
    "elapsed": 180,
    "kills": 92,
    "coins": 780,
    "xp": 2665,
    "miniKills": 1,
    "hull": 180,
    "shield": 100,
    "ended": false
  },
  {
    "ship": "cruiser",
    "elapsed": 180,
    "kills": 92,
    "coins": 552,
    "xp": 2765,
    "miniKills": 2,
    "hull": 300,
    "shield": 180,
    "ended": false
  }
]
```
Not human playtesting, no browser WebGL or audio or mobile FPS measurements. Estimates require live mobile tuning; no guarantee of playtime or difficulty. No commercial submission. 
