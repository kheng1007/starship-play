# Reproducible reinforcement estimates

Each pair is mean / p95. 20,000 independent paths per scenario, seed 66. Prices per attempt in gold + cores. Hull first, then a single slot.

| Target | Base % | AEGIS | RAPTOR | VANGUARD | Attempts | Boosted |
|---|---|---|---|---|---|---|
| 2 | 100 | 35+0 / 25+0 | 50+0 / 40+0 | 65+0 / 50+0 | 1.00 / 1.00 | 1.00 / 1.00 |
| 3 | 100 | 40+0 / 30+0 | 55+0 / 45+0 | 75+0 / 60+0 | 1.00 / 1.00 | 1.00 / 1.00 |
| 4 | 100 | 45+0 / 35+0 | 65+0 / 55+0 | 90+0 / 70+0 | 1.00 / 1.00 | 1.00 / 1.00 |
| 5 | 100 | 50+0 / 40+0 | 75+0 / 60+0 | 100+0 / 80+0 | 1.00 / 1.00 | 1.00 / 1.00 |
| 6 | 100 | 60+0 / 45+0 | 85+0 / 70+0 | 110+0 / 90+0 | 1.00 / 1.00 | 1.00 / 1.00 |
| 7 | 100 | 65+0 / 50+0 | 95+0 / 75+0 | 125+0 / 100+0 | 1.00 / 1.00 | 1.00 / 1.00 |
| 8 | 100 | 70+0 / 55+0 | 100+0 / 80+0 | 135+0 / 110+0 | 1.00 / 1.00 | 1.00 / 1.00 |
| 9 | 100 | 75+0 / 60+0 | 110+0 / 90+0 | 150+0 / 120+0 | 1.00 / 1.00 | 1.00 / 1.00 |
| 10 | 100 | 90+1 / 70+1 | 130+1 / 105+1 | 175+1 / 140+1 | 1.00 / 1.00 | 1.00 / 1.00 |
| 11 | 80 | 90+0 / 70+0 | 130+0 / 105+0 | 175+0 / 140+0 | 1.23 / 2.00 | 1.00 / 1.00 |
| 12 | 70 | 95+0 / 75+0 | 140+0 / 110+0 | 185+0 / 150+0 | 1.39 / 3.00 | 1.00 / 1.00 |
| 13 | 60 | 100+1 / 80+1 | 145+1 / 120+1 | 195+1 / 160+1 | 1.60 / 3.00 | 1.00 / 1.00 |
| 14 | 50 | 110+0 / 85+0 | 155+0 / 125+0 | 210+0 / 170+0 | 1.87 / 4.00 | 1.00 / 1.00 |
| 15 | 40 | 115+0 / 90+0 | 165+0 / 135+0 | 220+0 / 180+0 | 2.20 / 5.00 | 1.22 / 2.00 |
| 16 | 35 | 120+1 / 95+1 | 175+1 / 140+1 | 235+1 / 190+1 | 2.45 / 5.00 | 1.36 / 3.00 |
| 17 | 30 | 125+0 / 100+0 | 185+0 / 145+0 | 245+0 / 195+0 | 2.72 / 6.00 | 1.56 / 3.00 |
| 18 | 25 | 140+0 / 110+0 | 200+0 / 160+0 | 270+0 / 215+0 | 3.03 / 7.00 | 1.77 / 4.00 |
| 19 | 20 | 150+1 / 120+1 | 220+2 / 175+2 | 295+3 / 235+3 | 3.43 / 7.00 | 2.07 / 4.00 |
| 20 | 15 | 175+1 / 140+1 | 255+2 / 205+2 | 345+3 / 275+3 | 3.92 / 8.00 | 2.43 / 5.00 |

Planning case per active minute including pickups and settlement overhead. 22 regular and two elite pickups (278 gold) plus one Razor per two minutes for a starter, one Barrage per two minutes for the bomber and one Bastion per two minutes for the cruiser. Each run banks all pickups. Times use the slower of the two resources and exclude playback and menus. Ad case assumes completion for all eligible attempts and all settlements, an optimistic ceiling.

| Ship | Track to 20 | Ads | Attempts | Gold | Cores | Minutes |
|---|---|---|---|---|---|---|
| AEGIS | hull | no | 32.82 / 41.00 | 3648.15 / 4840.00 | 12.38 / 19.00 | 24.76 / 38.00 |
| AEGIS | hull | yes | 23.41 / 27.00 | 2407.79 / 3020.00 | 7.87 / 11.00 | 7.87 / 11.00 |
| AEGIS | slot | no | 32.78 / 41.00 | 2876.51 / 3815.00 | 12.35 / 19.00 | 24.70 / 38.00 |
| AEGIS | slot | yes | 23.41 / 27.00 | 1898.55 / 2385.00 | 7.86 / 11.00 | 7.86 / 11.00 |
| AEGIS | all | no | 131.18 / 147.00 | 12279.01 / 14245.00 | 49.47 / 62.00 | 98.94 / 124.00 |
| AEGIS | all | yes | 93.74 / 102.00 | 8116.68 / 9135.00 | 31.58 / 38.00 | 31.58 / 38.00 |
| RAPTOR | hull | no | 32.83 / 41.00 | 5293.21 / 7035.00 | 19.71 / 31.00 | 15.16 / 21.33 |
| RAPTOR | hull | yes | 23.43 / 27.00 | 3496.46 / 4390.00 | 12.38 / 19.00 | 4.91 / 6.33 |
| RAPTOR | slot | no | 32.78 / 41.00 | 4242.51 / 5630.00 | 19.74 / 31.00 | 13.69 / 20.67 |
| RAPTOR | slot | yes | 23.43 / 27.00 | 2808.71 / 3525.00 | 12.40 / 19.00 | 4.32 / 6.33 |
| RAPTOR | all | no | 164.01 / 182.00 | 22269.93 / 25455.00 | 98.56 / 123.00 | 66.68 / 82.00 |
| RAPTOR | all | yes | 117.06 / 126.00 | 14718.07 / 16340.00 | 61.92 / 76.00 | 21.20 / 25.33 |
| VANGUARD | hull | no | 32.82 / 41.00 | 7100.26 / 9430.00 | 26.94 / 44.00 | 15.17 / 20.15 |
| VANGUARD | hull | yes | 23.41 / 27.00 | 4686.52 / 5910.00 | 16.87 / 27.00 | 5.01 / 6.31 |
| VANGUARD | slot | no | 32.87 / 41.00 | 5709.05 / 7580.00 | 27.11 / 44.00 | 12.20 / 16.20 |
| VANGUARD | slot | yes | 23.44 / 27.00 | 3763.85 / 4730.00 | 16.91 / 27.00 | 4.02 / 5.05 |
| VANGUARD | all | no | 196.80 / 216.00 | 35563.70 / 40105.00 | 162.10 / 201.00 | 75.99 / 85.69 |
| VANGUARD | all | yes | 140.58 / 150.00 | 23508.41 / 25885.00 | 101.44 / 124.00 | 25.12 / 27.65 |

Same-level equipment, theoretical continuous direct DPS before rounding and tracking. Boss cells show seconds to kill and cores per minute including radial travel at cruise, five-second extraction and five seconds for pickup and turnaround.

| Ship | Level | Hull | Shield | DPS | Razor | Barrage | Bastion | Ironwing |
|---|---|---|---|---|---|---|---|---|
| AEGIS | 1 | 100 | 65 | 90.0 | 6.56 / 3.13 | 18.44 / 5.49 | 43.33 / 8.10 | 103.33 / 9.96 |
| AEGIS | 5 | 169 | 110 | 152.0 | 3.88 / 3.63 | 10.92 / 7.12 | 25.66 / 11.54 | 61.18 / 15.32 |
| AEGIS | 10 | 325 | 211 | 292.7 | 2.02 / 4.10 | 5.67 / 8.99 | 13.33 / 16.41 | 31.78 / 24.52 |
| AEGIS | 15 | 626 | 407 | 563.5 | 1.05 / 4.39 | 2.95 / 10.41 | 6.92 / 21.01 | 16.50 / 35.65 |
| AEGIS | 20 | 1206 | 784 | 1085.0 | 0.54 / 4.55 | 1.53 / 11.33 | 3.59 / 24.58 | 8.57 / 46.64 |
| RAPTOR | 1 | 180 | 100 | 198.7 | 2.97 / 3.70 | 8.35 / 7.58 | 19.63 / 12.98 | 46.80 / 18.27 |
| RAPTOR | 5 | 304 | 169 | 335.6 | 1.76 / 3.99 | 4.95 / 8.85 | 11.62 / 16.57 | 27.71 / 25.76 |
| RAPTOR | 10 | 585 | 325 | 646.2 | 0.91 / 4.23 | 2.57 / 10.02 | 6.04 / 20.53 | 14.39 / 36.08 |
| RAPTOR | 15 | 1127 | 626 | 1244.2 | 0.47 / 4.37 | 1.33 / 10.76 | 3.13 / 23.43 | 7.47 / 45.55 |
| RAPTOR | 20 | 2170 | 1206 | 2395.7 | 0.25 / 4.44 | 0.69 / 11.19 | 1.63 / 25.30 | 3.88 / 52.74 |
| VANGUARD | 1 | 300 | 180 | 421.6 | 1.40 / 3.92 | 3.94 / 8.83 | 9.25 / 17.11 | 22.06 / 28.11 |
| VANGUARD | 5 | 507 | 304 | 712.1 | 0.83 / 4.07 | 2.33 / 9.58 | 5.48 / 19.77 | 13.06 / 35.62 |
| VANGUARD | 10 | 976 | 585 | 1371.0 | 0.43 / 4.19 | 1.21 / 10.19 | 2.84 / 22.17 | 6.78 / 43.78 |
| VANGUARD | 15 | 1878 | 1127 | 2639.8 | 0.22 / 4.25 | 0.63 / 10.53 | 1.48 / 23.67 | 3.52 / 49.69 |
| VANGUARD | 20 | 3617 | 2170 | 5082.7 | 0.12 / 4.28 | 0.33 / 10.72 | 0.77 / 24.53 | 1.83 / 53.44 |

Sequential unlocks from a new account with no other spending. 24 regular/elite kills per minute with 12% elite probability, one Razor per two minutes, all drops recovered, payments every 2 minutes. XP gates 420 and 1540. Gold required 850 then 2500 with 80 initial. Times include waiting for settlement. The ad scenario doubles gold only here, XP stays fixed.

| Double settlement | RAPTOR minutes | VANGUARD cumulative minutes |
|---|---|---|
| no | 3.99 / 4.00 | 11.12 / 12.00 |
| yes | 2.00 / 2.00 | 6.00 / 6.00 |
