// Projection only. Simulation, hardpoints, touch zones and radar use world units.
const lowMotion = matchMedia("(prefers-reduced-motion: reduce)");
let viewBase = 1,
  framing = 1,
  shockTime = -10;
function hullFraming() {
  const spec = frame(kind);
  const span =
    (ships[kind].w *
      spec.scale *
      Math.max(spec.box[2], spec.box[3] * spec.depth)) /
    320;
  // A larger hull still occupies more space. Above 104, give most of the excess to visibility.
  return clamp(1 / (1 + Math.max(0, span - 104) * 0.0067), 0.60, 1);
}
function trackView(dt) {
  const smooth = 1 - Math.exp(-8.6 * dt);
  const danger = boss?.aggro && boss.hp > 0;
  const target = hullFraming() * (danger && !lowMotion.matches ? 0.925 : 1);
  framing += (target - framing) * (1 - Math.exp(-4.6 * dt));
  Z = viewBase * framing;
  const lead = lowMotion.matches ? 0.13 : 0.215;
  camX += (px + vx * lead - camX) * smooth;
  camY += (py + vy * lead - camY) * smooth;
}
function worldZoom() {
  return Z * (1 - thrust * (lowMotion.matches ? 0.03 : 0.113));
}

// A second, pre-masked exposure drifts more slowly than the horizon. No per-frame filters.
let skyDust;
function drawStratum() {
  const ice = profile.sector;
  if (!skyDust || skyDust.ice !== ice) {
    const plate = document.createElement("canvas");
    plate.width = 1440;
    plate.height = 810;
    const ctx = plate.getContext("2d");
    ctx.save();
    if (ice) {
      ctx.translate(1440, 0);
      ctx.scale(-1, 1);
    }
    ctx.filter = "brightness(1.65) saturate(1.38)";
    ctx.drawImage(imgs.galactic, 0, -168, 1440, 960);
    ctx.restore();
    ctx.globalCompositeOperation = "destination-in";
    const fall = ctx.createLinearGradient(0, 0, 0, 810);
    fall.addColorStop(0, "#fff");
    fall.addColorStop(0.36, "#fffd");
    fall.addColorStop(0.7, "#fff3");
    fall.addColorStop(1, "#fff0");
    ctx.fillStyle = fall;
    ctx.fillRect(0, 0, 1440, 810);
    skyDust = { plate, ice };
  }
  const w = Math.max(W * 1.19, H * 2.09),
    h = (w * 9) / 16;
  c.save();
  c.globalAlpha = ice ? 0.46 : 0.67;
  c.drawImage(
    skyDust.plate,
    clamp((W-w)*.5-camX*.015,W-w,0),
    clamp((H-h)*.56-camY*.012,H-h,0),
    w,
    h,
  );
  c.restore();
}
// Accent the chamfers of the original texture, preserving cut-outs and the turret sockets.
function finishMetal(g, tier, w, h) {
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = skin(g, -w * 0.43, -h * 0.3, w * 0.48, h * 0.25, [
    "#95e5ffa3",
    "#6ea7c228",
    "#08263b15",
    "#ffde9130",
    "#08132e52",
    "#97eaff60",
  ]);
  g.fillRect(-w / 2, -h / 2, w, h);
  if (tier) {
    for (let sign of [-1, 1]) {
      g.save();
      g.scale(sign, 1);
      // Paired diagonal ceramic inlays follow each wing. Keep a clean centreline.
      for (let j = 0; j < tier; j++) {
        const x = w * (0.26 + 0.057 * j),
          y = h * 0.08;
        const shape = [
          x,
          y - h * 0.15,
          x + w * 0.034,
          y - h * 0.15,
          x + w * 0.135,
          y + h * 0.19,
          x + w * 0.1,
          y + h * 0.19,
        ];
        poly(
          g,
          shape,
          skin(
            g,
            x,
            y - h * 0.16,
            x,
            y + h * 0.2,
            tier === 1
              ? ["#bfffffa8", "#289999ba", "#14455ea8", "#87faff8c"]
              : ["#fff5babb", "#ed9b39c2", "#885325bf", "#ffd179c2"],
          ),
          "#191e2c91",
          2,
        );
      }
      g.restore();
    }
  }
  g.restore();
}
// Cache directionally lit enemy plates, rim occlusion and a short hit mask.
const hullArt = new Map();
function hostileArt(id) {
  if (hullArt.has(id)) return hullArt.get(id);
  const input = imgs[id],
    w = Math.min(input.width, id === "enemy" || id === "ice0" ? 192 : 520);
  const h = Math.round((w * input.height) / input.width);
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  const g = sheet.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(input, 0, 0, w, h);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = skin(g, 0, 0, w, h, [
    "#ffd6a580",
    id === "enemy" ? "#f571383e" : "#be59451a",
    "#050c1b23",
    "#6ea9d253",
  ]);
  g.fillRect(0, 0, w, h);
  const mask = sheet.cloneNode(),
    m = mask.getContext("2d");
  m.drawImage(sheet, 0, 0);
  m.globalCompositeOperation = "source-in";
  m.fillStyle = "#fff4db";
  m.fillRect(0, 0, w, h);
  const art = { sheet, mask };
  hullArt.set(id, art);
  return art;
}
function traceContact(e, b) {
  const laser = b === "laser",
    missile = b?.missile;
  const theta = laser
    ? Math.atan2(py - e.y, px - e.x)
    : Math.atan2(-b.vy, -b.vx);
  const r = e.s * (laser ? 0.19 : 0.34);
  if(laser && t-(e.strike?.at??-1)<.145)return;
  e.strike = {
    at: t,
    theta,
    x: laser ? e.x + r * Math.cos(theta) : b.x,
    y: laser ? e.y + r * Math.sin(theta) : b.y,
    tint: laser ? "#ddb5ff" : missile ? "#ff8d3a" : "#ffdf91",
    power: cinema[missile?"missile":laser?"laser":"gun"][1],
  };
  if (!missile && !laser && e.hp > b.d) playSfx("plink");
}
function glint(point) {
  if (!point) return;
  const q = (t - point.at) / 0.145;
  if (q >= 1) return;
  c.save();
  c.translate(point.x, point.y);
  c.rotate(point.theta);
  c.globalAlpha = (1 - q) ** 1.5;
  c.globalCompositeOperation = "lighter";
  flare(0, 0, 13 * point.power, point.tint);
  c.lineWidth = 1.9 * (1 - q) + 0.45;
  c.strokeStyle = point.tint;
  c.beginPath();
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.68 + 0.22,
      r = (1 + q * 21) * (1 + 0.3 * Math.cos(8 * i)) * point.power;
    c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a) * (r + 9), Math.sin(a) * (r + 9));
  }
  c.stroke();
  c.restore();
}
function breakShield(ctx, r) {
  const q = (t - shockTime) / 0.52;
  if (q >= 1) return;
  ctx.save();
  ctx.rotate(impactAngle);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(TAU / 12);
    ctx.save();
    ctx.translate(r * (0.86 + q * (0.4 + 0.3 * Math.cos(i * 3))), 0);
    ctx.rotate(q * Math.sin(2 * i));
    ctx.globalAlpha = (1 - q) ** 2;
    poly(ctx, [0, -11, 5, 4, -4, 13, -6, 1], "#5dc8fa6b", "#c6fbff", 1.2);
    ctx.restore();
  }
  ctx.restore();
}
function displayLoot(o){rewardTicker(o.coins,o.cores,0)}
let haulUntil = 0;

// The five exposures are functions of world position, never the simulation clock.
const cinema = {gun:[16,1.2],missile:[22,1.75],laser:[13,.85]};
const lights=["#648fff","#ff9942","#72cdff","#ffbf71","#43fff8"];
let exposure=[], directions=[];
function smoothFall(r){const f=clamp(1-r,0,1);return f*f*(3-2*f)}
function horizon(){
 const sign=profile.sector?-1:1;
 const u=camX*sign,v=camY;
 const star=smoothFall(len(u-2330,v+1620)/2850)
 const ice=smoothFall(len(u+2330,v-1250)/3000)
 const yard=smoothFall(len(u-1470,v-2170)/1830)
 const well=gate?smoothFall(distanceTo(gate)/810):0
 const sunX=W*.5+(3100-u)*.18*sign,sunY=H*.5+(-2160-v)*.13
 const moonX=W*.5+(-3460-u)*.18*sign,moonY=H*.5+(1820-v)*.13
 directions=[-2.55,Math.atan2(sunY-H*.5,sunX-W*.5),Math.atan2(moonY-H*.5,moonX-W*.5),.7,gate?Math.atan2(gate.y-py,gate.x-px):0]
 exposure=[.42*(1-Math.max(star,ice,yard,well)),star*(1-well),ice*(1-well),yard*(1-well),well]
 c.save()
 const bg=profile.sector?imgs.ice:imgs.space
 const sc=Math.max(W/bg.width,H/bg.height)*1.42
 const w=sc*bg.width,h=sc*bg.height
 // Copy the opaque cached image one device pixel per texel.
 const skyLayer=skyPlate(bg,w,h)
 c.setTransform(1,0,0,1,0,0)
 c.drawImage(skyLayer,Math.round(dpr*clamp((W-w)*.5-camX*.094,W-w,0)),Math.round(dpr*clamp((H-h)*.5-v*.07,H-h,0)))
 c.restore()
 c.save()
 if(Math.abs(v)>600){
   c.globalAlpha=clamp((Math.abs(v)-600)/4600,0,.76)
   c.fillStyle="#020718";c.fillRect(0,0,W,H)
 }
 c.restore()
 drawStratum()
 c.save()
 if(yard>.02){
   c.globalAlpha=yard*.44
   c.translate(W*.5+(2260-u)*.22,H*.5+(1800-v)*.16)
   c.rotate(.55);c.scale(1,.56)
   c.drawImage(imgs.miner,-H*.8,-H*.8,H*1.6,H*1.6)
   for(let j=0;j<8;j++){c.rotate(TAU/8);flare(H*.58,0,13,"#ff9f42")}
 }
 c.restore()
 c.save()
 const R=H*.58
 if(ice>.01){
  c.globalAlpha=ice*.86
  c.drawImage(imgs.orbit,moonX-R,moonY-R,2*R,2*R)
  c.globalAlpha=ice*.46;flare(moonX+R*.6,moonY-R*.54,R*.95,"#52b6ff")
 }
 if(star>.01){
   c.translate(sunX,sunY);c.rotate(-.19)
   c.globalAlpha=star*.78;flare(0,0,R*2.5,"#fe5314")
   flare(0,0,R*.64,"#ffbf4e")
   c.scale(1,.018);flare(0,0,W*.78,"#ffcf81")
   c.scale(.07,6);flare(0,0,R*2,"#fff5c5")
 }
 c.restore()
}
const illuminated=new WeakMap()
function bounce(g,image,w,h,angle,power=1){
 if(!exposure.length)return
 let cache=illuminated.get(image)
 if(!cache){cache=new Map();illuminated.set(image,cache)}

 for(let i=0;i<5;i++){
   if(exposure[i]<.045)continue;const a=directions[i]-angle
   // A pair of orthogonal highlights blends continuously as a ship rolls.
   for(const [axis,k] of [[0,Math.cos(a)],[1,Math.sin(a)]]){
    if(Math.abs(k)*exposure[i]<.07)continue
    const id=i*4+axis*2+Number(k<0)
    let tex=cache.get(id)
    if(!tex){
     tex=document.createElement("canvas")
     const n=tex.width=Math.min(image.width, w>120?280:160)
     const m=tex.height=Math.round(n*image.height/image.width)
     const ctx=tex.getContext("2d"),dx=axis?0:Math.sign(k),dy=axis?Math.sign(k):0
     ctx.drawImage(image,0,0,n,m)
     ctx.globalCompositeOperation="destination-out"
     ctx.globalAlpha=.83;ctx.drawImage(image,-dx*n*.026,-dy*m*.026,n,m)
     ctx.globalAlpha=1;ctx.globalCompositeOperation="source-in"
     ctx.fillStyle=skin(ctx,n*(1-dx)/2,m*(1-dy)/2,n*(1+dx)/2,m*(1+dy)/2,[lights[i]+"18",lights[i]+"85",lights[i]])
     ctx.fillRect(0,0,n,m);cache.set(id,tex)
    }
    g.save();g.globalCompositeOperation="screen";g.globalAlpha=Math.min(1,Math.abs(k)*exposure[i]*power)
    g.drawImage(tex,-w/2,-h/2,w,h);g.restore()
   }
 }
}
