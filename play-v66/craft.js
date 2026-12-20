// Coordinates in a 320 unit shipyard frame, origin at the hull centre, bow up.
// Sockets sit on the top plate. Stock artwork beneath them is covered by a fixed collar.
const frames = {
  fighter: {
    fins: [0, 95, 126],
    ports: [
      [-49, 37],
      [49, 37],
    ],
    erase: [
      [-54, -33, 10, 31],
      [44, -33, 10, 31],
    ],
    cut: [
      [-49, -1, 49],
      [49, -1, 49],
    ],
    engines: [
      [-19, 149],
      [19, 149],
    ],
    wings: [
      [],
      [31, 25, 102, -36, 139, -21, 153, 80, 93, 57, 45, 105],
      [27, 47, 78, -44, 135, -115, 121, -30, 165, 12, 169, 132, 76, 73],
    ],
    accent: "#e7ece6",
  },
  bomber: {
    fins: [0, 77, 143],
    ports: [
      [-58, 16],
      [58, 16],
      [0, 48],
    ],
    cut: [
      [-58, -9, 40, 20],
      [58, -9, 40, 20],
    ],
    engines: [
      [-116, 139],
      [116, 139],
    ],
    wings: [
      [],
      [39, -12, 90, -103, 142, -96, 160, 30, 137, 72, 42, 75],
      [45, 42, 68, -143, 143, -115, 168, -73, 168, 97, 114, 113, 58, 91],
    ],
    accent: "#f6b550",
  },
  cruiser: {
    fins: [0, 116, 135],
    ports: [
      [-24, -42],
      [24, -42],
      [-79, 39],
      [79, 39],
    ],
    erase: [[-9, -98, 18, 35]],
    cut: [
      [0, -63, -14, 17],
      [-79, -15, 60, 13],
      [79, -15, 60, 13],
    ],
    engines: [
      [-94, 140],
      [-57, 140],
      [57, 140],
      [94, 140],
    ],
    wings: [
      [],
      [60, -25, 119, -76, 147, -61, 162, 78, 93, 138, 73, 39],
      [21, -17, 113, -148, 150, -80, 165, 106, 129, 144, 47, 48],
    ],
    accent: "#bed8df",
  },
};

const fixtures = {
  gun: {
    length: [12, 15, 18],
    width: [5, 7, 8],
    light: ["#ffbe62", "#88faff", "#ffdf89"],
  },
  missile: {
    length: [10, 13, 15],
    width: [6, 8, 10],
    light: ["#ff8c42", "#72e4ff", "#ffcb58"],
  },
  laser: {
    length: [13, 16, 19],
    width: [5, 7, 8],
    light: ["#63dfff", "#66ffe1", "#ffe084"],
  },
  shield: { segments: [4, 6, 10], light: ["#91ebff", "#5cffe6", "#ffd57a"] },
};
const plates = new Map(),
  toolsArt = new Map();
function canvasTile(n) {
  const img = document.createElement("canvas");
  img.width = img.height = n;
  return img;
}
function skin(g, x, y, xx, yy, colors) {
  const m = g.createLinearGradient(x, y, xx, yy);
  colors.forEach((color, i) => m.addColorStop(i / (colors.length - 1), color));
  return m;
}
function poly(g, coords, fill, edge = "#0c141d", width = 1) {
  g.beginPath();
  g.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) g.lineTo(coords[i], coords[i + 1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = width;
  g.stroke();
}
function steel(g, x, w) {
  return skin(g, x, 0, x + w, 0, [
    "#151d26",
    "#8794a3",
    "#f7fbf6",
    "#6e7984",
    "#273440",
    "#18222b",
  ]);
}
function plating(k, tier) {
  const id = k + tier;
  if (plates.has(id)) return plates.get(id);
  const spec = frames[k],
    pic = canvasTile(720),
    g = pic.getContext("2d");
  g.scale(2, 2);
  g.translate(180, 180);
  const light = ["#90dfff", "#42fbff", "#ffb840"][tier];
  function inlay(img, x, y, w, h, alpha = 1) {
    g.save();
    g.clip();
    g.globalAlpha = alpha;
    g.drawImage(
      img,
      img.width * 0.365,
      img.height * 0.36,
      img.width * 0.27,
      img.height * 0.32,
      x,
      y,
      w,
      h,
    );
    g.restore();
  }
  function wings(front) {
    for (let side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      const u = spec.fins[tier];
      if (!front) {
        poly(g, spec.wings[tier], steel(g, 49, 112), "#111e2c", 5);
        inlay(imgs.cruiser, 30, -149, 152, 296, 0.95);
        g.save();
        g.clip();
        for (let i = -130; i < 130; i += 32) {
          g.fillStyle = "#1f2529a0";
          g.fillRect(42, i, 134, 2);
          g.fillStyle = "#fff6c480";
          g.fillRect(54, i + 2, 122, 1);
        }
        g.restore();
      } else {
        const start = tier === 1 ? -22 : -91,
          end = tier === 1 ? 84 : 107;
        g.translate(u, 0);

        const armor = skin(g, -30, start, 23, end, [
          "white",
          spec.accent,
          "#677889",
          "#e4edee",
          "#223248",
        ]);
        poly(
          g,
          [
            -33,
            53,
            -21,
            start + 34,
            6,
            start,
            21,
            start + 23,
            23,
            end - 29,
            3,
            end,
            -24,
            end - 15,
          ],
          armor,
          "#1f2e3c",
          3,
        );
        inlay(imgs[k], -35, start, 62, end - start, 0.66);
        poly(
          g,
          [-16, start + 40, 4, start + 10, 9, start + 35, 3, 53, -12, 44],
          steel(g, -18, 28),
        );
        inlay(imgs.bomber, -16, start + 10, 26, 90 - start, 0.52);
        g.fillStyle = "#202631";
        for (let i = 0; i < 5; i++) g.fillRect(-17, 29 + i * 6, 24, 4);
        g.fillStyle = light;
        g.fillRect(-8, start + 28, 4, 38);
        g.fillRect(-12, 64, 15, 4);
        if (tier === 2) {
          poly(
            g,
            [-39, 80, -33, -29, -18, -62, -18, 54, -29, 95],
            steel(g, -37, 21),
          );
          poly(
            g,
            [8, 67, 20, -49, 29, -75, 29, 62, 19, 92],
            skin(g, 8, 0, 32, 0, [
              "#535b64",
              "#ffbd47",
              "#fff4a1",
              "#a5581a",
              "#302329",
            ]),
          );
          g.fillStyle = "#ffeb97";
          g.fillRect(9, 80, 7, 9);
        }
      }
      g.restore();
    }
  }
  if (tier) wings(false);
  g.drawImage(imgs[k], -160, -160, 320, 320);
  for (let r of spec.erase || []) g.clearRect(...r);
  if (tier) wings(true);
  // Replace baked barrels with a load-bearing rail and rotating hardpoint.
  for (const [x, start, end, w = 8] of spec.cut) {
    g.fillStyle = steel(g, x - w, 2 * w);
    g.fillRect(x - w, start, 2 * w, end - start);
    g.fillStyle = "#162432";
    g.fillRect(x - w + 2, start + 1, w * 2 - 4, end - start - 3);
    g.drawImage(
      imgs.cruiser,
      imgs.cruiser.width * 0.462,
      imgs.cruiser.height * 0.55,
      imgs.cruiser.width * 0.076,
      imgs.cruiser.height * 0.29,
      x - w + 2,
      start + 1,
      w * 2 - 4,
      end - start - 3,
    );
  }
  for (const [x, y] of spec.ports) {
    g.save();
    g.translate(x, y);
    const rail = skin(g, -19, 0, 19, 0, [
      "#0c1927",
      spec.accent,
      "white",
      "#939999",
      "#313940",
    ]);
    poly(g, [-18, -8, -10, -24, 10, -24, 18, -8, 16, 14, 0, 25, -16, 14], rail);
    g.fillStyle = "#182532";
    g.beginPath();
    g.arc(0, 0, 14, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  if (tier === 2) {
    for (let s of [-1, 1]) {
      g.save();
      g.scale(s, 1);
      poly(g, [11, 95, 17, 26, 33, 20, 36, 95, 23, 129], steel(g, 10, 25));
      g.fillStyle = light;
      g.fillRect(21, 40, 5, 63);
      g.restore();
    }
  }
  plates.set(id, pic);
  return pic;
}
function turret(id, tier) {
  const key = id + tier;
  if (toolsArt.has(key)) return toolsArt.get(key);
  const pic = canvasTile(192),
    g = pic.getContext("2d"),
    spec = fixtures[id];
  g.scale(4, 4);
  g.translate(24, 24);
  const r = spec.width?.[tier] ?? 12,
    l = spec.length?.[tier] ?? 0,
    light = spec.light[tier];
  const metal = skin(g, 0, -r, 0, r, [
    "#182231",
    "#8696a2",
    "#fff",
    "#7f8b91",
    "#182731",
  ]);
  if (id === "shield") {
    for (let i = 0; i < spec.segments[tier]; i++) {
      g.rotate((2 * Math.PI) / spec.segments[tier]);
      poly(g, [7, -5, 15, -4, 18, 0, 15, 4, 7, 5], metal);
      g.fillStyle = light;
      g.fillRect(12, -1, 5, 2);
    }
  } else {
    poly(
      g,
      [-r, -r * 0.6, -1, -r, r, -r * 0.5, r, r * 0.5, -1, r, -r, r, r * -1, 0],
      metal,
      "#05111a",
      1.2,
    );
    if (id === "gun") {
      for (let j = -tier; j <= tier; j++) {
        const y = j * 3.2;
        g.fillStyle = "#111820";
        g.fillRect(2, y - 1.7, l - 2, 3.4);
        g.fillStyle = "#b9d1dd";
        g.fillRect(3, y - 1, l - 3, 1);
        g.fillStyle = light;
        g.fillRect(l - 3, y - 1.1, 2, 2.2);
      }
    } else if (id === "missile") {
      for (let i = -tier; i <= tier; i++) {
        const y = i * 4.4;
        g.fillStyle = metal;
        g.fillRect(-4, y - 2.4, l + 4, 4.8);
        g.fillStyle = "#192028";
        g.fillRect(4, y - 1.8, l - 4, 3.6);
        g.fillStyle = light;
        g.fillRect(l - 3, y - 1.6, 3, 3.2);
      }
    } else {
      for (let side of [-1, 1])
        poly(g, [1, 0, 5, side * r, l - 1, side * (r - 2), l * 0.6, 0], metal);
      g.fillStyle = light;
      g.fillRect(4, -1, l - 4, 2);
      for (let i = 0; i < tier; i++) {
        g.fillStyle = light;
        g.fillRect(5 + i * 4, -r, 1.5, r * 2);
      }
    }
    g.fillStyle = light;
    g.fillRect(-r + 2, -r * 0.5, 1.8, r);
  }
  toolsArt.set(key, pic);
  return pic;
}
// Orthographic projection of a rigid rolled plate. The exact same matrix positions
// the texture, elevated sockets, engine bells and collision-space muzzle.
function pose(a, roll) {
  const co = Math.cos(a),
    si = Math.sin(a),
    u = Math.cos(roll),
    v = Math.sin(roll) / VIEW_Y;
  return [co * u, si * u + v, -si, co];
}
function mountPos(i) {
  const w = ships[kind].w,
    [x, y] = frames[kind].ports[i],
    [a, b, d, e] = pose(angle, bank * 0.22);
  return {
    x: px + ((x * a + y * d) * w) / 320,
    y: py + ((x * b + y * e) * w) / 320,
  };
}
function muzzle(i, heading) {
  const p = mountPos(i),
    it = profile.slots[kind][i],
    l = fixtures[it.type].length[Rules.visual(it.lv)];
  return { x: p.x + Math.cos(heading) * l, y: p.y + Math.sin(heading) * l };
}
function drawPlate(g, k, w, a, roll, x, y, light) {
  const tier = Rules.visual(profile.hull[k]),
    plate = plating(k, tier),
    size = (w * 360) / 320;
  const mat = pose(a, roll);
  g.save();
  g.translate(x, y);
  for (let z = 5; z >= 0; z -= z === 5 ? 3 : 2) {
    g.save();
    g.translate(0, (z * w) / 100);
    g.transform(...mat, 0, 0);
    g.drawImage(plate, -size / 2, -size / 2, size, size);
    if (z) {
      g.globalCompositeOperation = "source-atop";
      g.globalAlpha = 0.56;
      g.fillStyle = "#051422";
      g.fillRect(-size / 2, -size / 2, size, size);
    }
    g.restore();
  }
  if (light) {
    g.globalCompositeOperation = "source-atop";
    const sun = w * 0.74 * Math.cos(t * 0.7 + x * 0.001);
    g.fillStyle = skin(g, sun - w * 0.46, 0, sun + w * 0.46, 0, [
      "#04132639",
      "#ffeab530",
      "#90e1ff00",
    ]);
    g.fillRect(-w * 0.75, -w * 0.75, w * 1.5, w * 1.5);
  }
  g.restore();
}
const litBody = canvasTile(420);
function renderCraft() {
  const w = ships[kind].w,
    spec = frames[kind],
    tier = Rules.visual(profile.hull[kind]);
  const [a, b, d, e] = pose(angle, bank * 0.22);
  for (let [x, y] of spec.engines) {
    let dx = px + ((a * x + d * y) * w) / 320,
      dy = py + ((b * x + e * y) * w) / 320;
    flame(dx, dy, angle, 1 + tier * 0.24, boost || len(vx, vy) > 80);
    if (tier) {
      c.save();
      c.translate(dx, dy);
      c.rotate(angle);
      c.scale(0.45, 2.2);
      flare(0, 6, 10, tier === 1 ? "#4ffdff" : "#ffb345");
      c.restore();
    }
  }
  const g = litBody.getContext("2d");
  g.setTransform(2, 0, 0, 2, 210, 210);
  g.clearRect(-105, -105, 210, 210);
  drawPlate(g, kind, w, angle, bank * 0.22, 0, 0, true);
  c.drawImage(litBody, px - 105, py - 105, 210, 210);
  for (let [i, id] of loadout[kind].entries()) {
    const m = mountState[i] || { a: angle - Math.PI / 2 },
      p = mountPos(i),
      tier = Rules.visual(profile.slots[kind][i].lv);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(m.a);
    c.drawImage(turret(id, tier), -24, -24, 48, 48);
    if (m.flash) {
      c.translate(fixtures[id].length[tier], 0);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = m.flash * 10;
      let col = fixtures[id].light[tier];
      flare(0, 0, 9 + tier * 3, col);
      c.scale(2, 0.42);
      flare(3, 0, 7 + tier, col);
    }
    c.restore();
  }
  for (const ray of beams) {
    const m = mountState[ray.i],
      p = muzzle(ray.i, m.a),
      tier = Rules.visual(profile.slots[kind][ray.i].lv);
    c.save();
    c.globalCompositeOperation = "screen";
    c.globalAlpha = Math.min(1, ray.life * 12);
    const light = fixtures.laser.light[tier];
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(ray.target.x, ray.target.y);
    for (let [w, color] of [
      [10 + 3 * tier, light + "30"],
      [4 + 2 * tier, light + "bb"],
      [1.6, "#fff"],
    ]) {
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke();
    }
    if (tier) {
      c.lineWidth = 1.3;
      c.strokeStyle = "white";
      c.setLineDash([9, 24]);
      c.lineDashOffset = -t * 430;
      c.translate(0, 0);
      c.stroke();
    }
    flare(ray.target.x, ray.target.y, 16 + 5 * tier, light);
    c.restore();
  }
}
function shieldRibs(r) {
  const tier = Rules.visual(profile.slots[kind].at(-1).lv);
  if (!tier) return;
  const count = fixtures.shield.segments[tier];
  c.save();
  c.rotate(t * 0.55);
  c.strokeStyle = fixtures.shield.light[tier];
  for (let i = 0; i < count; i++) {
    c.rotate(TAU / count);
    c.beginPath();
    c.arc(0, 0, r * 1.035, 0, 3 / count);
    c.stroke();
    if (tier === 2) {
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, r * 1.09, 0.1, 0.21);
      c.stroke();
    }
  }
  c.restore();
}
function showBlueprint(k) {
  const canvas = $("model"),
    g = canvas.getContext("2d");
  const show =
    portPage === "equip" ||
    profile.hull[k] >= 10 ||
    profile.slots[k].some((v) => v.lv >= 10);
  $(k + "Img").hidden = show;
  canvas.hidden = !show;
  if (!show) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 820, 820);
  const a = portPage === "equip" ? 0 : -2.33,
    w = ships[k].w;
  g.translate(410, 410);
  g.scale((a ? 635 : 662) / w, (a ? 480 : 662) / w);
  drawPlate(g, k, w, a, 0, 0, 0, false);
  g.rotate(a);
  frames[k].ports.forEach(([x, y], i) => {
    g.save();
    g.translate((x * w) / 320, (y * w) / 320);
    g.rotate(-Math.PI / 2);
    let it = profile.slots[k][i];
    g.drawImage(turret(it.type, Rules.visual(it.lv)), -24, -24, 48, 48);
    if (i === selectedSlot && portPage === "equip") {
      g.strokeStyle = "#ffdf8f";
      g.lineWidth = 1;
      g.beginPath();
      g.arc(0, 0, 12, 0, TAU);
      g.stroke();
    }
    g.restore();
  });
  if (
    portPage === "equip" &&
    profile.slots[k][selectedSlot].type === "shield"
  ) {
    const tier = Rules.visual(profile.slots[k][selectedSlot].lv);
    g.strokeStyle = fixtures.shield.light[tier];
    g.setLineDash([(TAU * w * 0.56) / fixtures.shield.segments[tier] - 3, 3]);
    g.lineWidth = 1 + tier * 0.55;
    g.beginPath();
    g.arc(0, 0, w * 0.56, 0, TAU);
    g.stroke();
    g.setLineDash([]);
  }
}
function icon(pic) {
  return (pic.preview ??= pic.toDataURL());
}
function updateModels() {
  for (let k of names)
    $(k + "Thumb").src = Rules.visual(profile.hull[k])
      ? icon(plating(k, Rules.visual(profile.hull[k])))
      : assetData[k];
  showBlueprint(kind);
}
