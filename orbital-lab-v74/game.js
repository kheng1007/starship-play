const names = ["fighter", "bomber", "cruiser","lance","siege"];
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
    "miner",
    "plume",
  ].map((n) => [n, "art/" + n + ".webp"]),
);
assetData.war="art/war.webp";
assetData.overdrive="art/overdrive.webp";
assetData.orbit = "art/globe0.webp";
assetData.galactic = "art/galactic.webp";
assetData.space = "art/reach.webp";
for(const id of ["ice","shipyard","ice0","ice1","ice2","ice3","ice4","ice5"])assetData[id]="art/"+id+".webp";
Object.assign(assetData, {
  fleet: "art/fleet.webp",
  raptor: "art/raptor.webp",
  gold: "art/gold.svg",
  core: "art/core.svg",
});
const imgs = {};
const $ = (id) => document.getElementById(id),
  cv = $("field"),
  c = cv.getContext("2d", { alpha: false }),
  rc = $("radar").getContext("2d");
const worldCtx = c;
const TAU = Math.PI * 2,
  clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  len = Math.hypot;
const WORLD = { x: 4950, y: 3600 };
const BALANCE = {
  shipDamage: Rules.power,
  shipHull: Rules.hp,
  shipShield: Rules.shield,

  normal: Rules.normal,
  elite: Rules.elite,
  boss: { hp: Rules.bossHP[3], damage: 46, xp: 850 },
};
expandFleet();
const tierIndex = Object.fromEntries(names.map((k, i) => [k, i]));
const ships = {
 ...Object.fromEntries(heavyFleet.map(h=>[h.key,h])),
  fighter: {
    name: "AEGIS · F1",
    doctrine: "INTERCEPTOR   /   Fast turns and acceleration for close passes.",
    type: "INTERCEPTOR / LIGHT HULL",
    speed: 300,
    turn: 12,
    hp: 100,
    rate: 0.17,
    damage: 19,
    w: 105,
    range: 375,
  },
  bomber: {
    name: "RAPTOR · B1",
    doctrine: "HEAVY BOMBER   /   Long-range missiles hit clustered enemies.",
    type: "BOMBER / HEAVY HULL",
    speed: 230,
    turn: 7,
    hp: 160,
    rate: 0.55,
    damage: 35,
    w: 122,
    range: 440,
  },
  cruiser: {
    name: "VANGUARD · C1",
    doctrine: "CRUISER   /   Combined fire and fast shield recovery.",
    type: "CRUISER / HEAVY HULL",
    speed: 192,
    turn: 4.8,
    hp: 240,
    rate: 0.8,
    damage: 64,
    w: 152,
    range: 440,
  },
lance:{name:"VEGA · L4",doctrine:"LANCER   /   Twin long-range lasers, light armor.",type:"LANCER / PRECISION",speed:278,turn:9,w:127,hp:230,range:515},
siege:{name:"ATLAS · S5",doctrine:"SIEGE   /   Twin blast magazines, slow to turn.",type:"SIEGE / ARTILLERY",speed:166,turn:4,w:158,hp:480,range:455},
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
  boost = false,
  fire = 0,
  radarAt = -1,
  toastUntil = 0;
let enemies = [],
  bullets = [],
  fx = [],
  rocks = [],
  keys = {};
let seed = 718;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function enemy(x, y) {
  return {
    x,
    y,
    a: 0,
    hp: zone().normal.hp,
    max: zone().normal.hp,
    wait: 0.6 + rand() * 1.8,
    s: 55 + rand() * 12,
  };
}
function resetEnemies() {
  enemies = [];
}
function docked() {
  return panel && !inSortie && !$("hangar").hidden && !pendingAd;
}
function say(s) {
  if(run?.hunted && t-run.siren<1.35 && boss?.hp>0 && !s.includes("HUNTING"))return;
  $("toast").textContent = s;
  $("toast").style.opacity = 1;
  toastUntil = t + 2.2;
}
// Adjust only the backing store. CSS, joystick coordinates and physics stay fixed.
let frameDebt = 0,
  quality = 0;
function scaleBuffer() {
  dpr = Math.min(
    devicePixelRatio || 1,
    1.7,
    quality===2?.66:Math.max(0.82, Math.sqrt([610000, 435000][quality] / (W * H))),
  );
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
}
function resize() {
  stopInput();
  if (innerHeight > innerWidth && $("sound").open && !$("feedback")?.open) $("sound").close();
  W = Math.round(window.visualViewport?.width || innerWidth);
  H = Math.round(window.visualViewport?.height || innerHeight);
  document.documentElement.style.setProperty("--flightHeight",H+"px");
  document.documentElement.style.setProperty("--flightWidth",W+"px");
  scaleBuffer();
  viewBase = Math.max(0.65, Math.min(1.3, H / 430));
  Z=viewBase*framing;
}
function stopInput() {
  stick = null;
  keys = {};
  $("joy").style.setProperty("--x", "0px");
  $("joy").style.setProperty("--y", "0px");
  stopBoost();
}
addEventListener("resize", resize);
window.visualViewport?.addEventListener("resize",resize);
function suspendFlight(){
  stopInput();
  if(inSortie && hp>0) setPaused(true);
}
for(const event of ["blur","pagehide","orientationchange"])addEventListener(event,suspendFlight);
addEventListener("pageshow",stopInput);
document.addEventListener("visibilitychange",()=>document.hidden?suspendFlight():stopInput());
document.addEventListener("touchcancel",stopInput,true);
document.addEventListener("touchend",e=>{if(!e.touches.length && (stick||typeof boostId==="number"))stopInput()},true);
document.addEventListener("contextmenu",e=>{if(inSortie){e.preventDefault();stopInput()}});
resize();
let joy=$("joy");
function capture(target,e){
  try{target.setPointerCapture?.(e.pointerId)}catch{} // global listeners remain active
}
function releaseControl(e){
 if(stick?.id===e.pointerId){
   stick=null;joy.style.setProperty("--x","0px");joy.style.setProperty("--y","0px")
 }
 if(boostId===e.pointerId)stopBoost();
}
addEventListener("pointerup",releaseControl,true);
addEventListener("pointercancel",stopInput,true);
addEventListener("lostpointercapture",e=>{if(stick?.id===e.pointerId||boostId===e.pointerId)stopInput()},true);
function flightInput(e){
 return inSortie&&!warp&&!paused&&!panel&&W>=H&&e.button===0&&!document.hidden&&!document.querySelector("dialog[open]");
}
cv.addEventListener("pointerdown",e=>{
 if(!flightInput(e))return;
 e.preventDefault();startBoost(e.pointerId);
 if(boostId===e.pointerId)capture(cv,e)
});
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
  if(!flightInput(e))return;
  e.preventDefault();
  // A fresh steering gesture can always reclaim a missing WebView release.
  stick={id:e.pointerId,x:0,y:0};capture(joy,e);aim(e)
});
addEventListener("pointermove",e=>{
 if(!e.buttons)return releaseControl(e);
 if(stick?.id===e.pointerId)aim(e)
},true);
addEventListener("keydown", (e) => {
  if (warp || panel || paused || H > W || $("tech").open) return;
  if (e.code === "Space") e.preventDefault();
  keys[e.code] = true;
  if (e.code === "Space" && !e.repeat) startBoost("key");
});
addEventListener("keyup", (e) => {
  keys[e.code] = false;
  if (e.code === "Space" && boostId === "key") stopBoost();
});
function choose(k) {
  if (!docked() || !Object.hasOwn(ships, k)) return false;
  const before = structuredClone(profile);
  let spec = SHIP_UNLOCK[k];
  if (!profile.owned[k]) {
    if (!permits(k).ready) return false;
    profile.coins -= spec.gold;
    profile.cores -= spec.cores;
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
  if (!saveProfile()) {
    profile = before;
    refreshHangar();
    portMessage("SAVE UNAVAILABLE");
    return false;
  }
  refreshHangar();
  if(!before.owned[k])playSfx("unlock");
  return true;
}
function openHangar() {
  if (inSortie) return false;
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

$("close").onclick = launchSortie;
for(const k of names.slice(3))$(k+"Select").onclick=()=>fleetTap(k);
$("fighterSelect").onclick = () => fleetTap("fighter");
$("cruiserSelect").onclick = () => fleetTap("cruiser");
$("bomberSelect").onclick = () => fleetTap("bomber");
$("returnPort").onclick = () => {
  if (pendingAd) return;
  receipt = null;
  $("resultPanel").hidden = true;
  openHangar();
};
$("pauseBtn").onclick = () => setPaused(true);
$("resumeBtn").onclick = () => setPaused(false);
$("fleetTab").onclick = () => setPortPage("fleet");
$("equipTab").onclick = () => setPortPage("equip");
$("hullUpgrade").onclick = upgradeHull;
$("sectorBtn").onclick=openAtlas; $("sectorProgress").onclick = showRecords;
function burst(x, y, s = 1, sound) {
  playSfx(sound || (s >= 2 ? "bossBoom" : s >= 0.7 ? "boom" : "hit"));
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
function damage(e, d, depth=0) {
  if (warp || e.hp <= 0) return;
  const applied = Math.min(e.hp, d);
  e.hp -= d;if(story&&e.boss)e.hp=Math.max(e.max*.12,e.hp);
  e.hit = 0.14;
  if (e.boss || e.mini) e.aggro = true;
  let pop = damagePops.find((p) => p.target === e && p.age < 0.43);
  if (pop) {
    pop.value += applied;
    pop.x = e.x;
    pop.y = e.y - e.s*.32;
  } else {
    damagePops.push({ target: e, x: e.x, y: e.y - e.s*.32, age: 0, value: applied });
    if (damagePops.length > 28) damagePops.shift();
  }
  if (e.hp <= 0) {
    if (e.boss || e.mini) {
      killAura = { at: t, x: e.x, y: e.y, r: e.s };
      fracture(e);
    }
    kills++;
    radarAt=-1;
    const cache=!story&&hasCache(e);if(!story)
    run.xp += !cache?3:e.boss
      ? BALANCE.boss.xp
      : e.mini
        ? e.xp
        : e.elite
          ? BALANCE.elite.xp
          : BALANCE.normal.xp;
    burst(e.x, e.y, e.boss ? 2.5 : e.mini ? 1.6 : 1, e.boss ? "capital" : depth ? "chain" : e.elite ? "elite" : undefined);
    if (e.raider) raiderDown(e);
    else if(cache)spawnLoot(e);
    volatileDeath(e,depth);
    if (e.mini) {
      run.miniKills++;
      run.down.push(e.mini);
      say(e.name + " DEFEATED · " + run.miniKills + "/3 MINI BOSSES");
    }
    if (e.boss) {
      run.bossKilled = true;
      run.newRoute = !clearedSector(profile.sector);
      if(profile.sector>=2) profile.cleared[profile.sector-2]=true;else
      profile[profile.sector?"iceConquered":"conquered"]=true;
      // This is independent of cargo and extraction-only mini-boss clearances.
      const saved = saveProfile();
      say(!saved ? "ROUTE IN MEMORY · SAVE FAILED" : run.newRoute ? victoryText() : zone().hunter+" DOWN · SECTOR SECURED");
    }
  }
}
function update(dt) {
  if (paused || !inSortie) return;
  if(warp){
    warp.age+=dt;
    if(warp.age>=1.55)finishSortie("EXTRACTED");
    return;
  }
  t += dt;
  run.elapsed += dt;if(story&&storyStep())return;
  if(!story && run.elapsed>=[run.training?10:30,90][run.picks]){chooseTech();return}
  briefing();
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
      -(m > 0.001 ? { fighter: 16, bomber: 8, cruiser: 5.5,lance:12,siege:4.6 }[kind] || st.turn : 19) * dt,
    );
  vx += ((m ? (x / m) * speed : 0) - vx) * f;
  vy += ((m ? (y / m) * speed : 0) - vy) * f;
  px = clamp(px + vx * dt, -WORLD.x, WORLD.x);
  py = clamp(py + vy * dt, -WORLD.y, WORLD.y);
  trackView(dt);
  if(haulUntil && t>haulUntil){ $("haul").hidden=true; haulUntil=0; }
  updateDrive(dt);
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
  if (
    !story && !run.training && profile.sorties === 1 &&
    !run.tip &&
    run.elapsed > 5 &&
    t > toastUntil &&
    !warp
  ) {
    run.tip = true;
    say("TAP RADAR TO TRACK BOSSES");
  }
  if (!run.warned && run.elapsed >= 150 && !run.bossKilled) {
    run.warned = true;
    playSfx("alarm");
    say("WARNING · "+zone().hunter+" AWAKENING IN 30s");
  }
  if (!run.hunted && run.elapsed >= 180 && !run.bossKilled) {
    run.hunted = true;navIndex=3;run.siren=t;layer(111,43,1.06,.12,"triangle");
    playSfx("alarm");
    say(zone().hunter+" IS HUNTING YOU");
  }
  if (
    run.signal?.state === "active" &&
    (bossBusy() || run.elapsed >= run.signal.end)
  )
    skipSignal(run.signal);
  if(!story&&(!run.training||run.elapsed>60))dispatchBattery();
  updateMounts(dt, null, false);
  for (const e of enemies) {
    if (e.hp <= 0 || (e.raider && standDown(e))) continue;
    let a = Math.atan2(py - e.y, px - e.x),
      d = len(px - e.x, py - e.y);
    if(e.battery){batteryAI(e,dt,d,a);continue}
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
      if(e.boss || !boss?.aggro)navIndex=(e.mini||4)-1;
      if(!lowMotion.matches)$("huntStatus").parentNode.animate([{filter:"brightness(1.7)"},{filter:"none"}],350);
      playSfx("contact");
    }
    e.a = (e.telegraph ? e.aim : a) + Math.PI / 2;
    let speed = e.boss
        ? chaseSpeed(d)
        : e.mini
          ? e.speed
          : e.elite
            ? 100
            : 82,
      hold = e.boss ? 192 : e.mini ? e.hold : 185;
    if(e.squad)steer(e,dt,d);
    if(profile.sector&&!e.squad&&!e.boss&&(!e.mini||e.mini===1)&&d<380&&!e.telegraph){
       const side=(e.s%2<1?1:-1)*dt*(e.mini?133:86)
       e.x=clamp(e.x-side*Math.sin(a),-WORLD.x,WORLD.x)
       e.y=clamp(e.y+side*Math.cos(a),-WORLD.y,WORLD.y)
    }
    if (!e.squad && d > hold && !(profile.sector&&e.telegraph)) {
      e.x = clamp(e.x + Math.cos(a) * speed * dt, -WORLD.x, WORLD.x);
      e.y = clamp(e.y + Math.sin(a) * speed * dt, -WORLD.y, WORLD.y);
    }
    if (e.telegraph && d >= (e.boss ? 530 : 460)) {
      e.telegraph = 0;
      e.wait = 0.3;
    }
    e.wait -= dt;
    if (e.wait <= 0 && d < (e.boss ? 530 : e.mini ? 460 : 360)) {
      if(profile.sector&&(e.boss||e.mini))iceSalvo(e,a); else if (e.boss || e.mini >= 2) bossSalvo(e, a);
      else if (e.mini === 1) {
        e.wait = 0.85;
        hostileRound(e, a, 360, e.damage);
      } else {
        if(e.squad && (director.shots<1 || d<75 || len(e.x-gate.x,e.y-gate.y)<215))continue;
        if(e.squad)director.shots--;
        e.wait = e.elite ? 1.35 : 1.6 + rand() * 1.4;
        bullets.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * 245,
          vy: Math.sin(a) * 245,
          life: 1.6,
          d: e.elite ? zone().elite.damage : zone().normal.damage,
          enemy: true,
          raider: !!e.raider,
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
        if(run.training&&run.elapsed<60)b.d*=clamp((run.elapsed-10)/50,0,1);
        impactAngle = Math.atan2(b.y - py, b.x - px);
        lastImpact=t;shieldDelay = Math.max(shieldDelay,b.disrupt?8:4);
        let blocked = Math.min(shield, b.d);
        shield -= blocked;
        playSfx(blocked > 0 ? "shield" : "hit");
        const aboveQuarter = hp >= st.hp * .25;
        hp -= (b.d - blocked) * (1 - armor(profile.hull[kind]) / 100);
        if (aboveQuarter && hp > 0 && hp < st.hp * .25) playSfx("hullLow");
        if (blocked < b.d) {
          if(gate.lock<=0 && distanceTo(gate)<490)say("RIFT RESET  /  PROTECT HULL");
          gate.lock=5;
        }
        if (blocked > 0 && shield === 0) {
          rings.push({ x: px, y: py, age: 0, s: 1.1, blue: true });
          shockTime=t;playSfx("break");
          say("SHIELD BROKEN");
        }
        impactShake = Math.max(impactShake, blocked ? 1.25 : 2.2);
        b.life = 0;
        fx.push({ kind: "hit", x: b.x, y: b.y, age: 0, s: 0.4 });
      }
    } else
      for (let e of enemies) {
        if (e.hp <= 0 || len(b.x - e.x, b.y - e.y) > e.s * 0.42) continue;
        if(b.hits?.includes(e))continue;
        traceContact(e,b);
        if(b.missile)b.life = 0;
        if (b.missile) {
          burst(b.x, b.y, (0.75 * (b.radius || 93)) / 93);
          damage(e, b.d);
          for (let o of [...enemies])
            if (
              o !== e &&
              o.hp > 0 &&
              len(o.x - b.x, o.y - b.y) < (b.radius || 93)
            )
              damage(o, b.d * (kind==="siege"?.93:kind === "bomber" ? 0.85 : 0.65));
        } else {
          gunImpact(b,e);
          fx.push({ kind: "hit", x: b.x, y: b.y, age: 0, s: 0.3 });
        }
        break;
      }
  }
  bullets = bullets.filter((b) => b.life > 0).slice(-180);
  enemies = enemies.filter(
    (e) =>
      e.hp > 0 &&
      (e.boss || e.mini || e.raider || distanceTo(e) < directorRadius() || !outside(e.x,e.y,100)),
  );
  patrol(dt);
  if(!story){updateOperations();updateLoot(dt)}else hp=Math.max(hp,1);
  for (let f of fx) {
    f.age += dt;
    if (f.kind === "spark") {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  }
  fx = fx.filter((f) => f.age < (f.kind === "spark" ? 0.65 : 0.42)).slice(-160);
  if (hp <= 0) {
    defeat();
    return;
  }
  if(!story)gateStep(dt);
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
  const l =
      (active ? 34 : 15) *
      (1 + thrust * 1.7) *
      size *
      (1 + 0.075 * Math.sin(t * 52 + x)),
    w = (3.7 + thrust) * size;
  c.globalCompositeOperation = "lighter";
  c.transform(1, 0, -bank * 0.08, 1, 0, 0);
  for (let i = 0; i < 3; i++) {
    const h = l * [1, 0.73, 0.35][i],
      r = w * [1.65, 0.94, 0.67][i];
    const tint = thrust > 0.4 ? "#3effea" : kind==="lance"?"#b579ff":kind==="siege"?"#ffad56":"#46afff";
    c.fillStyle = skin(
      c,
      0,
      0,
      0,
      h,
      i === 0
        ? [tint + "77", "#2147fd66", "#030fff00"]
        : i === 1
          ? ["#f4ffff", tint, "#386dff00"]
          : ["#ffffff", "#8eddff33"],
    );
    c.beginPath();
    c.moveTo(-r, 0);
    c.bezierCurveTo(-r * 0.76, h * 0.4, -r * 0.32, h * 0.75, 0, h);
    c.bezierCurveTo(r * 0.32, h * 0.75, r * 0.76, h * 0.4, r, 0);
    c.fill();
  }
  if(thrust>.12)poly(c,[0,l*.18,w*.46,l*.35,0,l*.52,-w*.46,l*.35],"#d4ffffad");
  c.scale(1, 0.44);
  flare(0, 1, w * 3.3, "#50ccff");
  c.restore();
}
let sky,
  skyKey = "";
function skyPlate(bg, w, h) {
  const key = [w,h,dpr,profile.sector].join();
  if (key !== skyKey) {
    skyKey = key;
    sky = document.createElement("canvas");
    sky.width = Math.ceil(w * dpr);
    sky.height = Math.ceil(h * dpr);
    let g = sky.getContext("2d", { alpha: false });
    g.scale(dpr, dpr);
    g.drawImage(bg, 0, 0, w + 1, h + 1);
    const shade = g.createRadialGradient(
      w * 0.5,
      h * 0.52,
      H * 0.22,
      w * 0.5,
      h * 0.52,
      W * 0.68,
    );
    shade.addColorStop(0, "#0000");
    shade.addColorStop(1, "#02081788");
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#02071840";
    g.fillRect(0, 0, w+1, h+1);
  }
  return sky;
}
let skyCache,skyTime=-1;
function draw() {
  if(warp){drawJump();return;}
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cheap=quality===2;
  if(cheap&&skyCache&&skyCache.width===cv.width&&skyCache.height===cv.height&&t-skyTime<.135){
    c.drawImage(skyCache,0,0,W,H);
  }else{
    horizon();drawParallax();depthField(false);warSky();
    if(cheap){
      skyCache??=document.createElement("canvas");
      if(skyCache.width!==cv.width||skyCache.height!==cv.height){skyCache.width=cv.width;skyCache.height=cv.height}
      skyCache.getContext("2d").drawImage(cv,0,0);skyTime=t;
    }
  }
  const kick=lowMotion.matches?0:impactShake*(impactShake>2.3?1:.32);
  c.save();
  c.translate(
    W / 2 + Math.sin(t * 91) * kick,
    H * 0.56 + Math.cos(t * 103) * kick * 0.65,
  );
  c.rotate(-0.021 * bank);
  c.scale(worldZoom(),worldZoom()*VIEW_Y);
  c.translate(-camX, -camY);
  midfield();
  if(!story)drawWell();lastLight();
  drawImpulses();drawArc();
  for (let e of enemies) {
    if (Math.abs(e.x-camX)>W/(2*worldZoom())+e.s || Math.abs(e.y-camY)>H/(VIEW_Y*worldZoom())+e.s) continue;
    if (e.boss) {
      drawBossHalo(e);
      drawHostile(e);
      drawBossTelegraph(e);
    } else {
      if (e.mini) {
        c.save();
        c.globalCompositeOperation = "lighter";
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
      }
    }
    glint(e.strike);
    if (e.boss || (e.mini && e.aggro)) continue;
    if (e.elite) poly(c,[e.x-6,e.y-e.s*.75-8,e.x,e.y-e.s*.75-5,e.x+6,e.y-e.s*.75-8,e.x,e.y-e.s*.75-2],"#ffca7f");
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
  drawSignal();
  drawLanes();
  drawLoot();
  drawWrecks();
  nova();
  let st = ships[kind];
  const detail = detailLayer();
  renderCraft(detail);
  drawBeams(c);
  if(!cheap)drawBeams(detail, true);
  drawShield3D(st, detail);
  damageTrail(detail,st);
  if(!cheap)drawExhaustTrails();
  drawTargetMarker();
  drawShots(false);
  for (let f of fx) {
    if(cheap&&f.kind==="spark"&&f.age>.08)continue;
    if (
      Math.abs(f.x - camX) > W / (2 * Z) + 230 ||
      Math.abs(f.y - camY) > H / Z + 180
    )
      continue;
    if (f.kind === "spark") {
      if ((quality===2||fx.length>90||enemies.length>25) && (f.age>.26||f.s<1.7)) continue;
      c.globalAlpha = Math.max(0, 1 - f.age / 0.65);
      c.fillStyle = "#ffd8a0";
      c.strokeStyle = f.age<.09?"#fff4c9":f.age<.27?"#ffaf67":"#c75730";
      c.lineWidth = Math.max(0.8, f.s * 0.5);
      c.beginPath();
      c.moveTo(f.x, f.y);
      c.lineTo(f.x - f.vx * (.016+.043*f.s/3), f.y - f.vy * (.016+.043*f.s/3));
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
      c.globalCompositeOperation = "lighter";
      glow(
        f.x,
        f.y,
        85 * f.s,
        "rgba(255,125,45," + Math.max(0, 0.35 - f.age * 0.65) + ")",
      );
      c.restore();
    } else {
      c.save();
      c.globalCompositeOperation = "lighter";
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
  if(!cheap)depthField(true);
  c.restore();
  drawShots(true, detail);
  c.restore();
  drawFlightEdge();
  drawGuidance();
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
  if ($("kills").dataset.total !== run.coins + "-" + run.cores) {
    $("kills").dataset.total = run.coins + "-" + run.cores;
    $("kills").innerHTML = price(run.coins, run.cores);$("risk").textContent="AT RISK  "+Math.ceil(run.coins/2)+" G";
  }
  readout("shieldText", Math.ceil(shield) + " / " + shieldMax[kind]);
  $("shieldBar").style.width =
    clamp((shield / shieldMax[kind]) * 100, 0, 100) + "%";
  let li = levelInfo(profile.xp + (inSortie ? run.xp : 0));
  readout("pilotLevel", String(li.level).padStart(2, "0"));
  if(li.level>director.pilot)rewardTicker(0,0,li.level);
  director.pilot=li.level;
  readout("levelText", "LV " + String(li.level).padStart(2, "0"));
  readout("xpText", li.current + " / " + li.need + " XP");
  $("xpBar").style.width = (li.current / li.need) * 100 + "%";
  updateHuntHUD();
  navigation();
  signalHUD();
  driveHUD();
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
};
const shieldMax = { fighter: 65, bomber: 100, cruiser: 150 },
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
const SAVE_KEY =
    "rc81." + "starship.evolution.v73" + (sandboxAds ? ".sim" + (demoLevel || "") : ""),
  BACKUP = SAVE_KEY + ".backup",
  LEGACY_KEYS = ["v671", "v67", "v66", "v65.art", "v65", "v64"].flatMap((x) => [
    "starship.evolution." + x,
    "starship.evolution." + x + ".backup",
  ]);
const tierColors = ["#d0dde6", "#6fffee", "#ffce6c"];
const BASE_STATS = Object.fromEntries(
    Object.entries(tierIndex).map(([k, i]) => [
      k,
      { hp: BALANCE.shipHull[i], shield: BALANCE.shipShield[i] },
    ]),
  ),
  SHIP_UNLOCK = Object.fromEntries(Rules.unlocks.map((u) => [u.ship, u])),
  SHIP_DAMAGE = Object.fromEntries(
    Object.entries(tierIndex).map(([k, i]) => [k, BALANCE.shipDamage[i]]),
  ),
  FIXED = {
    ...Object.fromEntries(heavyFleet.map(h=>[h.key,h.slots])),
    fighter: ["gun", "gun", "shield"],
    bomber: ["gun", "gun", "missile", "shield"],
    cruiser: ["gun", "gun", "missile", "laser", "shield"],
    lance:["laser","laser","gun","shield"],siege:["missile","missile","gun","gun","shield"],
  };
let portPage = "fleet",
  selectedSlot = 0;
function validV4(p) {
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
  for (let k of names.slice(0,3)) {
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
let profile = readProfile(),
  run = emptyRun(),
  paused = false,
  loot = [],
  boss = null;
let story=null;
function saveProfile() {
  if(story)return true;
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
    loadNotice = sandboxAds ? "TEST PROFILE" : "LOCAL SAVE OK";
  } catch (e) {
    storageOK = false;
    loadNotice = "SAVE FAILED · PROGRESS IN MEMORY";
  }
  $("saveStatus").textContent = loadNotice;
  return storageOK;
}
function emptyRun() {
  return {
    tech:[0,0,0],picks:0,nextArc:0,arcs:[],tipAt:-1,priority:true,
    elapsed: 0,
    batteryAt: 32,
    coins: 0,
    cores: 0,
    xp: 0,
    revived: false,
    miniKills: 0,
    down: [],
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
function armor(lv) {
  return Math.min(20, (lv - 1) * 2) + Math.max(0, lv - 11);
}
function itemDef(it, k = kind) {
  const d = weaponDefs[it.type],
    tier = Rules.visual(it.lv);
  return {
    ...d,
    range: k==="lance"&&it.type==="laser"?515+tier*20:k==="siege"&&it.type==="missile"?455+tier*10:it.type === "missile" && k === "bomber" ? 485 : d.range,
    delay:k==="lance"&&it.type==="laser"?.105:k==="siege"&&it.type==="missile"?.75:
      it.type === "missile" && k === "bomber"
        ? 0.96
        : k === "cruiser" && it.type === "gun"
          ? 0.27
          : d.delay,
    tier,
    capacity: Math.round(BASE_STATS[k].shield * Rules.grow(it.lv)),
    regen: (k === "cruiser" ? 0.125 : 0.1) + 0.004 * (it.lv - 1),
    dmg: Math.round(d.dmg * SHIP_DAMAGE[k] * Rules.grow(it.lv) * 10) / 10,
    radius:
      it.type === "missile"
        ? (k==="siege"?[165,194,220]:k === "bomber" ? [132, 156, 182] : [93, 110, 130])[tier]
        : 0,
  };
}
function slotDef(i) {
  return itemDef(profile.slots[kind][i], kind);
}
function applyProfile() {
  kind = profile.kind;
  for (let k of Object.keys(ships)) {
    ships[k].hp = Math.round(BASE_STATS[k].hp * Rules.grow(profile.hull[k]));
    shieldMax[k] = itemDef(
      profile.slots[k].find((it) => it.type === "shield"),
      k,
    ).capacity;
    loadout[k] = FIXED[k].filter((id) => id !== "shield");
  }
}
let noticeTimer;
function portMessage(msg) {
  $("sortieReport")
    .getAnimations()
    .forEach((a) => a.cancel());
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => ($("sortieReport").textContent = ""), 3200);
  $("sortieReport").textContent = msg;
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
function weaponTile(it, click, active) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "weaponTile" + (active ? " active" : "");
  const accent = tierColors[Rules.visual(it.lv)];
  b.style.setProperty("--q", accent);
  b.style.setProperty("--qbg", accent + "22");
  const im = document.createElement("img");
  im.src = icon(turret(it.type, Rules.visual(it.lv)));
  im.alt = "";
  im.style.transform =
    it.type === "shield"
      ? "scale(1.18)"
      : "translateY(3px) rotate(-90deg) scale("+(it.type==="gun" ? 2.14-Rules.visual(it.lv)*.26 : 1.66)+")";
  b.append(im);
  let n = document.createElement("span");
  n.className = "tileName";
  n.textContent = weaponShort[it.type];
  let lv = document.createElement("span");
  lv.className = "tileLv";
  lv.textContent = "L" + it.lv;
  b.append(n, lv);
  b.onclick = click || null;
  return b;
}

function refreshHangar() {
  applyProfile();
  let lv = levelInfo(profile.xp).level;
  for (let k of Object.keys(ships)) {
    let b = $(k + "Select"),
      spec = SHIP_UNLOCK[k];
    b.className = "shipChoice" + (k === kind ? " selected" : "");
    const owned = profile.owned[k];
    b.classList.toggle("isLocked", !owned);
    b.setAttribute("aria-pressed",String(k===kind))
    b.querySelector(".symbol")?.remove()
    b.insertAdjacentHTML("beforeend",glyph(owned?(k===kind?"check":"next"):permits(k).ready?"open":"lock"))
    $(k + "State").innerHTML = owned
      ? k === kind
        ? "ACTIVE  ·  LV "+profile.hull[k]
        : "OWNED  ·  LV "+profile.hull[k]
      : (permits(k).ready ? "BUY " : "") + price(spec.gold, spec.cores);
    $(k + "Img").hidden = true;
  }
  $("wallet").innerHTML =
    "<span>LV " +
    String(lv).padStart(2, "0") +
    "</span>" +
    price(profile.coins, profile.cores);
  let [name, code] = ships[kind].name.split(" · ");
  $("heroName").textContent = name;
  $("shipClass").textContent = code + "  /  " + ships[kind].type.split(" /")[0];
  sectorLabels();$("sectorProgress").innerHTML = glyph("logs") +
    " LOG  " +
    records().length +
    "/4   ·   FLEET  " +
    names.filter((k) => profile.owned[k]).length +
    "/10   ›";
  $("saveStatus").textContent = loadNotice;
  let st = ships[kind],
    power = Math.round(
      st.hp * 0.4 +
        shieldMax[kind] * 0.35 +
        profile.slots[kind].reduce((sum, it) => {
          let d = itemDef(it);
          return sum + (it.type === "shield" ? 0 : (d.dmg / d.delay) * 1);
        }, 0),
    );
  $("shipReadout").innerHTML =
    "<div><small>HULL</small><b>" +
    st.hp +
    "</b></div><div><small>ARMOR</small><b>" +
    armor(profile.hull[kind]) +
    "%</b></div><div><small>SHIELD</small><b>" +
    shieldMax[kind] +
    "</b></div><div><small>SPEED</small><b>" +
    st.speed +
    "</b></div>";
  $("powerReadout").textContent =
    "POWER " + power + " · HULL L" + profile.hull[kind];
  let hu = $("hullUpgrade");
  hu.textContent = offer(-1) ? "HULL   /   L" + offer(-1).target : "MAX LEVEL";
  hu.disabled = false;
  updateModels();
  for (let page of ["fleet", "equip"]) {
    $(page + "Page").hidden = page !== portPage;
    $(page + "Tab").className = page === portPage ? "selected" : "";
  }
  if (portPage === "equip") renderEquipment();
  $("close").disabled = false;
  $("viewForms").onclick = evolutionPreview;
}

function bossSpeed(sec) {
  return Math.min(408, 166 + Math.max(0, sec - 180) * 0.765);
}
const KEPLER = [
  {
    name: "RAZOR",
    x: -635,
    y: -400,
    hp: Rules.bossHP[0],
    s: 94,
    speed: 142,
    hold: 150,
    damage: 9,

    xp: 120,
  },
  {
    name: "BARRAGE",
    x: 800,
    y: 950,
    hp: Rules.bossHP[1],
    s: 125,
    speed: 88,
    hold: 270,
    damage: 17,

    xp: 260,
  },
  {
    name: "BASTION",
    x: -1480,
    y: 820,
    hp: Rules.bossHP[2],
    s: 160,
    speed: 56,
    hold: 210,
    damage: 30,

    xp: 500,
  },
];
const sectors=[
 {title:"KEPLER REACH",hunter:"IRONWING",mini:KEPLER,normal:BALANCE.normal,elite:BALANCE.elite,bossGold:Rules.bossGold,bounties:Rules.bounties,bossHP:Rules.bossHP,x:2410,y:-1740,ship:"AEGIS",rating:150,risk:"Defeat IRONWING to open Sector 02."},
 {...Rules.ice,title:"FARADAY YARD",hunter:"NEMESIS",x:-2730,y:1980,ship:"ANY SHIP",rating:950,risk:"Flanking patrols · Paired snipers.",
 mini:[["SHEAR",720,-430,116,178,175,21],["HELIX",-860,-890,146,90,240,31],["TALON",1490,980,176,78,260,48]].map(([name,x,y,s,speed,hold,damage],i)=>({name,x,y,s,speed,hold,damage,hp:Rules.ice.bossHP[i],xp:[240,480,830][i]}))}
]
function resetSector() {
  seed=(718+profile.sorties*293+profile.sector*2081)>>>0;
  resetEnemies();
  for (let [i, m] of zone().mini.entries())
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
    x:zone().x,y:zone().y,name:zone().hunter,damage:[46,68,94,127,176][profile.sector],
    a: Math.PI,
    hp: zone().bossHP[3],
    max: zone().bossHP[3],
    s: 230,
    wait: 1.8,
    boss: true,
    aggro: false,
    telegraph: 0,
    aim: 0,
  };
  enemies.push(boss);
  loot = [];
  beginBattlefield();

}
function spawnLoot(e) {
  const rank = e.boss ? 4 : e.mini || 0;
  const coins = rank
    ? zone().bossGold[rank - 1]
    : e.elite
      ? zone().elite.coins
      : zone().normal.coins;
  loot.push({
    x: e.x,
    y: e.y,
    coins,
    cores: zone().bounties[rank - 1] || 0,
    repair: !!e.mini || (!rank && rand() < BALANCE.normal.repair),
    age: 0,
  });
  if (loot.length > 100) {
    const n = loot.findIndex((o) => !o.cores);
    if (n >= 0) loot.splice(n, 1);
  }
}
function updateLoot(dt) {
  for (let o of loot) {
    o.age += dt;
    let d = len(o.x - px, o.y - py);
    const reach = o.cores ? 390 : 195 * clamp(ships[kind].w / 105, 1, 1.30);
    if (d < reach && d > 18) {
      let v = Math.min(d, dt * (190 + (reach - d) * 2));
      o.x += ((px - o.x) / d) * v;
      o.y += ((py - o.y) / d) * v;
    }
    if (d < 25) {
      run.coins += o.coins;
      run.cores += o.cores;
      if (o.repair)
        hp = Math.min(ships[kind].hp, hp + Math.ceil(ships[kind].hp * 0.2));
      displayLoot(o);
      playSfx(o.cores ? "rare" : "pickup");
      if (
        !run.pickupTip &&
        !o.cores &&
        profile.sorties === 1 &&
        t > toastUntil
      ) {
        run.pickupTip = true;
        say("FOLLOW CYAN RIFT TO BANK LOOT");
      }
      if (o.cores && t>=toastUntil) {
        say("SALVAGE");
        $("toast").innerHTML = price("+" + o.coins, "+" + o.cores);
      }
      pickup = { at: t, color: o.cores ? "#63ffff" : "#ffdc91" };
      o.collected = true;
    }
  }
  loot = loot.filter((o) => !o.collected);
}

function drawBossHalo(e) {
  c.save();
  c.globalCompositeOperation = "lighter";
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
  for (const { ox, oy, dir } of e.cross) {
    const x = e.x + ox,
      y = e.y + oy;
    c.strokeStyle = e.wait < 0.2 ? "#ffe092cc" : "#ff974a94";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(dir) * 520, y + Math.sin(dir) * 520);
    c.stroke();
    flare(x, y, 14, "#ff5728");
  }
  for (let off of e.lines) {
    let a = e.aim + off;
    c.lineWidth = 1.25;
    c.strokeStyle = e.wait < 0.22 ? "#ffbd7eb3" : "#fe5b6682";
    c.setLineDash([27, 6]);
    c.lineDashOffset = -t * 80;
    c.beginPath();
    c.moveTo(e.x + Math.cos(a) * e.s * 0.32, e.y + Math.sin(a) * e.s * 0.32);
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
  const focus=bossLock?.hp>0 ? bossLock : boss?.aggro && boss.hp>0 ? boss :
    enemies.find(e=>e.mini && e.aggro && e.hp>0);
  const hunt=$("huntStatus").parentNode;
  hunt.classList.toggle("danger",!!focus);
  readout("huntStatus",focus ? focus.name : run.bossKilled ?
    "SECTOR CONQUERED" : run.elapsed>=150?"BOSS AWAKENING":zone().title);
  readout("flightTime",fmtTime(run.elapsed));
  readout("huntDetail",
    focus?focus.telegraph?"INCOMING  /  EVADE":
    focus===bossLock ? "BOSS LOCK · " + (focus.hp<focus.max*(profile.sector?.52:.48) ? "OVERDRIVE" : Math.round(distanceTo(focus))+" m") :
    focus.mini?"ELITE  /  "+zone().title:
    focus.hp<focus.max*(profile.sector?.52:.48)?"OVERDRIVE":"PURSUIT  /  "+Math.round(distanceTo(focus))+" m":
    run.bossKilled?"RETURN VIA RIFT":"HUNT IN "+fmtTime(Math.max(0,180-run.elapsed))+" · MINI "+run.miniKills+"/3");
  if(story)readout("huntDetail",run.elapsed>=32?"CORE BREACH  /  "+Math.max(0,Math.ceil(37-run.elapsed))+"s":"PROLOGUE  /  "+Math.ceil(39-run.elapsed)+"s");
  if(!story&&!focus&&!run.hunted){
    const goal=run.bossKilled||distanceTo(gate)<400&&!gate.lock?"EXTRACT YOUR CARGO":
      run.warned?"BOSS APPROACHING":run.elapsed<10&&!loot.length?"DESTROY ENEMIES":
      loot.length&&!run.coins?"COLLECT GOLD":!gate.lock&&run.coins&&(run.elapsed%20<5||run.miniKills)?"RIFT AVAILABLE":
      run.elapsed<20?"DESTROY ENEMIES":"HUNT MINI BOSS";
    readout("huntStatus",goal);
  }
  const bar=$("bossBar");
  if(bar.hidden===!!focus)bar.hidden=!focus;
  if(focus){
    const percent=Math.ceil(100*focus.hp/focus.max);
    if(bar.firstElementChild.textContent!==percent+"%"){
      bar.firstElementChild.textContent=percent+"%";
      $("bossHp").style.width=percent+"%";
    }
  }
}
function renderWeaponHud() {
  let root = $("weaponHud");
  root.replaceChildren();
  for (let it of profile.slots[kind]) {
    let node = document.createElement("span");
    node.className = "weaponIcon";
    node.style.setProperty("--q", tierColors[Rules.visual(it.lv)]);
    let b = document.createElement("b");
    b.textContent = weaponShort[it.type];
    const pic = document.createElement("img");
    pic.src = icon(turret(it.type, Rules.visual(it.lv)));
    pic.alt = b.textContent;
    node.append(pic, document.createTextNode("L" + it.lv));
    root.append(node);
  }
}
function setPaused(v) {
  if ($("tech").open || warp || !inSortie || hp <= 0 || pendingAd) return false;
  paused = !!v;
  stopInput();
  $("pausePanel").hidden = !paused;
  return true;
}
let bossLock = null;
function updateMounts(dt, nearest, safe) {
  bossLock = null;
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
    let priority = null, escort = null, closest = def.range, bossRange = def.range;
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      const d = len(e.x - p.x, e.y - p.y);
      if (d >= def.range) continue;
      if (e.boss || e.mini) {
        if (!priority || e.boss || (!priority.boss && d < bossRange)) {
          priority = e;
          bossRange = d;
        }
      } else if (d < closest) {
        escort = e;
        closest = d;
      }
    }
    if (run.priority && priority && (!bossLock || priority.boss)) bossLock = priority;
    // Stagger paired mounts. Only committed mixed-target shots consume a turn.
    m.turn ??= (i * 3) % 5;
    const target = priority && (!escort || (run.priority && m.turn < 3)) ? priority : escort;
    let a = target
      ? Math.atan2(target.y - p.y, target.x - p.x)
      : angle - Math.PI / 2;
    let da = Math.atan2(Math.sin(a - m.a), Math.cos(a - m.a));
    m.a += clamp(da, -dt * 9, dt * 9);
    if (!target || safe || m.cd > 0 || Math.abs(da) > 0.38) return;
    if (priority && escort) m.turn = (m.turn + 1) % 5;
    m.cd = def.delay;
    m.flash = 0.1;
    playSfx(id);
    let tip = muzzle(i, m.a),
      ox = tip.x,
      oy = tip.y;
    if (id === "laser") {
      traceContact(target,"laser");
      damage(target, def.dmg);
      beams.push({ i, target, origin: tip, life: 0.16, tier: def.tier });
      fx.push({ kind: "hit", x: target.x, y: target.y, age: 0, s: 0.3 });
    } else {
      let v = id === "gun" ? 820 : 170;
      {
        const a = m.a;
        bullets.push({
          x: ox,
          y: oy,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: id === "gun" ? 0.65 : 1.7,
          d: def.dmg,
          enemy: false,
          missile: id === "missile",
          target,
          tier: def.tier,
          origin: { x: ox, y: oy },
          radius: def.radius,
        });
        if(id==="gun")spread(bullets.at(-1),a);
      }
    }
  });
}
function launchSortie() {
  if (!ready || !docked() || H > W || !$("resultPanel").hidden) return false;
  applyProfile();
  $("sortieReport")
    .getAnimations()
    .forEach((a) => a.cancel());
  stopInput();
  skyTime=-1;framing=hullFraming(); Z=viewBase*framing; shockTime=-10; haulUntil=0; $("haul").hidden=true;
  px = py = camX = camY = vx = vy = angle = bank = 0;
  energy = DRIVE.capacity;
  lock = thrust = fire = 0;
  exhausted = false;
  boost = false;
  lastImpact=-10;shieldDelay=0;
  shield = shieldMax[kind];
  hp = ships[kind].hp;
  mountState = [];
  bossLock = null;
  beams = [];
  bullets = [];
  fx = [];
  rings = [];
  damagePops = [];
  impactShake = 0;
  lastHud = -1;
  radarAt = -1;
  run = emptyRun();
  warp = null;
  paused = false;
  $("wreckNote").textContent = "Revive at full strength or keep 50% gold (rounded down) and all collected cores.";
  $("priority").textContent="BOSS LOCK · ON";$("skipStory").hidden=!story;
  $("activeTech").textContent="";
  run.training=!story&&!demoLevel&&profile.sorties===0&&kind==="fighter"&&!profile.veteran;
  profile.sorties++;
  saveProfile();
  resetSector();
  run.signal = planSignal(profile.sorties);
  wrecks.length = 0;
  $("signal").hidden = true;
  sortieStartKills = kills;
  sortieStartTime = t;
  inSortie = true;
  panel = false;
  $("hangar").hidden = true;
  $("combatHud").hidden = false;
  $("joy").hidden = false;
  $("pilotImg").src = $("reportHull").src = $(kind + "Thumb").src;
  renderWeaponHud();
  $("toast").style.opacity = 0;
  toastUntil = 0;
  killAura = null;
  pickup = null;
  chargeAt = -10;
  if (!story&&!demoLevel&&profile.sorties === 1) say("STEER   ·   AUTO-FIRE   ·   HOLD TO BOOST");
  return true;
}
function finishSortie(reason) {
  if(story)return false;
  if (pendingAd || !inSortie || (reason==="EXTRACTED" && (!warp || warp.age<1.55)) || (warp && reason!=="EXTRACTED")) return false;
  stopInput();
  inSortie = false;
  panel = true;
  paused = false;
  warp = null;
  let dead = reason === "SHIP LOST",
    ratio = dead ? 0.5 : 1,
    coins = Math.floor(run.coins * ratio),
    cores = run.cores;
  let cleared = "";
  if (reason === "EXTRACTED") {
    for (const id of [...run.down, ...(run.bossKilled ? [4] : [])])
      if (!records().includes(id)) records().push(id);
  }
  if (reason === "EXTRACTED")
    for (let rule of Rules.unlocks) {
      if (
        (rule.sector||0)===profile.sector&&rule.previous === kind &&
        run.down.includes(rule.boss) &&
        !profile.clearances.includes(rule.ship)
      ) {
        profile.clearances.push(rule.ship);
        cleared = ships[rule.ship].name.split(" ")[0] + " · BOSS GOAL MET";
      }
    }
  run.tech=[0,0,0];run.arcs=[];
  receipt = { cleared, dead, gold: coins, lost: run.coins - coins, cores, doubled: false };
  profile.coins += coins;
  profile.cores += cores;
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
  $("flightDeck").hidden = true;
  $("resultPanel").hidden = false;
  $("resultPanel").classList.toggle("lost", dead);
  $("resultTitle").textContent =
    reason + (run.bossKilled ? " · BOSS DEFEATED" : "");
  renderReceipt();
  playSfx(dead ? "lost" : "extracted");
  return true;
}

const VIEW_Y = 0.78;
function drawTargetMarker() {
  if (!inSortie) return;
  const reach=envelope().reach;let target = bossLock?.hp > 0 ? bossLock : null,
    d = 0;
  if (!target) for (const e of enemies) {
    let m = len(e.x - px, e.y - py);
    if (e.hp > 0 && m < reach && (!target || m < d)) {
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
    c.globalCompositeOperation = "lighter";
    c.strokeStyle = f.blue
      ? "rgba(100,208,255," + (1 - p) * 0.8 + ")"
      : "rgba(255,185,113," + (1 - p) * 0.5 + ")";
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(f.x, f.y, (12 + 70 * p) * f.s, 0, TAU);
    c.stroke();
    c.restore();
  }
  const projection=damagePops.length?c.getTransform():null;
  for (const p of damagePops) {
    if(underHud(projection,p.x,p.y-35*p.age))continue;
    c.save();
    c.globalAlpha = clamp((0.65 - p.age) * 3, 0, 1);
    c.translate(p.x, p.y - 35 * p.age);
    c.scale(1/Math.min(1,Z),1/(VIEW_Y*Math.min(1,Z)));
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
    if (thrust>.15 && !lowMotion.matches && p.r>.9) {
      c.strokeStyle="#abdcff";
      c.lineWidth=p.r*.78;
      c.beginPath();c.moveTo(x,y);
      c.lineTo(x-vx*.042*thrust*p.r,y-vy*.042*thrust*p.r*VIEW_Y);
      c.stroke();continue;
    }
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
    const tier = b.tier,
      tint = fixtures.missile.light[tier];
    for (let j = 0; j < b.trail.length; j++) {
      let [x, y] = b.trail[j],
        f = (j + 1) / b.trail.length;
      c.globalAlpha = f*f * 0.34;
      c.fillStyle = "#b9c4cc";
      c.beginPath();
      c.arc(
        x + Math.cos(j * 1.1) * (1 - f) * 6,
        y + Math.sin(j * 1.1) * (1 - f) * 6,
        2 + (1 - f) * 9,
        0,
        TAU,
      );
      c.fill();
    }
    let a = Math.atan2(b.vy, b.vx);
    if (b.trail.length > 1) {
      let first = b.trail[0],
        g = c.createLinearGradient(first[0], first[1], b.x, b.y);
      g.addColorStop(0, tint + "00");
      g.addColorStop(0.7, tint + "bb");
      g.addColorStop(1, "#fff2bb");
      c.globalAlpha = 0.85;
      c.strokeStyle = g;
      c.lineWidth = 2.2 + tier * 1.4;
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
    c.scale(1.44+tier*.12,1.44+tier*.12);
    poly(c, [-2, 0, -9, -5, -7, 0, -9, 5], "#ae4934");
    c.fillStyle = skin(c, 0, -2, 0, 2, ["#acb4c8", "#faf5da", "#655249"]);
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
    c.globalCompositeOperation = "lighter";
    glow(-9, 0, 13 + tier * 3, tint + "aa");
    c.scale(2.8, 0.6);
    flare(-5, 0, 5, tint);
    c.restore();
  }
  c.restore();
}
function drawBlast(f) {
  let p = clamp(f.age / 0.42, 0, 1),
    r = (14 + 62 * p) * f.s;
  c.save();
  c.globalCompositeOperation = "lighter";
  glow(f.x, f.y, r, "rgba(255,119,42," + 0.44 * (1 - p) + ")");
  if (p < 0.22)
    glow(f.x, f.y, 30 * f.s, "rgba(255,242,195," + 0.75 * (1 - p / 0.22) + ")");
  c.strokeStyle = "rgba(255,199,127," + 0.55 * (1 - p) + ")";
  c.lineWidth = Math.max(0.7, 2.2 * (1 - p)) * f.s;
  c.beginPath();
  if(quality<2&&fx.length<100){
    c.save();c.translate(f.x,f.y);c.globalCompositeOperation="source-over";c.globalAlpha=1-p
    for(let j=0;j<5;j++){
      c.rotate(2.4);c.save();c.translate((.65+j*.18)*r,0);c.rotate(j+p*7)
      poly(c,[-4,-1,5,-2,2,2],"#453731","#ffbb65",.8);c.restore()
    }c.restore();c.beginPath()
  }
  c.arc(f.x, f.y, r, 0, TAU);
  c.stroke();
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
const announced = new WeakSet(),
  stamps = new Map();
let pickup = null,
  chargeAt = -10,
  masterGain,
  volume = 75;
try {
  volume = clamp(
    parseInt(priorSetting("kepler.volume.v73") ?? 75),
    0,
    100,
  );
  if (!Number.isFinite(volume)) volume = 75;
} catch {}
$("settings").onclick = () => $("sound").showModal();
/* Explicit, local-only progress reset. Never remove legacy or demo saves. */
if (!sandboxAds) {
  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.id = "resetProgress";
  resetButton.textContent = "RESET PROGRESS";
  resetButton.style.color = "#ff9b88";
  $("sound").insertBefore(resetButton, $("saveStatus"));
  resetButton.onclick = () => {
    if (inSortie || !window.confirm("Reset V8.1 progress? All ships, upgrades, Gold, Core, XP and records will be reset. This cannot be undone. Other versions and audio settings are not affected.")) return;
    const next = freshProfile();
    next.coins = 0;
    let previousBackup = null, backupWritten = false;
    try {
      if (!validProfile(next)) throw Error("Invalid reset profile");
      const raw = JSON.stringify(next);
      previousBackup = localStorage.getItem(BACKUP);
      localStorage.setItem(BACKUP, raw);
      backupWritten = true;
      localStorage.setItem(SAVE_KEY, raw);
    } catch (e) {
      if (backupWritten) {
        try {
          if (previousBackup === null) localStorage.removeItem(BACKUP);
          else localStorage.setItem(BACKUP, previousBackup);
        } catch {}
      }
      $("saveStatus").textContent = "RESET FAILED · CHECK STORAGE";
      return;
    }
    profile = next;
    location.reload();
  };
}

function syncGain() {
  musicSettings();
  for (let slider of document.querySelectorAll("input:not(.musicVolume)")) {
    slider.value = volume;
    slider.nextElementSibling.value = volume + "%";
    slider.oninput = () => {
      volume = +slider.value;
      syncGain();
      try {
        localStorage.setItem(audioKey("kepler.volume.v73"), volume);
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
function flare(x, y, r, color, c = worldCtx) {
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
function drawShots(hostile, detail = worldCtx) {
  for (let b of bullets) {
    if (
      !!b.enemy !== hostile ||
      Math.abs(b.x - camX) > W / (2 * worldZoom()) + 110 ||
      Math.abs(b.y - camY) > H / Z + 60
    )
      continue;
    const near = hostile && (b.x - px) ** 2 + (b.y - py) ** 2 < 86 ** 2;
    const c = near ? detail : worldCtx;
    const color = b.boss
      ? "#ff1948"
      : hostile
        ? "#ff4824"
        : fixtures[b.missile ? "missile" : "gun"].light[b.tier ?? 0];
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
    // Cache distant tracer art during overload. The core and collision center
    // keep their exact position, only the decorative tail is angle-quantized.
    if (hostile && !near && !b.boss && (quality||bullets.length>44)) {
      const index = Math.round((Math.atan2(b.vy, b.vx) * 32) / TAU);
      const tail = stamp("tracer" + index, (g) => {
        g.rotate((index * TAU) / 32);
        g.drawImage(im, -48, -48);
      });
      c.drawImage(tail, b.x - 32, b.y - 32, 64, 64);
      continue;
    }
    c.save();
    c.translate(b.x, b.y);
    c.rotate(Math.atan2(b.vy, b.vx));
    if (b.missile) {
      flare(-8, 0, 12, color);
      c.fillStyle = "#fff";
      c.fillRect(-4, -1, 9, 2);
    } else {
      const r = b.boss ? 44 : hostile ? 32 : 36;
      if(!hostile){
        c.fillStyle=skin(c,-31,0,5,0,[color+"00",color+"99","#fffee6"])
        c.fillRect(-29,-.95,34,1.9)
      }
      if (!hostile || !quality || b.boss)
        flare(0, 0, hostile ? 16 : 9, color, c);
      if (!hostile && b.origin) {
        const travel = len(b.x - b.origin.x, b.y - b.origin.y);
        c.scale(
          Math.min(1, travel / (r * 0.9)),
          1 + (b.tier === 2 ? 0.55 : b.tier === 1 ? 0.28 : 0),
        );
      }
      c.drawImage(im, -r, -r, r * 2, r * 2);
    }
    c.restore();
  }
}
let lastImpact=-10,impactAngle = 0;
function drawShield3D(st, c) {
  c.save();
  c.translate(px, py);
  breakShield(c,st.w*.55);
  if (shield<=0 && t-lastImpact<.32) {
    c.save();
    c.globalAlpha=1-(t-lastImpact)/.32;
    c.strokeStyle="#ff783e";c.lineWidth=3;
    c.beginPath();c.arc(0,0,st.w*.54,impactAngle-.59,impactAngle+.59);c.stroke();
    c.restore();
  }
  if (pickup && t - pickup.at < 0.4) {
    const q = (t - pickup.at) / 0.4;
    c.globalAlpha = 1 - q;
    for (let i = 0; i < 6; i++) {
      c.rotate(TAU / 6);
      flare((1 - q) * st.w * 0.62, 0, 9, pickup.color, c);
    }
  }
  if (shield > 0) {
    const r = st.w * 0.55,
      hit = clamp(1-(t-lastImpact)*2.5,0,1),
      charge = Math.max(0, 1 - (t - chargeAt) / 0.8);
    c.globalAlpha = 0.14 + 0.62 * hit + 0.32 * charge;
    c.globalCompositeOperation = "lighter";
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
    if (hit > 0) {
      c.save();
      c.rotate(impactAngle);
      c.globalAlpha = hit;
      flare(r, 0, r * 0.44, "#51edff", c);
      for (let j = -3; j <= 3; j++) {
        const a = j * 0.19;
        c.save();
        c.rotate(a);
        c.translate(r * 0.92, 0);
        c.globalAlpha = hit * (0.75 - Math.abs(j) * 0.14);
        c.beginPath();
        for (let k = 0; k < 6; k++)
          c.lineTo(
            Math.cos((k * TAU) / 6) * r * 0.103,
            Math.sin((k * TAU) / 6) * r * 0.103,
          );
        c.closePath();
        c.fillStyle = "#12c6ff55";
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = "#aafaff";
        c.stroke();
        c.restore();
      }
      c.restore();
    }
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
    shieldRibs(r, c);
    if (shieldDelay === 0 && shield < shieldMax[kind]) {
      c.rotate(t * 4);
      flare(r * 0.96, 0, 11, "#66ffcf", c);
    }
  }
  c.restore();
}
let sfxOn = true;
try {
  sfxOn = priorSetting("starship.sfx.v73") !== "off";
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
  if ((!sfxOn && !bgmOn) || document.hidden) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      audioMaster = audioCtx.createDynamicsCompressor();
      masterGain = audioCtx.createGain();
      setupMix();
      decodeSamples();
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
    if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") audioCtx.resume().catch(() => {});
  } catch (e) {}
}
function layer(start, end, duration, volume, type = "triangle", noise = false, category = route) {
  if (!audioCtx || audioCtx.state !== "running" || !sfxOn || !admit())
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
    g.connect(mix[category]);
    o.onended = () => {
      liveVoices.delete(o); voices=liveVoices.size;
      try {
        o.disconnect();
        g.disconnect();
        filter?.disconnect();
      } catch (e) {}
    };
    o.start(t);
    o.stop(t + duration + 0.008);
    liveVoices.set(o,rank);voices=liveVoices.size;
  } catch (e) {}
}
function playSfx(id) {
  if (!sfxOn || !audioCtx || audioCtx.state !== "running") return;
  const gap =
    {
      plink: .135,
      gun: 0.085,
      missile: 0.16,
      laser: 0.14,
      acquire: 2, chain: .16, elite: .14,
      boom: 0.145,
      bossBoom: 0.25,
      hit: 0.12,
      shield: 0.14,
      break: 0.3,
      pickup: 0.1,
      rare: 0.4,
      alarm: 0.4,
      hullLow: 5,
      ui: 0.08,
    }[id] || 0.08;
  let now = audioCtx.currentTime;
  if (now - (lastSfx[id] ?? -100) < gap) return;
  lastSfx[id] = now;
  classify(id);
  if(!playSample(id))emitSound(id);
  route="Impact";rank=2;
}
function emitSound(id) {
  const now=audioCtx.currentTime;
  switch (id) {
    case "capital": return emitSound("bossBoom");
    case "install": case "unlock": return emitSound("forge");
    case "warp":
      layer(72,620,.84,.095,"sine");
      layer(1250,68,1.47,.06,"triangle",true);
      layer(155,37,1.52,.08,"sine");
      break;
    case "extracted":
      for(const note of [147,220,294,349,440])layer(note*.94,note,1.62,.029,"sine");
      break;
    case "lost":
      layer(170,45,1.4,.095,"sine");layer(314,110,.86,.04);break;
    case "acquire":
      layer(660,880,.13,.042,"sine");layer(990,1320,.17,.019,"sine");break;
    case "elite":
      layer(103,29,.49,.105,"sine");layer(1350,100,.42,.076,"triangle",true);break;
    case "chain":
      layer(275,62,.22,.065);layer(2500,170,.18,.045,"triangle",true);break;
    case "collapse":
      layer(58, 20, 1.32, 0.12, "sine");
      layer(690, 42, 0.88, 0.075, "triangle", true);
      break;
    case "cascade":
      layer(329, 658, 0.75, 0.044, "sine");
      layer(493, 987, 1.1, 0.034, "sine");
      break;
    case "rupture":
      layer(92, 19, 0.8, 0.11, "sine");
      layer(1460, 63, 0.75, 0.09, "triangle", true);
      layer(160, 28, 0.65, 0.055, "sawtooth");
      break;
    case "drive":
      layer(89,185,.64,.062,"sine");
      layer(70, 270, 0.31, 0.055, "sine");
      layer(650, 3500, 0.32, 0.04, "triangle", true);
      break;
    case "evolve":
      for (let note of [440, 660, 880, 1108])
        layer(note * 0.5, note, 1.14, 0.032, "sine");
      break;
    case "forge":
      layer(90, 600, 0.46, 0.08);
      layer(420, 1260, 0.62, 0.06, "sine");
      layer(3400, 120, 0.28, 0.08, "triangle", true);
      break;
    case "fault":
      layer(230, 69, 0.35, 0.08, "sawtooth");
      layer(800, 40, 0.32, 0.065, "triangle", true);
      break;
    case "charge":
      layer(360, 930, 0.36, 0.045, "sine");
      break;
    case "lock":layer(490,920,.26,.05,"sine");layer(980,1840,.25,.023,"sine");break;
    case "contact":
      layer(155, 78, 0.52, 0.095, "sawtooth");
      layer(311, 155, 0.38, 0.03);
      break;
    case "plink":
      layer(1620,420,.073,.031,"triangle");
      break;
    case "gun":
      layer(3650+240*Math.sin(now*24), 450, 0.04, 0.055, "triangle", true);
      layer(145, 52, 0.095, 0.055, "sine");
      layer(286, 73, 0.07, 0.049);
      layer(2400, 550, 0.065, 0.05, "triangle", true);
      break;
    case "missile":
      if(kind==="siege")layer(115,32,.34,.084,"sine");
      layer(70, 290, 0.33, 0.063, "sine");
      layer(3600, 120, 0.42, 0.055, "triangle", true);
      layer(190, 54, 0.2, 0.065, "sawtooth");
      layer(1300, 200, 0.23, 0.042, "triangle", true);
      break;
    case "laser":
      if(kind==="lance"){layer(1050,370,.135,.035,"triangle");layer(1480,1850,.08,.014,"sine");break}
      layer(480, 1240, 0.1, 0.022, "sine");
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
      layer(110, 470, 0.14, 0.06);
      layer(850, 310, 0.13, 0.045, "sine");
      break;
    case "break":
      layer(2300, 240, 0.5, 0.04, "square");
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
    case "hullLow":
      layer(380, 155, .36, .055, "triangle");
      layer(190, 90, .46, .035, "sine");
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
    localStorage.setItem(audioKey("starship.sfx.v73"), sfxOn ? "on" : "off");
  } catch (e) {}
  syncSoundUI();
  if (sfxOn) {
    unlockAudio();
    if(audioCtx)audioCtx.resume().then(()=>playSfx("ui")).catch(()=>{});
  }
}
$("portSound").onclick = toggleSound;
$("pauseSound").onclick = toggleSound;
musicControls();
syncSoundUI();
document.addEventListener("pointerdown", unlockAudio, { passive: true });
document.addEventListener("keydown", unlockAudio);
document.addEventListener("touchend", unlockAudio,{passive:true});
document.addEventListener("click", (e) => {
  if(!e.target?.closest?.("button:not(:disabled)")||!sfxOn||pendingAd)return;
  unlockAudio();
  if(audioCtx?.state==="running")playSfx("ui");
  else audioCtx?.resume().then(()=>playSfx("ui")).catch(()=>{});
},true);
document.addEventListener("visibilitychange", () => {
  if (audioCtx) (document.hidden ? audioCtx.suspend() : audioCtx.resume()).catch(() => {});
});
let last = 0;
function loop(now) {
  scoreTick(now);
  let dt = Math.min(0.04, (now - (last || now)) / 1000);
  last = now;
  if (ready && W >= H && !document.hidden && !pendingAd) {
    if (!panel && !paused) {
      frameDebt = clamp(frameDebt + (dt > 0.025 ? 5 : -1), -240, 24);
      if (frameDebt < 0 && dt > 0.025) frameDebt = 0;
      if (frameDebt > 20 && quality < 2) {
        quality++;
        frameDebt = 0;
        scaleBuffer();
      }
      if (frameDebt <= -240 && quality > 0) {
        quality--;
        frameDebt = 0;
        scaleBuffer();
      }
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
    initWar();if(!accessible(profile.sector))profile.sector=0;initializeScenery();
    ready = true;
    $("loading").hidden = true;
    $("testFlag").hidden = !sandboxAds;if(demoLevel)$("testFlag").textContent="TEST · LV "+demoLevel;
    openHangar();
    saveProfile();welcome();
    requestAnimationFrame(loop);
  })
  .catch((e) => {
    $("loading").textContent = "ASSET LOAD FAILED · " + e.message;
  });
