// Accretion bands are cached once per polarity. Animated independently of the collision circle.
const disks = new Map();
function disk(live) {
  if (disks.has(live)) return disks.get(live);
  const tile = document.createElement("canvas");
  tile.width = tile.height = 640;
  const g = tile.getContext("2d");
  g.translate(320, 320);
  g.scale(2, 2);
  const fog = g.createRadialGradient(0, 0, 24, 0, 0, 158);
  for (const [p, col] of [
    [0, "#020511"],
    [0.23, "#091734"],
    [0.41, live ? "#2a97dd8f" : "#56647e7f"],
    [0.58, "#08317c57"],
    [1, "#020d2100"],
  ])
    fog.addColorStop(p, col);
  g.fillStyle = fog;
  g.fillRect(-160, -160, 320, 320);
  let seed = 572;
  const sample = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 340; i++) {
    const start = sample() * TAU,
      l = 0.35 + sample() * 2.6,
      r = 46 + sample() ** 2 * 88;
    g.beginPath();
    for (let k = 0; k <= 22; k++) {
      const a = start + (l * k) / 22,
        v = r * (1 - k / 96) + 4 * Math.sin(a * 3);
      g.lineTo(Math.cos(a) * v, Math.sin(a) * v);
    }
    g.lineWidth = 0.35 + sample() ** 3 * 3;
    g.globalAlpha = (1 - r / 150) * (0.08 + sample() * 0.53);
    g.strokeStyle = (
      live
        ? ["#028aff", "#5bfaff", "#c5ffff", "#1c4fdc"]
        : ["#616375", "#baa185", "#a2b4cd", "#425776"]
    )[i % 4];
    g.stroke();
  }
  disks.set(live, tile);
  return tile;
}
function singularity(x, y, scale, time, active, near) {
  const pace = lowMotion.matches ? 0.25 : active ? 1 : 0.26;
  const rot = time * pace;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(-0.31);
  c.save();
  c.scale(1, 0.83);
  c.rotate(rot * 0.68);
  c.drawImage(disk(active), -160, -160, 320, 320);
  c.restore();
  const rim = active ? "#77ecff" : "#edab6a";
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i++) {
    c.save();
    c.scale(1, 1 - i * 0.07);
    c.rotate(rot * (i % 2 ? -0.7 : 0.42) + i);
    c.strokeStyle = i === 1 ? rim : active ? "#48baff98" : "#d8ceb583";
    c.lineWidth = i === 1 ? 2 : 1;
    for (let j = 0; j < 6; j++) {
      c.rotate(TAU / 6);
      c.beginPath();
      c.arc(0, 0, 101 + i * 6, 0, 0.25 + i * 0.17);
      c.stroke();
      c.fillStyle = rim;
      c.fillRect(107, -1, 6, 2);
    }
    c.restore();
  }
  // Arcing streams foreshorten as they cross the far side.
  for (let i = 0; i < (quality === 2 ? 18 : 42); i++) {
    const p = (rot * 0.48 + i * 0.618) % 1,
      r = 144 - p * 98,
      a = i * 2.4 + rot * 0.45 + p * p * 4;
    c.globalAlpha = 0.8 * Math.sin(p * Math.PI);
    c.strokeStyle = rim;
    c.lineWidth = 1.1 + (i % 3) * 0.32;
    c.beginPath();
    c.ellipse(0, 0, r, r * 0.78, 0, a, a + 0.03 + p * 0.2);
    c.stroke();
  }
  c.restore();
  c.save();
  c.scale(1, 0.96);
  const well = c.createRadialGradient(0, 0, 20, 0, 0, 73);
  for (const [p, color] of [
    [0, "#02030c"],
    [0.43, "#040519"],
    [0.48, "#183457"],
    [0.51, "#ecffff"],
    [0.54, rim],
    [0.6, active ? "#238dffbe" : "#7d584f8c"],
    [1, "#05103000"],
  ])
    well.addColorStop(p, color);
  c.fillStyle = well;
  c.beginPath();
  c.arc(0, 0, 73, 0, TAU);
  c.fill();
  c.restore();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    for (let j = -48; j <= 48; j++) {
      const u = j * 3,
        f = Math.exp((-u * u) / 3000);
      c.lineTo(u, (-33 + i * 2) * f + Math.sin(u * 0.05 + rot * 3 + i) * 1.7);
    }
    c.lineWidth = i === 2 ? 2.3 : 1.2;
    c.strokeStyle = skin(c, -146, 0, 146, 0, [
      "#02193300",
      rim + "72",
      "#dbffff88",
      rim + "80",
      "#06163300",
    ]);
    c.stroke();
  }
  c.globalAlpha = 0.4 + near * 0.35 + 0.14 * Math.sin(rot * 3);
  flare(-62, -8, active ? 36 : 18, rim);
  flare(75, -4, 23, rim);
  c.restore();
}
function drawWell() {
  if (
    Math.abs(gate.x - camX) > W / (2 * worldZoom()) + 185 ||
    Math.abs(gate.y - camY) > H / worldZoom() + 185
  )
    return;
  const near = clamp(1 - distanceTo(gate) / 650, 0, 1);
  c.save();
  c.translate(gate.x, gate.y);
  c.scale(1, 1 / VIEW_Y);
  singularity(0, 0, 0.94 + near * 0.065, t, !gate.lock, near);
  c.font = "bold 12px Arial";
  c.textAlign = "center";
  c.fillStyle = "#040e1add";
  c.fillRect(-74, 110, 148, 19);
  c.fillStyle = gate.lock ? "#ffd19e" : "#91fcff";
  c.fillText(
    gate.lock
      ? "STABILIZE  " + gate.lock.toFixed(1) + "s"
      : "RIFT   /   FLY IN",
    0,
    124,
  );
  c.restore();
}
function drawJump() {
  const a = warp.age,
    p = a / 1.55,
    z = warp.zoom,
    pull = clamp(a / 0.78, 0, 1),
    rush = clamp((a - 0.41) / 0.85, 0, 1);
  const ease = pull * pull * (3 - 2 * pull),
    cx = W / 2,
    cy = H * 0.5;
  const x = cx + (gate.x - camX) * z * (1 - ease),
    y = cy + (0.06 * H + (gate.y - camY) * z * VIEW_Y) * (1 - ease);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = "#020717";
  c.fillRect(0, 0, W, H);
  c.save();
  c.globalAlpha = 1 - rush;
  const bg = profile.sector ? imgs.ice : imgs.space;
  const fit = Math.max(W / bg.width, H / bg.height) * 1.13;
  const bw = bg.width * fit,
    bh = bg.height * fit;
  c.drawImage(
    skyPlate(bg, bw, bh),
    clamp(-W * 0.017 - camX * 0.028, W - bw, 0),
    clamp((H - bh) * 0.5 - camY * 0.036, H - bh, 0),
    bw,
    bh,
  );
  c.restore();
  singularity(
    x,
    y,
    z * (1 + Math.pow(rush, 3) * (lowMotion.matches ? 1 : W / 66)),
    t + a * 2,
    true,
    1,
  );
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = "lighter";
  const speed = lowMotion.matches ? 0.16 : 1;
  for (let i = 0; i < (quality ? 88 : 158); i++) {
    const f = (i * 0.75487 + speed * (p * 0.6 + rush * rush)) % 1;
    const r = 8 + f * f * W * 0.73,
      d = (0.03 + rush * 0.69) * r * speed;
    c.rotate(2.4);
    c.globalAlpha = Math.min(1, f * 2) * (0.22 + 0.65 * rush);
    c.fillStyle = i % 3 ? "#48a6ff" : "#eaffff";
    c.fillRect(r, -0.6, d, 0.8 + f * 1.5);
  }
  c.restore();
  if (pull < 1) {
    c.save();
    c.translate(
      x + (px - gate.x) * z * (1 - ease),
      y + (py - gate.y) * z * VIEW_Y * (1 - ease),
    );
    c.scale(z * (1 - ease), z * (1 - ease) * VIEW_Y);
    c.rotate(-ease * 1.45);
    c.translate(-px, -py);
    // Keep source-atop hard-surface lighting isolated from the opaque space plate.
    const deck = $("flightDeck"),
      g = deck.getContext("2d");
    if (!warp.hull) {
      const span = 260;
      if (deck.width < 260) deck.width = deck.height = 260;
      g.resetTransform();
      g.clearRect(0, 0, deck.width, deck.height);
      const d = deck.width / span;
      g.scale(d, d);
      g.translate(span / 2 - px, span / 2 - py);
      renderCraft(g);
      warp.hull = true;
    }
    c.drawImage(deck, px - 130, py - 130, 260, 260);
    c.restore();
  }
  c.save();
  c.fillStyle = "#bafaff";
  c.globalAlpha =
    Math.sin(Math.PI * rush) ** 4 * (lowMotion.matches ? 0.04 : 0.24);
  c.fillRect(0, 0, W, H);
  c.globalAlpha = clamp((a - 1.18) / 0.35, 0, 1);
  c.fillStyle = "#030a11";
  c.fillRect(0, 0, W, H);
  c.globalAlpha =
    clamp((a - 0.18) * 4, 0, 1) * (1 - clamp((a - 1.22) * 4, 0, 1));
  c.textAlign = "center";
  c.font = "bold 14px Arial";
  c.fillStyle = "#c1faff";
  c.fillText("R I F T    /    T R A N S I T", cx, H * 0.85);
  c.restore();
}
function drawImpulses() {
  for (const wave of director.impulses) {
    const p = (t - wave.at) / 0.43;
    if (p > 1) continue;
    c.save();
    c.globalAlpha = 1 - p;
    c.lineWidth = 4 - 3 * p;
    c.strokeStyle = "#ffb256";
    c.beginPath();
    c.arc(wave.x, wave.y, 168 * Math.sqrt(p), 0, TAU);
    c.stroke();
    c.restore();
  }
}
function damageTrail(g, st) {
  const ratio = hp / st.hp;
  if (ratio >= 0.5) return;
  g.save();
  g.translate(px, py);
  g.rotate(angle);
  g.translate(-st.w * 0.17, st.w * 0.14);
  const fire = ratio < 0.25;
  for (let i = 0; i < (fire ? 14 : 6); i++) {
    const p = (t * 1.85 + i * 0.618) % 1,
      dx = Math.sin(i * 9) * p * 27;
    g.globalAlpha = (1 - p) ** 2;
    if (fire && i % 2) {
      g.fillStyle = "#474759";
      g.beginPath();
      g.arc(dx, p * 60, 6 + p * 15, 0, TAU);
      g.fill();
      flare(dx * 0.33, p * 28, 16 - p * 10, "#ff6c19", g);
    } else {
      g.strokeStyle = fire ? "#ffc760" : "#79deff";
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(dx, p * 31);
      g.lineTo(dx * 1.25, p * 38);
      g.stroke();
    }
  }
  g.restore();
}
