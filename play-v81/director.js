// Positions are in simulation units. CSS pixels are used only to reject visible arrivals.
let gate,
  warp = null,
  director;
const distanceTo = (o) => len(o.x - px, o.y - py);
function beginBattlefield() {
  const speed = ships[kind].speed;
  const exitRadius = clamp(speed * 4.8, 880, 1440);
  let best = -1;
  for (let j = 0; j < 16; j++) {
    const a = profile.sorties * 2.4 + j * 0.392699 + profile.sector;
    const x = Math.cos(a) * exitRadius,
      y = Math.sin(a) * exitRadius;
    const gap = Math.min(...enemies.map((e) => len(x - e.x, y - e.y)));
    if (gap > best) {
      gate = { x, y, r: 106, lock: 5, pulse: 0 };
      best = gap;
    }
    if (best > 830) break;
  }
  warp = null;
  director = {
    // First evolution ends the lighter opening, regardless of pilot XP.
    starter: profile.sector === 0 && kind === "fighter" && profile.hull.fighter < 10 &&
      profile.slots.fighter.every(item => item.lv < 10),
    wave: 0,
    next: 0,
    shots: 3,
    depth: 0,
    chained: 0,
    credit: profile.sector ? 96 : 54,
    forms: new Set(),
    impulses: [],
    nextBass: 0,
  };
  resetInstruments();
  if(run.training){enemies.push(enemy(0,-557),enemy(-90,-666));return}
  for (let i = 0; i < 3; i++) {
    if (director.starter) deploy(i % 2, i === 1 ? 4 : 3, (i - 1) * 1.15);
    else deploy(i === 0 ? 0 : i === 1 ? 1 : 3, 4, i * 2.1 - 0.9);
  }
}
const regular = (e) => !(e.boss || e.mini || e.battery || e.raider);
function outside(x, y, pad = 55) {
  const z = worldZoom(),
    u = (x - camX) * z,
    v = (y - camY) * z * VIEW_Y;
  const a = -0.021 * bank,
    co = Math.cos(a),
    si = Math.sin(a);
  return (
    Math.abs(u * co - v * si) > W * 0.5 + pad ||
    Math.abs(u * si + v * co + H * 0.06) > H * 0.5 + pad
  );
}
// Lateral and longitudinal offsets in the squad's inbound frame.
function slot(form, j, n) {
  const m = j - (n - 1) / 2;
  switch (form) {
    case 0:
      return [m * 79, Math.abs(m) * 74];
    case 1:
      return [m * 96, m * 18];
    case 2:
      return [0, 0]; // distributed over an open arc below
    case 3:
      return [j === 0 ? 0 : Math.ceil(j / 2) * (j % 2 ? 88 : -88), j ? 95 : 0];
    default:
      return [(j % 2 ? 1 : -1) * 54, Math.floor(j / 2) * 90];
  }
}
function deploy(form, n, heading) {
  if (n < 1) return 0;
  const group = { form, at: t, phase: director.wave * 2.4 };
  const points = [];
  for (let attempt = 0; attempt < 15; attempt++) {
    
  const base = heading + attempt * 2.4;
    points.length = 0;
    for (let j = 0; j < n; j++) {
      const a =
        base +
        (form === 2
          ? ((j - (n - 1) / 2) * 4.5) / n
          : form === 4
            ? (j % 2 ? 1 : -1) * 0.96
            : 0);
      const co = Math.cos(a),
        si = Math.sin(a),
        [side, back] = slot(form, j, n);
      let r =
        Math.max(
          445,
          Math.min(
            (W * 0.5 + 74) / Math.max(0.01, Math.abs(co)),
            (H * 0.56 + 74) / Math.max(0.01, Math.abs(si * VIEW_Y)),
          ) / worldZoom(),
        ) + back;
      let x, y;
      for (let k = 0; k < 6; k++, r += 75) {
        x = px + co * r - si * side;
        y = py + si * r + co * side;
        if (outside(x, y) && !enemies.some((e) => len(e.x - x, e.y - y) < 88))
          break;
      }
      if (
        !outside(x, y) ||
        Math.abs(x) > WORLD.x - 55 ||
        Math.abs(y) > WORLD.y - 55 ||
        len(x - gate.x, y - gate.y) < 250 ||
        len(x - px, y - py) > directorRadius() * 0.94
      )
        break;
      points.push({ x, y, side, back, a });
    }
    if (points.length === n) break;
  }
  if (points.length !== n) return 0;
  const elite = (!director.starter || run.elapsed >= 30) &&
    (form === 3 || (director.wave > 3 && rand() < 0.25));
  for (const [i, p] of points.entries()) {
    const e = enemy(p.x, p.y);
    Object.assign(e, {
      squad: group,
      side: p.side,
      back: p.back,
      lane: p.a,
      wait: 1.1 + 0.23 * i,
    });
    if (i === 0 && elite)
      Object.assign(e, {
        elite: true,
        hp: zone().elite.hp,
        max: zone().elite.hp,
        s: 83,
      });
    enemies.push(e);
  }
  director.wave++;
  director.forms.add(form);
  return n;
}
function directorRadius() {
  return Math.max(1780, radarReach() * 1.13);
}
function patrolTarget(time, phase) {
  if(story)return 26;
  if(run.training&&time<60)return time<10?2:time<20?7:Math.round(8+6*(time-20)/40);
  const base = [11, 16, 23, 31, 38][phase] +
    (profile.sector ? 1 : 0) +
    (profile.hull[kind] >= 10 && phase > 0 ? 1 : 0);
  if (!director.starter || time >= 180) return base;
  const factor = time < 60 ? .85 : .9 + .1 * Math.max(0, (time - 120) / 60);
  return Math.round(base * factor);
}
function patrol(dt) {
  const d = director,
    time = run.elapsed;
  const phase =
    time < 30 ? 0 : time < 60 ? 1 : time < 120 ? 2 : time < 180 ? 3 : 4;
  const target = patrolTarget(time, phase);
  d.shots = Math.min(
    4,
    d.shots +
      dt *
        ([2.6, 3.4, 4.4, 5.2, 6][phase] + profile.sector) *
        (boss?.aggro && boss.hp > 0 ? 0.65 : 1),
  );
  d.credit = Math.min(
    zone().budget || (profile.sector ? 185 : 94),
    d.credit + dt * (zone().income || (profile.sector ? 21 : 10.5)),
  );
  if (d.next > t) return;
  const local = enemies.filter(regular);
  // A column trailing far behind should not block an encounter up ahead.
  const radius = Math.max(830, radarReach() * 0.68);
  const near = local.filter((e) => distanceTo(e) < radius);
  const gap = Math.min(
    target + 4 - local.length,
    target - near.length - Math.ceil((local.length - near.length) * 0.6),
  );

  if (gap < 2) {
    d.next = t + 0.3;
    return;
  }
  const region =
    (Math.floor((px + WORLD.x) / 1600) +
      Math.floor((py + WORLD.y) / 1200) * 2 +
      profile.sector) %
    5;
  let form = (d.wave + region) % 5;
  if (profile.sector===2 && d.wave%2===0) form=3;
  if (profile.sector===3 && d.wave%2===0) form=4;
  if (d.starter) {
    // V and line first, then flanking pairs, escorts and finally the ring.
    if (time < 15 || (form === 3 && time < 30) || (form === 2 && time < 45))
      form %= 2;
  }
  const moving = len(vx, vy) > 70;
  const front = run.training&&time<20?-1.57:moving ? Math.atan2(vy, vx) : t * 0.63;
  const count = deploy(
    form,
    Math.min(gap, form === 2 ? 6 : form === 4 ? 4 : 5),
    run.training&&time<20?front:front + ((d.wave % 3) - 1) * 1.15,
  );
  if (!count) deploy(1, Math.min(3, gap), front);
  d.next = t + (run.training&&time<30?1.05:story?.57:moving ? 1.65 : 2.15) - phase * 0.17;
}
// Move as a unit, dissolve at weapons range, regroup on a retreat. Keep a gate lane open.
function steer(e, dt, dist) {
  let dx = 0,
    dy = 0;
  const close = dist < 390,
    group = e.squad;
  if (close) group.engaged = true;
  if (
    group.engaged &&
    dist > 740 &&
    t - group.at > 6 &&
    !enemies.some((o) => o.squad === group && distanceTo(o) < 475)
  )
    group.engaged = false;
  if (!group.engaged) {
    const co = Math.cos(e.lane),
      si = Math.sin(e.lane);
    dx = co * e.back - si * e.side;
    dy = si * e.back + co * e.side;
  }
  const a = Math.atan2(py + dy - e.y, px + dx - e.x);
  const goal = 190 + (e.s % 5) * 13;
  const v =
    dist > goal
      ? (dist > 415 ? 147 : 96) + (e.elite ? 17 : 0)
      : dist < 150
        ? -84
        : 0;
  const side = close
    ? Math.sin(group.phase + e.lane) * (profile.sector ? 92 : 48)
    : 0;
  let u = Math.cos(a) * v - Math.sin(a) * side,
    w = Math.sin(a) * v + Math.cos(a) * side;
  for (const o of enemies) {
    if (o === e || o.hp <= 0) continue;
    const x = e.x - o.x,
      y = e.y - o.y,
      r = (o.s + e.s) * 0.59;
    if (Math.abs(x) > r || Math.abs(y) > r) continue;
    const l = Math.max(0.1, len(x, y)),
      f = (Math.max(0, r - l) * 2.8) / l;
    u += x * f;
    w += y * f;
  }
  const gx = e.x - gate.x,
    gy = e.y - gate.y,
    dr = Math.max(1, len(gx, gy));
  if (dr < 248) {
    u += (gx * (258 - dr) * 2) / dr;
    w += (gy * (258 - dr) * 2) / dr;
  }
  e.x = clamp(e.x + u * dt, -WORLD.x, WORLD.x);
  e.y = clamp(e.y + w * dt, -WORLD.y, WORLD.y);
}
function chaseSpeed(d) {
  const cruise = bossSpeed(run.elapsed);
  if (!run.hunted) return cruise;
  return (
    cruise +
    (Math.max(390, ships[kind].speed * 1.45) - cruise) *
      clamp((d - 400) / 820, 0, 1)
  );
}
function volatileDeath(e, depth) {
  if (e.boss || e.mini || e.raider || e.battery || depth >= 3 || rand() >= 0.18)
    return;
  const d = director;
  d.depth = Math.max(d.depth, depth + 1);
  d.chained++;
  d.impulses.push({ x: e.x, y: e.y, at: t });
  if (d.impulses.length > 12) d.impulses.shift();
  const hit = zone().normal.hp * 0.13;
  for (const o of enemies) {
    if (o.hp <= 0 || len(e.x - o.x, e.y - o.y) > 168) continue;
    const capped = o.boss || o.mini;
    if (capped && t - (o.shockAt ?? -10) < 0.75) continue;
    if (capped) o.shockAt = t;
    damage(o, capped ? Math.min(hit, o.max * 0.002) : hit, depth + 1);
  }
}
// Supply is metered by flight time. Full-value caches, with priority for elites.
// Mission pay and all boss drops are outside this budget.
function hasCache(e) {
  if (e.boss || e.mini || e.raider) return true;
  const amount = e.elite ? zone().elite.coins : zone().normal.coins;
  if (director.credit < (e.elite ? 0 : amount)) return false;
  director.credit -= amount;
  return true;
}
function gateStep(dt) {
  gate.lock = Math.max(0, gate.lock - dt);
  const dist = distanceTo(gate);
  if (dist < gate.r && gate.lock <= 0) {
    warp = { age: 0, zoom: worldZoom() };
    stopInput();
    $("combatHud").hidden = $("joy").hidden = true;
    $("flightDeck").hidden = true;
    playSfx("warp");
    return;
  }
  if (dist < 660 && gate.pulse <= t) {
    const near = 1 - dist / 660;
    gate.pulse = t + 1.12 - near * 0.72;
    layer(
      95 + near * 110,
      gate.lock ? 75 : 265 + near * 150,
      0.48,
      0.02 + near * 0.037,
      "sine",
    );
  }
  if (run.hunted && boss.hp > 0 && director.nextBass <= t) {
    const near = clamp(1 - distanceTo(boss) / 2500, 0, 1);
    director.nextBass = t + 1.5 - 0.85 * near;
    layer(55, 42, 0.47, 0.04 + 0.048 * near, "sine");
    layer(82, 65, 0.28, 0.019 + 0.016 * near, "triangle");
  }
}
