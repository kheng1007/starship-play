const rules = require("../orbital-lab-v66/rules.js");
let seed = 66;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}
const ships = ["AEGIS", "RAPTOR", "VANGUARD"];
const N = 20000;
function stats(a) {
  const mean = a.reduce((s, n) => s + n, 0) / a.length;
  return (
    mean.toFixed(2) +
    " / " +
    a.sort((x, y) => x - y)[Math.ceil(0.95 * a.length) - 1].toFixed(2)
  );
}
function table(s) {
  console.log(
    "\n| " +
      s +
      " |\n|" +
      s
        .split("|")
        .map(() => "---")
        .join("|") +
      "|",
  );
}
function row(...r) {
  console.log("| " + r.join(" | ") + " |");
}
console.log(
  "# Reproducible reinforcement estimates\n\nEach pair is mean / p95. 20,000 independent paths per scenario, seed 66. Prices per attempt in gold + cores. Hull first, then a single slot.",
);
table("Target | Base % | AEGIS | RAPTOR | VANGUARD | Attempts | Boosted");
function roll(q, ad) {
  let failures = 0;
  while (
    random() * 100 >=
    Math.min(100, (q.normal + failures * 5) * (ad ? 2 : 1))
  )
    failures++;
  return failures + 1;
}
for (let l = 1; l < 20; l++) {
  const q = rules.quote(0, false, l);
  row(
    l + 1,
    q.normal,
    ...ships.map((_, i) =>
      [true, false]
        .map((h) => {
          const v = rules.quote(i, h, l);
          return v.gold + "+" + v.cores;
        })
        .join(" / "),
    ),
    ...[false, true].map((ad) =>
      stats(Array.from({ length: N }, () => roll(q, ad))),
    ),
  );
}
console.log(
  "\nPlanning case per active minute including pickups and settlement overhead. 22 regular and two elite pickups (278 gold) plus one Razor per two minutes for a starter, one Barrage per two minutes for the bomber and one Bastion per two minutes for the cruiser. Each run banks all pickups. Times use the slower of the two resources and exclude playback and menus. Ad case assumes completion for all eligible attempts and all settlements, an optimistic ceiling.",
);
table("Ship | Track to 20 | Ads | Attempts | Gold | Cores | Minutes");
ships.forEach((name, i) => {
  for (let tracks of [[true], [false], [true, ...Array(i + 3).fill(false)]])
    for (let ad of [false, true]) {
      let results = [[], [], [], []];
      for (let j = 0; j < N; j++) {
        let a = 0,
          g = 0,
          c = 0;
        for (let h of tracks)
          for (let l = 1; l < 20; l++) {
            let q = rules.quote(i, h, l),
              n = roll(q, ad);
            a += n;
            g += q.gold * n;
            c += q.cores * n;
          }
        let min =
          Math.max(
            g / (278 + rules.bossGold[i] / 2),
            c / (rules.bounties[i] / 2),
          ) / (ad ? 2 : 1);
        [a, g, c, min].forEach((v, k) => results[k].push(v));
      }
      row(
        name,
        tracks.length > 1 ? "all" : tracks[0] ? "hull" : "slot",
        ad ? "yes" : "no",
        ...results.map(stats),
      );
    }
});
console.log(
  "\nSame-level equipment, theoretical continuous direct DPS before rounding and tracking. Boss cells show seconds to kill and cores per minute including radial travel at cruise, five-second extraction and five seconds for pickup and turnaround.",
);
table(
  "Ship | Level | Hull | Shield | DPS | Razor | Barrage | Bastion | Ironwing",
);
ships.forEach((name, i) => {
  for (let lv of [1, 5, 10, 15, 20]) {
    const m = rules.grow(lv),
      d =
        (90 + (i > 0 ? 35 / 1.15 : 0) + (i > 1 ? 5 / 0.14 : 0)) *
        rules.power[i] *
        m;
    row(
      name,
      lv,
      Math.round(rules.hp[i] * m),
      Math.round(rules.shield[i] * m),
      d.toFixed(1),
      ...rules.bossHP.map((hp, b) => {
        let t = hp / d;
        return (
          t.toFixed(2) +
          " / " +
          (
            (rules.bounties[b] * 60) /
            (10 + t + [750, 1240, 1690, 2040][b] / [285, 230, 192][i])
          ).toFixed(2)
        );
      }),
    );
  }
});
console.log(
  "\nSequential unlocks from a new account with no other spending. 24 regular/elite kills per minute with 12% elite probability, one Razor per two minutes, all drops recovered, payments every 2 minutes. XP gates 420 and 1540. Gold required 850 then 2500 with 80 initial. Times include waiting for settlement. The ad scenario doubles gold only here, XP stays fixed.",
);
table("Double settlement | RAPTOR minutes | VANGUARD cumulative minutes");
for (let ad of [false, true]) {
  const r = [],
    v = [];
  for (let j = 0; j < N; j++) {
    let xp = 0,
      g = 80,
      m = 0,
      first = false;
    while (!first || xp < 1540 || g < 2500) {
      m += 2;
      for (let i = 0; i < 48; i++) {
        let elite = random() < 0.12;
        xp += elite ? 65 : 20;
        g += (elite ? 29 : 10) * (ad ? 2 : 1);
      }
      xp += 120;
      g += rules.bossGold[0] * (ad ? 2 : 1);
      if (!first && g >= 850 && xp >= 420) {
        r.push(m);
        first = true;
        g -= 850;
      }
    }
    v.push(m);
  }
  row(ad ? "yes" : "no", stats(r), stats(v));
}
