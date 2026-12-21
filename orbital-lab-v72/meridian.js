// Projection only. Simulation, hardpoints, touch zones and radar use world units.
const lowMotion = matchMedia("(prefers-reduced-motion: reduce)");
let viewBase = 1,
  framing = 1,
  shockTime = -10;
function hullFraming() {
  const spec = frame(kind);
  const span =
    (ships[kind].w *
      spec.scale *
      Math.max(spec.box[2], spec.box[3] * spec.depth)) /
    320;
  // A larger hull still occupies more space. Above 104, give most of the excess to visibility.
  return clamp(1 / (1 + Math.max(0, span - 104) * 0.0067), 0.7, 1);
}
function trackView(dt) {
  const smooth = 1 - Math.exp(-8.6 * dt);
  const danger = boss?.aggro && boss.hp > 0;
  const target = hullFraming() * (danger && !lowMotion.matches ? 0.925 : 1);
  framing += (target - framing) * (1 - Math.exp(-4.6 * dt));
  Z = viewBase * framing;
  const lead = lowMotion.matches ? 0.13 : 0.215;
  camX += (px + vx * lead - camX) * smooth;
  camY += (py + vy * lead - camY) * smooth;
}
function worldZoom() {
  return Z * (1 - thrust * (lowMotion.matches ? 0.03 : 0.113));
}

// A second, pre-masked exposure drifts more slowly than the horizon. No per-frame filters.
let skyDust;
function drawStratum() {
  const ice = profile.sector;
  if (!skyDust || skyDust.ice !== ice) {
    const plate = document.createElement("canvas");
    plate.width = 1440;
    plate.height = 810;
    const ctx = plate.getContext("2d");
    ctx.save();
    if (ice) {
      ctx.translate(1440, 0);
      ctx.scale(-1, 1);
    }
    ctx.filter = "brightness(1.65) saturate(1.38)";
    ctx.drawImage(imgs.galactic, 0, -168, 1440, 960);
    ctx.restore();
    ctx.globalCompositeOperation = "destination-in";
    const fall = ctx.createLinearGradient(0, 0, 0, 810);
    fall.addColorStop(0, "#fff");
    fall.addColorStop(0.36, "#fffd");
    fall.addColorStop(0.7, "#fff3");
    fall.addColorStop(1, "#fff0");
    ctx.fillStyle = fall;
    ctx.fillRect(0, 0, 1440, 810);
    if (!ice) {
      // Reuse the globe on the chart. Match the sun at the western limb.
      ctx.globalCompositeOperation = "source-over";
      ctx.save();
      ctx.translate(458, 260);
      ctx.rotate(0.31);
      ctx.globalAlpha = 0.78;
      ctx.drawImage(imgs.orbit, -75, -75, 150, 150);
      ctx.restore();
    }
    skyDust = { plate, ice };
  }
  const w = Math.max(W * 1.19, H * 2.09),
    h = (w * 9) / 16;
  c.save();
  c.globalAlpha = ice ? 0.46 : 0.67;
  c.drawImage(
    skyDust.plate,
    (W - w) * 0.5 - camX * 0.015,
    (H - h) * 0.56 - camY * 0.012,
    w,
    h,
  );
  c.restore();
}
// Accent the chamfers of the original texture, preserving cut-outs and the turret sockets.
function finishMetal(g, tier, w, h) {
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = skin(g, -w * 0.43, -h * 0.3, w * 0.48, h * 0.25, [
    "#95e5ffa3",
    "#6ea7c228",
    "#08263b15",
    "#ffde9130",
    "#08132e52",
    "#97eaff60",
  ]);
  g.fillRect(-w / 2, -h / 2, w, h);
  if (tier) {
    for (let sign of [-1, 1]) {
      g.save();
      g.scale(sign, 1);
      // Paired diagonal ceramic inlays follow each wing. Keep a clean centreline.
      for (let j = 0; j < tier; j++) {
        const x = w * (0.26 + 0.057 * j),
          y = h * 0.08;
        const shape = [
          x,
          y - h * 0.15,
          x + w * 0.034,
          y - h * 0.15,
          x + w * 0.135,
          y + h * 0.19,
          x + w * 0.1,
          y + h * 0.19,
        ];
        poly(
          g,
          shape,
          skin(
            g,
            x,
            y - h * 0.16,
            x,
            y + h * 0.2,
            tier === 1
              ? ["#bfffffa8", "#289999ba", "#14455ea8", "#87faff8c"]
              : ["#fff5babb", "#ed9b39c2", "#885325bf", "#ffd179c2"],
          ),
          "#191e2c91",
          2,
        );
      }
      g.restore();
    }
  }
  g.restore();
}
// Cache directionally lit enemy plates, rim occlusion and a short hit mask.
const hullArt = new Map();
function hostileArt(id) {
  if (hullArt.has(id)) return hullArt.get(id);
  const input = imgs[id],
    w = Math.min(input.width, id === "enemy" || id === "ice0" ? 192 : 520);
  const h = Math.round((w * input.height) / input.width);
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  const g = sheet.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(input, 0, 0, w, h);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = skin(g, 0, 0, w, h, [
    "#ffd6a580",
    id === "enemy" ? "#f571383e" : "#be59451a",
    "#050c1b23",
    "#6ea9d253",
  ]);
  g.fillRect(0, 0, w, h);
  const mask = sheet.cloneNode(),
    m = mask.getContext("2d");
  m.drawImage(sheet, 0, 0);
  m.globalCompositeOperation = "source-in";
  m.fillStyle = "#fff4db";
  m.fillRect(0, 0, w, h);
  const art = { sheet, mask };
  hullArt.set(id, art);
  return art;
}
function traceContact(e, b) {
  const laser = b === "laser",
    missile = b?.missile;
  const theta = laser
    ? Math.atan2(py - e.y, px - e.x)
    : Math.atan2(-b.vy, -b.vx);
  const r = e.s * (laser ? 0.19 : 0.34);
  e.strike = {
    at: t,
    theta,
    x: laser ? e.x + r * Math.cos(theta) : b.x,
    y: laser ? e.y + r * Math.sin(theta) : b.y,
    tint: laser ? "#ddb5ff" : missile ? "#ff8d3a" : "#ffdf91",
    power: missile ? 1.6 : laser ? 0.8 : 1,
  };
  if (!missile && !laser && e.hp > b.d) playSfx("plink");
}
function glint(point) {
  if (!point) return;
  const q = (t - point.at) / 0.145;
  if (q >= 1) return;
  c.save();
  c.translate(point.x, point.y);
  c.rotate(point.theta);
  c.globalAlpha = (1 - q) ** 1.5;
  c.globalCompositeOperation = "lighter";
  flare(0, 0, 13 * point.power, point.tint);
  c.lineWidth = 1.9 * (1 - q) + 0.45;
  c.strokeStyle = point.tint;
  c.beginPath();
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.68 + 0.22,
      r = (1 + q * 21) * (1 + 0.3 * Math.cos(8 * i)) * point.power;
    c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a) * (r + 9), Math.sin(a) * (r + 9));
  }
  c.stroke();
  c.restore();
}
function breakShield(ctx, r) {
  const q = (t - shockTime) / 0.52;
  if (q >= 1) return;
  ctx.save();
  ctx.rotate(impactAngle);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(TAU / 12);
    ctx.save();
    ctx.translate(r * (0.86 + q * (0.4 + 0.3 * Math.cos(i * 3))), 0);
    ctx.rotate(q * Math.sin(2 * i));
    ctx.globalAlpha = (1 - q) ** 2;
    poly(ctx, [0, -11, 5, 4, -4, 13, -6, 1], "#5dc8fa6b", "#c6fbff", 1.2);
    ctx.restore();
  }
  ctx.restore();
}
function displayLoot(o) {
  const pill = $("haul");
  // Keep a rare recovery visible when small pickups arrive on the same frame.
  if (!o.cores && t < haulUntil && pill.classList.contains("rare")) return;
  pill.textContent =
    "+" + o.coins + " GOLD" + (o.cores ? "   /   +" + o.cores + " CORE" : "");
  pill.classList.toggle("rare", !!o.cores);
  pill.hidden = false;
  haulUntil = t + (o.cores ? 1.65 : 0.78);
}
let haulUntil = 0;
