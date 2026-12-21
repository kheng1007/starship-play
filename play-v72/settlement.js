function defeat() {
  if (
    !run.revived &&
    canOffer() &&
    (sandboxAds || portal.name !== "crazy" || profile.sorties % 3 === 0)
  ) {
    paused = true;
    stopInput();
    rewardButton("revive", "REVIVE ONCE", true);
    $("wreck").showModal();
  } else finishSortie("SHIP LOST");
}
$("wreck").oncancel = (e) => {
  e.preventDefault();
  $("bank").click();
};
$("bank").onclick = () => {
  if (pendingAd || !$("wreck").open) return;
  $("wreck").close();
  finishSortie("SHIP LOST");
};
$("revive").onclick = async () => {
  if (pendingAd || !$("wreck").open || run.revived || $("revive").hidden)
    return;
  const flight = run;
  const ok = await requestReward("revive");
  if (run !== flight || !inSortie || run.revived) return;
  if (!ok) {
    $("revive").hidden = true;
    $("wreckNote").textContent = "No completion · Continue to report";
    return;
  }
  $("wreck").close();
  run.revived = true;
  hp = ships[kind].hp;
  shield = shieldMax[kind];
  shieldDelay = 0;
  bullets = bullets.filter((b) => !b.enemy);
  paused = false;
  last = 0;
  playSfx("charge");
  say("REACTIVATED · FULL HULL");
};
let receipt = null;
function renderReceipt() {
  const { gold, cores, doubled } = receipt,
    n = doubled ? 2 : 1;
  $("resultStats").innerHTML =
    '<div class="resultGrid"><div><small>GOLD</small><b>' +
    currency("gold", "+" + gold * n) +
    "</b></div><div><small>STAR CORE</small><b>" +
    currency("core", "+" + cores * n) +
    "</b></div><div><small>PILOT XP</small><b>+" +
    run.xp +
    "</b></div></div><p>" +
    fmtTime(run.elapsed) +
    " · " +
    (kills - sortieStartKills) +
    " KILLS · MINI BOSSES " +
    run.miniKills +
    "/3</p>";
  $("resultLoot").textContent = doubled
    ? "DOUBLE REWARD BANKED"
    : receipt.dead
      ? "50% GOLD · HALF CORES ROUNDED DOWN"
      : "ALL CARGO RECOVERED";
  $("resultPanel").classList.toggle("victory",run.bossKilled);
  $("routeReward").hidden = !run.newRoute;
  $("routeReward").textContent = storageOK ? "FARADAY YARD   /   UNLOCKED" : "FARADAY YARD   /   SESSION ONLY";
  $("adHint").textContent = storageOK
    ? receipt.cleared
    : "SAVE FAILED · MEMORY ONLY";
  rewardButton(
    "double",
    "2× GOLD & CORES",
    !!(gold || cores) && !doubled && storageOK,
  );
  if (!$("double").hidden)
    $("double").innerHTML =
      (sandboxAds ? "TEST" : "WATCH AD") + " · 2× " + price(gold, cores);
}
$("double").onclick = async () => {
  const r = receipt;
  if (
    !r ||
    r.doubled ||
    pendingAd ||
    $("double").hidden ||
    $("resultPanel").hidden
  )
    return;
  if (!(await requestReward("settlement"))) {
    $("adHint").textContent = "Ad unavailable or skipped · Base reward kept";
    $("double").hidden = true;
    return;
  }
  if (r !== receipt || r.doubled || $("resultPanel").hidden) return;
  profile.coins += r.gold;
  profile.cores += r.cores;
  if (!saveProfile()) {
    profile.coins -= r.gold;
    profile.cores -= r.cores;
    $("adHint").textContent = "Bonus not saved";
    return;
  }
  r.doubled = true;
  renderReceipt();
  playSfx("rare");
};
