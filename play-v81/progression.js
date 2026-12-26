// A level identifies a single target. Success updates the level and clears its counter atomically.
function freshProfile() {
  return {
    v: 80, intro:false, cleared:[false,false,false], logs:[[],[],[]],
    sector:0,iceVictories:[],iceConquered:false,
    victories: [],
    clearances: [],
    coins: 80,
    cores: 0,
    xp: 0,
    owned: Object.fromEntries(names.map(k=>[k,k==="fighter"])),
    kind: "fighter",
    hull: Object.fromEntries(names.map(k=>[k,1])),
    pity: Object.fromEntries(names.map((k) => [k, 0])),
    slots: Object.fromEntries(
      names.map((k) => [k, FIXED[k].map((type) => ({ type, lv: 1, miss: 0 }))]),
    ),
    conquered: false, yardPass: false,
    sorties: 0,
  };
}
function validProfile(p) {
  const amount = (n) => Number.isSafeInteger(n) && n >= 0;
  const track = (lv, f) =>
    amount(lv) && lv >= 1 && lv <= 20 && amount(f) && f <= 17;
  return (
    p?.v===80 && typeof p.intro==="boolean" && Array.isArray(p.cleared)&&p.cleared.length===3&&p.cleared.every(v=>typeof v==="boolean")&&
    Array.isArray(p.logs)&&p.logs.length===3&&p.logs.every(a=>Array.isArray(a)&&a.every(id=>[1,2,3,4].includes(id)))&&
    [0,1,2,3,4].includes(p.sector)&&typeof p.iceConquered==="boolean"&&Array.isArray(p.iceVictories)&&new Set(p.iceVictories).size===p.iceVictories.length&&p.iceVictories.every(id=>[1,2,3,4].includes(id))&&
    Array.isArray(p.victories) &&
    new Set(p.victories).size === p.victories.length &&
    p.victories.every((id) => [1, 2, 3, 4].includes(id)) &&
    Array.isArray(p.clearances) &&
    p.clearances.every((k) => !!SHIP_UNLOCK[k]) &&
    names.includes(p.kind) &&
    p.owned?.fighter === true &&
    p.owned[p.kind] &&
    typeof p.conquered === "boolean" &&
    (p.yardPass === undefined || typeof p.yardPass === "boolean") &&
    ["coins", "cores", "xp", "sorties"].every((k) => amount(p[k])) &&
    names.every(
      (k) =>
        typeof p.owned[k] === "boolean" &&
        track(p.hull?.[k], p.pity?.[k]) &&
        Array.isArray(p.slots?.[k]) &&
        p.slots[k].length === FIXED[k].length &&
        FIXED[k].every((type, i) => {
          const w = p.slots[k][i];
          return w?.type === type && track(w.lv, w.miss);
        }),
    )
  );
}
function importV4(p) {
  const n = freshProfile();
  for (const k of ["coins", "xp", "kind", "sorties", "conquered"])
    n[k] = p[k];
  n.cores = p.crystals;
  Object.assign(n.owned,p.owned);for(let k of names.slice(0,3)){
    n.hull[k] = p.hull[k] + 1;
    n.cores += p.plans[k].orange * 3 + p.plans[k].red * 8;
    for (let [i, it] of p.slots[k].entries()) {
      // Round up to retain or improve the old per-shot multiplier.
      n.slots[k][i].lv = Math.min(20, it.lv + [0, 2, 3, 5, 6, 8][it.q]);
      if (it.q >= 4) n.cores += it.q === 4 ? 3 : 8;
    }
  }
  return n;
}
// Keep v70 profiles. Read earlier slots only when this slot is missing or invalid.
// Includes the exact demo suffix. Never mirror writes or resets into the old game.
function previousKey(key, version = "72") {return key.replace(/73(?=\.|$)/,version)}
function priorSetting(key) {return localStorage.getItem(audioKey(key))??localStorage.getItem(audioKey(key).replace(/^rc81/,"war8"))??localStorage.getItem(key) ?? localStorage.getItem(previousKey(key)) ?? localStorage.getItem(previousKey(key,"71")) ?? localStorage.getItem(previousKey(key,"70"))}
function readProfile() {
  try {
    // The RC may read its matching release profile, never write to it.
    const release = SAVE_KEY.replace(/^rc81\./, "");
    const sameVersion = [SAVE_KEY, BACKUP,"war8."+release,"war8."+release+".backup","rc74."+release,"rc74."+release+".backup", release, release + ".backup"];
    const older = ["72", "71", "70"].flatMap(v => {
      const k = previousKey(release, v);
      return [k, k + ".backup"];
    });
    for (let key of [...sameVersion, ...older, ...(sandboxAds ? [] : LEGACY_KEYS)]) {
      let raw = localStorage.getItem(key);
      if (!raw || (demoLevel&&!key.startsWith("rc81."))) continue;
      try {
        let obj = JSON.parse(raw);
        if (LEGACY_KEYS.includes(key)) {
          if (key.startsWith("starship.evolution.v671")) {
            if (obj.v !== 671) continue;
            obj = { ...obj, v: 70 };
            loadNotice = "V6.7.1 SAVE IMPORTED";
          } else if (key.startsWith("starship.evolution.v67")) {
            if (obj.v !== 67 || !Array.isArray(obj.clearances)) continue;
            // Earlier builds only attest successful extraction for ship clearances.
            obj = {
              ...obj,
              v: 70,
              sector:0,iceVictories:[],iceConquered:false,
    victories: Rules.unlocks
                .filter((u) => obj.clearances.includes(u.ship))
                .map((u) => u.boss),
            };
            loadNotice = "V6.7 SAVE IMPORTED";
          } else if (key.startsWith("starship.evolution.v66")) {
            if (obj.v !== 66) continue;
            obj = { ...obj, v: 70, victories: [], clearances: [] };
            loadNotice = "V6.6 SAVE IMPORTED";
          } else {
            if (!validV4(obj)) continue;
            obj = importV4(obj);
            loadNotice = "V6.5 SAVE IMPORTED";
          }
        }
        if(obj.v===70 && !Object.hasOwn(obj.owned,"lance")){
          const f=freshProfile()
          for(const key of ["owned","slots","pity","hull"]) for(const k of names.slice(3))obj[key][k]=f[key][k]
          Object.assign(obj,{sector:0,iceConquered:false,iceVictories:[]})
        }
        if(obj.v===70){
          const f=freshProfile();
          for(const field of ["owned","slots","pity","hull"]) for(const k of names.slice(5))obj[field][k]=f[field][k];
          Object.assign(obj,{v:80,veteran:true,intro:true,logs:f.logs,cleared:f.cleared});
        }
        if (validProfile(obj)) {
          // Grandfather an existing route only during import, never on a new purchase.
          if(!sameVersion.includes(key))
            obj.yardPass = !!(obj.yardPass || obj.sector || obj.iceConquered || obj.iceVictories.length ||
              (!/72(?:\.|$)/.test(key) && obj.owned.bomber && obj.victories.includes(3)));
          return obj;
        }
      } catch {}
    }
  } catch {
    storageOK = false;
  }
  const fresh = freshProfile();
  if (demoLevel) {
    fresh.intro=true;fresh.coins = 300000;
    fresh.cores = 190;
    fresh.xp = 5000;
    for (let k of names) {
      fresh.owned[k] = true;
      fresh.hull[k] = demoLevel;
      for (let slot of fresh.slots[k]) slot.lv = demoLevel;
    }
  }
  return fresh;
}
function currentTrack(index) {
  return index === -1
    ? { type: "hull", lv: profile.hull[kind], miss: profile.pity[kind] }
    : profile.slots[kind][index];
}
function offer(i) {
  const track = currentTrack(i);
  return track && Rules.quote(tierIndex[kind], i === -1, track.lv, track.miss);
}
const stage = (lv) => ["BASE", "EVOLVED", "FINAL"][Rules.visual(lv)];
function writeUpgrade(i, boost, random = Math.random) {
  if (!docked() || !Number.isInteger(i) || pendingAd) return false;
  const q = offer(i);
  if (!q || profile.coins < q.gold || profile.cores < q.cores) return false;
  const old = structuredClone(profile);
  const won = random() * 100 < (boost ? q.boost : q.normal);
  profile.coins -= q.gold;
  profile.cores -= q.cores;
  if (i === -1) {
    if (won) profile.hull[kind]++;
    profile.pity[kind] = won ? 0 : profile.pity[kind] + 1;
  } else {
    let item = profile.slots[kind][i];
    if (won) item.lv++;
    item.miss = won ? 0 : item.miss + 1;
  }
  if (!saveProfile()) {
    profile = old;
    portMessage("SAVE UNAVAILABLE · NO CHARGE");
    return false;
  }
  refreshHangar();
  if(!won)playSfx("fault");
  else if(![10,20].includes(currentTrack(i).lv))playSfx(i===-1?"forge":"install");
  const surface = document.querySelector(".heroShip");
  surface.classList.remove("forged", "fault");
  void surface.offsetWidth;
  surface.classList.add(won ? "forged" : "fault");
  const next = currentTrack(i);
  portMessage(
    won
      ? stage(next.lv) + "  /  " + next.type.toUpperCase() + "  LV " + next.lv
      : "HELD AT LV " + next.lv + " · NEXT " + offer(i).normal + "%",
  );
  if (won && [10, 20].includes(next.lv)) {
    playSfx("evolve");
    const ribbon = $(i === -1 ? "forgeStatus" : "sortieReport");
    ribbon.animate(
      [
        { opacity: 0, transform: "translateY(6px)" },
        {
          opacity: 1,
          transform: "none",
          backgroundColor: "#805d29",
          boxShadow: "0 0 18px #ffb34273",
          offset: 0.24,
        },
        { backgroundColor: "#12303b", boxShadow: "0 0 8px #79eaff22" },
      ],
      1250,
    );
  }
  return true;
}
let upgrading = false, nextPress = 0;
async function attempt(i, boost = false) {
  if (upgrading || !docked() || performance.now() < nextPress) return;
  const k = kind, q = offer(i), miss = currentTrack(i)?.miss;
  if (!q || profile.coins < q.gold || profile.cores < q.cores) return;
  const hull = i === -1, root = $(hull ? "hullOffer" : "itemDetail");
  const scroll = [];
  for (let el = root; el; el = el.parentElement)
    scroll.push([el, el.scrollLeft, el.scrollTop]);
  upgrading = true;
  try {
    const completed = !boost || await requestReward("reinforce");
    if (!docked() || k !== kind || offer(i)?.target !== q.target ||
        currentTrack(i).miss !== miss || (hull ? !$("forge").open :
          portPage !== "equip" || selectedSlot !== i)) return;
    if (!completed) portMessage("NO COMPLETION · NO CHARGE");
    else writeUpgrade(i, boost);
    // Successful writes refresh equipment and the wallet through refreshHangar.
    if (hull) {
      upgradeInfo(i, root);
      $("forgeStatus").textContent = $("sortieReport").textContent;
    } else if (!completed) renderEquipment();
    const focus = root.querySelector(boost ? ".boostOdds:not([hidden]):enabled" : ".commit:enabled")
      || root.querySelector(".commit:enabled") || (hull ? $("forge").querySelector(":scope > button") : $("weaponSlots").children[i]);
    focus?.focus({preventScroll:true});
    for (const [el,x,y] of scroll) {
      el.scrollLeft = x;
      el.scrollTop = y;
    }
  } finally {
    nextPress = performance.now() + 360;
    upgrading = false;
  }
}
function upgradeInfo(i, root) {
  const track = currentTrack(i),
    q = offer(i),
    h = i === -1;
  function value(it) {
    if (h) return Math.round(BASE_STATS[kind].hp * Rules.grow(it.lv)) + " HP";
    const d = itemDef(it);
    return it.type === "shield" ? d.capacity + " SHIELD" : d.dmg + " DMG";
  }
  let label = h ? "HULL" : weaponDefs[track.type].label;
  root.innerHTML =
    "<header><b>" +
    label +
    " · L" +
    track.lv +
    "</b><span>" +
    stage(track.lv) +
    "</span></header>";
  if (h) root.innerHTML += '<div class="balance">AVAILABLE ' + price(profile.coins,profile.cores) + '</div>';
  if (!q) {
    root.innerHTML += "<p>" + value(track) + " · MAX LEVEL</p>";
    return;
  }
  const gain = Math.round(100*(parseFloat(value({...track,lv:q.target}))/parseFloat(value(track))-1));
  const affordable = profile.coins >= q.gold && profile.cores >= q.cores;
  root.innerHTML +=
    '<div class="compare">' +
    value(track) +
    ' <span class="rise">→ ' +
    value({ ...track, lv: q.target }) +
    '</span><span class="grade">' +
    "+" + gain + "%</span>" +
    "</div>" +
    (h ? '<div class="armorLine">ARMOR ' + armor(track.lv) + '% → ' + armor(q.target) + '%</div>' : '') +
    '<div class="readiness" aria-hidden="true" style="--level:'+track.lv*5+'%"></div>' +
    '<div class="bill"><strong>COST</strong>' +
    price(q.gold, q.cores) +
    "</div>" +
    '<div class="odds"><span>SUCCESS</span><i style="--chance:'+q.normal+'%"></i><b>'+q.normal+'%</b></div>' +
    "<small>" +
    (q.normal === 100
      ? q.cores>profile.cores ? "Star Cores drop from bosses · Tap radar to track" :
        q.target===10 ? "Guaranteed · Unlock evolved form" : "Guaranteed · Next form at L"+(track.lv<10?10:20)
      : track.miss+" misses · +5 pp per miss. Cost spent, level kept.") +
    "</small>" +
    '<div class="choices"><button class="commit">UPGRADE · L' +
    q.target +
    '</button><button class="boostOdds"></button></div>';
  const [normal, ad] = root.querySelectorAll("button");
  normal.disabled = ad.disabled = !affordable;
  if (!affordable) {
    const missing = (q.gold > profile.coins ? currency("gold", q.gold-profile.coins) : "") +
      (q.cores > profile.cores ? currency("core", q.cores-profile.cores) : "");
    normal.innerHTML = "NEED " + missing;
  }
  normal.onclick = () => normal.isConnected && attempt(i);
  ad.hidden = !affordable || !canOffer() || q.normal === 100;
  ad.textContent =
    (sandboxAds ? "TEST" : "WATCH AD") + " · " + q.boost + "% ONCE";
  ad.onclick = () => ad.isConnected && attempt(i, true);
}
function upgradeHull() {
  if (!docked()) return;
  $("forgeStatus").textContent = "";
  upgradeInfo(-1, $("hullOffer"));
  $("forge").showModal();
}
function renderEquipment() {
  const arr = profile.slots[kind],
    slots = $("weaponSlots");
  selectedSlot = clamp(selectedSlot, 0, arr.length - 1);
  slots.style.setProperty("--slots", arr.length);
  slots.replaceChildren(
    ...arr.map((it, i) =>
      weaponTile(
        it,
        () => {
          selectedSlot = i;
          renderEquipment();
        },
        i === selectedSlot,
      ),
    ),
  );
  upgradeInfo(selectedSlot, $("itemDetail"));
  showBlueprint(kind);
}
