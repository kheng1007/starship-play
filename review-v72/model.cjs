// Actual prices and probability law, stochastic session assumptions. Run from any cwd.
const next = require("../orbital-lab-v72/rules.js");
const prev=require("../play-v71/rules.js");
const N = 3000;
let seed = 67005;
const rand = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
function stat(a) {
  a.sort((x, y) => x - y);
  return [a[N / 2 - 1], a[Math.ceil(N * 0.95) - 1]]
    .map((v) => v.toFixed(1))
    .join(" / ");
}
const modes = [
  ["Learning", 17, 0.7, 0.31, 0.58, 18, 0],
  ["Standard", 25, 0.85, 0.17, 0.79, 12, 0],
  ["Skilled", 32, 0.95, 0.055, 0.94, 7, 0],
];
function path(R, [, kills, pick, loss, skill, menu, ads, speed]) {
  let open=false, sorties = 0,
    bonus = 0;
  let gold = 80,
    cores = 0,
    time = 0,
    flight = 0,
    xp = 0,
    wins = 0,
    miss = 0,
    stage = 0,
    best = 0,
    cd = 0;
  let results = [],
    last = 0,
    g = 0,
    c = 0,
    f = 0;
  function snapshot() {
    const period = (time - last) / 60;
    results.push([
      time / 60,
      period,
      g / period,
      c / period,
      miss - f,
      bonus / period,
      flight / 60,
    ]);
    bonus = 0;
    f = miss;
    g = c = 0;
    last = time;
  }
  function sortie() {
    // Once Bastion is secured, farm in the yard. Drop back to lower bosses while gearing up.
    const ice = stage >= 2 || (stage === 1 && wins & 4 && best >= 9 && (R===prev||open));
    const zone = ice ? R.ice : R;
    const rank = ice
      ? stage === 1
        ? 0
        : stage === 2
          ? best < 6
            ? 0
            : best < 10 || !(wins & 32) || !speed
              ? 1
              : 2
          : stage === 3
            ? best < 7
              ? 1
              : best < 10 || !speed || !(wins & 64)
                ? 2
                : 3
            : best < 8
              ? 2
              : 3
      : stage === 1 && (wins & 4) && best >= 9 && R===next ? 3 : stage + (best >= 6 ? 1 : 0);
    const duration = speed
      ? (ice ? [11, 15, 20, 23] : [12, 16, 20, 26])[rank]
      : 62 + 30 * rand();
    let dead = rand() < loss,
      sec = duration * (dead ? 0.74 : 1);
    let reward = 0,
      star = 0,
      flags = 0;
    let regular = (sec * kills) / 60,
      units = Math.floor(regular + rand());
    // Binomial approximation with random collection efficiency and 12% elites.
    let collected = Math.floor(units * pick + rand());
    reward =
      (zone.normal?.coins ?? 10) * collected +
      (zone.elite ? zone.elite.coins-zone.normal.coins : 19) * Math.floor(collected * 0.12 + rand());
    xp += Math.floor(units * 25.4);
    function boss(b) {
      if (rand() > skill) return;
      if (!ice && b===3)open=true;
      flags |= 1 << (b + (ice ? 4 : 0));
      xp += [120, 260, 500, 850][b];
      if (rand() < Math.min(1, pick + 0.1)) {
        reward += zone.bossGold[b];
        star += zone.bounties[b];
      }
    }
    boss(rank);
    if (!speed && rank > 0 && rand() < 0.65) boss(rank - 1);
    let eventGold = 0;
    if (R.signalPlan) {
      const s = R.signalPlan(++sorties),
        raid = s.type === "raid";
      // Budget time for approach and combat, allow for boss priority and players passing by.
      if (
        !speed &&
        s.type !== "none" &&
        sec >= s.at + (raid ? 13 : 6) &&
        rand() < 0.7 &&
        rand() < (raid ? 0.55 * skill : 0.7 * pick)
      ) {
        eventGold = s.gold;
        reward += eventGold;
      }
    }
    if (dead) {
      eventGold = Math.floor(eventGold / 2);
      reward = Math.floor(reward * 0.5);
      star = Math.floor(star / 2);
    } else wins |= flags;
    flight += sec + (dead ? 0 : 5);
    time += sec + menu + (dead ? 3 : 5);
    if (time >= cd && rand() < ads) {
      reward *= 2;
      eventGold *= 2;
      star *= 2;
      time += 24;
      cd = time + 90;
    }
    bonus += eventGold;
    g += reward;
    c += star;
    gold += reward;
    cores += star;
  }
  const levels = [
    [1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1],
  ];
  function train(ship, n, count) {
    for (let goal = 2; goal <= n; goal++)
      for (let j = 0; j < count; j++) {
        if (levels[ship][j] >= goal) continue;
        let fail = 0;
        for (;;) {
          const q = R.quote(ship, j === 0, goal - 1, fail);
          while (gold < q.gold || cores < q.cores) sortie();
          const ad = q.normal < 100 && time >= cd && rand() < ads;
          if (ad) {
            time += 24;
            cd = time + 90;
          }
          gold -= q.gold;
          cores -= q.cores;
          time += 2.4;
          if (rand() * 100 < (ad ? q.boost : q.normal)) break;
          miss++;
          fail++;
        }
        levels[ship][j] = goal;
        best = Math.max(goal, best);
      }
  }
  for (let k = 0; k < 4; k++) {
    let cost = R.unlocks[k].gold,
      need = R.unlocks[k].cores;
    train(k, 10, 2);
    train(k, k >= 2 ? 9 : 6, levels[k].length);
    while (
      gold < cost ||
      cores < need ||
      !(wins & (1 << (R.unlocks[k].boss - 1 + (R.unlocks[k].sector ? 4 : 0))))
    )
      sortie();
    if(k===1&&R===next)while(!open)sortie();
    gold -= cost;
    cores -= need;
    snapshot();
    wins = 0;
    stage++;
    best = 0;
  }
  // Continue with the strongest cleared farm route, funding earlier ships first.
  train(4, 10, levels[4].length);
  for (let k = 0; k < 5; k++) {
    train(k, 20, levels[k].length);
    snapshot();
  }
  return results;
}
console.log(
  "# Route model • 3,000 paths per row • median / P95\n\n| Build | Policy | Goal | Cumulative min | Stage min | Banked gold/min | Cores/min | Paid failures | Event gold/min | Flight min |\n|---|---|---|---|---|---|---|---|---|---|",
);
for (let R of [prev,next])
  for (let m of modes) {
    seed=67005;
    let rows = Array.from({ length: N }, () => path(R, m));
    for (let [i, name] of [
      "RAPTOR",
      "VANGUARD",
      "VEGA",
      "ATLAS",
      "AEGIS max",
      "RAPTOR max",
      "VANGUARD max",
      "VEGA max",
      "ATLAS max",
    ].entries())
      console.log(
        "| " +
          [
            R===prev?"7.1":"7.2",
            m[0],
            name,
            ...[0, 1, 2, 3, 4, 5, 6].map((j) =>
              stat(rows.map((row) => row[i][j])),
            ),
          ].join(" | ") +
          " |",
      );
  }
if (next.unlocks) {
  console.log(
    "\n| Target | Rate | AEGIS | RAPTOR | VANGUARD | VEGA | ATLAS | Attempts | Boosted |\n|---|---|---|---|---|---|---|---|---|",
  );
  for (let lv = 1; lv < 20; lv++) {
    const q = next.quote(0, false, lv);
    const cells = [0, 1, 2, 3, 4].map((s) =>
      [true, false]
        .map((h) => {
          let a = next.quote(s, h, lv);
          return a.gold + "+" + a.cores;
        })
        .join(" / "),
    );
    const attempts = [false, true].map((boost) =>
      stat(
        Array.from({ length: N }, () => {
          let n = 0;
          while (
            rand() * 100 >=
            next.quote(0, false, lv, n)[boost ? "boost" : "normal"]
          )
            n++;
          return n + 1;
        }),
      ),
    );
    console.log(
      "| " + [lv + 1, q.normal, ...cells, ...attempts].join(" | ") + " |",
    );
  }
}
