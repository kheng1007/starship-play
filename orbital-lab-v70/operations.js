// A single, optional contact. All deadlines belong to the sortie clock.
function planSignal(n) {
  const s = Rules.signalPlan(n);
  return { ...s, state: s.type === "none" ? "skipped" : "waiting", kills: 0 };
}
function bossBusy() {
  return enemies.some(
    (e) => (e.boss || e.mini) && e.hp > 0 && len(e.x - px, e.y - py) < 610,
  );
}
function signalSite(s) {
  for (let i = 0; i < 16; i++) {
    const a = s.angle + i * 2.39996,
      r = s.type === "raid" ? 585 : 590;
    const x = px + r * Math.cos(a),
      y = py + r * Math.sin(a);
    if (
      Math.abs(x) > WORLD.x - 210 ||
      Math.abs(y) > WORLD.y - 210 ||
      len(x, y) < 550
    )
      continue;
    if (
      enemies.some(
        (e) => (e.boss || e.mini) && e.hp > 0 && len(e.x - x, e.y - y) < 720,
      )
    )
      continue;
    return { x, y, a };
  }
}
function standDown(e) {
  return (
    extractLeft > 0 ||
    run.elapsed >= run.signal.end ||
    bossBusy() ||
    len(px, py) < 340 ||
    len(px - e.baseX, py - e.baseY) > 710
  );
}
function retireRaid() {
  enemies = enemies.filter((e) => !e.raider);
  bullets = bullets.filter((b) => !b.raider);
}
function skipSignal(s) {
  if (s.state === "active" && s.type === "raid") retireRaid();
  s.state = "skipped";
  $("signal").hidden = true;
}
function paySignal(s) {
  if (s.state !== "active") return;
  s.state = "collected";
  run.coins += s.gold;
  if (s.type === "pod")
    hp = Math.min(ships[kind].hp, hp + Math.ceil((ships[kind].hp * 14) / 100));
  pickup = { at: t, color: s.type === "pod" ? "#5cffdf" : "#ffcb72" };
  playSfx("rare");
  s.received = run.elapsed;
}
function raiderDown(e) {
  const s = run.signal;
  if (s?.type === "raid" && s.state === "active" && ++s.kills === 3)
    paySignal(s);
}
function updateOperations() {
  updateWrecks();
  const s = run.signal,
    now = run.elapsed;
  if (
    !s ||
    s.state === "skipped" ||
    s.state === "collected" ||
    now < s.at ||
    hp <= 0
  )
    return;
  const blocked = extractLeft > 0 || bossBusy() || now >= 140;
  if (s.state === "waiting") {
    if (now > 86) return skipSignal(s);
    if (blocked || t < toastUntil || (arrival && t - arrival.at < 2)) return;
    const pos = signalSite(s);
    if (!pos) return;
    Object.assign(s, pos, {
      state: "warning",
      open: now + (s.type === "raid" ? 3 : 0),
      end: now + 45,
    });
    playSfx(s.type === "raid" ? "alarm" : "contact");
  }
  if (blocked || now >= s.end || (s.state === "warning" && now > 90))
    return skipSignal(s);
  if (s.state === "warning" && now >= s.open) {
    if (
      enemies.some(
        (e) =>
          (e.mini || e.boss) && e.hp > 0 && len(e.x - s.x, e.y - s.y) < 590,
      )
    )
      return skipSignal(s);
    if (s.type === "raid") {
      if (len(px - s.x, py - s.y) < 290) {
        // Never warp in on top of a pilot who crossed the warning marker.
        const pos = signalSite(s);
        if (!pos) return skipSignal(s);
        Object.assign(s, pos);
      }
      if (len(px - s.x, py - s.y) > 710) return skipSignal(s);
      for (let j = -1; j <= 1; j++) {
        const x =
            s.x - Math.sin(s.a) * j * 95 + Math.cos(s.a) * Math.abs(j) * 64,
          y = s.y + Math.cos(s.a) * j * 95 + Math.sin(s.a) * Math.abs(j) * 64;
        const e = enemy(x, y);
        enemies.push({
          ...e,
          elite: true,
          raider: true,
          baseX: s.x,
          baseY: s.y,
          wait: 1.75 + 0.28 * j,
          hp: zone().elite.hp,
          max: zone().elite.hp,
          s: 83,
        });
      }
    }
    s.state = "active";
  }
  if (s.state !== "active") return;
  const d = len(px - s.x, py - s.y);
  if (s.type === "pod") {
    if (d < 62) paySignal(s);
  } else if (d > 710 || (len(px, py) < 340 && d < 400)) skipSignal(s);
  else if (s.kills < 3) {
    const survivors = enemies.filter((e) => e.raider && e.hp > 0);
    if (survivors.length) {
      s.tx = survivors[0].x;
      s.ty = survivors[0].y;
    }
  }
}
function signalVisible() {
  const s = run.signal;
  return (
    s && ["warning", "active"].includes(s.state) && !extractLeft && !bossBusy()
  );
}
function signalHUD() {
  const s = run.signal,
    el = $("signal");
  const paid =
    s?.state === "collected" &&
    run.elapsed - s.received < 2.8 &&
    !extractLeft &&
    !bossBusy();
  el.hidden = !paid && !signalVisible();
  if (el.hidden) return;
  el.classList.toggle("danger", s.type === "raid" && !paid);
  if (paid) {
    if (el.dataset.paid !== String(s.received)) {
      el.dataset.paid = String(s.received);
      el.innerHTML =
        (s.type === "pod" ? "REPAIRS  " : "FLEET CLEAR  ") +
        currency("gold", "+" + s.gold);
    }
    return;
  }
  delete el.dataset.paid;
  const dx = (s.tx ?? s.x) - px,
    dy = (s.ty ?? s.y) - py;
  const dir = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"][
    (8 + Math.round((Math.atan2(dy, dx) * 8) / TAU)) % 8
  ];
  const tag =
    s.type === "pod"
      ? "SUPPLY"
      : s.state === "warning"
        ? "AMBUSH " + Math.ceil(s.open - run.elapsed) + "s"
        : "ELITE " + s.kills + "/3";
  readout("signal", tag + "  ·  " + dir + " " + Math.round(len(dx, dy)) + " m");
}
function drawBeacon() {
  if (!signalVisible()) return;
  const s = run.signal,
    [x, y] = bearing({ x: s.tx ?? s.x, y: s.ty ?? s.y });
  rc.save();
  rc.translate(x, y);
  rc.rotate(Math.PI / 4);
  rc.fillStyle = s.type === "raid" ? "#ff8252" : "#4cffce";
  rc.fillRect(-4, -4, 8, 8);
  rc.fillStyle = "#052430";
  rc.fillRect(-2, -2, 4, 4);
  rc.restore();
}
function drawSignal() {
  if (!signalVisible()) return;
  const s = run.signal;
  if (s.type === "raid") {
    for (const e of enemies)
      if (e.raider) {
        c.save();
        c.translate(e.x, e.y - e.s * 0.75 - 10);
        for (let j of [-1, 1])
          poly(c, [j * 2, 3, j * 10, -4, j * 19, -4, j * 11, 3], "#ff8943");
        c.restore();
      }
    return;
  }
  if (len(s.x - camX, s.y - camY) > 800) return;
  c.save();
  c.translate(s.x, s.y);
  flare(0, 0, 74, "#00c6b2");
  c.strokeStyle = "#66ffde";
  c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.arc(0, 0, 48 + Math.sin(t * 4) * 3, i * 1.571 + t, i * 1.571 + t + 0.76);
    c.stroke();
  }
  c.scale(1, 1.2);
  c.rotate(0.23 * Math.sin(t));
  const alloy = skin(c, 0, -23, 0, 24, [
    "#fffad7",
    "#ad8143",
    "#6b3420",
    "#172135",
  ]);
  poly(
    c,
    [-25, -10, -16, -20, 15, -20, 26, -10, 26, 11, 16, 21, -16, 21, -25, 11],
    alloy,
  );
  c.fillStyle = "#152637";
  c.fillRect(-19, -13, 38, 29);
  for (let x of [-21, 15]) {
    c.fillStyle = "#768b9c";
    c.fillRect(x, -16, 6, 32);
    c.fillStyle = "#ffe7b0";
    c.fillRect(x, -16, 6, 3);
    c.fillStyle = "#4dffdf";
    c.fillRect(x, 5, 6, 4);
  }
  c.fillStyle = "#84ffdd";
  c.fillRect(-3, -9, 6, 18);
  c.fillRect(-9, -3, 18, 6);
  c.restore();
}

// Cosmetic fragments use analytic trajectories. Loot remains one authoritative object.
const wrecks = [];
function fracture(e) {
  const id = e.mini || 4;
  wrecks.push({ at: t, x: e.x, y: e.y, r: e.s, id, phase: 0 });
  if (wrecks.length > 4) wrecks.shift();
  playSfx("rupture");
}
function updateWrecks() {
  for (let w of wrecks) {
    const age = t - w.at;
    if (age > 0.24 && !w.phase) {
      w.phase = 1;
      playSfx(w.id === 4 ? "collapse" : "bossBoom");
    }
    if (w.id === 4 && age > 0.72 && w.phase === 1) {
      w.phase = 2;
      playSfx("cascade");
    }
  }
  while (wrecks.length && t - wrecks[0].at > 1.85) wrecks.shift();
}
function drawWrecks() {
  for (let w of wrecks) {
    const age = t - w.at,
      final = w.id === 4,
      q = age / (final ? 1.82 : 1.32);
    if (q >= 1 || len(w.x - camX, w.y - camY) > 850) continue;
    c.save();
    c.translate(w.x, w.y);
    const n = (quality === 2 ? 8 : 14) + (final ? 6 : 0);
    for (let j = 0; j < n; j++) {
      const a = j * 2.399 + w.id,
        speed = w.r * (0.24 + (j % 5) * 0.1) + 50;
      const travel = (1 - Math.exp(-age * 2.3)) * speed;
      c.save();
      c.rotate(a);
      c.translate(travel, 0);
      c.globalAlpha = Math.min(1, (1 - q) * 2.1);
      if (j % 4 === 1) {
        const lootPic = j % 8 === 1 ? imgs.gold : imgs.core;
        c.drawImage(
          lootPic,
          -7 * (1 - q) - travel * q,
          -7 * (1 - q),
          14 * (1 - q),
          14 * (1 - q),
        );
      } else {
        c.rotate(a + age * (5 + (j % 7)));
        c.scale(final ? 1.45 : 1, 1);
        poly(c, [-7, 0, -3, -3, 5, -1, 3, 3, -2, 4], "#524840");
        c.fillStyle = "#ffb257";
        c.fillRect(-4, -2, 8, 1.35);
      }
      c.restore();
    }
    const p = (age - 0.24) / (final ? 1.12 : 0.75);
    if (p > 0 && p < 1) {
      c.globalAlpha = 0.75 * (1 - p);
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = final ? "#79e7ff" : "#ffb65a";
      c.lineWidth = 4 - 3 * p;
      c.beginPath();
      c.ellipse(
        0,
        0,
        w.r * (0.26 + Math.sqrt(p)),
        w.r * (0.15 + 0.34 * p),
        -0.22,
        0,
        TAU,
      );
      c.stroke();
      for (let j = 0; j < (final ? 5 : 3); j++) {
        const u = p - j * 0.09;
        if (u <= 0 || u > 0.55) continue;
        const a = j * 2.399;
        sprite(
          "explosion_0" + Math.min(5, Math.floor(u * 11)),
          Math.cos(a) * w.r * 0.21,
          Math.sin(a) * w.r * 0.21,
          w.r * (0.32 + u * 0.7),
          a,
          0.85 * (1 - u / 0.55),
        );
      }
    }
    c.restore();
  }
}

function showRecords() {
  const next = Rules.unlocks.find((u) => !profile.owned[u.ship]);
  $("trophies").innerHTML = [...zone().mini.map((b) => b.name), zone().hunter]
    .map((name, i) => {
      const done = records().includes(i + 1);
      return (
        '<section class="' +
        (done ? "secured" : "") +
        '"><img src="art/' +
        (profile.sector ? "ice" + (i + 2) : "boss" + i) +
        '.webp" alt=""><b>' +
        name +
        "</b><small>" +
        (done ? "EXTRACTED" : "UNSECURED") +
        "</small></section>"
      );
    })
    .join("");
  $("hangarCount").textContent =
    "FLEET   " +
    names.filter((k) => profile.owned[k]).length +
    " / 5    ·    " +
    (profile[profile.sector ? "iceConquered" : "conquered"]
      ? "SECTOR CONQUERED"
      : zone().hunter + " AT 03:00");
  const btn = $("nextGoal");
  btn.disabled = !next;
  if (next) {
    const p = permits(next.ship);
    btn.textContent =
      "NEXT   /   " +
      ships[next.ship].name.split(" ")[0] +
      "   ·   " +
      (p.hull < next.hull
        ? "HULL " + p.hull + "/" + next.hull
        : p.gun < next.gun
          ? (next.primary ? "LASER " : "GUN ") + p.gun + "/" + next.gun
          : !p.cleared
            ? zone(next.sector || 0).mini[next.boss - 1].name + " + EXTRACT"
            : p.ready
              ? "PURCHASE"
              : "VIEW COST") +
      "   ›";
    btn.onclick = () => {
      $("records").close();
      previewShip(next.ship);
    };
  } else
    btn.textContent =
      records().length === 4
        ? "ALL RECORDS SECURED"
        : "DEFEAT EACH BOSS AND EXTRACT";
  $("records").showModal();
}
