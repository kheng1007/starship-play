// Display coordinates are fractions of the chart. A future waypoint has no
// sector data, travel action, clearance, loot or fictional progression.
const waypoints = [
  {
    x: 23,
    y: 44,
    globe: "globe0",
    vista: "reach",
    bossArt: "boss",
    log: "victories",
    win: "conquered",
  },
  {
    x: 61,
    y: 29,
    globe: "globe1",
    vista: "ice",
    bossArt: "ice",
    offset: 2,
    log: "iceVictories",
    win: "iceConquered",
    requires: () => yardOpen(),
    goals: () => [
      [profile.owned.bomber, "Own " + ships.bomber.name.split(" ")[0]],
      [
        profile.victories.includes(3),
        "Defeat " + zone(0).mini[2].name + " & extract",
      ],
    ],
  },
  { x: 88, y: 48 },
  { x: 72, y: 79 },
  { x: 42, y: 84 },
];
const glyphs = {
  back: "M19 12H5m7-7-7 7 7 7",
  lock: "M6 10h12v10H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v2",
  track: "M12 3 21 21 12 16 3 21Z",
  check: "M4 12l5 5L20 6",
  open: "M3 14 10 7l5 5 5-5M15 7h5v5",
  crown: "m3 7 5 4 4-7 4 7 5-4-2 10H5zM6 20h12",
  orbit: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M4 11C-9 24 26 13 22 8Q21 6 18 7",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
  power: "m14 2-10 12h7l-1 8L21 9h-8z",
  target: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6",
  next: "M5 12h14m-7-7 7 7-7 7",
  logs: "M5 3h14v18H5z M9 8h6m-6 4h6m-6 4h3",
};
function glyph(id) {
  return (
    '<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    glyphs[id] +
    '"/></svg>'
  );
}
function accessible(i) {
  const p = waypoints[i];
  return !!(p?.globe && sectors[i] && (!p.requires || p.requires()));
}
const serial = (i) => String(i + 1).padStart(2, "0");
function stateOf(i) {
  const p = waypoints[i];
  if (!sectors[i] || !p.globe) return ["clock", "UNAVAILABLE"];
  if (!accessible(i)) return ["lock", "LOCKED"];
  if (profile[p.win]) return ["crown", "CONQUERED"];
  return ["open", "OPEN"];
}
function dial() {
  return '<svg viewBox="-60 -60 120 120" aria-hidden="true" class="dial"><circle r="54" stroke-dasharray=".4 2.427"/><circle r="56" stroke-width="1.6" stroke-dasharray="16 71.96" transform="rotate(-8)"/><circle r="51" opacity=".5" stroke-width=".4"/><path fill="currentColor" d="M-3 -60H3L0 -56Z M-3 60H3L0 56Z"/></svg>';
}
let preview = 0;
function drawChart() {
  const layer = $("routes");
  const nodes = waypoints.map((p, i) => {
    const b = document.createElement("button"),
      s = sectors[i],
      [status, label] = stateOf(i);
    const active = i === profile.sector;
    b.className = "waypoint " + (s ? "primary" : "reserve");
    b.style.left = p.x + "%";
    b.style.top = p.y + "%";
    b.dataset.state = status;
    b.dataset.id = i;
    b.setAttribute(
      "aria-label",
      "Sector " +
        serial(i) +
        " " +
        (s?.title || "") +
        " " +
        label +
        (active ? " · Current destination" : ""),
    );
    if (active) b.setAttribute("aria-current", "location");
    b.innerHTML =
      '<span class="body">' +
      dial() +
      (s
        ? '<img draggable="false" alt="" src="art/' + p.globe + '.webp">'
        : '<span class="unknown"></span>') +
      "</span>" +
      '<span class="nodeLabel"><b>' +
      serial(i) +
      "</b>" +
      (s ? s.title : "") +
      (s
        ? '<span class="flag">' +
          (active
            ? glyph("track") +
              "CURRENT" +
              (status === "crown" ? " " + glyph(status) : "")
            : glyph(status) + label) +
          "</span>"
        : "") +
      "</span>";
    b.onclick = () => inspect(i);
    return b;
  });
  layer.replaceChildren(...nodes);
  const lines = waypoints.slice(1).map((p, j) => {
    const a = waypoints[j],
      x = (a.x + p.x) / 2,
      y = (a.y + p.y) / 2;
    const d =
      "M" +
      a.x +
      " " +
      a.y +
      " Q" +
      (x + (a.y - p.y) * 0.13) +
      " " +
      (y + (p.x - a.x) * 0.13) +
      " " +
      p.x +
      " " +
      p.y;
    return (
      '<path d="' +
      d +
      '" class="' +
      (sectors[j + 1] ? "charted" : "latent") +
      '"/>'
    );
  });
  $("lanes").innerHTML = lines.join("");
}
function inspect(i) {
  const p = waypoints[i],
    s = sectors[i],
    [status, label] = stateOf(i),
    active = profile.sector === i;
  preview = i;
  const atlas = $("atlas"),
    side = $("intel"),
    action = $("plot");
  atlas.style.setProperty("--dx", (50 - p.x) * 0.06 + "%");
  atlas.style.setProperty("--dy", (50 - p.y) * 0.065 + "%");
  for (const node of $("routes").children)
    node.setAttribute("aria-pressed", String(+node.dataset.id === i));
  action.disabled = !accessible(i);
  action.innerHTML = action.disabled
    ? glyph(status) + label
    : (active ? "RETURN TO PORT" : "SET COURSE") +
      glyph(active ? "back" : "next");
  $("sectorBanner").style.backgroundImage = s
    ? 'url("art/' + p.vista + '.webp")'
    : "none";
  $("sectorIndex").innerHTML =
    "SECTOR " +
    serial(i) +
    '<span class="state ' +
    status +
    '">' +
    glyph(status) +
    label +
    "</span>";
  $("destination").textContent = s ? s.title : "UNCHARTED";
  $("routeError").textContent = "";
  if (!s) {
    side.innerHTML =
      '<div class="futureInfo">' +
      glyph("orbit") +
      "<strong>NO FLIGHT PATH</strong><p>This sector is not yet open.</p></div>";
    return;
  }
  const list = profile[p.log],
    bosses = [...s.mini.map((m) => m.name), s.hunter];
  const loot = (type, values) =>
    currency(
      type,
      Math.min(...values).toLocaleString("en-US") +
        " – " +
        Math.max(...values).toLocaleString("en-US"),
    );
  side.innerHTML =
    '<div class="suggest"><span>' +
    glyph("power") +
    "REC. POWER <b>" +
    s.rating.toLocaleString("en-US") +
    "+</b></span><strong>" +
    s.ship +
    "</strong></div>" +
    '<div class="bossTitle">BOSS LOG <em>' +
    list.length +
    " / " +
    bosses.length +
    '</em></div><div class="targets">' +
    bosses
      .map((name, n) => {
        const done = list.includes(n + 1);
        return (
          '<div class="' +
          (done ? "secured" : "") +
          '" aria-label="' +
          name +
          (done ? " extracted" : " unsecured") +
          '"><img alt="" src="art/' +
          p.bossArt +
          (n + (p.offset || 0)) +
          '.webp"><b>' +
          name +
          "</b>" +
          (done ? glyph("check") : "") +
          "</div>"
        );
      })
      .join("") +
    '</div><div class="lootLine"><div>BOSS LOOT</div><span>' +
    loot("gold", s.bossGold) +
    loot("core", s.bounties) +
    "</span></div>" +
    (status === "lock"
      ? '<div class="requirements">' +
        p
          .goals()
          .map(
            ([ok, name]) =>
              '<div class="' +
              (ok ? "met" : "") +
              '">' +
              glyph(ok ? "check" : "lock") +
              name +
              "</div>",
          )
          .join("") +
        "</div>"
      : '<div class="hazard">' + glyph("target") + s.risk + "</div>");
}
function openAtlas() {
  if (!docked() || document.querySelector("dialog[open]")) return;
  stopInput();
  const atlas = $("atlas");
  atlas.classList.toggle(
    "simple",
    quality > 0 ||
      navigator.hardwareConcurrency <= 2 ||
      navigator.connection?.saveData === true,
  );
  drawChart();
  inspect(profile.sector);
  $("chartPilot").innerHTML =
    '<img alt="" src="' +
    $(kind + "Thumb").src +
    '"><span>' +
    ships[kind].name +
    "<b>" +
    $("powerReadout").textContent.split(" · ")[0] +
    "</b></span>";
  atlas.showModal();
  $("routes").children[preview].focus({ preventScroll: true });
}
function setupNavigation() {
  const atlas = $("atlas");
  $("goBack").innerHTML = glyph("back") + "STARPORT";
  $("goBack").onclick = () => atlas.close();
  // The port launch key is directly underneath the confirmation key.
  // Discard the second tap of a double tap, without delaying keyboard launches.
  let lastPlot;
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!$("close").contains(e.target)) lastPlot = null;
    },
    true,
  );
  $("close").addEventListener(
    "click",
    (e) => {
      if (
        lastPlot &&
        e.detail &&
        e.timeStamp - lastPlot.timeStamp < 380 &&
        Math.hypot(e.clientX - lastPlot.clientX, e.clientY - lastPlot.clientY) <
          35
      ) {
        e.stopImmediatePropagation();
        lastPlot = null;
      }
    },
    true,
  );
  $("plot").onclick = (e) => {
    if (e.detail) lastPlot = e;
    if (!accessible(preview) || !atlas.open) return;
    if (preview === profile.sector) atlas.close();
    else if (!selectSector(preview))
      $("routeError").textContent = "COULD NOT SAVE ROUTE";
  };
  atlas.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      e.key
    ];
    if (!d) return;
    e.preventDefault();
    inspect((preview + d + waypoints.length) % waypoints.length);
    $("routes").children[preview].focus({ preventScroll: true });
  });
  atlas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || atlas.classList.contains("simple")) return;
    atlas.style.setProperty("--sx", (e.clientX / W - 0.5) * -12 + "px");
    atlas.style.setProperty("--sy", (e.clientY / H - 0.5) * -8 + "px");
  });
  // A modal can replace the pointer target before its release reaches the game.
  const clear = () => stopInput();
  const watcher = new MutationObserver(clear);
  document.querySelectorAll("dialog").forEach((d) => {
    watcher.observe(d, { attributes: true, attributeFilter: ["open"] });
    d.addEventListener("close", clear);
  });
}
document.addEventListener("DOMContentLoaded", setupNavigation);
document.addEventListener(
  "keydown",
  (e) => {
    if (e.target === chart && inSortie && !paused && e.key === "Enter") {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) chart.click();
    }
    if (
      e.key === "Escape" &&
      inSortie &&
      !document.querySelector("dialog[open]") &&
      !e.repeat
    ) {
      e.preventDefault();
      setPaused(!paused);
    }
  },
  true,
);
