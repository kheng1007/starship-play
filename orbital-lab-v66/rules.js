// The same prices and probabilities drive the browser and the Monte Carlo report.
const Rules = (() => {
  const rates = [80, 70, 60, 50, 40, 35, 30, 25, 20, 15];
  const prices = [
    25, 30, 35, 40, 45, 50, 55, 60, 70, 70, 75, 80, 85, 90, 95, 100, 110, 120,
    140,
  ];
  const economy = [1, 1.45, 1.95],
    power = [1, 1.65, 2.7],
    hp = [100, 180, 300],
    shield = [65, 100, 180];
  const bounties = [1, 3, 8, 20],
    bossHP = [590, 1660, 3900, 9300],
    bossGold = [60, 165, 380, 880];
  const visual = (lv) => (lv >= 20 ? 2 : lv >= 10 ? 1 : 0);
  function quote(ship, hull, lv, miss = 0) {
    if (!Number.isInteger(lv) || lv < 1 || lv >= 20) return null;
    let normal = Math.min(100, (rates[lv - 10] ?? 100) + 5 * miss);
    return {
      target: lv + 1,
      gold:
        Math.ceil((prices[lv - 1] * economy[ship] * (hull ? 1.25 : 1)) / 5) * 5,
      cores: [10, 13, 16, 19, 20].includes(lv + 1)
        ? lv >= 18
          ? ship + 1
          : 1
        : 0,
      normal,
      boost: Math.min(100, normal * 2),
    };
  }
  const grow = (lv) => 1.14 ** (lv - 1);
  return {
    quote,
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
