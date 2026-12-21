// Faraday Yard. A sector-local roster keeps identical rank numbers out of other logs.
function zone(id = profile.sector) {
  return sectors[id];
}
function records() {
  return profile.sector ? profile.iceVictories : profile.victories;
}
function yardOpen() {
  return !!demoLevel || (profile.owned.bomber && profile.victories.includes(3));
}
function selectSector(i) {
  if (!docked() || !sectors[i] || (i === 1 && !yardOpen())) return false;
  const old = profile.sector;
  profile.sector = i;
  if (!saveProfile()) {
    profile.sector = old;
    portMessage("SAVE UNAVAILABLE");
    return false;
  }
  navIndex = 0;
  refreshHangar();
  $("atlas").close();
  return true;
}
function openAtlas() {
  if (!docked()) return;
  $("routes").replaceChildren(
    ...sectors.map((s, i) => {
      const b = document.createElement("button"),
        locked = i && !yardOpen();
      b.disabled = locked;
      b.className = i === profile.sector ? "here" : "";
      b.style.backgroundImage =
        "linear-gradient(105deg,#04131bee 14%,#06162494 84%),url(art/" +
        (i ? "ice" : "reach") +
        ".webp)";
      b.innerHTML =
        "<small>0" +
        (i + 1) +
        " &nbsp; / &nbsp; " +
        (locked
          ? "LOCKED"
          : i === profile.sector
            ? "CURRENT"
            : "SET COURSE ›") +
        "</small><strong>" +
        s.title +
        "</strong><p>" +
        s.ship +
        " &nbsp; · &nbsp; " +
        s.rating +
        "+ PWR</p><p>" +
        s.risk +
        "</p><p>Boss loot &nbsp; " +
        price(s.bossGold[0], s.bounties[0]) +
        " – " +
        price(s.bossGold[3], s.bounties[3]) +
        "</p><b>" +
        (locked
          ? (!profile.owned.bomber ? "Own RAPTOR. " : "") +
            (!profile.victories.includes(3) ? "Defeat BASTION & extract." : "")
          : s.mini.map((m) => m.name).join(" · ") + " · " + s.hunter) +
        "</b>";
      b.onclick = () => selectSector(i);
      return b;
    }),
  );
  $("atlas").showModal();
}
function sectorLabels() {
  $("sectorBtn").innerHTML =
    '<span class="kicker">SECTOR 0' +
    (profile.sector + 1) +
    " &nbsp; / &nbsp; MAPS ›</span>" +
    zone().title;
  document
    .querySelectorAll(".sectorName")
    .forEach((n) => (n.textContent = zone().title));
  $("bossBar").querySelector("span").textContent = zone().hunter;
}
function iceSalvo(e, a) {
  const rank = e.mini || 4,
    hot = e.hp < e.max * 0.52;
  if (!e.telegraph) {
    e.cycle = (e.cycle || 0) + 1;
    const odd = e.cycle % 2;
    e.aim = a;
    e.telegraph = 1;
    e.cross = [];
    e.lines = [];
    e.wait = [0, 0.65, 0.74, 0.92, 1.04][rank];
    if (rank === 1) {
      // Paired cutting rounds close across the previous position.
      const dist = Math.max(90, len(e.x - px, e.y - py));
      for (const side of [-1, 1]) {
        const off = side * 0.31 * e.s;
        e.cross.push({
          ox: -Math.sin(a) * off,
          oy: Math.cos(a) * off,
          dir: a - Math.atan2(off, dist),
        });
      }
      if (hot) e.lines = [-0.29, 0.29];
    }
    if (rank === 2) {
      e.aim = (e.cycle * Math.PI) / 10;
      for (let i = 0; i < 10; i++) e.lines.push((i * TAU) / 10);
    }
    if (rank === 3 || rank === 4) {
      const n = rank === 3 ? 1 : 2;
      for (let i = -n; i <= n; i++)
        if (i) {
          const off = i * 76;
          e.cross.push({
            ox: -Math.sin(a) * off,
            oy: Math.cos(a) * off,
            dir: a + (odd ? -0.21 : 0.15) * i,
          });
        }
      e.lines =
        rank === 3
          ? odd
            ? [0]
            : [-0.52, 0.52]
          : odd
            ? [-0.62, -0.35, 0, 0.35, 0.62]
            : [-0.48, -0.17, 0.17, 0.48];
      if (rank === 4 && hot)
        for (let i = 2; i <= 10; i++) e.lines.push((i * Math.PI) / 6);
    }
    if (rank > 2) playSfx("alarm");
    return;
  }
  const v = [0, 465, 235, 348, 406][rank];
  for (const off of e.lines) hostileRound(e, e.aim + off, v, e.damage);
  for (const { ox, oy, dir } of e.cross) {
    bullets.push({
      x: e.x + ox,
      y: e.y + oy,
      vx: Math.cos(dir) * v,
      vy: Math.sin(dir) * v,
      life: 1.65,
      d: e.damage,
      enemy: true,
      boss: true,
    });
  }
  if (rank === 4 && e.cycle % 3 === 0 && enemies.length < 13)
    for (let side of [-1, 1]) enemies.push(enemy(e.x + side * 92, e.y + 38));
  e.wait = [0, 0.87, 0.72, 1.12, 0.95][rank] * (hot ? 0.73 : 1);
  e.telegraph = 0;
}
// Layered salvage gantry with recessed bays and suspended decommissioned hull.
let cradle;
function yardScene(size, yaw) {
  if (!cradle) {
    cradle = canvasTile(800);
    const g = cradle.getContext("2d");
    g.translate(400, 400);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      for (const r of [120, 263]) {
        g.fillStyle = "#091521";
        g.fillRect(r, -360, 45, 720);
        for (let j = -350; j < 350; j += 50) {
          g.fillStyle = skin(g, r, j, r + 42, j + 3, [
            "#657789",
            "#243644",
            "#14212b",
            "#526474",
            "#0c141b",
          ]);
          g.fillRect(r, j, 42, 47);
          g.fillStyle = "#08101a";
          g.fillRect(r + 5, j + 4, 32, 25);
          g.fillStyle = j % 100 ? "#ffb061" : "#7adfff";
          g.fillRect(r + 6, j + 5, 10, 3);
        }
      }
      for (let j = -300; j <= 300; j += 75) {
        poly(
          g,
          [152, j, 265, j - 40, 266, j - 26, 152, j + 14],
          "#233a4b",
          "#647480",
        );
        g.fillStyle = "#122435";
        g.fillRect(55, j, 295, 24);
        g.fillStyle = "#546777";
        g.fillRect(55, j, 295, 4);
        g.fillStyle = "#b8602c";
        g.fillRect(78, j + 6, 31, 10);
      }
      g.restore();
    }
    g.globalAlpha = 0.65;
    g.drawImage(plating("cruiser", 2), -225, -200, 450, 450);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "#09223387";
    g.fillRect(-400, -400, 800, 800);
  }
  c.save();
  c.rotate(-0.55 + Math.sin(0.11 * t + yaw) * 0.04);
  c.scale(1, 0.72);
  c.globalAlpha = 0.7;
  c.drawImage(cradle, -size / 2, -size / 2, size, size);
  for (const side of [-1, 1]) {
    c.globalAlpha = 0.45 + 0.3 * Math.cos(t * 3);
    flare(size * 0.35 * side, -size * 0.32, 11, "#ff893d");
  }
  c.restore();
}
