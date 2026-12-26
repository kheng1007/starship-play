// Source-space atlas coordinates. One transform packs each original hull and
// all its sockets into the same 320-unit simulation reference frame.
function rig(box, span, ports, engines, depth = 1) {
  const [x, y, w, h] = box,
    scale = span / Math.max(w, h);
  const local = ([a, b]) => [
    (a - x - w / 2) * scale,
    (b - y - h / 2) * scale * depth,
  ];
  return {
    box,
    scale,
    depth,
    ports: ports.map(local),
    engines: engines.map(local),
  };
}
const frames = {
  lance: [
    rig(
      [151, 12, 210, 416],
      310,
      [
        [195, 265],
        [316, 265],
        [256, 311],
      ],
      [
        [239, 402],
        [274, 402],
      ],
    ),
    rig(
      [534, 9, 410, 450],
      321,
      [
        [670, 255],
        [808, 255],
        [739, 304],
      ],
      [
        [716, 387],
        [762, 387],
      ],
    ),
    rig(
      [1015, 6, 501, 463],
      333,
      [
        [1168, 200],
        [1363, 200],
        [1266, 332],
      ],
      [
        [1243, 386],
        [1291, 386],
      ],
    ),
  ],
  siege: [
    rig(
      [64, 492, 338, 464],
      297,
      [
        [138, 646],
        [328, 646],
        [183, 730],
        [281, 730],
      ],
      [
        [188, 936],
        [276, 936],
      ],
    ),
    rig(
      [507, 478, 407, 483],
      310,
      [
        [591, 624],
        [831, 624],
        [578, 782],
        [845, 782],
      ],
      [
        [660, 937],
        [760, 937],
      ],
    ),
    rig(
      [986, 470, 539, 522],
      327,
      [
        [1141, 621],
        [1371, 621],
        [1127, 788],
        [1386, 788],
      ],
      [
        [1145, 937],
        [1211, 937],
        [1303, 937],
        [1367, 937],
      ],
    ),
  ],
  fighter: [
    rig(
      [38, 55, 342, 319],
      300,
      [
        [152, 260],
        [267, 260],
      ],
      [
        [185, 362],
        [235, 362],
      ],
    ),
    rig(
      [421, 0, 401, 379],
      327,
      [
        [546, 241],
        [695, 241],
      ],
      [
        [598, 361],
        [646, 361],
      ],
    ),
    rig(
      [839, 0, 410, 374],
      351,
      [
        [980, 224],
        [1110, 224],
      ],
      [
        [988, 358],
        [1025, 358],
        [1070, 358],
        [1106, 358],
      ],
    ),
  ],
  bomber: [
    rig(
      [6, 128, 611, 437],
      305,
      [
        [185, 385],
        [442, 385],
        [314, 355],
      ],
      [
        [266, 541],
        [361, 541],
      ],
      1.1,
    ),
    rig(
      [618, 107, 823, 448],
      333,
      [
        [859, 365],
        [1203, 365],
        [1031, 349],
      ],
      [
        [931, 528],
        [988, 528],
        [1075, 528],
        [1131, 528],
      ],
      1.26,
    ),
    rig(
      [1442, 65, 730, 508],
      353,
      [
        [1642, 351],
        [1975, 351],
        [1808, 318],
      ],
      [
        [1682, 545],
        [1750, 545],
        [1864, 545],
        [1931, 545],
      ],
      1.11,
    ),
  ],
  cruiser: [
    rig(
      [47, 737, 296, 492],
      316,
      [
        [158, 934],
        [233, 934],
        [98, 1057],
        [294, 1057],
      ],
      [
        [168, 1207],
        [224, 1207],
      ],
    ),
    rig(
      [389, 735, 408, 504],
      336,
      [
        [553, 859],
        [630, 859],
        [478, 967],
        [706, 967],
      ],
      [
        [517, 1200],
        [669, 1200],
      ],
    ),
    rig(
      [809, 725, 445, 529],
      350,
      [
        [988, 921],
        [1077, 921],
        [918, 1000],
        [1146, 1000],
      ],
      [
        [960, 1173],
        [1032, 1218],
        [1105, 1173],
      ],
    ),
  ],
};
function frame(k) {
  return frames[k][Rules.visual(profile.hull[k])];
}
const fixtures = {
  gun: {
    length: [12, 15, 18],
    width: [5.6, 7.2, 8.6],
    light: ["#ffbe62", "#88faff", "#ffdf89"],
  },
  missile: {
    length: [10, 13, 15],
    width: [7, 9, 11],
    light: ["#ff8c42", "#ff6035", "#ff9138"],
  },
  laser: {
    length: [13, 16, 19],
    width: [5.6, 7.2, 8.6],
    light: ["#63dfff", "#79aaff", "#dd90ff"],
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
function plating(k, tier) {
  const key = k + tier;
  if (plates.has(key)) return plates.get(key);
  const spec = frames[k][tier],
    p = canvasTile(540),
    g = p.getContext("2d");
  g.translate(270, 270);
  g.scale(1.5, 1.5);
  const w = spec.box[2] * spec.scale,
    h = spec.box[3] * spec.scale * spec.depth;
  g.imageSmoothingQuality = "high";
  g.drawImage(
    tierIndex[k]>=5 ? imgs.war : tierIndex[k] >= 3
      ? imgs.shipyard
      : k === "bomber"
        ? imgs.raptor
        : imgs.fleet,
    ...spec.box,
    -w / 2,
    -h / 2,
    w,
    h,
  );
  if(tierIndex[k]>=5&&tier){
    // Bolt paired side skirts and dorsal spars to the outermost gun bearings.
    const [x,y]=spec.ports.reduce((p,q)=>q[0]>p[0]?q:p);
    for(let side of [-1,1]){
      g.save();g.scale(side,1);g.translate(x,y);
      for(let j=0;j<tier;j++){
        const alloy=g.createLinearGradient(-10,0,18,0);
        ["#1a2330","#8396a6","#ecf8ff","#536a80","#131a24"].forEach((v,n)=>alloy.addColorStop(n/4,v));
        poly(g,[-13,-18,5,-37-j*24,18,-10,16,31,4,45,-11,17],alloy);
        poly(g,[4,-27,12,-10,10,22,4,34],tier===2?"#f7ae44":"#62d6ff");
        g.translate(-x*.48,y>0?-38:34);
      }
      g.restore();
    }
  }
  finishMetal(g,tier,w,h);
  // A recessed bearing and contact shadow sit below the rotating upper assembly.
  for (const [i, [x, y]] of spec.ports.entries()) {
    g.save();
    g.translate(x, y);
    const r = ((k === "bomber" ? 6.5 : 5.1) * 320) / ships[k].w;
    if (k === "bomber") {
      // Recessed spine magazine, stepped gun collars and paired heat vents.
      const rack = i === 2,
        h = r * (rack ? 1.58 : 1.18),
        w = r * (rack ? 0.83 : 1.16);
      poly(
        g,
        [
          -w,
          -h * 0.68,
          -w * 0.64,
          -h,
          w * 0.64,
          -h,
          w,
          -h * 0.68,
          w,
          h * 0.73,
          w * 0.68,
          h,
          -w * 0.68,
          h,
          -w,
          h * 0.73,
        ],
        skin(g, -w, 0, w, 0, [
          "#362516",
          "#ffe094",
          "#876333",
          "#281f19",
          "#ab874d",
          "#fbe2af",
          "#291e16",
        ]),
        "#251915",
        1.4,
      );
      g.fillStyle = "#101a22";
      g.fillRect(-w * 0.74, -h * 0.9, 1.48 * w, h * 1.76);
      for (let side of [-1, 1]) {
        g.fillStyle = rack ? "#ff8432" : "#92edfb";
        g.fillRect(w * side * 0.58 - 1, -h * 0.79, 2, h * 0.58);
        for (let j = 0; j < 3; j++) {
          g.fillStyle = "#302a21";
          g.fillRect(side * w * 0.75 - 3, h * 0.4 + j * 3, 6, 2);
        }
      }
    }
    const shade = g.createRadialGradient(1, 3, 1, 1, 3, r * 1.56);
    shade.addColorStop(0, "#000");
    shade.addColorStop(0.62, "#04060bf5");
    shade.addColorStop(1, "#08090900");
    g.fillStyle = shade;
    g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fillStyle = "#192330";
    g.fill();
    g.strokeStyle = skin(g, -r, -r, r, r, [
      "#ffedc5",
      "#91826b",
      "#1c222c",
      "#567284",
    ]);
    g.lineWidth = r * 0.24;
    g.stroke();
    g.restore();
  }
  plates.set(key, p);
  return p;
}
// Precompute two signed slope fields from the relief of the surface. During flight,
// interpolate the four cardinal light maps in local space, keeping the sun fixed.
function relight(plate) {
  if (plate.maps) return plate.maps;
  const n = 256,
    src = canvasTile(n).getContext("2d", { willReadFrequently: true });
  src.drawImage(plate, 0, 0, n, n);
  const data = src.getImageData(0, 0, n, n).data;
  const heights = new Float32Array(n * n);
  for (let i = 0; i < heights.length; i++)
    heights[i] =
      ((data[i * 4 + 1] * 0.7 + data[i * 4] * 0.3) * data[i * 4 + 3]) / 255;
  plate.maps = [1, n, -1, -n].map((step) => {
    const tile = canvasTile(n),
      ctx = tile.getContext("2d"),
      pixels = ctx.createImageData(n, n),
      out = pixels.data;
    for (let i = n * 2; i < n * n - n * 2; i++) {
      const d =
        heights[i - step] -
        heights[i + step] +
        0.45 * (heights[i - step * 2] - heights[i + step * 2]);
      const j = i * 4;
      out[j] = d > 0 ? 255 : 1;
      out[j + 1] = d > 0 ? 232 : 9;
      out[j + 2] = d > 0 ? 178 : 21;
      out[j + 3] = (Math.min(184, Math.abs(d) * 0.87) * data[j + 3]) / 255;
    }
    ctx.putImageData(pixels, 0, 0);
    return tile;
  });
  return plate.maps;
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
    // Cast bearing, armoured cheeks, heat exchangers and emitting aperture.
    const metal = (x, y, w, h, base = false) => {
      g.fillStyle = "#07111a";
      g.fillRect(x - 0.24, y - 0.35, w + 0.48, h + 0.7);
      g.fillStyle = skin(
        g,
        x,
        y,
        x,
        y + h,
        base
          ? ["#171f24", "#555b60", "#a19d92", "#393939", "#181c22"]
          : ["#34373b", "#a99c81", "#f6edd7", "#888c89", "#414955", "#101923"],
      );
      g.fillRect(x, y, w, h);
    };
    const shell = g.createRadialGradient(-2, -r * 0.5, 0.4, 0, 0, r);
    for (let [u, col] of [
      [0, "#e4dcc3"],
      [0.63, "#495462"],
      [0.87, "#0b1118"],
      [0.96, "#bda888"],
      [1, "#151923"],
    ])
      shell.addColorStop(u, col);
    g.fillStyle = shell;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    const size = tier === 2 ? 1.9 : 2.1;
    if (id === "gun") {
      // Twin machined rails around a single illuminated bore, with a tapered shroud.
      poly(
        g,
        [
          -r * 0.8,
          -r * 0.76,
          2,
          -r * 0.85,
          l * 0.54,
          -r * 0.55,
          l * 0.54,
          r * 0.55,
          2,
          r * 0.85,
          -r * 0.8,
          r * 0.76,
        ],
        skin(g, 0, -r, 0, r, ["#151f2b", "#e5cf95", "#504a40", "#141921"]),
      );
      for (let i = -tier; i <= tier; i++) {
        const y = i * size,
          d = l - Math.abs(i) * 2.2;
        metal(-1, y - 0.8, d + 1, 1.6, true);
        metal(3, y - 0.9, (d - 3) * 0.43, 1.8);
        metal(d - 3, y - 0.95, 3, 1.9, true);
        g.fillStyle = light;
        g.fillRect(d - 1, y - 0.65, 0.7, 1.3);
      }
    } else if (id === "missile") {
      // Armoured box launcher with a bank of recessed red-tipped rounds.
      poly(
        g,
        [
          -r,
          -r * 0.75,
          -r * 0.5,
          -r,
          l * 0.6,
          -r,
          l,
          -r * 0.68,
          l,
          r * 0.68,
          l * 0.6,
          r,
          -r * 0.5,
          r,
          -r,
          r * 0.75,
        ],
        skin(g, 0, -r, 0, r, [
          "#f7da90",
          "#54432d",
          "#25272c",
          "#090e13",
          "#ba9058",
        ]),
      );
      metal(-r * 0.64, -r * 0.7, l + r * 0.55, r * 1.4, true);
      g.fillStyle = "#0b0f18";
      g.fillRect(-r * 0.2, -r * 0.62, l + r * 0.2, r * 1.24);
      for (let i = -tier; i <= tier; i++) {
        let y = i * 3,
          d = l - Math.abs(i) * 1.6;
        metal(-r * 0.65, y - 1.3, d + r * 0.65, 2.6, true);
        metal(-1, y - 0.95, d - 3, 1.9);
        g.fillStyle = "#2e2928";
        g.fillRect(d - 5, y - 1, 1, 2);
        poly(
          g,
          [d - 4, y - 1.3, d, y, d - 4, y + 1.3],
          skin(g, d - 3, y - 1, d - 3, y + 1, [
            "#ffdda4",
            "#ff6436",
            "#a0341a",
          ]),
          "#111820",
          0.32,
        );
      }
    } else {
      metal(-1, -2.2, l - 1, 4.4, true);
      g.fillStyle = light;
      g.fillRect(0, -1.1, l, 2.2);
      g.fillStyle = "white";
      g.fillRect(0, -0.42, l, 0.84);
      for (let i of [-1, 1]) {
        g.save();
        g.scale(1, i);
        poly(
          g,
          [1, 2, l - 1, 2.4, l * 0.68, 4.3, 1, r],
          skin(g, 0, 2, 0, r, ["#0b1725", "#becccb", "#5f6f7f", "#13202b"]),
          "#15191e",
          0.48,
        );
        for (let j = 0; j <= tier; j++) {
          metal(3 + j * 3, 2, 1, 3);
          g.fillStyle = light;
          g.fillRect(4 + j * 3, 2, 0.7, 1.8);
        }
        g.restore();
      }
    }
    for (let i of [-1, 1]) {
      g.save();
      g.scale(1, i);
      const y = r * 0.58;
      poly(
        g,
        [-r, -0.12, -r * 0.92, y, -r * 0.42, r, 2, r, 4 + tier, y, -1, 1],
        skin(g, -r, 0, 0, r, [
          "#13191c",
          "#f9eccd",
          "#a5a6a1",
          "#34363b",
          "#191f28",
        ]),
        "#111820",
        0.65,
      );
      g.fillStyle = "#121922";
      for (let j = 0; j < 3; j++)
        g.fillRect(-r * 0.57 + j * 1.2, y - 0.7, 0.75, 1.7);
      g.fillStyle = light;
      g.fillRect(0, y, 0.85, r * 0.3);
      if (tier === 2) metal(-1, r * 0.9, 7, 1.4);
      g.restore();
    }
    metal(-r * 1.04, -1.3, r * 0.95, 2.6, true);
    g.fillStyle = light;
    g.fillRect(-r * 0.86, -0.62, r * 0.44, 1.24);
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
    [x, y] = frame(kind).ports[i],
    [a, b, d, e] = pose(angle, bank * 0.285);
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
  for (let z of light ? [5, 2, 0] : [8, 6, 4, 2, 0]) {
    g.save();
    g.translate(-roll * z, (z * w) / 100);
    g.transform(...mat, 0, 0);
    g.drawImage(plate, -size / 2, -size / 2, size, size);
    if (!z && light) {
      bounce(g,plate,size,size,a,1.45);
      const maps = relight(plate),
        sun = -2.82 - a + roll + Math.sin(t * 0.32) * 0.16;
      for (const [offset, strength] of [
        [0, Math.cos(sun)],
        [1, Math.sin(sun)],
      ]) {
        g.globalAlpha = Math.abs(strength) * (k === "bomber" ? 0.44 : 0.58);
        g.drawImage(
          maps[offset + (strength < 0 ? 2 : 0)],
          -size / 2,
          -size / 2,
          size,
          size,
        );
      }
    }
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
    const sun = w * (0.42 * Math.sin(t * 0.81 + px * 0.001) + roll * 1.5);
    g.fillStyle = skin(g, sun - w * 0.46, 0, sun + w * 0.46, 0, [
      "#ffca720b",
      "#e4faff20",
      "#20396030",
    ]);
    g.fillRect(-w * 0.75, -w * 0.75, w * 1.5, w * 1.5);
  }
  g.restore();
}
// Only the ship and near-field rounds need the full device resolution.
// Copy the world transform exactly, including shake, roll, FOV and camera lag.
function detailLayer() {
  const canvas = $("flightDeck"),
    ctx = canvas.getContext("2d");
  const ratio = Math.min(quality === 2 ? 2 : 2.5, devicePixelRatio || 1);
  const side = Math.ceil(viewBase * 264),
    pixels = Math.round(side * ratio);
  if (canvas.width !== pixels) {
    canvas.width = canvas.height = pixels;
    canvas.style.width = canvas.style.height = side + "px";
  }
  const mat = c.getTransform(),
    center = mat.transformPoint({ x: px, y: py });
  const x = Math.round(center.x / dpr - side / 2),
    y = Math.round(center.y / dpr - side / 2);
  if (canvas.hidden) canvas.hidden = false;
  canvas.style.transform = "translate(" + x + "px," + y + "px)";
  ctx.resetTransform();
  ctx.clearRect(0, 0, pixels, pixels);
  const scale = pixels / side;
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
  ctx.scale(1 / dpr, 1 / dpr);
  ctx.transform(mat.a, mat.b, mat.c, mat.d, mat.e, mat.f);
  return ctx;
}
function renderCraft(c = worldCtx) {
  const w = ships[kind].w,
    spec = frame(kind),
    tier = Rules.visual(profile.hull[kind]);
  const [a, b, d, e] = pose(angle, bank * 0.285);
  for (let [x, y] of spec.engines) {
    let dx = px + ((a * x + d * y) * w) / 320,
      dy = py + ((b * x + e * y) * w) / 320;
    flame(dx, dy, angle, 1 + tier * 0.24, boost || len(vx, vy) > 80);
    if (tier) {
      c.save();
      c.translate(dx, dy);
      c.rotate(angle);
      c.scale(0.42, 1.45);
      flare(0, 6, 10, tier === 1 ? "#4ffdff" : "#ffb345", c);
      c.restore();
    }
  }
  drawPlate(c, kind, w, angle, bank * 0.285, px, py, true);
  for (let [i, id] of loadout[kind].entries()) {
    const m = mountState[i] || { a: angle - Math.PI / 2 },
      p = mountPos(i),
      tier = Rules.visual(profile.slots[kind][i].lv);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(m.a);
    // Slide the breech under the fixed muzzle line as recoil decays.
    const recoil = (m.flash || 0) * 17;
    const stretch = 1 + recoil / 32;
    const tip = fixtures[id].length[tier];
    c.drawImage(
      turret(id, tier),
      tip - (24 + tip) * stretch,
      -24,
      48 * stretch,
      48,
    );
    if (m.flash) {
      c.translate(fixtures[id].length[tier], 0);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = m.flash * 10;
      let col = fixtures[id].light[tier];
      flare(-5, 0, (cinema[id]?.[0]||12)+tier*3,col,c);
      for (let n = 0; n <= tier; n++) {
        c.save();
        c.rotate((n - tier / 2) * 0.63);
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(0, -1.65);
        c.lineTo(9 + tier * 5, 0);
        c.lineTo(0, 1.65);
        c.fill();
        c.restore();
      }
      c.scale(1.6 + tier * 0.5, 0.42);
      flare(3, 0, 7 + tier, col, c);
    }
    c.restore();
  }
}
function drawBeams(c, local = false) {
  for (const ray of beams) {
    const m = mountState[ray.i],
      p = muzzle(ray.i, m.a),
      tier = Rules.visual(profile.slots[kind][ray.i].lv);
    c.save();
    c.globalCompositeOperation = local ? "source-atop" : "screen";
    c.globalAlpha = Math.min(1, ray.life * 12);
    const light =
      kind === "lance"
        ? ["#85cdff", "#b48fff", "#ff8beb"][tier]
        : fixtures.laser.light[tier];
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(ray.target.x, ray.target.y);
    for (let [w, color] of [
      [12 + 3 * tier, light + "24"],
      [4 + 2 * tier, light + "bb"],
      [1.6, "#fff"],
    ]) {
      c.lineWidth = w*(kind==="eternity"&&ray.i===8?1.85:1);
      c.strokeStyle = color;
      c.stroke();
    }
    if (tier) {
      c.lineWidth = 2.8 + tier;
      c.strokeStyle = "#fff9";
      c.setLineDash([16, 62]);
      c.lineDashOffset = -t * 430;
      c.stroke();
    }
    if (local) {
      c.restore();
      continue;
    }
    flare(ray.target.x,ray.target.y,15+4*tier,light);
    const phase=(t*5)%1
    c.beginPath();c.strokeStyle=light+"88";c.lineWidth=1.6;c.arc(ray.target.x,ray.target.y,6+phase*18,0,TAU);c.stroke();
    c.translate(ray.target.x, ray.target.y);
    c.setLineDash([]);
    c.lineWidth = 1;
    c.strokeStyle = light;
    for (let i = 0; i < 5 + tier; i++) {
      c.rotate(2.399);
      const d = 6 + ((t * 133 + i * 8) % 15);
      c.beginPath();
      c.moveTo(d * 0.52, 0);
      c.lineTo(d, 0);
      c.stroke();
    }
    c.restore();
  }
}
function shieldRibs(r, c) {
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
  const show = true;
  $(k + "Img").hidden = show;
  canvas.hidden = !show;
  if (!show) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 820, 820);
  const a = portPage === "equip" ? 0 : -2.33,
    w = ships[k].w;
  g.translate(410, 410);
  g.scale(
    (a ? (k === "bomber" ? 579 : 645) : 663) / w,
    (a ? (k === "bomber" ? 459 : 495) : 663) / w,
  );
  drawPlate(g, k, w, a, 0, 0, 0, false);
  g.rotate(a);
  frame(k).ports.forEach(([x, y], i) => {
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
    $(k + "Thumb").src = icon(plating(k, Rules.visual(profile.hull[k])));
  showBlueprint(kind);
}
function previewHull(k, tier) {
  const plate = canvasTile(540),
    g = plate.getContext("2d");
  g.drawImage(plating(k, tier), 0, 0);
  g.translate(270, 270);
  g.scale(1.5, 1.5);
  frames[k][tier].ports.forEach(([x, y], i) => {
    g.save();
    g.translate(x, y);
    g.rotate(-Math.PI / 2);
    g.scale(320 / ships[k].w, 320 / ships[k].w);
    g.drawImage(turret(FIXED[k][i], tier), -24, -24, 48, 48);
    g.restore();
  });
  return plate;
}
