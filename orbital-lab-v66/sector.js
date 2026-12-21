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
    [80, 2270],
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
    msg = "PERIMETER · TURN BACK";
  readout("course", msg);
}
function initializeScenery() {
  let n = 6601;
  const sample = () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
  for (let i = 0; i < 680; i++) {
    const x = sample() * 7600 - 3800,
      y = sample() * 5800 - 2900,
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
  const zoom = Z * (1 - boost * 0.009);
  c.translate(W * 0.5, H * 0.56);
  c.rotate(-0.021 * bank);
  for (let obj of scenery) {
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
        ? 0.7
        : clamp(1 / d, 0.22, 0.7);
    if (alpha <= 0.01) continue;
    c.save();
    c.translate(x, y);
    if (station) {
      const tilt = clamp(0.51 + (y / H) * 0.25, 0.32, 0.76);
      const turn = obj.a + t * 0.021;
      c.save();
      c.scale(1, tilt);
      c.rotate(turn);
      c.globalAlpha = alpha * 0.7;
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
      flare(0, 0, 15, "#5beeff");
    } else {
      c.rotate(obj.a + t * (0.025 + obj.size * 0.00031));
      c.globalAlpha = alpha;
      c.drawImage(imgs[obj.id], -size * 0.5, -size * 0.5, size, size);
    }
    c.restore();
  }
  if (!front) {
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
    c.setLineDash([50, 18, 4, 18]);
    c.lineWidth = 4;
    c.strokeStyle = "#ffb579cb";
    c.strokeRect(-WORLD.x, -WORLD.y, 2 * WORLD.x, 2 * WORLD.y);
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
    const icon = stamp(core ? "core" : "gold", (g) => {
      for (let i = 0; i < 6; i++) {
        g.rotate(TAU / 6);
        poly(
          g,
          [0, 0, -20, -31, 20, -31],
          (core
            ? ["#efffff", "#2dceff", "#1c82b9", "#175388", "#76f7ff", "#acefff"]
            : [
                "#ffd55f",
                "#ffe5a0",
                "#ffb030",
                "#ce7127",
                "#ff9d2f",
                "#fffad7",
              ])[i],
          "#18202e",
          1.8,
        );
      }
      g.fillStyle = core ? "#e1ffff" : "#63351f";
      g.font = "900 37px Arial";
      g.textAlign = "center";
      g.fillText(core ? "✦" : "G", 0, 13);
    });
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
  const id = e.boss ? "boss3" : e.mini ? "boss" + (e.mini - 1) : "enemy";
  const s = e.s,
    im = imgs[id],
    h = (s * im.height) / im.width;
  c.save();
  c.translate(e.x, e.y);
  c.rotate(e.a);
  const thrust = e.boss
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
  c.drawImage(im, -s / 2, -h / 2 + 4, s, h);

  c.globalAlpha = 1;
  c.drawImage(im, -s / 2, -h / 2, s, h);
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
