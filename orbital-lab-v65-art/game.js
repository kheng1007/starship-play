const names = ["fighter", "bomber", "cruiser"];
const assetData = Object.fromEntries(
  [
    "enemy",
    "asteroid_1",
    "asteroid_2",
    "asteroid_3",
    ...Array.from({ length: 6 }, (_, i) => "explosion_0" + i),
    "boss0",
    "boss1",
    "boss2",
    "boss3",
    "dock",
    "plume",
  ].map((n) => [n, "art/" + n + ".webp"]),
);
assetData.space = "art/reach.webp";
names.forEach((k, i) => {
  assetData[k] = "art/ship" + i + ".webp";
  assetData[k + "Hero"] = "art/ship" + (3 + i) + ".webp";
});
const imgs = {};
const $ = (id) => document.getElementById(id),
  cv = $("field"),
  c = cv.getContext("2d"),
  rc = $("radar").getContext("2d");
const TAU = Math.PI * 2,
  clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  len = Math.hypot; // V6.4: economy and combat balance, single source of truth.
// Future tiers are math only, not purchasable or implemented content.
const BALANCE = Object.freeze({
  shipDamage: [1, 1.65, 2.7],
  shipHull: [100, 180, 300],
  shipShield: [65, 100, 180],
  shipCost: [0, 850, 2500],
  shipLevel: [1, 4, 8],
  economy: [1, 1.6, 2.5],
  weaponGrowth: 1.14,
  hullGrowth: 1.14,
  shieldGrowth: 1.14,
  weaponCostBase: 35,
  weaponCostGrowth: 1.4,
  hullCostBase: 70,
  hullCostGrowth: 1.4,
  quality: [1, 1.2, 1.45, 1.75, 2.15, 2.7],
  qualityCost: [80, 180, 380],
  normal: {
    hp: 90,
    damage: 6,
    coins: 12,
    xp: 20,
    orange: 0.0015,
    repair: 0.065,
  },
  elite: { hp: 260, damage: 12, coins: 36, xp: 65, orange: 0.025 },
  boss: { hp: 22000, damage: 46, coins: 1000, xp: 850, orange: 1, red: 0.07 },
  futureTierFactor: 3,
});
const tierIndex = { fighter: 0, bomber: 1, cruiser: 2 };
function tierValue(values, tier) {
  if (!Number.isInteger(tier) || tier < 1 || tier > 10)
    throw Error("invalid tier");
  return (
    values[Math.min(2, tier - 1)] *
    Math.pow(BALANCE.futureTierFactor, Math.max(0, tier - 3))
  );
}
function shipFactor(k) {
  return BALANCE.economy[tierIndex[k]];
}
function roundCost(n) {
  return Math.ceil(n / 5) * 5;
}
const ships = {
  fighter: {
    name: "AEGIS · F1",
    type: "INTERCEPTOR / LIGHT HULL",
    speed: 255,
    turn: 10,
    hp: 100,
    rate: 0.17,
    damage: 19,
    w: 105,
    range: 375,
  },
  bomber: {
    name: "RAPTOR · B1",
    type: "BOMBER / MEDIUM HULL",
    speed: 205,
    turn: 7,
    hp: 160,
    rate: 0.55,
    damage: 35,
    w: 122,
    range: 440,
  },
  cruiser: {
    name: "VANGUARD · C1",
    type: "CRUISER / HEAVY HULL",
    speed: 164,
    turn: 4.8,
    hp: 240,
    rate: 0.8,
    damage: 64,
    w: 152,
    range: 440,
  },
};
let kind = "fighter",
  hp = 100,
  px = 0,
  py = 0,
  angle = 0,
  vx = 0,
  vy = 0,
  camX = 0,
  camY = 0,
  kills = 0,
  W = 1,
  H = 1,
  dpr = 1,
  Z = 1,
  t = 0,
  ready = false,
  panel = false,
  stick = null,
  boostId = null,
  boost = 0,
  cd = 0,
  fire = 0,
  radarAt = -1,
  toastUntil = 0;
let enemies = [],
  bullets = [],
  fx = [],
  rocks = [],
  keys = {};
const base = { x: -410, y: -80 };
let seed = 718;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let i = 0; i < 45; i++) {
  let a = rand() * TAU,
    r = 180 + rand() * 1300;
  rocks.push({
    x: Math.cos(a) * r,
    y: Math.sin(a) * r,
    a: rand() * TAU,
    s: 22 + rand() * 65,
    id: "asteroid_" + (1 + (i % 3)),
  });
}
rocks.push(
  { x: 290, y: 130, a: 0.7, s: 88, id: "asteroid_2" },
  { x: -190, y: 175, a: -0.8, s: 96, id: "asteroid_1" },
);
function enemy(x, y) {
  return {
    x,
    y,
    a: 0,
    hp: BALANCE.normal.hp,
    max: BALANCE.normal.hp,
    wait: 0.6 + rand() * 1.8,
    s: 55 + rand() * 12,
  };
}
function resetEnemies() {
  enemies = [
    enemy(220, -120),
    enemy(285, 72),
    enemy(-180, -190),
    enemy(80, 260),
  ];
}
resetEnemies();
function docked() {
  return panel && !inSortie;
}
function say(s) {
  $("toast").textContent = s;
  $("toast").style.opacity = 1;
  toastUntil = t + 2.2;
}
function resize() {
  stopInput();
  if (innerHeight > innerWidth && $("sound").open) $("sound").close();
  W = innerWidth;
  H = innerHeight;
  dpr = Math.min(devicePixelRatio || 1, 1.7);
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  Z = Math.max(0.65, Math.min(1.3, H / 430));
}
function stopBoost() {
  if (boost > 0) {
    cd = 10;
    boost = 0;
  }
  boostId = null;
}
function stopInput() {
  stick = null;
  keys = {};
  $("joy").style.setProperty("--x", "0px");
  $("joy").style.setProperty("--y", "0px");
  stopBoost();
}
addEventListener("resize", resize);
addEventListener("blur", stopInput);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopInput();
    if (inSortie) setPaused(true);
  }
});
resize();
function startBoost(id) {
  if (!ready || panel || paused || H > W || boost || cd) return;
  boostId = id;
  boost = 5;
}
cv.addEventListener("pointerdown", (e) => {
  if (panel || H > W || paused) return;
  e.preventDefault();
  startBoost(e.pointerId);
  if (boostId === e.pointerId) cv.setPointerCapture(e.pointerId);
});
for (let ev of ["pointerup", "pointercancel", "lostpointercapture"])
  cv.addEventListener(ev, (e) => {
    if (boostId === e.pointerId) stopBoost();
  });
let joy = $("joy");
function aim(e) {
  let r = joy.getBoundingClientRect(),
    rad = r.width * 0.31,
    x = (e.clientX - r.left - r.width / 2) / rad,
    y = (e.clientY - r.top - r.height / 2) / rad,
    m = len(x, y),
    k = m ? Math.max(0, (Math.min(1, m) - 0.1) / 0.9) / m : 0;
  stick.x = x * k;
  stick.y = y * k;
  joy.style.setProperty("--x", stick.x * rad + "px");
  joy.style.setProperty("--y", stick.y * rad + "px");
}
joy.addEventListener("pointerdown", (e) => {
  if (stick || panel || paused || H > W) return;
  e.preventDefault();
  stick = { id: e.pointerId, x: 0, y: 0 };
  joy.setPointerCapture(e.pointerId);
  aim(e);
});
joy.addEventListener("pointermove", (e) => {
  if (stick?.id === e.pointerId) aim(e);
});
for (let ev of ["pointerup", "pointercancel", "lostpointercapture"])
  joy.addEventListener(ev, (e) => {
    if (stick?.id === e.pointerId) {
      stick = null;
      joy.style.setProperty("--x", "0px");
      joy.style.setProperty("--y", "0px");
    }
  });
addEventListener("keydown", (e) => {
  if (panel || paused || H > W) return;
  keys[e.code] = true;
  if (e.code === "Space" && !e.repeat) startBoost("key");
});
addEventListener("keyup", (e) => {
  keys[e.code] = false;
  if (e.code === "Space" && boostId === "key") stopBoost();
});
function choose(k) {
  if (!docked() || !Object.hasOwn(ships, k)) return false;
  let spec = SHIP_UNLOCK[k];
  if (!profile.owned[k]) {
    if (levelInfo(profile.xp).level < spec.level || profile.coins < spec.cost) {
      portMessage(
        "REQUIRES LV " + spec.level + " AND " + spec.cost + " CREDITS",
      );
      return false;
    }
    profile.coins -= spec.cost;
    profile.owned[k] = true;
  }
  portMessage("");
  kind = k;
  profile.kind = k;
  selectedSlot = 0;
  applyProfile();
  hp = ships[k].hp;
  shield = shieldMax[k];
  mountState = [];
  saveProfile();
  refreshHangar();
  return true;
}
function openHangar() {
  if (inSortie) {
    if (paused) return false;
    if (extractLeft > 0) {
      extractLeft = 0;
      say("EXTRACTION CANCELLED");
      return false;
    }
    extractLeft = 5;
    say("JUMP DRIVE CHARGING · AVOID DAMAGE");
    return false;
  }
  if (!$("resultPanel").hidden) return false;
  panel = true;
  stopInput();
  $("hangar").hidden = false;
  $("combatHud").hidden = true;
  $("joy").hidden = true;
  applyProfile();
  refreshHangar();
  return true;
}
$("hangarBtn").onclick = openHangar;
$("close").onclick = launchSortie;
$("fighterSelect").onclick = () => choose("fighter");
$("cruiserSelect").onclick = () => choose("cruiser");
$("bomberSelect").onclick = () => choose("bomber");
$("returnPort").onclick = () => {
  $("resultPanel").hidden = true;
  openHangar();
};
$("pauseBtn").onclick = () => setPaused(true);
$("resumeBtn").onclick = () => setPaused(false);
$("fleetTab").onclick = () => setPortPage("fleet");
$("equipTab").onclick = () => setPortPage("equip");
$("hullUpgrade").onclick = upgradeHull;
$("sectorBtn").onclick = () =>
  portMessage(
    profile.conquered
      ? "IRONWING DEFEATED · NEXT SECTOR IN DEVELOPMENT"
      : "IRONWING LOCATED NORTH-EAST · HUNT BEGINS AT 03:00",
  );
function burst(x, y, s = 1) {
  playSfx(s >= 2 ? "bossBoom" : s >= 0.7 ? "boom" : "hit");
  fx.push({ kind: "boom", x, y, age: 0, s });
  rings.push({ x, y, age: 0, s });
  if (rings.length > 18) rings.shift();
  if (len(x - px, y - py) < 310)
    impactShake = Math.max(impactShake, Math.min(3.1, s * 2.1));
  for (let i = 0; i < 14; i++) {
    let a = rand() * TAU,
      v = 45 + rand() * 170;
    fx.push({
      kind: "spark",
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      age: 0,
      s: 1 + rand() * 2,
    });
  }
  if (fx.length > 160) fx.splice(0, fx.length - 160);
}
function damage(e, d) {
  if (e.hp <= 0) return;
  const applied = Math.min(e.hp, d);
  e.hp -= d;
  e.hit = 0.14;
  if (e.boss || e.mini) e.aggro = true;
  let pop = damagePops.find((p) => p.target === e && p.age < 0.19);
  if (pop) {
    pop.value += applied;
    pop.x = e.x;
    pop.y = e.y - 22;
  } else {
    damagePops.push({ target: e, x: e.x, y: e.y - 22, age: 0, value: applied });
    if (damagePops.length > 28) damagePops.shift();
  }
  if (e.hp <= 0) {
    kills++;
    run.xp += e.boss
      ? BALANCE.boss.xp
      : e.mini
        ? e.xp
        : e.elite
          ? BALANCE.elite.xp
          : BALANCE.normal.xp;
    burst(e.x, e.y, e.boss ? 2.5 : e.mini ? 1.6 : 1);
    spawnLoot(e);
    if (e.mini) {
      run.miniKills++;
      say(e.name + " DEFEATED · " + run.miniKills + "/3 MINI BOSSES");
    }
    if (e.boss) {
      run.bossKilled = true;
      profile.conquered = true;
      say("IRONWING DESTROYED · SECTOR CONQUERED");
      saveProfile();
    }
  }
}
function update(dt) {
  if (paused || !inSortie) return;
  t += dt;
  run.elapsed += dt;
  impactShake = Math.max(0, impactShake - dt * 13);
  rings = rings.filter((r) => (r.age += dt) < 0.48);
  damagePops = damagePops.filter((p) => (p.age += dt) < 0.65);
  for (const e of enemies) e.hit = Math.max(0, (e.hit || 0) - dt);
  let st = ships[kind],
    x =
      stick?.x ??
      (keys.KeyD || keys.ArrowRight ? 1 : 0) -
        (keys.KeyA || keys.ArrowLeft ? 1 : 0),
    y =
      stick?.y ??
      (keys.KeyS || keys.ArrowDown ? 1 : 0) -
        (keys.KeyW || keys.ArrowUp ? 1 : 0),
    m = len(x, y),
    speed = st.speed * (boost ? 1.8 : 1) * Math.min(1, m);
  if (m > 0.001) {
    let a = Math.atan2(y, x) + Math.PI / 2,
      da = Math.atan2(Math.sin(a - angle), Math.cos(a - angle));
    angle += clamp(da, -st.turn * dt, st.turn * dt);
  }
  let f =
    1 -
    Math.exp(
      -(m > 0.001 ? { fighter: 12, bomber: 8, cruiser: 5.5 }[kind] : 19) * dt,
    );
  vx += ((m ? (x / m) * speed : 0) - vx) * f;
  vy += ((m ? (y / m) * speed : 0) - vy) * f;
  px = clamp(px + vx * dt, -2200, 2200);
  py = clamp(py + vy * dt, -1600, 1600);
  camX += (px - camX) * Math.min(1, dt * 8);
  camY += (py - camY) * Math.min(1, dt * 8);
  if (boost > 0) {
    boost = Math.max(0, boost - dt);
    if (boost < 0.00001) {
      boost = 0;
      cd = 10;
      boostId = null;
    }
  } else cd = Math.max(0, cd - dt);
  if (shieldDelay > 0 && shieldDelay <= dt && shield < shieldMax[kind]) {
    chargeAt = t;
    playSfx("charge");
  }
  shieldDelay = Math.max(0, shieldDelay - dt);
  if (shieldDelay === 0)
    shield = Math.min(
      shieldMax[kind],
      shield + dt * shieldMax[kind] * itemDef(profile.slots[kind].at(-1)).regen,
    );
  if (!run.warned && run.elapsed >= 150 && !run.bossKilled) {
    run.warned = true;
    playSfx("alarm");
    say("WARNING · IRONWING AWAKENING IN 30s");
  }
  if (!run.hunted && run.elapsed >= 180 && !run.bossKilled) {
    run.hunted = true;
    playSfx("alarm");
    say("IRONWING IS HUNTING YOU");
  }
  updateMounts(dt, null, false);
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    let a = Math.atan2(py - e.y, px - e.x),
      d = len(px - e.x, py - e.y);
    if (e.boss && !e.aggro && run.elapsed < 180 && d > 420) continue;
    if (e.mini) {
      if (d < 460) e.aggro = true;
      if (d > 950) e.aggro = false;
      if (!e.aggro) {
        let hx = e.homeX - e.x,
          hy = e.homeY - e.y,
          hd = len(hx, hy);
        if (hd > 5) {
          e.x += (hx / hd) * Math.min(hd, e.speed * dt);
          e.y += (hy / hd) * Math.min(hd, e.speed * dt);
        }
        continue;
      }
    }
    if (e.boss) e.aggro = true;
    if ((e.boss || e.mini) && e.aggro && !announced.has(e)) {
      announced.add(e);
      arrival = { name: e.boss ? "IRONWING" : e.name, at: t };
      playSfx("contact");
    }
    e.a = a + Math.PI / 2;
    let speed = e.boss
        ? bossSpeed(run.elapsed)
        : e.mini
          ? e.speed
          : e.elite
            ? 100
            : 82,
      hold = e.boss ? 135 : e.mini ? e.hold : 185;
    if (d > hold) {
      e.x = clamp(e.x + Math.cos(a) * speed * dt, -2200, 2200);
      e.y = clamp(e.y + Math.sin(a) * speed * dt, -1600, 1600);
    }
    e.wait -= dt;
    if (e.wait <= 0 && d < (e.boss ? 530 : e.mini ? 460 : 360)) {
      if (e.boss) {
        if (!e.telegraph) {
          e.telegraph = 0.65;
          e.wait = 0.65;
          e.aim = a;
        } else {
          e.telegraph = 0;
          e.wait = Math.max(0.85, 2.4 - Math.max(0, run.elapsed - 180) / 150);
          for (let spread of [-0.22, 0, 0.22]) {
            let q = e.aim + spread;
            bullets.push({
              x: e.x + Math.cos(q) * 70,
              y: e.y + Math.sin(q) * 70,
              vx: Math.cos(q) * 340,
              vy: Math.sin(q) * 340,
              life: 2,
              d: BALANCE.boss.damage,
              enemy: true,
              boss: true,
            });
          }
        }
      } else if (e.mini) {
        if (e.mini === 3 && !e.telegraph) {
          e.telegraph = 0.6;
          e.wait = 0.6;
          e.aim = a;
        } else {
          let aim = e.mini === 3 ? e.aim : a;
          e.telegraph = 0;
          e.wait = e.mini === 1 ? 0.85 : e.mini === 2 ? 1.8 : 2.4;
          for (let spread of e.mini === 2
            ? [-0.22, 0, 0.22]
            : e.mini === 3
              ? [-0.12, 0, 0.12]
              : [0]) {
            let q = aim + spread,
              v = e.mini === 1 ? 360 : e.mini === 2 ? 260 : 300;
            bullets.push({
              x: e.x + Math.cos(q) * e.s * 0.25,
              y: e.y + Math.sin(q) * e.s * 0.25,
              vx: Math.cos(q) * v,
              vy: Math.sin(q) * v,
              life: 2,
              d: e.damage,
              enemy: true,
              boss: e.mini === 3,
            });
          }
        }
      } else {
        e.wait = e.elite ? 1.35 : 1.6 + rand() * 1.4;
        bullets.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * 245,
          vy: Math.sin(a) * 245,
          life: 1.6,
          d: e.elite ? BALANCE.elite.damage : BALANCE.normal.damage,
          enemy: true,
        });
      }
    }
  }
  for (let b of bullets) {
    b.life -= dt;
    if (b.life <= 0) continue;
    if (b.missile) {
      b.trail ??= [];
      b.trail.push([b.x, b.y]);
      if (b.trail.length > 11) b.trail.shift();
    }
    if (b.missile && b.target?.hp > 0) {
      let a = Math.atan2(b.target.y - b.y, b.target.x - b.x);
      let targetSpeed = kind === "cruiser" ? 540 : 480;
      b.vx += (Math.cos(a) * targetSpeed - b.vx) * dt * 4;
      b.vy += (Math.sin(a) * targetSpeed - b.vy) * dt * 4;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.enemy) {
      if (len(b.x - px, b.y - py) < st.w * 0.34) {
        shieldDelay = 4;
        let blocked = Math.min(shield, b.d);
        shield -= blocked;
        playSfx(blocked > 0 ? "shield" : "hit");
        hp -= (b.d - blocked) * (1 - 0.02 * profile.hull[kind]);
        if (extractLeft > 0) {
          extractLeft = 0;
          say("JUMP INTERRUPTED · TRY AGAIN");
        }
        if (blocked > 0 && shield === 0) {
          rings.push({ x: px, y: py, age: 0, s: 1.1, blue: true });
          playSfx("break");
          say("SHIELD BROKEN");
        }
        impactShake = Math.max(impactShake, blocked ? 1.25 : 2.2);
        b.life = 0;
        fx.push({ kind: "hit", x: b.x, y: b.y, age: 0, s: 0.4 });
      }
    } else
      for (let e of enemies) {
        if (e.hp <= 0 || len(b.x - e.x, b.y - e.y) > e.s * 0.42) continue;
        b.life = 0;
        if (b.missile) {
          burst(b.x, b.y, (0.75 * (b.radius || 93)) / 93);
          damage(e, b.d);
          for (let o of [...enemies])
            if (
              o !== e &&
              o.hp > 0 &&
              len(o.x - b.x, o.y - b.y) < (b.radius || 93)
            )
              damage(o, b.d * 0.65);
        } else {
          damage(e, b.d);
          fx.push({ kind: "hit", x: b.x, y: b.y, age: 0, s: 0.3 });
        }
        break;
      }
  }
  bullets = bullets.filter((b) => b.life > 0).slice(-180);
  enemies = enemies.filter(
    (e) => e.hp > 0 && (e.boss || e.mini || len(e.x - px, e.y - py) < 1450),
  );
  spawnClock -= dt;
  if (spawnClock <= 0 && enemies.filter((e) => !e.boss && !e.mini).length < 7) {
    spawnClock = 2.0;
    let a = rand() * TAU,
      r = 530 + rand() * 170;
    let e = enemy(
      clamp(px + Math.cos(a) * r, -2150, 2150),
      clamp(py + Math.sin(a) * r, -1550, 1550),
    );
    if (rand() < 0.12) {
      e.elite = true;
      e.hp = e.max = BALANCE.elite.hp;
      e.s = 85;
    }
    enemies.push(e);
  }
  updateLoot(dt);
  for (let f of fx) {
    f.age += dt;
    if (f.kind === "spark") {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  }
  fx = fx.filter((f) => f.age < (f.kind === "spark" ? 0.65 : 0.42)).slice(-160);
  if (hp <= 0) {
    finishSortie("SHIP LOST");
    return;
  }
  if (extractLeft > 0) {
    extractLeft = Math.max(0, extractLeft - dt);
    if (extractLeft <= 0) {
      finishSortie("EXTRACTED");
      return;
    }
  }
  if (t > toastUntil && toastUntil) {
    $("toast").style.opacity = 0;
    toastUntil = 0;
  }
}
function sprite(id, x, y, w, a = 0, alpha = 1) {
  let im = imgs[id];
  if (!im) return;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.globalAlpha = alpha;
  let h = (w * im.naturalHeight) / im.naturalWidth;
  c.drawImage(im, -w / 2, -h / 2, w, h);
  c.restore();
}
function glow(x, y, r, color) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "#0000");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function flame(x, y, a, size, active) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  let l = (active ? 54 : 23) * size * (0.95 + 0.08 * Math.sin(t * 48));
  let g = c.createLinearGradient(0, 0, 0, l);
  g.addColorStop(0, "#eaffff");
  g.addColorStop(0.17, "#66ddff");
  g.addColorStop(0.48, "#246bff90");
  g.addColorStop(1, "#1648ff00");
  c.globalCompositeOperation = "screen";
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-4 * size, 0);
  c.quadraticCurveTo(-8 * size, l * 0.35, 0, l);
  c.quadraticCurveTo(8 * size, l * 0.35, 4 * size, 0);
  c.closePath();
  c.fill();
  glow(0, 1, 17 * size, "#48caff77");
  c.restore();
}
function renderRadar() {
  if (t - radarAt < 0.1) return;
  radarAt = t;
  rc.clearRect(0, 0, 128, 128);
  rc.fillStyle = "#071827";
  rc.fillRect(0, 0, 128, 128);
  rc.strokeStyle = "#8eb7d022";
  for (let i = 16; i < 128; i += 24) {
    rc.beginPath();
    rc.moveTo(i, 0);
    rc.lineTo(i, 128);
    rc.moveTo(0, i);
    rc.lineTo(128, i);
    rc.stroke();
  }
  function dot(x, y, color, r) {
    let a = 64 + (x - px) / 9,
      b = 64 + (y - py) / 9;
    if (a < 3 || a > 125 || b < 3 || b > 125) return;
    rc.fillStyle = color;
    rc.fillRect(a - r, b - r, r * 2, r * 2);
  }
  for (let o of rocks) dot(o.x, o.y, "#577084", 1);
  for (let e of enemies)
    if (e.hp > 0) {
      if (e.boss) {
        let a = clamp(64 + (e.x - px) / 9, 5, 123),
          b = clamp(64 + (e.y - py) / 9, 5, 123);
        rc.fillStyle = "#ff4566";
        rc.beginPath();
        rc.arc(a, b, 4.5, 0, TAU);
        rc.fill();
        rc.strokeStyle = "#ffd0c8";
        rc.stroke();
      } else if (e.mini) {
        let a = clamp(64 + (e.x - px) / 9, 5, 123),
          b = clamp(64 + (e.y - py) / 9, 5, 123);
        rc.fillStyle = "#ffc76a";
        rc.fillRect(a - 3, b - 3, 6, 6);
        rc.fillStyle = "#172330";
        rc.font = "bold 7px sans-serif";
        rc.textAlign = "center";
        rc.fillText(String(e.mini), a, b + 2.5);
      } else dot(e.x, e.y, e.elite ? "#eab56b" : "#ff806c", 2);
    }
  rc.save();
  rc.translate(64, 64);
  rc.rotate(angle);
  rc.fillStyle = "#e6faff";
  rc.beginPath();
  rc.moveTo(0, -6);
  rc.lineTo(-4, 4);
  rc.lineTo(0, 2);
  rc.lineTo(4, 4);
  rc.closePath();
  rc.fill();
  rc.restore();
}
function draw() {
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  let bg = imgs.space;
  if (!bg) return;
  let sc = Math.max(W / bg.naturalWidth, H / bg.naturalHeight) * 1.13,
    bw = bg.naturalWidth * sc,
    bh = bg.naturalHeight * sc;
  c.drawImage(
    bg,
    (W - bw) / 2 + clamp(-camX * 0.018, -(bw - W) / 2, (bw - W) / 2),
    (H - bh) / 2 + clamp(-camY * 0.018, -(bh - H) / 2, (bh - H) / 2),
    bw,
    bh,
  );
  drawParallax();
  drawAtmosphere();
  c.save();
  c.translate(
    W / 2 + Math.sin(t * 91) * impactShake,
    H * 0.56 + Math.cos(t * 103) * impactShake * 0.65,
  );
  c.scale(Z, Z * VIEW_Y);
  c.translate(-camX, -camY);
  for (let o of rocks)
    if (len(o.x - camX, o.y - camY) < 850)
      sprite(o.id, o.x, o.y, o.s, o.a + t * 0.035, 0.94);
  for (let e of enemies) {
    if (len(e.x - camX, e.y - camY) > 800) continue;
    if (e.boss) {
      drawBossHalo(e);
      drawHostile(e);
      drawBossTelegraph(e);
    } else {
      if (e.mini) {
        c.save();
        c.globalCompositeOperation = "screen";
        glow(
          e.x,
          e.y,
          e.s * 0.7,
          e.mini === 1 ? "#50c9ff32" : e.mini === 2 ? "#ffbd5832" : "#d285ff32",
        );
        c.restore();
      }
      drawHostile(e);
      if (e.mini) {
        drawBossTelegraph(e);
        c.fillStyle = "#ffe0a5";
        c.font = "bold 15px system-ui";
        c.textAlign = "center";
        c.fillText(e.name, e.x, e.y - e.s * 0.75 - 7);
      }
    }
    if (e.hit) {
      c.save();
      c.globalCompositeOperation = "screen";
      glow(e.x, e.y, e.s * 0.38, "rgba(255,174,112," + e.hit * 0.85 + ")");
      c.restore();
    }
    let ww = e.s * 0.6;
    c.fillStyle = "#000a";
    c.fillRect(e.x - ww / 2, e.y - e.s * 0.75, ww, 3);
    c.fillStyle = "#e66462";
    c.fillRect(
      e.x - ww / 2,
      e.y - e.s * 0.75,
      ww * Math.max(0, e.hp / e.max),
      3,
    );
  }
  drawLoot();
  let st = ships[kind],
    im = imgs[kind],
    h = (st.w * im.naturalHeight) / im.naturalWidth;
  for (let offset of engines[kind]) {
    let localX = offset * st.w,
      localY = h * (kind === "fighter" ? 0.45 : 0.41);
    flame(
      px + localX * Math.cos(angle) - localY * Math.sin(angle),
      py + localX * Math.sin(angle) + localY * Math.cos(angle),
      angle,
      kind === "fighter" ? 1 : 1.3,
      boost > 0 || len(vx, vy) > 100,
    );
  }
  if (!renderHull(kind, px, py, st.w, angle, bank)) drawPlayer(st);
  drawWeapons();
  drawShield3D(st);
  drawExhaustTrails();
  drawTargetMarker();
  drawShots(false);
  for (let f of fx) {
    if (f.kind === "spark") {
      c.globalAlpha = Math.max(0, 1 - f.age / 0.65);
      c.fillStyle = "#ffd8a0";
      c.strokeStyle = "#ffc37d";
      c.lineWidth = Math.max(0.8, f.s * 0.5);
      c.beginPath();
      c.moveTo(f.x, f.y);
      c.lineTo(f.x - f.vx * 0.028, f.y - f.vy * 0.028);
      c.stroke();
      c.globalAlpha = 1;
    } else if (f.kind === "boom") {
      let i = Math.min(5, Math.floor(f.age / 0.07));
      drawBlast(f);
      const expansion = f.age / 0.42;
      sprite(
        "plume",
        f.x,
        f.y,
        (30 + 105 * Math.sqrt(expansion)) * f.s,
        f.x + f.y,
        Math.min(1, (1 - expansion) * 1.55),
      );
      sprite(
        "explosion_0" + i,
        f.x,
        f.y,
        95 * f.s,
        0,
        Math.max(0, 0.45 - f.age),
      );
      c.save();
      c.globalCompositeOperation = "screen";
      glow(
        f.x,
        f.y,
        85 * f.s,
        "rgba(255,125,45," + Math.max(0, 0.35 - f.age * 0.65) + ")",
      );
      c.restore();
    } else {
      c.save();
      c.globalCompositeOperation = "screen";
      glow(
        f.x,
        f.y,
        18,
        "rgba(255,210,140," + Math.max(0, 0.7 - f.age * 1.6) + ")",
      );
      c.restore();
    }
  }
  drawCombatFeedback();
  c.save();
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawContact();
  c.restore();
  drawShots(true);
  c.restore();
  drawFlightEdge();
  if (t - lastHud < 0.08 && !panel) {
    renderRadar();
    return;
  }
  lastHud = t;
  readout("shipName", st.name);
  readout("shipType", st.type);
  $("hpbar").style.width = clamp((hp / st.hp) * 100, 0, 100) + "%";
  readout("hptext", Math.max(0, Math.ceil(hp)) + " / " + st.hp);
  document
    .querySelector(".stats")
    .classList.toggle("critical", hp < st.hp * 0.3);
  readout("kills", "◈ " + run.coins + "   ◆ " + run.crystals);
  readout("shieldText", Math.ceil(shield) + " / " + shieldMax[kind]);
  $("shieldBar").style.width =
    clamp((shield / shieldMax[kind]) * 100, 0, 100) + "%";
  let li = levelInfo(profile.xp + (inSortie ? run.xp : 0));
  readout("pilotLevel", String(li.level).padStart(2, "0"));
  readout("levelText", "LV " + String(li.level).padStart(2, "0"));
  readout("xpText", li.current + " / " + li.need + " XP");
  $("xpBar").style.width = (li.current / li.need) * 100 + "%";
  readout(
    "hangarBtn",
    extractLeft > 0 ? "JUMP " + extractLeft.toFixed(1) + "s" : "EXTRACT",
  );
  updateHuntHUD();
  readout(
    "boosttext",
    boost
      ? "BOOST " + Math.ceil(boost) + "s"
      : cd
        ? "COOLDOWN " + Math.ceil(cd) + "s"
        : "BOOST READY",
  );
  $("boostbar").style.width =
    (boost ? boost / 5 : cd ? 1 - cd / 10 : 1) * 100 + "%";
  renderRadar();
}

const weaponDefs = {
  gun: {
    label: "MACHINE GUN",
    delay: 0.2,
    dmg: 9,
    range: 375,
    color: "#ffcc85",
  },
  missile: {
    label: "MISSILE",
    delay: 1.15,
    dmg: 35,
    range: 440,
    color: "#ffaf6b",
  },
  laser: { label: "LASER", delay: 0.14, dmg: 5, range: 400, color: "#78eaff" },
  shield: {
    label: "SHIELD GENERATOR",
    delay: 1,
    dmg: 0,
    range: 0,
    color: "#78eaff",
  },
  empty: { label: "EMPTY", delay: 1, dmg: 0, range: 0, color: "#788c9d" },
};
const shieldMax = { fighter: 65, bomber: 100, cruiser: 150 },
  hardpoints = {
    fighter: [
      [-0.22, -0.08],
      [0.22, -0.08],
    ],
    bomber: [
      [-0.23, -0.03],
      [0.23, -0.03],
      [0, 0.26],
    ],
    cruiser: [
      [-0.23, -0.17],
      [0.23, -0.17],
      [-0.24, 0.17],
      [0.24, 0.17],
    ],
  },
  loadout = {
    fighter: ["gun", "gun"],
    bomber: ["gun", "gun", "missile"],
    cruiser: ["gun", "gun", "missile", "laser"],
  };
let shield = shieldMax.fighter,
  shieldDelay = 0,
  mountState = [],
  beams = [],
  bank = 0;
let rings = [],
  damagePops = [],
  impactShake = 0,
  lastHud = -1;
let inSortie = false,
  sortieStartKills = 0,
  sortieStartTime = 0,
  extractUntil = 0,
  sortieCount = 0;
// V6 inventory and persistence. The V5 renderer continues to use derived weapon type arrays.
// Fixed per-vessel progression. No inventory, transferable equipment or empty hardpoints.
const SAVE_KEY = "starship.evolution.v65.art",
  BACKUP = SAVE_KEY + ".backup",
  LEGACY_KEYS = [
    "starship.evolution.v65",
    "starship.evolution.v65.backup",
    "starship.evolution.v64",
    "starship.evolution.v64.backup",
    "starship.evolution.v63",
    "starship.evolution.v63.backup",
    "starship.evolution.v62",
    "starship.evolution.v62.backup",
    "starship.evolution.v61",
    "starship.evolution.v61.backup",
    "starship.evolution.v6",
    "starship.evolution.v6.backup",
  ];
const QUALITY = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY", "MYTHIC"],
  QCOL = ["#b7c2cf", "#69d79a", "#69aaff", "#c291ff", "#f6c467", "#ff747e"],
  QM = BALANCE.quality;
const BASE_STATS = Object.fromEntries(
    Object.entries(tierIndex).map(([k, i]) => [
      k,
      { hp: BALANCE.shipHull[i], shield: BALANCE.shipShield[i] },
    ]),
  ),
  SHIP_UNLOCK = Object.fromEntries(
    Object.entries(tierIndex).map(([k, i]) => [
      k,
      { level: BALANCE.shipLevel[i], cost: BALANCE.shipCost[i] },
    ]),
  ),
  SHIP_DAMAGE = Object.fromEntries(
    Object.entries(tierIndex).map(([k, i]) => [k, BALANCE.shipDamage[i]]),
  ),
  FIXED = {
    fighter: ["gun", "gun", "shield"],
    bomber: ["gun", "gun", "missile", "shield"],
    cruiser: ["gun", "gun", "missile", "laser", "shield"],
  };
let portPage = "fleet",
  selectedSlot = 0;
function freshSlots(k) {
  return FIXED[k].map((type) => ({ type, q: 0, lv: 1 }));
}
function freshProfile() {
  return {
    v: 4,
    coins: 80,
    crystals: 0,
    xp: 0,
    owned: { fighter: true, bomber: false, cruiser: false },
    kind: "fighter",
    hull: { fighter: 0, bomber: 0, cruiser: 0 },
    slots: Object.fromEntries(
      Object.keys(FIXED).map((k) => [k, freshSlots(k)]),
    ),
    plans: Object.fromEntries(
      Object.keys(FIXED).map((k) => [k, { orange: 0, red: 0 }]),
    ),
    conquered: false,
    sorties: 0,
  };
}
function validProfile(p) {
  if (
    !p ||
    p.v !== 4 ||
    !["coins", "crystals", "xp", "sorties"].every(
      (k) => Number.isSafeInteger(p[k]) && p[k] >= 0 && p[k] <= 1e12,
    ) ||
    !p.owned?.fighter ||
    !Object.hasOwn(FIXED, p.kind) ||
    !p.owned[p.kind] ||
    typeof p.conquered !== "boolean"
  )
    return false;
  for (let k of Object.keys(FIXED)) {
    if (
      typeof p.owned[k] !== "boolean" ||
      !Number.isInteger(p.hull?.[k]) ||
      p.hull[k] < 0 ||
      p.hull[k] > 10 ||
      !Array.isArray(p.slots?.[k]) ||
      p.slots[k].length !== FIXED[k].length ||
      !["orange", "red"].every(
        (q) =>
          Number.isSafeInteger(p.plans?.[k]?.[q]) &&
          p.plans[k][q] >= 0 &&
          p.plans[k][q] <= 1e9,
      )
    )
      return false;
    for (let [i, it] of p.slots[k].entries())
      if (
        !it ||
        it.type !== FIXED[k][i] ||
        !Number.isInteger(it.q) ||
        it.q < 0 ||
        it.q > 5 ||
        !Number.isInteger(it.lv) ||
        it.lv < 1 ||
        it.lv > 10 ||
        (!p.owned[k] && (it.q !== 0 || it.lv !== 1))
      )
        return false;
  }
  return true;
}
let storageOK = true,
  loadNotice = "LOCAL SAVE";
function migrateV62(p) {
  if (!p || p.v !== 3 || !p.owned?.fighter || !p.hull || !p.slots || !p.plans)
    return null;
  let n = freshProfile();
  for (let key of ["coins", "crystals", "xp", "sorties"]) {
    if (!Number.isSafeInteger(p[key]) || p[key] < 0 || p[key] > 1e12)
      return null;
    n[key] = p[key];
  }
  n.conquered = p.conquered === true;
  for (let k of Object.keys(FIXED)) {
    n.owned[k] = p.owned[k] === true;
    if (!n.owned[k]) continue;
    n.hull[k] = Number.isInteger(p.hull[k]) ? clamp(p.hull[k], 0, 10) : 0;
    for (let key of ["orange", "red"]) {
      let v = p.plans[k]?.[key];
      if (!Number.isSafeInteger(v) || v < 0 || v > 1e9) return null;
      n.plans[k][key] = v;
    }
    let old = (Array.isArray(p.slots[k]) ? p.slots[k] : []).filter(
        (it) =>
          it &&
          ["gun", "missile", "laser"].includes(it.type) &&
          Number.isInteger(it.q) &&
          it.q >= 0 &&
          it.q <= 5 &&
          Number.isInteger(it.lv) &&
          it.lv >= 1 &&
          it.lv <= 10,
      ),
      used = new Set();
    for (let it of n.slots[k]) {
      if (it.type === "shield") {
        it.lv = Math.min(10, 1 + n.hull[k]);
        continue;
      }
      let j = old.findIndex((o, i) => !used.has(i) && o.type === it.type);
      if (j >= 0) {
        Object.assign(it, old[j]);
        used.add(j);
      }
    }
    old.forEach((it, i) => {
      if (used.has(i)) return;
      n.coins = Math.min(
        1e12,
        n.coins + 40 * (it.q + 1) + 20 * (it.lv - 1) * it.lv,
      );
      if (it.q >= 4) n.plans[k].orange++;
      if (it.q === 5) n.plans[k].red++;
    });
  }
  n.kind = n.owned[p.kind] && Object.hasOwn(FIXED, p.kind) ? p.kind : "fighter";
  return validProfile(n) ? n : null;
}
function migrateLegacy(p) {
  if (
    !p ||
    ![1, 2].includes(p.v) ||
    !p.owned?.fighter ||
    !p.hull ||
    !p.equip ||
    !Array.isArray(p.items) ||
    p.items.length > 4000
  )
    return null;
  let n = freshProfile(),
    used = new Set();
  for (let key of ["coins", "crystals", "xp", "sorties"]) {
    if (!Number.isSafeInteger(p[key]) || p[key] < 0 || p[key] > 1e12)
      return null;
    n[key] = p[key];
  }
  n.conquered = p.conquered === true;
  const validItem = (it) =>
    it &&
    Number.isSafeInteger(it.id) &&
    ["gun", "missile", "laser"].includes(it.type) &&
    Number.isInteger(it.q) &&
    it.q >= 0 &&
    it.q <= 5 &&
    Number.isInteger(it.lv) &&
    it.lv >= 1 &&
    it.lv <= 10;
  for (let k of Object.keys(FIXED)) {
    n.owned[k] = p.owned[k] === true;
    if (!n.owned[k]) continue;
    n.hull[k] = Number.isInteger(p.hull[k]) ? clamp(p.hull[k], 0, 10) : 0;
    let eq = Array.isArray(p.equip[k]) ? p.equip[k] : [];
    for (let i = 0; i < FIXED[k].length; i++) {
      if (FIXED[k][i] === "shield") {
        n.slots[k][i].lv = Math.min(10, 1 + n.hull[k]);
        continue;
      }
      let it = p.items.find(
        (o) =>
          validItem(o) &&
          eq.includes(o.id) &&
          !used.has(o.id) &&
          o.type === FIXED[k][i],
      );
      if (it) {
        n.slots[k][i] = { type: it.type, q: it.q, lv: it.lv };
        used.add(it.id);
      }
    }
  }
  n.kind = n.owned[p.kind] && Object.hasOwn(FIXED, p.kind) ? p.kind : "fighter";
  // One-time migration compensation only; no selling mechanic in the new version.
  for (let it of p.items) {
    if (!validItem(it) || used.has(it.id)) continue;
    used.add(it.id);
    let bound =
      Object.keys(FIXED).find(
        (k) =>
          n.owned[k] && Array.isArray(p.equip[k]) && p.equip[k].includes(it.id),
      ) || n.kind;
    n.coins = Math.min(
      1e12,
      n.coins + 40 * (it.q + 1) + 20 * (it.lv - 1) * it.lv,
    );
    if (it.q >= 4) n.plans[bound].orange++;
    if (it.q === 5) n.plans[bound].red++;
  }
  return validProfile(n) ? n : null;
}
function readProfile() {
  try {
    for (let key of [SAVE_KEY, BACKUP, ...LEGACY_KEYS]) {
      let raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        let p = JSON.parse(raw);
        if (LEGACY_KEYS.includes(key) && p?.v !== 4)
          p = p?.v === 3 ? migrateV62(p) : migrateLegacy(p);
        if (validProfile(p)) {
          loadNotice = LEGACY_KEYS.includes(key)
            ? "OLD SAVE MIGRATED"
            : key === BACKUP
              ? "RECOVERED BACKUP"
              : "LOCAL SAVE";
          return p;
        }
      } catch (e) {}
    }
  } catch (e) {
    storageOK = false;
    loadNotice = "STORAGE UNAVAILABLE";
  }
  return freshProfile();
}
let profile = readProfile(),
  run = emptyRun(),
  extractLeft = 0,
  paused = false,
  spawnClock = 0,
  loot = [],
  boss = null;
function saveProfile() {
  try {
    let raw = JSON.stringify(profile);
    if (!validProfile(profile)) throw Error("invalid profile");
    let prev = localStorage.getItem(SAVE_KEY);
    if (prev) {
      try {
        if (validProfile(JSON.parse(prev))) localStorage.setItem(BACKUP, prev);
      } catch (e) {}
    }
    localStorage.setItem(SAVE_KEY, raw);
    storageOK = true;
    loadNotice = "LOCAL SAVE OK";
  } catch (e) {
    storageOK = false;
    loadNotice = "SAVE FAILED · PROGRESS IN MEMORY";
  }
  $("saveStatus").textContent = loadNotice;
  return storageOK;
}
function emptyRun() {
  return {
    elapsed: 0,
    coins: 0,
    crystals: 0,
    xp: 0,
    orange: 0,
    red: 0,
    miniKills: 0,
    bossKilled: false,
    warned: false,
    hunted: false,
  };
}
function levelInfo(xp) {
  let lv = 1,
    need = 100;
  while (xp >= need && lv < 100) {
    xp -= need;
    lv++;
    need = 100 + 40 * (lv - 1);
  }
  return { level: lv, current: Math.min(xp, need), need };
}
function itemName(it) {
  return QUALITY[it.q] + " " + weaponDefs[it.type].label + " L" + it.lv;
}
function itemDef(it, k = kind) {
  let d = weaponDefs[it.type];
  if (it.type === "shield")
    return {
      ...d,
      q: it.q,
      capacity: Math.round(
        BASE_STATS[k].shield *
          QM[it.q] *
          Math.pow(BALANCE.shieldGrowth, it.lv - 1),
      ),
      regen: 0.1 + 0.012 * it.q,
      extra: 0,
    };
  return {
    ...d,
    q: it.q,
    dmg:
      Math.round(
        d.dmg *
          SHIP_DAMAGE[k] *
          QM[it.q] *
          Math.pow(BALANCE.weaponGrowth, it.lv - 1) *
          10,
      ) / 10,
    extra: it.type === "gun" && it.q >= 4 ? (it.q === 5 ? 2 : 1) : 0,
    radius:
      it.type === "missile"
        ? Math.round(
            (it.q === 5 ? 165 : it.q === 4 ? 130 : 93) *
              (k === "cruiser" ? 1.25 : 1),
          )
        : 0,
    pierce: it.type === "laser" && it.q >= 4 ? (it.q === 5 ? 2 : 1) : 0,
  };
}
function slotDef(i) {
  return itemDef(profile.slots[kind][i], kind);
}
function applyProfile() {
  kind = profile.kind;
  for (let k of Object.keys(ships)) {
    ships[k].hp = Math.round(
      BASE_STATS[k].hp * Math.pow(BALANCE.hullGrowth, profile.hull[k]),
    );
    shieldMax[k] = itemDef(
      profile.slots[k].find((it) => it.type === "shield"),
      k,
    ).capacity;
    loadout[k] = FIXED[k].filter((id) => id !== "shield");
  }
}
let noticeTimer;
function portMessage(msg) {
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => ($("sortieReport").textContent = ""), 3200);
  $("sortieReport").textContent = msg;
}
function finishRefit(msg) {
  applyProfile();
  hp = ships[kind].hp;
  shield = shieldMax[kind];
  mountState = [];
  saveProfile();
  refreshHangar();
  portMessage(msg);
}
function upgradeCost(it, k = kind) {
  return roundCost(
    BALANCE.weaponCostBase *
      Math.pow(BALANCE.weaponCostGrowth, it.lv - 1) *
      shipFactor(k),
  );
}
function upgradeSlot(i) {
  if (!docked() || !Number.isInteger(i) || !profile.slots[kind][i])
    return false;
  let it = profile.slots[kind][i],
    cost = upgradeCost(it);
  if (it.lv >= 10 || profile.coins < cost) return false;
  profile.coins -= cost;
  it.lv++;
  finishRefit("EQUIPMENT LEVEL UP");
  return true;
}
function qualityCost(it, k = kind) {
  return it.q < 3
    ? roundCost(BALANCE.qualityCost[it.q] * shipFactor(k))
    : Infinity;
}
function advanceQuality(i) {
  if (!docked() || !Number.isInteger(i) || !profile.slots[kind][i])
    return false;
  let it = profile.slots[kind][i],
    cost = qualityCost(it);
  if (it.q >= 3 || profile.coins < cost) return false;
  profile.coins -= cost;
  it.q++;
  finishRefit("QUALITY UPGRADED · LEVEL RETAINED");
  return true;
}
function evolveSlot(i, q) {
  if (
    !docked() ||
    !Number.isInteger(i) ||
    !profile.slots[kind][i] ||
    ![4, 5].includes(q)
  )
    return false;
  let it = profile.slots[kind][i],
    key = q === 4 ? "orange" : "red";
  if (it.q >= q || (q === 5 && it.q !== 4) || profile.plans[kind][key] < 1)
    return false;
  profile.plans[kind][key]--;
  it.q = q;
  finishRefit("EQUIPMENT EVOLVED · LEVEL RETAINED");
  return true;
}
function hullCost(k = kind, n = profile.hull[k]) {
  return roundCost(
    BALANCE.hullCostBase * Math.pow(BALANCE.hullCostGrowth, n) * shipFactor(k),
  );
}
function upgradeHull() {
  if (!docked()) return false;
  let n = profile.hull[kind],
    cost = hullCost();
  if (n >= 10 || profile.coins < cost) return false;
  profile.coins -= cost;
  profile.hull[kind]++;
  finishRefit("HULL & ARMOR UPGRADED");
  return true;
}
const weaponShort = {
  gun: "GUN",
  missile: "MSL",
  laser: "LASER",
  shield: "SHIELD",
};
function setPortPage(page) {
  if (!docked() || !["fleet", "equip"].includes(page)) return false;
  portMessage("");
  portPage = page;
  refreshHangar();
  return true;
}
function weaponTile(it, click, tag = "", active = false) {
  let b = document.createElement("button");
  b.type = "button";
  b.className = "weaponTile" + (it ? "" : " empty") + (active ? " active" : "");
  b.style.setProperty("--q", it ? QCOL[it.q] : "#7796ae");
  b.style.setProperty("--qbg", (it ? QCOL[it.q] : "#517797") + "22");
  if (it) {
    if (it.type === "shield") {
      b.innerHTML =
        '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5L40 12V24C40 34 31 41 24 44C17 41 8 34 8 24V12Z" fill="#143f63" stroke="#85ddff" stroke-width="2.5"/><path d="M24 12L33 16V24C33 30 28 35 24 37C20 35 15 30 15 24V16Z" fill="#53baff" opacity=".8"/></svg>';
    } else if (it.type === "laser") {
      b.innerHTML =
        '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 37V22L19 17V8H29V17L33 22V37L24 44Z" fill="#506b87" stroke="#b7d8ef" stroke-width="2"/><path d="M22 5H26V26H22Z" fill="#95e8ff" stroke="#e0faff"/><path d="M17 25H31V30H17Z" fill="#58c6ff"/><path d="M12 36L24 42 36 36" stroke="#c2e5ff" stroke-width="3" fill="none"/></svg>';
    } else {
      let im = document.createElement("img");
      im.src =
        it.type === "gun"
          ? "../assets/gun_barrel.png"
          : "../assets/missile_pod.png";
      im.alt = "";
      b.append(im);
    }
    let n = document.createElement("span");
    n.className = "tileName";
    n.textContent = weaponShort[it.type];
    let lv = document.createElement("span");
    lv.className = "tileLv";
    lv.textContent = "L" + it.lv;
    b.append(n, lv);
  } else {
    let plus = document.createElement("span");
    plus.className = "plus";
    plus.textContent = "+";
    b.append(plus);
  }
  if (tag) {
    let a = document.createElement("span");
    a.className = "tag";
    a.textContent = tag;
    b.append(a);
  }
  b.onclick = click || null;
  return b;
}

function specialText(it, q = it.q) {
  if (it.type === "shield")
    return "Recharges after 4 seconds without damage. Quality boosts capacity and recharge rate.";
  if (q < 4) return "Legendary unlocks a unique attack effect.";
  return it.type === "gun"
    ? q === 5
      ? "2 bonus side shots · 45% damage each"
      : "1 bonus side shot · 45% damage"
    : it.type === "missile"
      ? "Blast radius " + (q === 5 ? "165" : "130") + " (base 93)"
      : (q === 5
          ? "Pierces 2 additional targets"
          : "Pierces 1 additional target") + " · 60% damage";
}
function renderEquipment() {
  let arr = profile.slots[kind];
  selectedSlot = clamp(selectedSlot, 0, arr.length - 1);
  let slots = $("weaponSlots");
  slots.style.setProperty("--slots", String(arr.length));
  slots.replaceChildren();
  arr.forEach((it, i) =>
    slots.append(
      weaponTile(
        it,
        () => {
          if (!docked()) return;
          selectedSlot = i;
          renderEquipment();
        },
        "0" + (i + 1),
        i === selectedSlot,
      ),
    ),
  );
  $("orangeCount").textContent = "◈ LEGENDARY " + profile.plans[kind].orange;
  $("redCount").textContent = "◈ MYTHIC " + profile.plans[kind].red;
  let it = arr[selectedSlot],
    d = itemDef(it),
    detail = $("itemDetail");
  detail.replaceChildren();
  detail.style.setProperty("--q", QCOL[it.q]);
  let hd = document.createElement("header");
  let title = document.createElement("b");
  title.textContent = itemName(it);
  let status = document.createElement("span");
  status.textContent = "SLOT 0" + (selectedSlot + 1);
  hd.append(title, status);
  let stats = document.createElement("div");
  stats.className = "detailStats";
  stats.textContent =
    it.type === "shield"
      ? "CAPACITY " +
        d.capacity +
        " · RECHARGE " +
        Math.round(d.regen * 100) +
        "% / SEC · 4s DELAY"
      : "DMG " + d.dmg + " · RANGE " + d.range + " · " + d.delay + "s / SHOT";
  let special = document.createElement("div");
  special.className = "special";
  special.textContent = specialText(it);
  let actions = document.createElement("div");
  actions.className = "detailActions";
  function action(label, cls, disabled, fn) {
    let b = document.createElement("button");
    b.className = cls;
    b.textContent = label;
    b.disabled = disabled;
    b.onclick = fn;
    actions.append(b);
  }
  let i = selectedSlot;
  if (it.lv < 10) {
    let next = itemDef({ ...it, lv: it.lv + 1 });
    action(
      "LEVEL " +
        it.lv +
        " → " +
        (it.lv + 1) +
        " · " +
        upgradeCost(it) +
        " ◈  |  " +
        (it.type === "shield"
          ? "CAPACITY " + next.capacity
          : "DMG " + next.dmg),
      "primaryAction",
      profile.coins < upgradeCost(it),
      () => upgradeSlot(i),
    );
  } else action("MAX LEVEL 10", "primaryAction", true, null);
  if (it.q < 3)
    action(
      QUALITY[it.q] +
        " → " +
        QUALITY[it.q + 1] +
        " · " +
        qualityCost(it) +
        " ◈",
      "qualityAction",
      profile.coins < qualityCost(it),
      () => advanceQuality(i),
    );
  if (it.q < 4)
    action(
      "EVOLVE LEGENDARY · 1 BLUEPRINT",
      "orangeAction",
      profile.plans[kind].orange < 1,
      () => evolveSlot(i, 4),
    );
  else if (it.q === 4)
    action(
      "EVOLVE MYTHIC · 1 RED BLUEPRINT",
      "redAction",
      profile.plans[kind].red < 1,
      () => evolveSlot(i, 5),
    );
  else action("MAX QUALITY", "redAction", true, null);
  detail.append(hd, stats, special, actions);
}
function refreshHangar() {
  applyProfile();
  let lv = levelInfo(profile.xp).level;
  for (let k of Object.keys(ships)) {
    let b = $(k + "Select"),
      spec = SHIP_UNLOCK[k];
    b.className = "shipChoice" + (k === kind ? " selected" : "");
    $(k + "State").textContent = profile.owned[k]
      ? k === kind
        ? "ACTIVE"
        : "OWNED · SELECT"
      : (lv >= spec.level && profile.coins >= spec.cost
          ? "BUY · "
          : "LV " + spec.level + " · ") +
        spec.cost +
        " CREDITS";
    b.disabled =
      !profile.owned[k] && (lv < spec.level || profile.coins < spec.cost);
    $(k + "Img").hidden = k !== kind;
  }
  $("wallet").innerHTML =
    "<span>LV " +
    String(lv).padStart(2, "0") +
    "</span><b>◈ &nbsp;" +
    profile.coins.toLocaleString("en-US") +
    "</b><b>◆ &nbsp;" +
    profile.crystals +
    "</b>";
  let [name, code] = ships[kind].name.split(" · ");
  $("heroName").textContent = name;
  $("shipClass").textContent = code + "  /  " + ships[kind].type.split(" /")[0];
  $("sectorProgress").textContent = profile.conquered
    ? "CONQUERED"
    : "IRONWING · UNDEFEATED";
  $("saveStatus").textContent = loadNotice;
  let st = ships[kind],
    power = Math.round(
      st.hp * 0.4 +
        shieldMax[kind] * 0.35 +
        profile.slots[kind].reduce((sum, it) => {
          let d = itemDef(it);
          return (
            sum +
            (it.type === "shield"
              ? 0
              : (d.dmg / d.delay) * (1 + 0.45 * d.extra))
          );
        }, 0),
    );
  $("shipReadout").innerHTML =
    "<div><small>HULL</small><b>" +
    st.hp +
    "</b></div><div><small>ARMOR</small><b>" +
    Math.round(profile.hull[kind] * 2) +
    "%</b></div><div><small>SHIELD</small><b>" +
    shieldMax[kind] +
    "</b></div><div><small>SPEED</small><b>" +
    st.speed +
    "</b></div>";
  $("powerReadout").textContent =
    "POWER " + power + " · HULL +" + profile.hull[kind];
  let hu = $("hullUpgrade");
  hu.textContent =
    profile.hull[kind] >= 10 ? "HULL MAX" : "HULL +1   ◈ " + hullCost();
  hu.disabled = profile.hull[kind] >= 10 || profile.coins < hullCost();
  for (let page of ["fleet", "equip"]) {
    $(page + "Page").hidden = page !== portPage;
    $(page + "Tab").className = page === portPage ? "selected" : "";
  }
  if (portPage === "equip") renderEquipment();
  $("close").disabled = false;
}

function bossSpeed(sec) {
  return Math.min(408, 166 + Math.max(0, sec - 180) * 0.765);
}
const MINI_SPECS = [
  {
    name: "RAZOR",
    x: -500,
    y: -300,
    hp: 650,
    s: 94,
    speed: 142,
    hold: 150,
    damage: 9,
    reward: 80,
    xp: 120,
    orange: 0.05,
  },
  {
    name: "BARRAGE",
    x: 600,
    y: 700,
    hp: 1900,
    s: 125,
    speed: 88,
    hold: 270,
    damage: 17,
    reward: 220,
    xp: 260,
    orange: 0.12,
  },
  {
    name: "BASTION",
    x: -1250,
    y: 600,
    hp: 4800,
    s: 160,
    speed: 56,
    hold: 210,
    damage: 30,
    reward: 480,
    xp: 500,
    orange: 0.22,
  },
];
function resetSector() {
  resetEnemies();
  for (let [i, m] of MINI_SPECS.entries())
    enemies.push({
      ...m,
      mini: i + 1,
      max: m.hp,
      a: 0,
      wait: 1.2,
      aggro: false,
      telegraph: 0,
      aim: 0,
      homeX: m.x,
      homeY: m.y,
    });
  boss = {
    x: 1050,
    y: -780,
    a: Math.PI,
    hp: BALANCE.boss.hp,
    max: BALANCE.boss.hp,
    s: 230,
    wait: 1.8,
    boss: true,
    aggro: false,
    telegraph: 0,
    aim: 0,
  };
  enemies.push(boss);
  loot = [];
  spawnClock = 1;
  seed = (718 + profile.sorties * 293) >>> 0;
}
function spawnLoot(e) {
  let orange = e.boss
      ? BALANCE.boss.orange
      : rand() <
          (e.mini
            ? e.orange
            : e.elite
              ? BALANCE.elite.orange
              : BALANCE.normal.orange)
        ? 1
        : 0,
    red = e.boss && rand() < BALANCE.boss.red ? 1 : 0;
  let o = {
    x: e.x,
    y: e.y,
    coins: e.boss
      ? BALANCE.boss.coins
      : e.mini
        ? e.reward
        : e.elite
          ? BALANCE.elite.coins
          : BALANCE.normal.coins,
    crystals: e.boss
      ? 30
      : e.mini
        ? e.mini * 5
        : e.elite
          ? 3
          : rand() < 0.22
            ? 1
            : 0,
    orange,
    red,
    repair: !!e.mini || (!e.boss && rand() < BALANCE.normal.repair),
    age: 0,
  };
  loot.push(o);
  if (loot.length > 100) {
    let i = loot.findIndex((l) => !l.orange && !l.red);
    if (i >= 0) loot.splice(i, 1);
    else loot.shift();
  }
}
function updateLoot(dt) {
  for (let o of loot) {
    o.age += dt;
    let d = len(o.x - px, o.y - py);
    if (d < 165 && d > 18) {
      let v = Math.min(d, dt * (190 + (165 - d) * 2));
      o.x += ((px - o.x) / d) * v;
      o.y += ((py - o.y) / d) * v;
    }
    if (d < 25) {
      run.coins += o.coins;
      run.crystals += o.crystals;
      run.orange += o.orange;
      run.red += o.red;
      if (o.repair)
        hp = Math.min(ships[kind].hp, hp + Math.ceil(ships[kind].hp * 0.2));
      playSfx(o.orange || o.red ? "rare" : "pickup");
      if (o.orange || o.red)
        say((o.red ? "MYTHIC" : "LEGENDARY") + " BLUEPRINT RECOVERED");
      pickup = {
        at: t,
        color: o.red ? QCOL[5] : o.orange ? QCOL[4] : "#ffdc91",
      };
      o.collected = true;
    }
  }
  loot = loot.filter((o) => !o.collected);
}

function drawLoot() {
  for (let o of loot) {
    if (len(o.x - camX, o.y - camY) > 800) continue;
    let color = o.red
        ? QCOL[5]
        : o.orange
          ? QCOL[4]
          : o.repair
            ? "#83f1a6"
            : o.crystals
              ? "#76d8ff"
              : "#f8cb69",
      r = o.orange || o.red ? 10 : 5;
    c.save();
    c.globalCompositeOperation = "screen";
    glow(o.x, o.y, 22, color + "66");
    c.fillStyle = color;
    c.strokeStyle = "#e5f6ff";
    c.lineWidth = 0.8;
    if (o.orange || o.red) {
      c.save();
      c.translate(o.x, o.y);
      flare(0, 0, 26 + 6 * Math.sin(t * 5), color);
      c.rotate(Math.sin(t * 2) * 0.15);
      c.fillStyle = "#10263a";
      c.fillRect(-8, -10, 16, 20);
      c.strokeStyle = color;
      c.lineWidth = 1.5;
      c.strokeRect(-8, -10, 16, 20);
      c.beginPath();
      c.moveTo(-5, -5);
      c.lineTo(5, -5);
      c.moveTo(-5, -1);
      c.lineTo(3, -1);
      c.moveTo(-5, 3);
      c.lineTo(5, 3);
      c.stroke();
      c.restore();
      c.restore();
      continue;
    }
    c.beginPath();
    c.moveTo(o.x, o.y - r);
    c.lineTo(o.x + r * 0.75, o.y);
    c.lineTo(o.x, o.y + r);
    c.lineTo(o.x - r * 0.75, o.y);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
}
function drawBossHalo(e) {
  c.save();
  c.globalCompositeOperation = "screen";
  glow(e.x, e.y, e.s * 0.9, "#ff273328");
  c.strokeStyle = "#b8425260";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(e.x, e.y, e.s * 0.66, 0, TAU);
  c.stroke();
  c.restore();
}
function drawBossTelegraph(e) {
  if (!e.telegraph) return;
  c.save();
  c.strokeStyle = "#ff5b6a88";
  c.lineWidth = 2;
  for (let off of e.boss ? [-0.22, 0, 0.22] : [-0.12, 0, 0.12]) {
    let a = e.aim + off;
    c.beginPath();
    c.moveTo(e.x + Math.cos(a) * 75, e.y + Math.sin(a) * 75);
    c.lineTo(e.x + Math.cos(a) * 570, e.y + Math.sin(a) * 570);
    c.stroke();
  }
  c.restore();
}
function fmtTime(sec) {
  return (
    String(Math.floor(sec / 60)).padStart(2, "0") +
    ":" +
    String(Math.floor(sec % 60)).padStart(2, "0")
  );
}
function readout(id, value) {
  const node = $(id);
  if (node.textContent !== value) node.textContent = value;
}
function updateHuntHUD() {
  let hunt = document.querySelector(".hunt");
  hunt.classList.toggle("danger", !run.bossKilled && !!boss?.aggro);
  readout(
    "huntStatus",
    run.bossKilled
      ? "SECTOR CONQUERED"
      : boss?.aggro
        ? "IRONWING HUNTING"
        : run.elapsed >= 150
          ? "BOSS AWAKENING"
          : "KEPLER REACH",
  );
  readout("flightTime", fmtTime(run.elapsed));
  readout(
    "huntDetail",
    extractLeft > 0
      ? "JUMP CHARGING " + extractLeft.toFixed(1) + "s"
      : run.bossKilled
        ? "EXPLORE OR EXTRACT"
        : boss?.aggro
          ? "PURSUIT · " +
            Math.round((bossSpeed(run.elapsed) / 255) * 100) +
            "% FIGHTER SPEED"
          : "HUNT IN " +
            fmtTime(Math.max(0, 180 - run.elapsed)) +
            " · MINI " +
            run.miniKills +
            "/3",
  );
  const hideBoss = !boss || boss.hp <= 0 || !boss.aggro;
  if ($("bossBar").hidden !== hideBoss) $("bossBar").hidden = hideBoss;
  $("bossHp").style.width = boss
    ? clamp((boss.hp / boss.max) * 100, 0, 100) + "%"
    : "0%";
}
function renderWeaponHud() {
  let root = $("weaponHud");
  root.replaceChildren();
  for (let it of profile.slots[kind]) {
    let node = document.createElement("span");
    node.className = "weaponIcon";
    node.style.setProperty("--q", QCOL[it.q]);
    let b = document.createElement("b");
    b.textContent = weaponShort[it.type];
    node.append(b, document.createTextNode("LV " + it.lv));
    root.append(node);
  }
}
function setPaused(v) {
  if (!inSortie) return false;
  paused = !!v;
  stopInput();
  $("pausePanel").hidden = !paused;
  return true;
}
// Future rewarded-ad provider: no provider is installed and no ad rewards can be claimed in this demo.
const rewardedAds = {
  available: false,
  async show() {
    return { completed: false, reason: "SDK_NOT_CONNECTED" };
  },
};
// V6.5 projectile origins depend on the old sprite aspect ratios.
const mountDimensions = {
  fighter: [527, 551],
  bomber: [256, 256],
  cruiser: [454, 680],
};
function mountPos(i) {
  let st = ships[kind],
    h = (st.w * mountDimensions[kind][1]) / mountDimensions[kind][0],
    [u, v] = hardpoints[kind][i],
    lx = u * st.w * Math.cos(bank * 0.36),
    ly = v * h,
    z = st.w * (0.105 - u * Math.sin(bank * 0.36));
  return {
    x: px + lx * Math.cos(angle) - ly * Math.sin(angle),
    y:
      py +
      lx * Math.sin(angle) +
      ly * Math.cos(angle) -
      (relief ? (z * 0.62) / VIEW_Y : 0),
  };
}
function updateMounts(dt, nearest, safe) {
  let x =
    stick?.x ??
    (keys.KeyD || keys.ArrowRight ? 1 : 0) -
      (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  bank += (clamp(x, -1, 1) - bank) * Math.min(1, dt * 7);
  beams = beams.filter((b) => {
    b.life -= dt;
    return b.life > 0 && b.target.hp > 0;
  });
  loadout[kind].forEach((id, i) => {
    let def = slotDef(i),
      p = mountPos(i),
      m =
        mountState[i] ??
        (mountState[i] = { a: angle - Math.PI / 2, cd: i * 0.07, flash: 0 });
    m.cd -= dt;
    m.flash = Math.max(0, m.flash - dt);
    let target = null,
      dist = def.range;
    for (const e of enemies) {
      let d = len(e.x - p.x, e.y - p.y);
      if (e.hp > 0 && d < dist) {
        target = e;
        dist = d;
      }
    }
    let a = target
      ? Math.atan2(target.y - p.y, target.x - p.x)
      : angle - Math.PI / 2;
    let da = Math.atan2(Math.sin(a - m.a), Math.cos(a - m.a));
    m.a += clamp(da, -dt * 9, dt * 9);
    if (id === "empty" || !target || safe || m.cd > 0 || Math.abs(da) > 0.38)
      return;
    m.cd = def.delay;
    m.flash = 0.1;
    playSfx(id);
    let nx = Math.cos(m.a),
      ny = Math.sin(m.a),
      ox = p.x + nx * 12,
      oy = p.y + ny * 12;
    if (id === "laser") {
      let ax = target.x - ox,
        ay = target.y - oy,
        dist = len(ax, ay) || 1,
        ux = ax / dist,
        uy = ay / dist;
      damage(target, def.dmg);
      beams.push({ i, target, life: 0.16, q: def.q });
      fx.push({ kind: "hit", x: target.x, y: target.y, age: 0, s: 0.3 });
      if (def.pierce) {
        let extras = enemies
          .filter((e) => e !== target && e.hp > 0)
          .map((e) => ({
            e,
            along: (e.x - ox) * ux + (e.y - oy) * uy,
            off: Math.abs((e.x - ox) * uy - (e.y - oy) * ux),
          }))
          .filter(
            (a) =>
              a.along > dist &&
              a.along <= def.range + 120 &&
              a.off < a.e.s * 0.42,
          )
          .sort((a, b) => a.along - b.along)
          .slice(0, def.pierce);
        for (let { e } of extras) {
          damage(e, def.dmg * 0.6);
          beams.push({ i, target: e, life: 0.16, q: def.q });
        }
      }
    } else {
      let v = id === "gun" ? 820 : 170;
      let offsets = [
        0,
        ...(def.extra === 1 ? [0.095] : def.extra === 2 ? [-0.095, 0.095] : []),
      ];
      for (let off of offsets) {
        let a = m.a + off;
        bullets.push({
          x: ox,
          y: oy,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: id === "gun" ? 0.65 : 1.7,
          d: def.dmg * (off === 0 ? 1 : 0.45),
          enemy: false,
          missile: id === "missile",
          target,
          q: def.q,
          radius: def.radius,
        });
      }
    }
  });
}
function drawPlayer(st) {
  const im = imgs[kind];
  if (!im) return;
  let h = (st.w * im.naturalHeight) / im.naturalWidth;
  c.save();
  c.translate(px, py);
  c.rotate(angle);
  c.scale(1 - Math.abs(bank) * 0.15, 1);
  c.shadowColor = "#01050dcc";
  c.shadowBlur = 0;
  c.shadowOffsetX = 3 + bank * 5;
  c.shadowOffsetY = 5;
  c.drawImage(im, -st.w / 2, -h / 2, st.w, h);
  c.restore();
}
function drawWeapons() {
  loadout[kind].forEach((id, i) => {
    if (id === "empty") return;
    let p = mountPos(i),
      m = mountState[i] || { a: angle - Math.PI / 2, flash: 0 };
    c.save();
    c.translate(p.x, p.y);
    // Struts tie the V6.5 hardpoints to the narrower hulls.
    if (i < 2 && kind !== "bomber") {
      c.save();
      c.rotate(angle);
      c.scale(i === 0 ? -1 : 1, 1);
      const L = ships[kind].w * 0.142;
      c.fillStyle = "#172433";
      c.beginPath();
      c.moveTo(3, -4);
      c.lineTo(-L, 2);
      c.lineTo(-L, 15);
      c.lineTo(4, 4);
      c.fill();
      c.fillStyle = "#b8c3c7";
      c.beginPath();
      c.moveTo(0, -3);
      c.lineTo(-L, 3);
      c.lineTo(-L, 8);
      c.lineTo(0, 2);
      c.fill();
      c.fillStyle = "#e7ad54";
      c.fillRect(-8, 0, 2, 5);
      c.restore();
    }
    c.rotate(m.a);
    let g = c.createLinearGradient(0, -5, 0, 5);
    g.addColorStop(0, "#d8e2ea");
    g.addColorStop(0.35, "#778ea1");
    g.addColorStop(1, "#283744");
    c.fillStyle = "#172431";
    c.beginPath();
    c.arc(0, 0, 7, 0, TAU);
    c.fill();
    c.fillStyle = g;
    c.fillRect(-5, -4, 11, 8);
    c.fillStyle = QCOL[profile.slots[kind][i].q];
    c.fillRect(-4, -4, 7, 1.4);
    c.translate(-m.flash * 17, 0);
    c.fillStyle = "#263744";
    if (id === "gun") {
      c.fillRect(3, -3.5, 13, 2.6);
      c.fillRect(3, 1, 13, 2.6);
    } else if (id === "missile") {
      c.fillRect(1, -5, 12, 10);
      c.fillStyle = "#d39d65";
      c.fillRect(9, -3, 3, 6);
    } else {
      c.fillRect(1, -3, 14, 6);
      c.fillStyle = "#8ceeff";
      c.fillRect(11, -1.5, 4, 3);
    }
    if (m.flash) {
      flash(id, m.flash);
      c.globalCompositeOperation = "screen";
      glow(16, 0, 12, weaponDefs[id].color + "99");
      c.fillStyle = "#fff6d9";
      c.beginPath();
      c.moveTo(15, -2);
      c.lineTo(24, 0);
      c.lineTo(15, 2);
      c.closePath();
      c.fill();
    }
    c.restore();
  });
  for (let b of beams) {
    let p = mountPos(b.i),
      m = mountState[b.i];
    if (!m) continue;
    let x = p.x + Math.cos(m.a) * 15,
      y = p.y + Math.sin(m.a) * 15;
    c.save();
    c.globalCompositeOperation = "screen";
    c.strokeStyle = b.q >= 4 ? QCOL[b.q] + "99" : "#51cfff99";
    c.lineWidth = b.q >= 4 ? 10 : 8;
    c.shadowColor = b.q >= 4 ? QCOL[b.q] : "#42d9ff";
    c.shadowBlur = 0;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(b.target.x, b.target.y);
    c.stroke();
    c.strokeStyle = "#ebffff";
    c.lineWidth = 2;
    c.shadowBlur = 0;
    c.stroke();
    flare(b.target.x, b.target.y, (22 * b.life) / 0.16, "#5beaff");
    glow(x, y, 13, "#63dfffaa");
    c.restore();
  }
}

function launchSortie() {
  if (!ready || !docked() || H > W || !$("resultPanel").hidden) return false;
  applyProfile();
  stopInput();
  px = py = camX = camY = vx = vy = angle = bank = 0;
  boost = cd = fire = 0;
  shieldDelay = 0;
  shield = shieldMax[kind];
  hp = ships[kind].hp;
  mountState = [];
  beams = [];
  bullets = [];
  fx = [];
  rings = [];
  damagePops = [];
  impactShake = 0;
  lastHud = -1;
  radarAt = -1;
  run = emptyRun();
  extractLeft = 0;
  paused = false;
  profile.sorties++;
  saveProfile();
  resetSector();
  sortieStartKills = kills;
  sortieStartTime = t;
  inSortie = true;
  panel = false;
  $("hangar").hidden = true;
  $("combatHud").hidden = false;
  $("joy").hidden = false;
  $("pilotImg").src = assetData[kind];
  $("reportHull").src = assetData[kind + "Hero"];
  renderWeaponHud();
  $("toast").style.opacity = 0;
  toastUntil = 0;
  arrival = null;
  pickup = null;
  chargeAt = -10;
  return true;
}
function finishSortie(reason) {
  if (!inSortie) return false;
  stopInput();
  inSortie = false;
  panel = true;
  paused = false;
  extractLeft = 0;
  let dead = reason === "SHIP LOST",
    ratio = dead ? 0.5 : 1,
    coins = Math.floor(run.coins * ratio),
    crystals = Math.floor(run.crystals * ratio);
  function retained(n) {
    if (!dead) return n;
    let k = 0;
    for (let i = 0; i < n; i++) if (rand() < 0.5) k++;
    return k;
  }
  let orange = retained(run.orange),
    red = retained(run.red);
  profile.plans[kind].orange += orange;
  profile.plans[kind].red += red;
  profile.coins += coins;
  profile.crystals += crystals;
  profile.xp += run.xp;
  saveProfile();
  bullets = [];
  beams = [];
  fx = [];
  rings = [];
  damagePops = [];
  impactShake = 0;
  mountState = [];
  $("combatHud").hidden = true;
  $("joy").hidden = true;
  $("hangar").hidden = true;
  $("pausePanel").hidden = true;
  $("resultPanel").hidden = false;
  $("resultPanel").classList.toggle("lost", dead);
  $("resultTitle").textContent =
    reason + (run.bossKilled ? " · BOSS DEFEATED" : "");
  $("resultStats").innerHTML =
    '<div class="resultGrid"><div><small>CREDITS</small><b>+' +
    coins +
    "</b></div><div><small>CRYSTALS</small><b>+" +
    crystals +
    "</b></div><div><small>PERMANENT XP</small><b>+" +
    run.xp +
    "</b></div></div><p>" +
    fmtTime(run.elapsed) +
    " · " +
    (kills - sortieStartKills) +
    " KILLS · MINI BOSSES " +
    run.miniKills +
    "/3</p>";
  $("resultLoot").textContent =
    "BLUEPRINTS · " +
    ships[kind].name +
    " · LEGENDARY +" +
    orange +
    " / MYTHIC +" +
    red;
  $("adHint").textContent =
    (dead ? "50% CURRENCY · RANDOM 50% OF BLUEPRINTS" : "100% RECOVERED LOOT") +
    (storageOK ? "" : " · SAVE FAILED");
  portMessage("SORTIE SETTLED · READY TO UPGRADE");
  return true;
}

const VIEW_Y = 0.78;
let relief = null;
const SIZE = 288,
  SPAN = 2.65;
function initRelief() {
  try {
    const surface = document.createElement("canvas");
    surface.width = surface.height = SIZE;
    const gl = surface.getContext("webgl", {
      alpha: true,
      antialias: true,
      depth: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return null;
    const vs =
      "attribute vec3 aPos;attribute vec3 aN;attribute vec2 aUV;attribute float aSide;uniform vec3 uPose;varying vec2 vUV;varying vec3 vN;varying float vSide;void main(){float ca=cos(uPose.x),sa=sin(uPose.x),cb=cos(uPose.y),sb=sin(uPose.y);vec3 p=vec3(aPos.x*cb+aPos.z*sb,aPos.y,-aPos.x*sb+aPos.z*cb);vec3 n=vec3(aN.x*cb+aN.z*sb,aN.y,-aN.x*sb+aN.z*cb);p=vec3(ca*p.x-sa*p.y,sa*p.x+ca*p.y,p.z);vN=normalize(vec3(ca*n.x-sa*n.y,sa*n.x+ca*n.y,n.z));vUV=aUV;vSide=aSide;float sy=p.y*.78-p.z*.626;float depth=p.y*.626+p.z*.78;float persp=1.0+depth*.065;gl_Position=vec4(p.x*2.0/2.65*persp,-sy*2.0/2.65*persp,-depth*.5,1.0);}";
    const fs =
      "precision mediump float;uniform sampler2D uTex;varying vec2 vUV;varying vec3 vN;varying float vSide;void main(){vec4 tex=texture2D(uTex,vUV);if(tex.a<.18&&vSide<.5)discard;vec3 n=normalize(vN);vec3 l=normalize(vec3(-.55,-.68,.83));float d=max(dot(n,l),0.0);float rim=pow(1.0-max(dot(n,normalize(vec3(0.,.626,.78))),0.0),2.0);vec3 bounce=vec3(.035,.065,.115)*max(dot(n,normalize(vec3(.7,.4,.45))),0.0);vec3 col=tex.rgb*(.66+.52*d)+vec3(.025,.065,.095)*rim+bounce;float spec=pow(max(dot(n,normalize(l+vec3(0.,.626,.78))),0.0),34.0);float gloss=clamp(dot(tex.rgb,vec3(.2126,.7152,.0722))*1.35,.18,.88);col+=vec3(.19,.22,.27)*spec*gloss;if(vSide>.5){col=mix(col*.53,vec3(.065,.09,.12),.18);col+=vec3(.035,.07,.10)*rim;}gl_FragColor=vec4(col, vSide>.5?1.0:tex.a);}";
    function shader(type, src) {
      let sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vs));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const at = ["aPos", "aN", "aUV", "aSide"].map((k) =>
        gl.getAttribLocation(program, k),
      ),
      pose = gl.getUniformLocation(program, "uPose");
    gl.uniform1i(gl.getUniformLocation(program, "uTex"), 0);
    const assets = {},
      cache = new Map();
    function build(id) {
      const im = imgs[id],
        cols = 64,
        rows = Math.round((cols * im.naturalHeight) / im.naturalWidth),
        ratio = im.naturalHeight / im.naturalWidth;
      const map = document.createElement("canvas");
      map.width = cols;
      map.height = rows;
      const mc = map.getContext("2d", { willReadFrequently: true });
      mc.drawImage(im, 0, 0, cols, rows);
      const pixels = mc.getImageData(0, 0, cols, rows).data;
      const filled = (i, j) =>
        i >= 0 &&
        j >= 0 &&
        i < cols &&
        j < rows &&
        pixels[(j * cols + i) * 4 + 3] > 106;
      const z = (u, v) => {
        let x = Math.abs((u - 0.5) * 2),
          ridge = Math.max(0, 1 - x);
        let mid = Math.sin(Math.PI * clamp(v, 0, 1));
        return (
          0.025 +
          (id === "cruiser" ? 0.19 : id === "bomber" ? 0.16 : 0.135) *
            Math.pow(ridge, 0.85) *
            (0.43 + 0.57 * mid)
        );
      };
      const point = (i, j) => {
        let u = i / cols,
          v = j / rows;
        return [u - 0.5, (v - 0.5) * ratio, z(u, v), u, v];
      };
      const out = [];
      function vert(p, n, side) {
        out.push(p[0], p[1], p[2], n[0], n[1], n[2], p[3], p[4], side);
      }
      function tri(a, b, c, side, n) {
        if (!n) {
          let u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
            v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          n = [
            u[1] * v[2] - u[2] * v[1],
            u[2] * v[0] - u[0] * v[2],
            u[0] * v[1] - u[1] * v[0],
          ];
          let m = Math.hypot(...n) || 1;
          n = n.map((x) => x / m);
        }
        if (side < 0.5) {
          for (const p of [a, b, c]) {
            let u = p[3],
              v = p[4],
              e = 0.012;
            let dx =
              (z(clamp(u + e, 0, 1), v) - z(clamp(u - e, 0, 1), v)) / (2 * e);
            let dy =
              (z(u, clamp(v + e, 0, 1)) - z(u, clamp(v - e, 0, 1))) /
              (2 * e * ratio);
            let m = Math.hypot(dx, dy, 1);
            vert(p, [-dx / m, -dy / m, 1 / m], side);
          }
        } else {
          vert(a, n, side);
          vert(b, n, side);
          vert(c, n, side);
        }
      }
      function wall(a, b, i, j, n) {
        let u = (i + 0.5) / cols,
          v = (j + 0.5) / rows,
          A = [a[0], a[1], a[2], u, v],
          B = [b[0], b[1], b[2], u, v],
          C = [b[0], b[1], -0.055, u, v],
          D = [a[0], a[1], -0.055, u, v];
        tri(A, B, C, 1, n);
        tri(A, C, D, 1, n);
      }
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          if (!filled(i, j)) continue;
          let a = point(i, j),
            b = point(i + 1, j),
            c = point(i + 1, j + 1),
            d = point(i, j + 1);
          tri(a, b, c, 0);
          tri(a, c, d, 0);
          if (!filled(i, j - 1)) wall(a, b, i, j, [0, -1, 0]);
          if (!filled(i + 1, j)) wall(b, c, i, j, [1, 0, 0]);
          if (!filled(i, j + 1)) wall(c, d, i, j, [0, 1, 0]);
          if (!filled(i - 1, j)) wall(d, a, i, j, [-1, 0, 0]);
        }
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      return { buffer, tex, count: out.length / 9 };
    }
    for (const id of names) assets[id] = build(id);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.viewport(0, 0, SIZE, SIZE);
    return {
      image(id, a, roll) {
        if (gl.isContextLost()) return null;
        let qa = ((Math.round((a / TAU) * 72) % 72) + 72) % 72,
          qr = Math.round(roll * 4);
        let key = id + ":" + qa + ":" + qr;
        if (cache.has(key)) {
          let hit = cache.get(key);
          cache.delete(key);
          cache.set(key, hit);
          return hit;
        }
        let obj = assets[id];
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, obj.buffer);
        let sizes = [3, 3, 2, 1],
          offs = [0, 12, 24, 32];
        for (let i = 0; i < 4; i++) {
          gl.enableVertexAttribArray(at[i]);
          gl.vertexAttribPointer(at[i], sizes[i], gl.FLOAT, false, 36, offs[i]);
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, obj.tex);
        gl.uniform3f(pose, (qa / 72) * TAU, qr * 0.09, 0);
        gl.drawArrays(gl.TRIANGLES, 0, obj.count);
        const frame = document.createElement("canvas");
        frame.width = frame.height = SIZE;
        frame.getContext("2d").drawImage(surface, 0, 0);
        cache.set(key, frame);
        if (cache.size > 60) {
          let k = cache.keys().next().value;
          cache.delete(k);
        }
        return frame;
      },
    };
  } catch (err) {
    console.warn("Orbital renderer fallback:", err);
    return null;
  }
}
function renderHull(id, x, y, w, a, roll) {
  if (!relief) return false;
  let im = relief.image(id, a, roll);
  if (!im) return false;
  let size = w * SPAN;
  c.drawImage(im, x - size / 2, y - size / (2 * VIEW_Y), size, size / VIEW_Y);
  return true;
}
function drawTargetMarker() {
  if (!inSortie) return;
  let target = null,
    d = 0;
  for (const e of enemies) {
    let m = len(e.x - px, e.y - py);
    if (e.hp > 0 && m < ships[kind].range && (!target || m < d)) {
      target = e;
      d = m;
    }
  }
  if (!target) return;
  let r = target.s * 0.65,
    x = target.x,
    y = target.y;
  c.save();
  c.strokeStyle = "#ffb89a9e";
  c.lineWidth = 1;
  c.beginPath();
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      c.moveTo(x + a * (r - 7), y + b * r);
      c.lineTo(x + a * r, y + b * r);
      c.lineTo(x + a * r, y + b * (r - 7));
    }
  c.stroke();
  c.restore();
}
function drawCombatFeedback() {
  for (const f of rings) {
    let p = f.age / 0.48;
    c.save();
    c.globalCompositeOperation = "screen";
    c.strokeStyle = f.blue
      ? "rgba(100,208,255," + (1 - p) * 0.8 + ")"
      : "rgba(255,185,113," + (1 - p) * 0.5 + ")";
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(f.x, f.y, (12 + 70 * p) * f.s, 0, TAU);
    c.stroke();
    c.restore();
  }
  for (const p of damagePops) {
    c.save();
    c.globalAlpha = clamp((0.65 - p.age) * 3, 0, 1);
    c.translate(p.x, p.y - 35 * p.age);
    c.scale(1, 1 / VIEW_Y);
    c.font = "700 11px system-ui";
    c.textAlign = "center";
    c.strokeStyle = "#020710";
    c.lineWidth = 2.5;
    c.strokeText(String(Math.round(p.value)), 0, 0);
    c.fillStyle = "#ffe3a9";
    c.fillText(String(Math.round(p.value)), 0, 0);
    c.restore();
  }
}
const dust = Array.from({ length: 65 }, (_, i) => {
  let x = Math.sin(i * 127.1 + 1) * 43758.5453,
    y = Math.sin(i * 311.7 + 2) * 15437.123;
  return {
    x: x - Math.floor(x),
    y: y - Math.floor(y),
    r: 0.45 + (i % 5) * 0.12,
    k: 0.012 + (i % 4) * 0.024,
  };
});
function drawParallax() {
  c.save();
  for (let p of dust) {
    let x = (((p.x * W - camX * p.k) % W) + W) % W,
      y = (((p.y * H - camY * p.k) % H) + H) % H;
    c.globalAlpha = 0.15 + 0.19 * (p.r + 0.25 * Math.sin(t * 0.7 + p.x * 13));
    c.fillStyle = "#c8dfff";
    c.beginPath();
    c.arc(x, y, p.r, 0, TAU);
    c.fill();
  }
  c.restore();
}
function drawExhaustTrails() {
  c.save();
  for (let b of bullets) {
    if (!b.missile || !b.trail) continue;
    for (let j = 0; j < b.trail.length; j++) {
      let [x, y] = b.trail[j],
        f = (j + 1) / b.trail.length;
      c.globalAlpha = f * 0.26;
      c.fillStyle = "#b9c4cc";
      c.beginPath();
      c.arc(x, y, 2 + (1 - f) * 8, 0, TAU);
      c.fill();
    }
    let a = Math.atan2(b.vy, b.vx);
    if (b.trail.length > 1) {
      let first = b.trail[0],
        g = c.createLinearGradient(first[0], first[1], b.x, b.y);
      g.addColorStop(0, "#ff9a4400");
      g.addColorStop(0.7, "#ff9a4488");
      g.addColorStop(1, "#fff2bb");
      c.globalAlpha = 0.85;
      c.strokeStyle = g;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(...first);
      for (let point of b.trail.slice(1)) c.lineTo(...point);
      c.lineTo(b.x, b.y);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.save();
    c.translate(b.x, b.y);
    c.rotate(a);
    c.fillStyle = "#c9d4de";
    c.beginPath();
    c.moveTo(8, 0);
    c.lineTo(3, -2.2);
    c.lineTo(-7, -2.2);
    c.lineTo(-7, 2.2);
    c.lineTo(3, 2.2);
    c.closePath();
    c.fill();
    c.fillStyle = "#ffb45e";
    c.fillRect(-8, -1.2, 3, 2.4);
    c.globalCompositeOperation = "screen";
    glow(-9, 0, 9, "#ff9b5a99");
    c.restore();
  }
  c.restore();
}
function drawHostile(e) {
  if (e.boss || e.mini) {
    sprite("boss" + (e.boss ? 3 : e.mini - 1), e.x, e.y, e.s, e.a);
  } else sprite("enemy", e.x, e.y, e.s, e.a);
}
function drawBlast(f) {
  let p = clamp(f.age / 0.42, 0, 1),
    r = (14 + 62 * p) * f.s;
  c.save();
  c.globalCompositeOperation = "screen";
  glow(f.x, f.y, r, "rgba(255,119,42," + 0.44 * (1 - p) + ")");
  if (p < 0.22)
    glow(f.x, f.y, 30 * f.s, "rgba(255,242,195," + 0.75 * (1 - p / 0.22) + ")");
  c.strokeStyle = "rgba(255,199,127," + 0.55 * (1 - p) + ")";
  c.lineWidth = Math.max(0.7, 2.2 * (1 - p)) * f.s;
  c.beginPath();
  c.arc(f.x, f.y, r, 0, TAU);
  c.stroke();
  c.restore();
}
let atmosphere = null,
  atmosphereSize = "";
function drawAtmosphere() {
  const key = W + "x" + H;
  if (atmosphereSize !== key) {
    atmosphere = c.createRadialGradient(
      W * 0.5,
      H * 0.53,
      Math.min(W, H) * 0.22,
      W * 0.5,
      H * 0.53,
      Math.max(W, H) * 0.64,
    );
    atmosphere.addColorStop(0, "#0000");
    atmosphere.addColorStop(1, "#02081788");
    atmosphereSize = key;
  }
  c.save();
  c.fillStyle = atmosphere;
  c.fillRect(0, 0, W, H);
  c.restore();
}
function drawFlightEdge() {
  if (!inSortie || (!impactShake && hp >= ships[kind].hp * 0.3)) return;
  c.save();
  let a =
      Math.min(0.26, impactShake * 0.055) +
      (hp < ships[kind].hp * 0.3 ? 0.09 : 0),
    g = c.createRadialGradient(
      W / 2,
      H / 2,
      H * 0.18,
      W / 2,
      H / 2,
      Math.max(W, H) * 0.65,
    );
  g.addColorStop(0, "#0000");
  g.addColorStop(
    1,
    shield > 0 ? "rgba(70,160,255," + a + ")" : "rgba(255,58,66," + a + ")",
  );
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
}
const engines = {
  fighter: [-0.062, 0.062],
  bomber: [-0.36, 0.36],
  cruiser: [-0.29, -0.18, 0.18, 0.29],
};
const announced = new WeakSet(),
  stamps = new Map();
let arrival = null,
  pickup = null,
  chargeAt = -10,
  masterGain,
  volume = 75;
try {
  volume = clamp(parseInt(localStorage.getItem("kepler.volume") ?? 75), 0, 100);
  if (!Number.isFinite(volume)) volume = 75;
} catch {}
$("settings").onclick = () => $("sound").showModal();
function syncGain() {
  if (masterGain)
    masterGain.gain.setTargetAtTime(
      sfxOn ? volume / 100 : 0,
      audioCtx.currentTime,
      0.008,
    );
  for (let slider of document.querySelectorAll("input")) {
    slider.value = volume;
    slider.nextElementSibling.value = volume + "%";
    slider.oninput = () => {
      volume = +slider.value;
      syncGain();
      try {
        localStorage.setItem("kepler.volume", volume);
      } catch {}
    };
    slider.onchange = () => playSfx("pickup");
  }
}
function stamp(key, paint) {
  if (!stamps.has(key)) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 96;
    const ctx = tile.getContext("2d");
    ctx.translate(48, 48);
    paint(ctx);
    stamps.set(key, tile);
  }
  return stamps.get(key);
}
function flare(x, y, r, color) {
  const im = stamp(color, (g) => {
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 48);
    grad.addColorStop(0, "white");
    grad.addColorStop(0.16, color);
    grad.addColorStop(0.45, color + "55");
    grad.addColorStop(1, color + "00");
    g.fillStyle = grad;
    g.fillRect(-48, -48, 96, 96);
  });
  c.drawImage(im, x - r, y - r, r * 2, r * 2);
}
function flash(id, lifetime) {
  c.save();
  c.globalCompositeOperation = "lighter";
  c.translate(15, 0);
  const color =
    id === "laser" ? "#52ebff" : id === "gun" ? "#ffc173" : "#ff762d";
  c.scale(lifetime * 10, 1);
  flare(1, 0, 18, color);
  c.scale(2.4, 0.45);
  flare(5, 0, 10, color);
  c.restore();
}
function drawShots(hostile) {
  for (let b of bullets) {
    if (!!b.enemy !== hostile) continue;
    const color = b.boss
      ? "#ff1948"
      : hostile
        ? "#ff4824"
        : b.q >= 4
          ? QCOL[b.q]
          : b.missile
            ? "#ff8a36"
            : "#ffce76";
    const im = stamp("round" + color + !!b.missile, (g) => {
      const grad = g.createLinearGradient(-45, 0, 0, 0);
      grad.addColorStop(0, color + "00");
      grad.addColorStop(0.72, color);
      grad.addColorStop(1, "#fff");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-45, 0);
      g.lineTo(0, -3);
      g.lineTo(0, 3);
      g.fill();
      g.strokeStyle = hostile ? "#320b0e" : color;
      g.fillStyle = hostile ? color : "#fff";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, hostile ? 7 : 2, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = "#fffbe4";
      g.beginPath();
      g.arc(0, 0, hostile ? 3.5 : 2, 0, TAU);
      g.fill();
    });
    c.save();
    c.translate(b.x, b.y);
    c.rotate(Math.atan2(b.vy, b.vx));
    if (b.missile) {
      flare(-8, 0, 12, color);
      c.fillStyle = "#fff";
      c.fillRect(-4, -1, 9, 2);
    } else {
      const r = b.boss ? 44 : hostile ? 32 : 34;
      flare(0, 0, hostile ? 16 : 9, color);
      c.drawImage(im, -r, -r, r * 2, r * 2);
    }
    c.restore();
  }
}
function drawShield3D(st) {
  c.save();
  c.translate(px, py);
  if (pickup && t - pickup.at < 0.4) {
    const q = (t - pickup.at) / 0.4;
    c.globalAlpha = 1 - q;
    for (let i = 0; i < 6; i++) {
      c.rotate(TAU / 6);
      flare((1 - q) * st.w * 0.62, 0, 9, pickup.color);
    }
  }
  if (shield > 0) {
    const r = st.w * 0.55,
      hit = clamp((shieldDelay - 3.6) * 2.5, 0, 1),
      charge = Math.max(0, 1 - (t - chargeAt) / 0.8);
    c.globalAlpha = 0.14 + 0.62 * hit + 0.32 * charge;
    c.globalCompositeOperation = "screen";
    const shell = stamp("shield", (g) => {
      let grad = g.createRadialGradient(0, 0, 25, 0, 0, 47);
      grad.addColorStop(0, "#37caff00");
      grad.addColorStop(1, "#47dcff");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, 46, 0, TAU);
      g.fill();
    });
    c.drawImage(shell, -r, -r, r * 2, r * 2);
    c.globalAlpha = 0.55 + 0.45 * hit;
    c.strokeStyle = charge ? "#78ffdb" : "#91ebff";
    c.lineWidth = 1.2 + hit * 2;
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.beginPath();
      c.arc(
        0,
        0,
        r * (0.96 + 0.09 * charge),
        -0.25 - hit * 0.53,
        0.25 + hit * 0.53,
      );
      c.stroke();
    }
    if (shieldDelay === 0 && shield < shieldMax[kind]) {
      c.rotate(t * 4);
      flare(r * 0.96, 0, 11, "#66ffcf");
    }
  }
  c.restore();
}
function drawContact() {
  if (!arrival || t - arrival.at > 2 || t < toastUntil) return;
  const age = t - arrival.at;
  c.save();
  c.globalAlpha = Math.min(1, age * 8, (2 - age) * 3);
  c.fillStyle = "#220c0b99";
  c.translate(W * 0.5, H * 0.29);
  c.fillRect(-100, -11, 200, 22);
  c.textAlign = "center";
  c.font = "bold 15px system-ui";
  c.fillStyle = "#ffb697";
  c.fillText("CONTACT   /   " + arrival.name, 0, 4);
  c.restore();
}

let sfxOn = true;
try {
  sfxOn = localStorage.getItem("starship.sfx.v65.art") !== "off";
} catch (e) {}
let audioCtx = null,
  audioMaster = null,
  audioNoise = null,
  voices = 0;
const lastSfx = {};
function syncSoundUI() {
  syncGain();
  for (let id of ["portSound", "pauseSound"]) {
    let el = $(id);
    el.textContent = sfxOn ? "SFX ON" : "SFX OFF";
    el.setAttribute("aria-pressed", String(sfxOn));
  }
}
function unlockAudio() {
  if (!sfxOn || document.hidden) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      audioMaster = audioCtx.createDynamicsCompressor();
      masterGain = audioCtx.createGain();
      audioMaster.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      syncGain();
      audioNoise = audioCtx.createBuffer(
        1,
        Math.ceil(audioCtx.sampleRate * 0.65),
        audioCtx.sampleRate,
      );
      let buf = audioNoise.getChannelData(0);
      let n = 983;
      for (let i = 0; i < buf.length; i++) {
        n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
        buf[i] = (n / 4294967296) * 2 - 1;
      }
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  } catch (e) {}
}
function layer(start, end, duration, volume, type = "triangle", noise = false) {
  if (!audioCtx || audioCtx.state !== "running" || voices >= 16 || !sfxOn)
    return;
  try {
    const t = audioCtx.currentTime,
      o = noise ? audioCtx.createBufferSource() : audioCtx.createOscillator(),
      g = audioCtx.createGain();
    let filter = null;
    if (noise) {
      o.buffer = audioNoise;
      filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(start, t);
      filter.frequency.exponentialRampToValueAtTime(end, t + duration);
      o.connect(filter);
      filter.connect(g);
    } else {
      o.type = type;
      o.frequency.setValueAtTime(start, t);
      o.frequency.exponentialRampToValueAtTime(end, t + duration);
      o.connect(g);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    g.connect(audioMaster);
    o.onended = () => {
      voices = Math.max(0, voices - 1);
      try {
        o.disconnect();
        g.disconnect();
        filter?.disconnect();
      } catch (e) {}
    };
    o.start(t);
    o.stop(t + duration + 0.008);
    voices++;
  } catch (e) {}
}
function playSfx(id) {
  if (!sfxOn || !audioCtx || audioCtx.state !== "running") return;
  const gap =
    {
      gun: 0.085,
      missile: 0.16,
      laser: 0.1,
      boom: 0.08,
      bossBoom: 0.25,
      hit: 0.12,
      shield: 0.14,
      break: 0.3,
      pickup: 0.1,
      rare: 0.4,
      alarm: 0.4,
      ui: 0.08,
    }[id] || 0.08;
  let now = audioCtx.currentTime;
  if (now - (lastSfx[id] ?? -100) < gap) return;
  lastSfx[id] = now;
  switch (id) {
    case "charge":
      layer(360, 930, 0.36, 0.045, "sine");
      break;
    case "contact":
      layer(155, 78, 0.52, 0.095, "sawtooth");
      layer(311, 155, 0.38, 0.03);
      break;
    case "gun":
      layer(145, 52, 0.095, 0.055, "sine");
      layer(270, 75, 0.07, 0.055);
      layer(2400, 550, 0.065, 0.05, "triangle", true);
      break;
    case "missile":
      layer(3600, 120, 0.42, 0.055, "triangle", true);
      layer(190, 54, 0.2, 0.065, "sawtooth");
      layer(1300, 200, 0.23, 0.042, "triangle", true);
      break;
    case "laser":
      layer(2000, 640, 0.065, 0.012, "sawtooth");
      layer(1250, 470, 0.12, 0.038, "sine");
      layer(620, 310, 0.12, 0.022);
      break;
    case "boom":
    case "bossBoom": {
      const big = id === "bossBoom";
      layer(big ? 115 : 160, 35, big ? 0.5 : 0.25, big ? 0.13 : 0.085, "sine");
      layer(1700, 130, big ? 0.55 : 0.28, big ? 0.1 : 0.065, "triangle", true);
      break;
    }
    case "shield":
      layer(850, 310, 0.13, 0.045, "sine");
      break;
    case "break":
      layer(1250, 120, 0.25, 0.06, "triangle", true);
      layer(520, 65, 0.24, 0.055);
      break;
    case "hit":
      layer(180, 65, 0.1, 0.04);
      break;
    case "pickup":
      layer(620, 960, 0.09, 0.035, "sine");
      break;
    case "rare":
      layer(480, 1420, 0.28, 0.055, "sine");
      layer(720, 1800, 0.23, 0.025, "sine");
      break;
    case "alarm":
      layer(390, 620, 0.35, 0.055, "triangle");
      break;
    case "ui":
      layer(520, 310, 0.055, 0.025, "sine");
      break;
  }
}
function toggleSound() {
  sfxOn = !sfxOn;
  try {
    localStorage.setItem("starship.sfx.v65.art", sfxOn ? "on" : "off");
  } catch (e) {}
  syncSoundUI();
  if (sfxOn) {
    unlockAudio();
    playSfx("ui");
  }
}
$("portSound").onclick = toggleSound;
$("pauseSound").onclick = toggleSound;
syncSoundUI();
document.addEventListener("pointerdown", unlockAudio, { passive: true });
document.addEventListener("keydown", unlockAudio);
document.addEventListener("click", (e) => {
  if (e.target?.closest?.("button:not(:disabled)")) playSfx("ui");
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && audioCtx) audioCtx.suspend().catch(() => {});
});
let last = 0;
function loop(now) {
  let dt = Math.min(0.04, (now - (last || now)) / 1000);
  last = now;
  if (ready && W >= H && !document.hidden) {
    if (!panel && !paused) {
      update(dt);
      if (!panel) draw();
    }
  }
  requestAnimationFrame(loop);
}
Promise.all(
  Object.entries(assetData).map(
    ([id, src]) =>
      new Promise((resolve, reject) => {
        let im = new Image();
        im.onload = () => {
          imgs[id] = im;
          resolve();
        };
        im.onerror = () => reject(Error(id));
        im.src = src;
      }),
  ),
)
  .then(async () => {
    relief = initRelief();
    ready = true;
    for (let k of Object.keys(ships)) {
      $(k + "Img").src = assetData[k + "Hero"];
      $(k + "Thumb").src = assetData[k];
    }
    $("loading").hidden = true;
    openHangar();
    saveProfile();
    requestAnimationFrame(loop);
  })
  .catch((e) => {
    $("loading").textContent = "ASSET LOAD FAILED · " + e.message;
  });
