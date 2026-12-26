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
    $("wreckNote").textContent = "No revive · Keep half gold (rounded down) and all collected cores";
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
function recoveryHint() {
  const next = Rules.unlocks.find(u => !profile.owned[u.ship]);
  if (next && permits(next.ship).ready)
    return "FLEET · " + ships[next.ship].name.split(" ")[0] + " AVAILABLE";
  for (let i = -1; i < profile.slots[kind].length; i++) {
    const q = offer(i);
    if (q && profile.coins >= q.gold && profile.cores >= q.cores)
      return "UPGRADE AVAILABLE · " + (i < 0 ? "HULL" : weaponShort[currentTrack(i).type]) + " → L" + q.target;
  }
  return next ? "FLEET · VIEW " + ships[next.ship].name.split(" ")[0] + " GOALS" : "";
}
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
  $("resultLoot").textContent = receipt.dead
    ? (doubled ? "2× BANKED" : "50% GOLD KEPT") + " · " + receipt.lost + " GOLD LOST · ALL CORES KEPT"
    : doubled ? "DOUBLE REWARD BANKED" : "ALL CARGO RECOVERED";
  $("resultPanel").classList.toggle("victory",run.bossKilled);
  $("routeReward").hidden = !run.newRoute;
  $("routeReward").textContent = victoryText()+(storageOK?"":" · SESSION ONLY");
  $("adHint").textContent = storageOK
    ? nextGoal()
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
function nextGoal(){
 const next=Rules.unlocks.find(u=>!profile.owned[u.ship]);
 const q=offer(-1);
 const hull=q?"Hull L"+q.target+" · "+q.gold+" G / "+q.cores+" C":"Hull MAX";
 if(!next)return hull+"　/　FLEET COMPLETE";
 const {gun,hull:h,cleared}=permits(next.ship);
 const done=[gun>=next.gun,h>=next.hull,cleared,profile.coins>=next.gold,profile.cores>=next.cores].filter(Boolean).length;
 return hull+"　 /　 "+ships[next.ship].name.split(" ")[0]+" "+done+"/5 · "+(cleared?"Clearance ✓":"Hunt "+zone(next.sector||0).mini[next.boss-1].name+" & extract");
}
$("improve").onclick=()=>{
 if(!receipt||pendingAd)return;
 $("returnPort").click();
 if(offer(-1))upgradeHull();else setPortPage("equip");
};
