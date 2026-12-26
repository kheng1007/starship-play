// UI rectangles are read on resize, never inside the enemy loop.
const hudRects = new Map();
let award;
function resetInstruments() {
  award = { at: -3 };
  director.pilot = levelInfo(profile.xp).level;
  const blocks = document.querySelectorAll(
    ".portStack,.command,.starboard,#joy,.boost,.note",
  );
  if (!hudRects.size) {
    const reflow = () => {
      for (const el of blocks) hudRects.set(el, el.getBoundingClientRect());
    };
    const observer = new ResizeObserver(reflow);
    for (const el of blocks) observer.observe(el);
    reflow();
    const button = document.querySelector(".boost");
    button.addEventListener("pointerdown", (e) => {
      if (!flightInput(e)) return;
      e.preventDefault();
      startBoost(e.pointerId);
      if (boostId === e.pointerId) capture(button, e);
    });
  }
}
function underHud(m, x, y) {
  const u = (m.a * x + m.c * y + m.e) / dpr,
    v = (m.b * x + m.d * y + m.f) / dpr;
  for (const box of hudRects.values())
    if (
      u > box.left - 15 &&
      u < box.right + 15 &&
      v > box.top - 7 &&
      v < box.bottom + 7
    )
      return true;
  return false;
}
function rewardTicker(coins, cores, level) {
  if (
    (!award.coins && !award.cores && !award.level) ||
    t > haulUntil ||
    (t - award.at > 0.65 && !award.cores && !award.level)
  )
    award = { coins: 0, cores: 0, level: 0 };
  award.at = t;
  award.coins += coins;
  award.cores += cores;
  award.level = Math.max(award.level, level);
  const el = $("haul");
  el.textContent = [
    award.coins ? "+" + award.coins + " GOLD" : "",
    award.cores ? "+" + award.cores + " CORE" : "",
    award.level ? "LV " + award.level + " ↑" : "",
  ]
    .filter(Boolean)
    .join("  /  ");
  el.classList.toggle("rare", !!award.cores);
  // Accent the first pickup in a burst, not every merged increment.
  if (!lowMotion.matches && (el.hidden || t > haulUntil))
    el.animate([{ backgroundColor: "#b9853559" }, { backgroundColor: "transparent" }], 290);
  el.hidden = false;
  haulUntil = t + (award.cores || award.level ? 1.45 : 1.05);
}
const compass = (o) =>
  ["E", "SE", "S", "SW", "W", "NW", "N", "NE"][
    (8 + Math.round((Math.atan2(o.y - py, o.x - px) * 8) / TAU)) % 8
  ];
function gateLabel() {
  const node = $("routeGate");
  node.classList.toggle("locked", gate.lock > 0);
  node.firstElementChild.textContent =
    gate.lock > 0 ? "RIFT  " + gate.lock.toFixed(1) + "s" : "RIFT  OPEN";
  node.lastElementChild.textContent =
    compass(gate) + " · " + Math.round(distanceTo(gate)) + " m";
  $("course").classList.toggle("chased", run.hunted && !run.bossKilled);
}
function radarReach() {
  return Math.max(900, (Math.hypot(W, H / VIEW_Y) * 1.17) / worldZoom());
}
function bearing(o) {
  const scale = 56 / Math.max(radarReach(), distanceTo(o));
  return [64 + (o.x - px) * scale, 64 + (o.y - py) * scale];
}
function renderRadar() {
  if (t - radarAt < 0.065) return;
  radarAt = t;
  rc.setTransform(1.75, 0, 0, 1.75, 0, 0);
  rc.clearRect(0, 0, 128, 128);
  const circle = (x, y, r, ink, solid = false) => {
    rc.beginPath();
    rc.arc(x, y, r, 0, TAU);
    if (solid) {
      rc.fillStyle = ink;
      rc.fill();
    } else {
      rc.strokeStyle = ink;
      rc.stroke();
    }
  };
  rc.lineWidth = 1.3;
  circle(64, 64, 62, "#051625df", true);
  circle(64, 64, 62, "#609db6");
  for (let r of [19, 38, 57]) circle(64, 64, r, "#6992ab54");
  rc.save();
  rc.translate(64, 64);
  for (let i = 0; i < 32; i++) {
    rc.fillStyle = i % 8 ? "#82afbe85" : "#c2fbff";
    rc.fillRect(-0.65, -62, 1.3, i % 8 ? 3 : 11);
    rc.rotate(TAU / 32);
  }
  if (!lowMotion.matches) {
    rc.rotate(t * 1.26);
    rc.fillStyle = "#5cd5f015";
    rc.beginPath();
    rc.moveTo(0, 0);
    rc.arc(0, 0, 57, -0.62, 0);
    rc.fill();
    rc.fillStyle = "#83fffd66";
    rc.fillRect(0, 0, 57, 1);
  }
  rc.restore();
  const radius = radarReach();
  for (const e of enemies) {
    if (e.hp <= 0 || e.boss) continue;
    if (!e.mini && distanceTo(e) > radius) continue;
    const [x, y] = bearing(e);
    if (e.mini || e.elite || e.battery) {
      const r = e.mini ? 4.7 : 3.2;
      poly(
        rc,
        [x, y - r, x + r, y, x, y + r, x - r, y],
        e.mini ? "#ffd578" : "#ff9b39",
        "#261820",
        1,
      );
      if (e.mini) circle(x, y, 1.6, "#102035", true);
    } else circle(x, y, 2.1, "#ff6461", true);
  }
  drawBeacon();
  if (boss?.hp > 0 && (!story||story.beat)) {
    const [x, y] = bearing(boss);
    circle(x, y, 4.6, "#ff3543", true);
    circle(x, y, lowMotion.matches ? 6 : 5 + ((t * 4.5) % 4), "#ff847e");
  }
  if(!story){
  const [x, y] = bearing(gate);
  rc.lineWidth = 2.1;
  circle(x, y, 5.5, "#041b27", true);
  circle(x, y, 5, gate.lock ? "#87aab5" : "#59eeff");
  if (gate.lock) rc.fillRect(x - 2, y - 0.7, 4, 1.4);
  }
  rc.save();
  rc.translate(64, 64);
  rc.rotate(angle);
  poly(rc, [0, -8, 5, 6, 0, 3, -5, 6], "#d4ffff", "#20859f", 1.1);
  rc.restore();
}
function drawGuidance() {
  const hunted = run.hunted && boss.hp > 0;
  if (hunted || hp < ships[kind].hp * 0.1) {
    const pulse = lowMotion.matches ? 0.5 : 0.5 + 0.5 * Math.sin(t * 4);
    const strength = hunted
      ? t - run.siren < 1
        ? 0.38
        : 0.09 + 0.15 * clamp(1 - distanceTo(boss) / 2000, 0, 1)
      : 0.24;
    c.save();
    c.globalAlpha = strength * (0.55 + 0.45 * pulse);
    const v = c.createRadialGradient(
      W / 2,
      H / 2,
      H * 0.29,
      W / 2,
      H / 2,
      W * 0.53,
    );
    v.addColorStop(0, "#e4232200");
    v.addColorStop(1, "#ef352e");
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
    c.restore();
  }
  function edge(o, tint, limit) {
    const u = (o.x - camX) * worldZoom(),
      v = (o.y - camY) * VIEW_Y * worldZoom();
    const scale = Math.max(
      Math.abs(u) / (W * 0.5 - 22),
      Math.abs(v) / (H * 0.43 - 16),
    );
    if (scale < 1 || distanceTo(o) > limit) return;
    const a = Math.atan2(v, u);
    let x = W / 2 + u / scale,
      y = H * 0.55 + v / scale;
    // Slide along the same ray until the indicator clears flight controls.
    for (let j = 0; j < 14; j++) {
      if (
        ![...hudRects.values()].some(
          (r) =>
            x > r.left - 13 &&
            x < r.right + 13 &&
            y > r.top - 13 &&
            y < r.bottom + 13,
        )
      )
        break;
      x -= Math.cos(a) * 12;
      y -= Math.sin(a) * 12;
    }
    c.save();
    c.translate(x, y);
    c.rotate(a);
    poly(c, [9, 0, -4, -8, -1, 0, -4, 8], tint, "#04111b", 1);
    c.restore();
  }
  if(!story)edge(gate, gate.lock ? "#a3b2be" : "#5ef9ff", Infinity);
  if (hunted) edge(boss, "#ff5148", Infinity);
}
// Cache the depth-sorted visible neighborhood, not a second simulation.
let cellId, localScenery;
function vicinity() {
  const x = Math.floor(camX / 500),
    y = Math.floor(camY / 500),
    id = x * 100 + y;
  if (cellId !== id) {
    cellId = id;
    localScenery = scenery.filter(
      (o) =>
        Math.abs(o.x - x * 500 - 250) < 2860 &&
        Math.abs(o.y - y * 500 - 250) < 2260,
    );
  }
  return localScenery;
}
