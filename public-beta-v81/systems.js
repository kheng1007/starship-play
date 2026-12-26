// Only the simulation clock advances the drive. A spent tank requires a fresh press.
const DRIVE = { capacity: 4, recharge: 0.4, lock: 3, restart: 1 };
let energy = DRIVE.capacity,
  lock = 0,
  exhausted = false,
  thrust = 0;
function startBoost(id) {
  if (
    !ready ||
    panel ||
    paused ||
    document.hidden ||
    H > W ||
    boost ||
    exhausted ||
    energy <= 0
  )
    return;
  boostId = id;
  boost = true;
  playSfx("drive");
}
function stopBoost() {
  boost = false;
  boostId = null;
}
function updateDrive(dt) {
  thrust += (Number(boost) - thrust) * (1 - Math.exp(-dt * 9));
  if (boost) {
    energy = Math.max(0, energy - dt);
    if (energy < 1e-7) {
      energy = 0;
      stopBoost();
      lock = DRIVE.lock;
      exhausted = true;
      playSfx("fault");
    }
  } else {
    const reserved = Math.min(lock, dt);
    lock -= reserved;
    if (lock < 1e-7) lock = 0;
    energy = Math.min(
      DRIVE.capacity,
      energy + (dt - reserved) * DRIVE.recharge,
    );
    if (exhausted && energy >= DRIVE.restart - 1e-7) {
      energy = Math.max(energy, DRIVE.restart);
      exhausted = false;
      playSfx("charge");
    }
  }
}
function driveHUD() {
  readout(
    "boosttext",
    lock
      ? "LOCK  " + lock.toFixed(1) + "s"
      : (exhausted ? "REFILL " : boost ? "BURN " : "BOOST ") +
          energy.toFixed(1) +
          "s",
  );
  readout(
    "driveHint",
    lock
      ? "EMPTY"
      : exhausted
        ? "READY AT 1s"
        : boost
          ? "RELEASE TO REFILL"
          : "HOLD TO BOOST",
  );
  $("boostbar").style.width = (100 * energy) / DRIVE.capacity + "%";
  $("boostbar").parentElement.parentElement.dataset.mode = exhausted
    ? "empty"
    : boost
      ? "burn"
      : "idle";
}
function currency(type, n) {
  const name = type === "gold" ? "Gold" : "Star Core";
  return (
    '<span class="cash icon-' +
    type +
    '"><img src="art/' +
    type +
    '.svg" alt="' +
    name +
    '">' +
    (typeof n === "number" ? n.toLocaleString("en-US") : n) +
    "</span>"
  );
}
function price(g, c) {
  return currency("gold", g) + " " + currency("core", c);
}
function permits(k) {
  const u = SHIP_UNLOCK[k];
  const from = u.previous;
  const hull = profile.hull[from],
    gun = Math.max(
      ...profile.slots[from]
        .filter((s) => s.type === (u.primary || "gun"))
        .map((s) => s.lv),
    );
  const cleared = profile.clearances.includes(k);
  const ready =
    profile.owned[from] &&
    hull >= u.hull &&
    gun >= u.gun &&
    cleared &&
    profile.coins >= u.gold &&
    profile.cores >= u.cores;
  return { hull, gun, cleared, ready, u };
}
function previewShip(k) {
  const { hull, gun, cleared, ready, u } = permits(k);
  const dlg = $("permit"),
    initial = ships[u.previous].name.split(" ")[0];
  function entry(done, title, value) {
    return (
      '<div class="goal ' +
      (done ? "done" : "") +
      '"><span>' + (done ? "✓  " : "○  ") +
      title +
      "</span><b>" +
      value +
      "</b></div>"
    );
  }
  $("permitName").textContent = ships[k].name;
  $("permitPic").src = icon(previewHull(k, 0));
  $("requirements").innerHTML =
    '<div class="kicker">' + (profile.owned[u.previous] ? "FLY " : "FIRST UNLOCK ") +
    initial + " · SECTOR 0" + ((u.sector || 0) + 1) +
    "</div>" +
    entry(
      hull >= u.hull,
      "Hull level",
      Math.min(u.hull, hull) + " / " + u.hull,
    ) +
    entry(
      gun >= u.gun,
      u.primary ? "One laser" : "One main gun",
      Math.min(u.gun, gun) + " / " + u.gun,
    ) +
    entry(
      cleared,
      "Defeat " + zone(u.sector || 0).mini[u.boss - 1].name + " & extract",
      cleared ? "DONE" : "OPEN",
    ) +
    entry(profile.coins >= u.gold, "Gold",
      currency("gold", u.gold) + (profile.coins<u.gold?" · Need "+(u.gold-profile.coins):"")) +
    entry(profile.cores >= u.cores, "Star Cores",
      currency("core", u.cores) + (profile.cores<u.cores?" · Need "+(u.cores-profile.cores):""));
  $("acquire").disabled = !ready;
  $("acquire").textContent = ready ? "PURCHASE" : "LOCKED";
  $("acquire").onclick = () => {
    if (!profile.owned[k] && choose(k)) dlg.close();
  };
  dlg.showModal();
}
function fleetTap(k) {
  if (profile.owned[k]) choose(k);
  else if (docked()) previewShip(k);
}
function evolutionPreview() {
  $("series").innerHTML = [1, 10, 20]
    .map(
      (lv, i) =>
        '<section><img src="' +
        icon(previewHull(kind, i)) +
        '"><b>LV ' +
        lv +
        "  /  " +
        stage(lv) +
        "</b></section>",
    )
    .join("");
  $("seriesName").textContent = ships[kind].name;
  $("doctrine").textContent = ships[kind].doctrine;
  $("forms").showModal();
}
