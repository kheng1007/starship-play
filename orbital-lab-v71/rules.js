// The same prices and probabilities drive the browser and the Monte Carlo report.
const Rules = (() => {
  const unlocks = [
    {
      ship: "bomber",
      previous: "fighter",
      boss: 2,
      hull: 10,
      gun: 10,
      gold: 8200,
      cores: 24,
    },
    {
      ship: "cruiser",
      previous: "bomber",
      boss: 3,
      hull: 10,
      gun: 10,
      gold: 23500,
      cores: 55,
    },
    {
      ship: "lance",
      previous: "cruiser",
      sector: 1,
      boss: 2,
      hull: 10,
      gun: 10,
      gold: 110000,
      cores: 480,
    },
    {
      ship: "siege",
      previous: "lance",
      sector: 1,
      primary: "laser",
      boss: 3,
      hull: 10,
      gun: 10,
      gold: 220000,
      cores: 1020,
    },
  ];
  const ice = {
    bossHP: [2900, 6200, 11000, 25000],
    bossGold: [200, 420, 735, 1280],
    bounties: [4, 9, 18, 37],
    normal: { hp: 210, damage: 14, coins: 24 },
    elite: { hp: 490, damage: 23, coins: 66 },
  };
  const rates = [80, 70, 60, 50, 40, 35, 30, 25, 20, 15];
  const prices = [
    25, 30, 35, 40, 45, 50, 55, 60, 70, 70, 75, 80, 85, 90, 95, 100, 110, 120,
    140,
  ];
  const economy = [1, 1.64, 2.24, 4.6, 6.2],
    power = [1, 1.65, 2.7, 4.5, 5.6],
    hp = [100, 180, 300, 230, 480],
    shield = [65, 100, 180, 140, 280];
  const bounties = [1, 3, 8, 20],
    bossHP = [590, 1660, 3900, 9300],
    bossGold = [60, 138, 255, 438];
  const visual = (lv) => (lv >= 20 ? 2 : lv >= 10 ? 1 : 0);
  function quote(ship, hull, lv, miss = 0) {
    if (!Number.isInteger(lv) || lv < 1 || lv >= 20) return null;
    const target = lv + 1,
      scale =
        target <= 5
          ? 1.5
          : target <= 9
            ? 2
            : target <= 14
              ? 3
              : target <= 17
                ? 4.7
                : target < 20
                  ? 5.8
                  : 6.4;
    let normal = Math.min(100, (rates[lv - 10] ?? 100) + 5 * miss);
    return {
      target: lv + 1,
      gold:
        Math.ceil(
          (scale * prices[lv - 1] * economy[ship] * (hull ? 1.25 : 1)) / 5,
        ) * 5,
      cores: [10, 13, 16, 19, 20].includes(lv + 1)
        ? (lv >= 18 ? 7 : lv >= 15 ? 4 : lv >= 12 ? 2 : 1) * (ship + 1)
        : 0,
      normal,
      boost: Math.min(100, normal * 2),
    };
  }
  const grow = (lv) =>
    1.14 ** Math.min(9, lv - 1) * 1.082 ** Math.max(0, lv - 10);
  // Independent stream: frame rate, particle RNG and pausing never reroll an offer.
  function signalPlan(sortie) {
    let n = (Math.imul(sortie, 0x9e3779b1) ^ 0x6af5bd31) >>> 0;
    function roll() {
      n ^= n << 13;
      n ^= n >>> 17;
      n ^= n << 5;
      return (n >>> 0) / 4294967296;
    }
    const r = roll(),
      type = r < 0.4 ? "pod" : r < 0.8 ? "raid" : "none";
    return {
      type,
      at: 32 + Math.floor(roll() * 50),
      angle: roll() * Math.PI * 2,
      gold: type === "raid" ? 56 : type === "pod" ? 24 : 0,
    };
  }
  return {
    ice,
    signalPlan,
    quote,
    unlocks,
    visual,
    economy,
    power,
    hp,
    shield,
    bounties,
    bossHP,
    bossGold,
    grow,
  };
})();
if (typeof module !== "undefined") module.exports = Rules;
