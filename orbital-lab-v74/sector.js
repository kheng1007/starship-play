// Perspective scenery is projected around the combat plane. Terrain is decorative.
const scenery = [],
  stations = [
    [478, 118],
    [-1870, -850],
    [1560, 680],
    [1350, -1560],
    [-1350, 1560],
    [3160, 80],
    [-2900, 1200],
    [80, 2270],[-4080,-2400],[-4320,390],[3480,-2850],[4140,2230],
    [1900,3260],[-2130,3020],[-520,-3070],[-4300,2960],[4520,-940],
  ];
let navIndex = 0;
const chart = document.querySelector(".map");
chart.onclick = () => {
  for (let i = 0; i < 4; i++) {
    navIndex = (navIndex + 1) % 4;
    if (
      enemies.some(
        (e) => e.hp > 0 && (e.mini || e.boss) && (e.mini || 4) === navIndex + 1,
      )
    )
      break;
  }
  navigation();
};
function navigation() {
  const targets = enemies.filter((e) => e.hp > 0 && (e.mini || e.boss));
  let target =
    targets.find((e) => (e.mini || 4) === navIndex + 1) || targets[0];
  let msg = "SECTOR CLEAR";
  if(run.hunted && boss.hp>0)target=boss;
  if (target) {
    let dx = target.x - px,
      dy = target.y - py;
    const heading = Math.round((Math.atan2(dy, dx) / TAU) * 8);
    msg =
      ["E", "SE", "S", "SW", "W", "NW", "N", "NE"][(8 + heading) % 8] +
      "  /  " +
      (target.name || "IRONWING") +
      " · " +
      Math.round(len(dx, dy)) +
      " m";
  }
  if (WORLD.x - Math.abs(px) < 100 || WORLD.y - Math.abs(py) < 100)
    msg = "EDGE  /  "+(target?compass(target)+" "+Math.round(distanceTo(target))+" m":"TURN BACK");
  readout("course", msg);
  gateLabel();
}
function initializeScenery() {
  let n = 6601;
  const sample = () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
  for (let i = 0; i < 1400; i++) {
    const x = (sample()*2-1)*(WORLD.x+520),
      y = (sample()*2-1)*(WORLD.y+520),
      z = i % 8 === 0 ? 0.38 : -0.35 - sample() * 2;
    const rock = {
      x,
      y,
      z,
      size: 18 + sample() ** 2 * 132,
      a: sample() * TAU,
      id: "asteroid_" + (1 + (i % 3)),
    };
    scenery.push(rock);
    if (i % 4 === 0) rocks.push({ ...rock, s: rock.size * 0.42 });
  }
  // A closer chipped outcrop frames the approach. Its parallax clears the reticle.
  scenery.push(
    { x: -307, y: 129, z: 0.32, size: 150, a: 1.55, id: "asteroid_1" },
    { x: 361, y: -118, z: 0.16, size: 83, a: 0.4, id: "asteroid_3" },
  );
  for (let [x, y] of stations) {
    scenery.push({ x, y, z: -0.58, size: 715, a: sample() * TAU, id: "miner" });
    for (let j = 0; j < 35; j++) {
      const a = sample() * TAU,
        r = 330 + sample() * 235;
      scenery.push({
        x: x + r * Math.sin(a),
        y: y + r * Math.cos(a),
        z: -0.55 - sample(),
        size: 7 + sample() ** 3 * 60,
        a,
        id: "asteroid_" + ((j % 3) + 1),
      });
    }
  }
  scenery.sort((a, b) => a.z - b.z);
}
function depthField(front) {
  c.save();
  const zoom = worldZoom();
  c.translate(W * 0.5, H * 0.56);
  c.rotate(-0.021 * bank);
  for (let obj of vicinity()) {
    if (obj.z > 0 !== front) continue;
    const dx = obj.x - camX,
      dy = obj.y - camY;
    if (Math.abs(dx) > 2600 || Math.abs(dy) > 2000) continue;
    const d = 1 - obj.z - dy * 0.00024;
    if (d < 0.25) continue;
    const sc = zoom / d,
      x = dx * sc,
      y = (dy * 0.78 - obj.z * 182) * sc,
      size = obj.size * sc;
    if (
      Math.abs(x) > W * 0.55 + size * 0.7 ||
      Math.abs(y) > H * 0.68 + size * 0.7
    )
      continue;
    const station = obj.id === "miner";
    const edge = Math.max(Math.abs(x) / (W * 0.5), Math.abs(y) / (H * 0.5));
    const alpha = front
      ? clamp((edge - 0.68) * 1.6, 0, 0.84)
      : station
        ? 0.51
        : clamp(1 / d, 0.22, 0.7);
    if (alpha <= 0.01) continue;
    c.save();
    c.translate(x, y);
    if (station && profile.sector) {
      yardScene(size, obj.a);
    } else if (station) {
      const tilt = clamp(0.51 + (y / H) * 0.25, 0.32, 0.76);
      const turn = obj.a + t * 0.047;
      c.globalAlpha = alpha;
      orbitalRim(size, tilt, turn, false);

      c.save();
      c.scale(1, tilt);
      c.save();
      c.globalAlpha = alpha * 0.78;
      const rim = skin(c, -size * 0.46, -50, size * 0.4, 0, [
        "#fcc78e",
        "#836446",
        "#303841",
        "#111a25",
        "#566478",
      ]);
      for (let j = 0; j < 48; j++) {
        const a = turn + (j * TAU) / 48;
        if (Math.sin(a) < 0) continue;
        const b = a + 0.121,
          r = size * 0.409;
        const u = r * Math.cos(a),
          v = r * Math.sin(a),
          u1 = r * Math.cos(b),
          v1 = r * Math.sin(b);
        poly(c, [u, v, u1, v1, u1, v1 + 18, u, v + 18], rim, "#0b131a", 1);
        if (j % 3 === 0) {
          c.fillStyle = "#ffdba8";
          c.fillRect(u, v + 9, 3, 2);
        }
      }
      c.restore();

      c.rotate(turn);
      c.globalAlpha = alpha * 0.44;
      c.drawImage(imgs.miner, -size * 0.5, 13 - size * 0.5, size, size);
      c.globalAlpha = alpha;
      c.drawImage(imgs.miner, -size * 0.5, -size * 0.5, size, size);
      for (let j = 0; j < 4; j++) {
        c.rotate(Math.PI / 2);
        c.globalAlpha = 0.56 + 0.36 * Math.sin(t * 3 + j);
        flare(size * 0.355, 0, 5, "#ff772a");
      }
      c.restore();
      // Antenna towers rise above the rotating ring, leaning away from the camera.
      for (let k = 0; k < 6; k++) {
        const a = turn + (k * TAU) / 6,
          u = Math.cos(a) * size * 0.386,
          v = Math.sin(a) * size * 0.386 * tilt,
          h = size * (k % 2 ? 0.042 : 0.084);
        const sx = (u + x) * 0.00029 * h,
          sy = -h * Math.sqrt(1 - tilt * tilt);
        c.save();
        c.translate(u, v);
        c.globalAlpha = alpha;
        c.beginPath();
        c.moveTo(-3, 0);
        c.lineTo(sx, sy);
        c.lineTo(3, 0);
        c.fillStyle = "#0c1319";
        c.fill();
        c.strokeStyle = "#a9aba4";
        c.lineWidth = 0.8;
        c.stroke();
        c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4 + k);
        flare(sx, sy, 6, "#ff743c");
        c.restore();
      }
      c.globalAlpha = 0.72;
      orbitalRim(size, tilt, turn, true);
      flare(0, 0, 22, "#5beeff");
      c.scale(1, 0.1);
      flare(0, 0, 48, "#64afff");
    } else {
      const spin = obj.a + t * (0.025 + obj.size * 0.00031);
      c.rotate(spin);
      c.globalAlpha = alpha;
      c.drawImage(
        size > 50 ? stone(obj.id, spin) : imgs[obj.id],
        -size * 0.5,
        -size * 0.5,
        size,
        size,
      );
    }
    c.restore();
  }
  if (!front) {
    speedLines();
    // A slowly sweeping stellar light shaft and occlusion bands in the dust.
    const u = -camX * 0.18 + Math.sin(t * 0.16) * 240;
    const haze = skin(c, u - 460, -70, u + 420, 170, [
      "#06091700",
      "#ff924614",
      "#6296a835",
      "#1018230a",
      "#080f1900",
    ]);
    c.fillStyle = haze;
    c.fillRect(-W, -H, W * 2, H * 2);
  }
  c.restore();
}
function midfield() {
  for (let o of rocks) {
    if (len(o.x - camX, o.y - camY) > 850) continue;
    sprite(o.id, o.x, o.y, o.s, o.a + t * 0.046, 0.92);
  }
  if (Math.abs(px) > WORLD.x - 680 || Math.abs(py) > WORLD.y - 540) {
    c.save();
    for (let side of [-1, 1]) {
      if (side * px > WORLD.x - 680)
        barrier(side * WORLD.x, py, (side * Math.PI) / 2);
      if (side * py > WORLD.y - 540)
        barrier(px, side * WORLD.y, side === 1 ? Math.PI : 0);
    }
    c.restore();
  }
}
function drawLoot() {
  for (const o of loot) {
    if (Math.abs(o.x - camX) > 820 || Math.abs(o.y - camY) > 550) continue;
    const core = o.cores > 0;
    c.save();
    c.translate(o.x, o.y);
    c.scale(1, 1 / VIEW_Y);
    const size = core ? 32 : 20;
    const icon = core ? imgs.core : imgs.gold;
    c.translate(0, Math.sin(o.age * 4) * 2);
    flare(0, 0, size, core ? "#44dfff" : "#ef9e37");
    c.drawImage(icon, -size / 2, -size / 2, size, size);
    if (o.repair) {
      c.fillStyle = "#83ffb8";
      c.font = "bold 16px Arial";
      c.fillText("+", size / 3, -4);
    }
    c.restore();
  }
}
function drawHostile(e) {
  const id = e.boss&&profile.sector>=2 ? ["boss2","boss3","finale"][profile.sector-2] : e.battery
    ? "ice1"
    : profile.sector
      ? "ice" + (e.boss ? 5 : e.mini ? e.mini + 1 : 0)
      : e.boss
        ? "boss3"
        : e.mini
          ? "boss" + (e.mini - 1)
          : "enemy";
  const s = e.s,
    im = imgs[id],
    h = (s * im.height) / im.width;
  c.save();
  c.translate(e.x, e.y);
  c.rotate(profile.sector && e.mini === 2 ? t * 0.43 : e.a);
  const thrust =
    profile.sector && e.mini === 2
      ? []
      : e.boss
        ? [0.066]
        : e.mini === 1
          ? [0.065]
          : e.mini === 2
            ? [0.1, 0.35]
            : e.mini === 3
              ? [0.092]
              : [0.105];
  for (let d of thrust)
    for (let side of [-1, 1]) {
      c.save();
      c.translate(side * s * d, h * (e.mini === 1 ? 0.36 : 0.4));
      c.scale(0.48, 1.6 + 0.38 * Math.sin(t * 32));
      flare(0, 3, s * 0.14, "#ff5333");
      c.scale(0.66, 1.34);
      flare(0, 5, s * 0.09, "#ffbb52");
      c.restore();
    }
  const {sheet,mask}=hostileArt(id);

  c.globalAlpha = 1;
  c.drawImage(sheet,-s/2,-h/2,s,h);
  if(e.boss||e.mini||(!quality&&enemies.length<27)||e.elite)bounce(c,sheet,s,h,profile.sector&&e.mini===2?t*.43:e.a,e.boss?1.45:1);
  if(e.boss){
    c.save();c.globalCompositeOperation="lighter"
    for(const side of [-1,1]){
      c.save();c.translate(side*s*.066,h*.397);c.scale(.39,1.8);flare(0,4,23,"#ff7034");c.restore()
      if(e.telegraph){c.save();c.translate(side*s*.19,-h*.19);c.rotate(t*2);c.strokeStyle="#ffb075";c.lineWidth=1.55;c.beginPath();c.arc(0,0,11+Math.sin(t*9)*2,0,4.8);c.stroke();flare(0,0,16,"#ff4824");c.restore()}
    }
    c.restore()
  }
  if(e.hit){
    c.globalAlpha=((e.boss || e.mini) ? .19 : .37)*(e.hit/.14)**3;
    c.drawImage(mask,-s/2,-h/2,s,h);
    c.globalAlpha=1;
  }
  if (e.boss || e.mini) {
    c.save();
    c.globalCompositeOperation = "screen";
    flare(
      0,
      e.boss ? -s * 0.11 : 0,
      s * (0.07 + 0.025 * Math.sin(t * 4) + (e.telegraph ? 0.13 : 0)),
      "#ff4126",
    );
    if (e.mini === 2)
      for (let v of [-1, 1]) flare(v * s * 0.31, -s * 0.12, 9, "#ff7b22");
    c.restore();
  }
  c.restore();
}
// Quantized light directions avoid a per-pixel pass on every moving rock.
const stones = new Map();
function stone(id, angle) {
  const face = Math.round((angle / TAU) * 16) & 15,
    key = id + face;
  if (stones.has(key)) return stones.get(key);
  const tile = canvasTile(192),
    g = tile.getContext("2d");
  g.drawImage(imgs[id], 0, 0, 192, 192);
  g.globalCompositeOperation = "source-atop";
  g.translate(96, 96);
  g.rotate((-face * TAU) / 16);
  g.fillStyle = skin(g, -78, -18, 54, 30, [
    "#ffe2b67a",
    "#efad5e35",
    "#56658319",
    "#111c328e",
    "#040917e0",
  ]);
  g.fillRect(-145, -145, 290, 290);
  stones.set(key, tile);
  return tile;
}
function speedLines() {
  if (thrust < 0.03 || len(vx, vy) < 100) return;
  c.save();
  c.strokeStyle = "#a7e8ff";
  c.lineWidth = 1;
  for (let i = 0; i < 42; i++) {
    const z = 1 + (i % 7) * 0.16;
    const u = ((((i * 0.618 * W - camX * z) % W) + W) % W) - W * 0.5;
    const v = ((((i * 0.43 * H - camY * z) % H) + H) % H) - H * 0.56;
    const edge = Math.max(Math.abs(u) / W, Math.abs(v) / H);
    if (edge < 0.32) continue;
    c.globalAlpha = Math.min(0.45, (edge - 0.32) * 2.5) * thrust;
    c.beginPath();
    c.moveTo(u, v);
    c.lineTo(u - vx * 0.051 * z * thrust, v - vy * 0.04 * z * thrust);
    c.stroke();
  }
  c.restore();
}
function barrier(x, y, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = skin(c, 0, -46, 0, 47, [
    "#f9383000",
    "#ff693444",
    "#ff985e9c",
    "#ff443325",
    "#fb582200",
  ]);
  c.fillRect(-1200, -46, 2400, 96);
  c.fillStyle = "#ffb288";
  c.fillRect(-1200, -1, 2400, 2);
  const scroll =
    (Math.abs(a) === Math.PI / 2 ? y * Math.sign(a) : x * Math.cos(a)) % 48;
  for (let i = -24; i <= 24; i++) {
    const u = i * 48 - scroll;
    c.strokeStyle = "#ffa67570";
    c.lineWidth = 1;
    c.beginPath();
    for (let j = 0; j < 6; j++)
      c.lineTo(
        u + 27 * Math.cos((j * TAU) / 6 + TAU / 12),
        27 * Math.sin((j * TAU) / 6 + TAU / 12),
      );
    c.closePath();
    c.stroke();
    if (i % 3 === 0) {
      c.globalAlpha = 0.68 + 0.3 * Math.sin(t * 4 + i);
      flare(u, 0, 15, "#ff5728");
      c.globalAlpha = 1;
    }
  }
  c.restore();
}
let killAura = null;
function nova() {
  if (!killAura) return;
  const { x, y, r, at } = killAura,
    q = (t - at) / 1.25;
  if (q > 1) {
    killAura = null;
    return;
  }
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = (1 - q) ** 2;
  c.strokeStyle = "#ffe3b9";
  c.lineWidth = (1 - q) * 3;
  c.beginPath();
  c.arc(0, 0, r * (0.21 + 1.2 * Math.sqrt(q)), 0, TAU);
  c.stroke();
  for (let j = 0; j < 12; j++) {
    const p = q - j * 0.027;
    if (p < 0 || p > 0.55) continue;
    c.rotate(2.398);
    const x = r * (0.11 + 0.038 * j + 0.48 * p);
    flare(x, 0, r * 0.31 * (1 - p), "#ff7337");
  }
  c.scale(1, 0.075);
  flare(0, 0, r * (1 + q), "#ffac4d");
  c.restore();
}
function hostileRound(e, a, v, damage) {
  const r = e.s * (e.boss ? 0.31 : 0.25);
  bullets.push({
    x: e.x + Math.cos(a) * r,
    y: e.y + Math.sin(a) * r,
    vx: Math.cos(a) * v,
    vy: Math.sin(a) * v,
    life: 2.1,
    d: damage,
    enemy: true,
    boss: e.boss || e.mini === 3,
  });
}
// Telegraph stores the exact angles fired, even across a phase transition.
function bossSalvo(e, a) {
  const enraged = e.hp < e.max * 0.48;
  if (!e.telegraph) {
    e.cycle = (e.cycle || 0) + 1;
    const alternate = e.cycle % 2 === 0;
    e.aim = a;
    if (e.mini === 2) {
      e.lines = alternate
        ? [-0.65, -0.32, 0, 0.32, 0.65]
        : [-0.43, -0.21, 0, 0.21, 0.43];
    } else if (e.mini === 3) {
      e.lines = alternate
        ? [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6]
        : [-0.32, -0.16, 0, 0.16, 0.32];
    } else {
      e.lines = alternate
        ? [-0.68, -0.44, -0.2, 0.2, 0.44, 0.68]
        : [-0.42, -0.21, 0, 0.21, 0.42];
      if (enraged)
        e.lines = alternate
          ? [-0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84]
          : [-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66];
    }
    e.cross = [];
    // In overdrive the two outer emitters anticipate the current velocity.
    // Their two locked impact points are shown for the whole warning window.
    if (e.boss && (enraged || alternate)) {
      const ahead = enraged ? 0.75 : 0.46;
      for (const side of [-1, 1]) {
        const ox = -Math.sin(a) * side * e.s * 0.39,
          oy = Math.cos(a) * side * e.s * 0.39;
        const dir = Math.atan2(
          py + vy * ahead - e.y - oy,
          px + vx * ahead - e.x - ox,
        );
        e.cross.push({ ox, oy, dir });
      }
    }
    e.wait = e.telegraph = e.mini === 2 ? 0.44 : enraged ? 0.55 : 0.74;
    if (e.boss || e.mini === 3) playSfx("alarm");
    return;
  }
  e.telegraph = 0;
  for (const { ox, oy, dir } of e.cross) {
    bullets.push({
      x: e.x + ox,
      y: e.y + oy,
      vx: Math.cos(dir) * 418,
      vy: Math.sin(dir) * 418,
      d: 34,
      life: 1.45,
      enemy: true,
      boss: true,
    });
  }
  const v = e.boss ? 370 : e.mini === 3 ? 325 : 277;
  for (const off of e.lines)
    hostileRound(e, e.aim + off, v, e.boss ? BALANCE.boss.damage : e.damage);
  if (e.mini === 3 || e.boss) {
    const n = e.boss ? 14 : 10;
    if (e.cycle % 2 === 0)
      for (let i = 0; i < n; i++) {
        const off = ((i + 0.5) * TAU) / n;
        if (Math.abs(Math.sin(off * 0.5)) > 0.35)
          hostileRound(e, e.aim + off, 173, e.boss ? 25 : 19);
      }
  }
  if (e.boss && e.cycle % 3 === 0 && enemies.length < 11) {
    deploy(4,2,a+Math.PI);
  }
  e.wait = e.boss
    ? Math.max(
        0.8,
        (enraged ? 0.96 : 1.5) - Math.max(0, run.elapsed - 180) / 250,
      )
    : e.mini === 2
      ? 1.22
      : enraged
        ? 1.3
        : 1.9;
}
// Secondary orbital scaffold. Project points on two different planes to get
// genuine self-occlusion and parallax against the station's pre-rendered hub.
// Sub-pixel movement of the distant scaffold is independent of combat aim.
// Only rebuild the two projected shells when their viewpoint changes.
const rimCache = [];
function orbitalRim(size, tilt, turn, front) {
  const i = Number(front);
  let entry = rimCache[i];
  if (
    !entry ||
    Math.abs(tilt - entry.tilt) > 0.018 ||
    Math.abs(turn - entry.turn) > 0.009
  ) {
    const tile = entry?.tile || canvasTile(552);
    const g = tile.getContext("2d");
    g.setTransform(1, 0, 0, 1, 276, 276);
    g.clearRect(-276, -276, 552, 552);
    paintRim(g, 458, tilt, turn, front);
    entry = rimCache[i] = { tile, tilt, turn };
  }
  const w = (552 * size) / 458;
  c.drawImage(entry.tile, -w * 0.5, -w * 0.5, w, w);
}
function paintRim(c, size, tilt, turn, front) {
  const lean = 0.73 - tilt * 0.4,
    r = size * 0.487,
    perspective = 0.32;
  const co = Math.cos(lean),
    si = Math.sin(lean);
  const points = (a, u, h) => {
    const x = r * u * Math.cos(a),
      y = r * u * Math.sin(a),
      z = y * si + h * co;
    const k = 1 / (1 - (z * perspective) / size);
    const v = (y * co - h * si) * k;
    return [x * k * 0.94 - v * 0.24, v * 0.81 + x * 0.16];
  };
  for (let j = 0; j < 36; j++) {
    const a = turn * 0.7 + (j * TAU) / 36,
      b = a + 0.172;
    if (Math.sin(a + 0.086) > 0 !== front) continue;
    const u = points(a, 1, 0),
      v = points(b, 1, 0);
    const luma = Math.max(0, -Math.cos(a) * 0.93 - Math.sin(a) * 0.28);
    if (j % 9 === 7) continue;
    const h = (j % 3 === 0 ? 0.033 : 0.021) * size;
    const x = points(a, 1, h),
      y = points(b, 1, h);
    const surface =
      luma > 0.83 ? "#998064" : luma > 0.47 ? "#6e6055" : "#33404c";
    poly(
      c,
      [...u, ...v, ...y, ...x],
      luma > 0.7 ? "#584637" : "#14202b",
      "#0c141c",
      0.85,
    );
    poly(
      c,
      [...x, ...y, ...points(b, 0.93, h), ...points(a, 0.93, h)],
      surface,
      "#111820",
      1,
    );
    c.strokeStyle = luma > 0.68 ? "#ffd098" : "#718290";
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(...x);
    c.lineTo(...y);
    c.stroke();
    if (j % 3 === 0) {
      const e = points(a, 0.84, 0);
      poly(
        c,
        [...x, ...points(a + 0.043, 1, h), ...points(a + 0.043, 0.81, 0), ...e],
        surface,
        "#0b131d",
        0.9,
      );
      c.strokeStyle = "#98a8ad";
      c.beginPath();
      c.moveTo(...x);
      c.lineTo(...points(a, 0.94, h * 1.6));
      c.stroke();
      c.fillStyle = "#ff9765";
      c.fillRect(x[0] - 1, x[1] - 1, 2.5, 2.5);
    }
    const lamp = points(a + 0.092, 1, h * 0.56);
    c.fillStyle = j % 4 ? "#ffbe68" : "#a6faff";
    c.fillRect(lamp[0] - 1, lamp[1], 2, 0.95);
  }
}
