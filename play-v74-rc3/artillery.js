// Standoff is relative to the equipped weapon envelope. Every battery has
// a finite pass: approach, expose a locked lane, fire, cross into reach, exit.
function envelope() {
  const reach = Math.max(...loadout[kind].map((_, i) => slotDef(i).range));
  return { reach, range: Math.min(790, Math.ceil(reach * 1.32)) };
}
function dispatchBattery() {
  if (
    run.elapsed < run.batteryAt ||
    warp ||
    enemies.some(
      (e) =>
        e.hp > 0 &&
        (e.mini || e.boss) &&
        e.aggro &&
        len(px - e.x, py - e.y) < 455,
    ) ||
    (run.elapsed >= 146 && run.elapsed < 185)
  )
    return;
  const ice = profile.sector === 1;
  if (enemies.filter((e) => e.battery).length >= (ice ? 2 : 1)) return;
  const { range, reach } = envelope();
  const arc = rand() * TAU;
  for (let i = 0; i < 16; i++) {
    const a = arc + i * 2.4,
      r = Math.max(range-5,Math.min((W*.5+78)/Math.max(.01,Math.abs(Math.cos(a))),(H*.56+78)/Math.max(.01,Math.abs(Math.sin(a)*VIEW_Y)))/worldZoom()),
      x = px + Math.cos(a) * r, y = py + Math.sin(a) * r;
    if(!outside(x,y)||len(x-gate.x,y-gate.y)<280)continue;
    if (Math.abs(x) > WORLD.x - 45 || Math.abs(y) > WORLD.y - 45) continue;
    const e = enemy(x, y);
    Object.assign(e, {
      battery: true,
      range,
      reach,
      born: t,
      dir: a,
      hp: ice ? 690 : 225,
      max: ice ? 690 : 225,
      s: 82,
      wait: 0.55,
      phase: "aim",
      salvos: 0,
    });
    enemies.push(e);
    run.batteryAt = run.elapsed + (ice ? 5 : 7);
    break;
  }
}
function batteryAI(e, dt, d, a) {
  const age = t - e.born;
  if (age > 13 || d > 1150) {
    e.hp = 0;
    return;
  }
  e.wait -= dt;
  if (e.phase === "aim") {
    e.a = a + Math.PI / 2;
    if (d > e.range) {
      e.x += Math.cos(a) * 140 * dt;
      e.y += Math.sin(a) * 140 * dt;
      return;
    }
    if (e.wait <= 0) {
      e.phase = "lock";
      e.heading = a;
      e.wait = profile.sector ? 1.28 : 1.62;
      playSfx("lock");
    }
  } else if (e.phase === "lock") {
    if (e.wait <= 0) {
      const speed = 440,
        power = ships[kind].hp + shieldMax[kind];
      bullets.push({
        enemy: true,
        disrupt: true,
        boss: true,
        x: e.x,
        y: e.y,
        vx: Math.cos(e.heading) * speed,
        vy: Math.sin(e.heading) * speed,
        d: Math.max(48, power * (profile.sector ? 0.34 : 0.29)),
        life: (e.range + 120) / speed,
      });
      e.phase = "pass";
      e.wait = 3.8;
      e.salvos++;
    }
  } else {
    let bearing = a;
    if (e.wait < 1.45 || e.salvos >= 2) bearing = e.dir + 0.24;
    else if (d < e.reach * 0.68) bearing += 1.55;
    e.x = clamp(e.x + Math.cos(bearing) * 164 * dt, -WORLD.x, WORLD.x);
    e.y = clamp(e.y + Math.sin(bearing) * 164 * dt, -WORLD.y, WORLD.y);
    if (e.wait <= 0 && e.salvos < 2) {
      e.phase = "aim";
      e.wait = 0.6;
    }
  }
}
function drawLanes() {
  for (const e of enemies) {
    if (!e.battery || e.phase !== "lock") continue;
    c.save();
    c.translate(e.x, e.y);
    c.rotate(e.heading);
    const l = e.range + 120;
    c.fillStyle = "#ff48351e";
    c.fillRect(0, -10, l, 20);
    c.setLineDash([12, 6]);
    c.lineDashOffset = -t * 80;
    c.lineWidth = 2;
    c.strokeStyle = e.wait < 0.4 ? "#ffdf94" : "#ff5545";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(l, 0);
    c.stroke();
    c.restore();
    // Anchor inside the viewport even when the gun is beyond camera range.
    const a = Math.atan2((e.y - py) * VIEW_Y, e.x - px);
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.translate(
      W * 0.5 + Math.cos(a) * W * 0.29,
      H * 0.56 + Math.sin(a) * H * 0.22,
    );
    c.fillStyle = "#3b0e14f2";
    c.fillRect(-52, -11, 104, 22);
    c.font = "bold 11px Arial";
    c.textAlign = "center";
    c.fillStyle = "#ffcca2";
    c.fillText("DODGE  " + e.wait.toFixed(1) + "s", 8, 4);
    c.translate(-41, 0);
    c.rotate(a);
    poly(c, [-5, -6, 7, 0, -5, 6, -2, 0], "#ffab60");
    c.restore();
  }
}
