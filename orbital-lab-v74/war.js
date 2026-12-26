const protocols=[
 ["SCATTER","Two side rounds · ±12°",["20% each","30% each"]],
 ["PIERCE","Armor penetration",["1 extra hit × 50%","2 extra hits × 40%"]],
 ["ARC","Chain · 1s cooldown",["2 ships × 20% DPS","3 ships × 20% DPS"]]
];
function chooseTech(){
 stopInput();paused=true;
 const menu=$("tech");
 menu.innerHTML='<header><h2>TACTICAL OVERDRIVE</h2><small>CHOOSE ONE　/　SORTIE ONLY　 0'+(run.picks+1)+' — 02</small></header><div class="cards"></div>';
 for(const [i,[name,hint,scale]] of protocols.entries()){
  const b=document.createElement("button"),n=run.tech[i];
  b.innerHTML='<div class="illustration"></div><strong>'+name+' <em>'+(n?'II':'I')+'</em></strong><span>'+hint+'</span><b>'+(n?'<del>'+scale[0]+'</del> → ':'')+scale[n]+'</b>';
  b.onclick=()=>{
   if(!menu.open)return;
   run.tech[i]++;run.picks++;menu.close();paused=false;last=performance.now();
   playSfx("forge");say(name+" "+run.tech[i]+" ONLINE");
   $("activeTech").textContent=run.tech.map((v,i)=>v?protocols[i][0]+" "+v:"").filter(Boolean).join(" · ");
   if(!lowMotion.matches)$("toast").animate([{background:"#fff6bd",color:"#102030"},{background:"#092136aa"}],350);
  };
  menu.querySelector(".cards").append(b);
 }
 menu.oncancel=e=>e.preventDefault();menu.showModal();menu.focus();
}
function spread(b,a){
 if(!run.tech[0])return;
 for(const side of [-1,1]){
  const heading=a+side*Math.PI/15;
  bullets.push({...b,side:true,d:b.d*(run.tech[0]===1?.2:.3),vx:820*Math.cos(heading),vy:820*Math.sin(heading)});
 }
}
function gunImpact(b,e){
 const [,pierce,arc]=run.tech,first=!b.side&&!b.hits;
 damage(e,b.hits?b.d*(pierce===1?.5:.4):b.d);
 if(!b.side&&pierce){
  (b.hits??=[]).push(e);
  if(b.hits.length>pierce)b.life=0;
 }else b.life=0;
 if(!first||!arc||t<run.nextArc)return;
 const targets=enemies.filter(o=>o!==e&&o.hp>0&&len(o.x-e.x,o.y-e.y)<220)
  .sort((a,b)=>len(a.x-e.x,a.y-e.y)-len(b.x-e.x,b.y-e.y)).slice(0,arc+1);
 if(!targets.length)return;
 run.nextArc=t+1;const power=profile.slots[kind].reduce((n,it,i)=>n+(it.type==="gun"?slotDef(i).dmg/slotDef(i).delay:0),0);
 for(const o of targets){
  run.arcs.push({a:e,b:o,at:t});damage(o,power*.2);
 }
}
function drawArc(){
 for(const {a,b,at} of run.arcs){
  c.save();c.globalAlpha=clamp(1-(t-at)*5,0,1);c.beginPath();c.moveTo(a.x,a.y);
  for(let j=1;j<=6;j++)c.lineTo(a.x+(b.x-a.x)*j/6,a.y+(b.y-a.y)*j/6+(j<6?Math.sin(j*5+t*30)*10:0));
  c.strokeStyle="#427aff";c.lineWidth=6;c.stroke();c.strokeStyle="#caffff";c.lineWidth=2;c.stroke();c.restore();
 }
}
function briefing(){
 if(run.training){
  for(const [time,msg] of [[0,"MOVE · WEAPONS FIRE AUTOMATICALLY"],[4,"SWEEP OVER GOLD TO COLLECT"],[8,"TECH READY IN 2s"],[15,"HOLD BOOST TO EVADE"],[23,"TAP RADAR · HUNT RAZOR"],[36,"CYAN RIFT · 5s WITHOUT HULL DAMAGE"],[55,"EXTRACT TO KEEP ALL GOLD"]]){
   if(run.elapsed>=time&&time>run.tipAt){run.tipAt=time;say(msg)}
  }
 }
 run.arcs=run.arcs.filter(a=>t-a.at<.2);
}

function clearedSector(i){
 return i<2?(i?profile.iceConquered:profile.conquered):profile.cleared[i-2];
}
function victoryText(){
 return profile.sector===4?"VICTORY  /  THE WAR IS OVER":zone(profile.sector+1).title+" UNLOCKED";
}
function initWar(){
 bindWar();
 imgs.finale=canvasTile(512);
 imgs.finale.getContext("2d").drawImage(imgs.war,1024,512,512,512,0,0,512,512);
 for(const [title,hunter,wing,ship,rating,hull,damage,hp,income,x,y,color,risk] of [
  ["IRON GRAVE","BASTION","SLAG ANVIL CITADEL","TITAN",2600,460,21,76000,48,2200,1650,"#bc7034","Wreck patrols · Parallel sieges"],
  ["CROWN FRONT","REGENT","ROOK KNIGHT CROWN","APOCALYPSE",5500,930,34,159000,90,-1990,-2130,"#815ad5","Strike groups · Spiral volleys"],
  ["LAST SUN","OBLIVION","EMBER ECLIPSE VOID","ETERNITY",9800,1650,52,325000,145,1730,-1980,"#c72a26","Final offensive · Watch the gaps"]
 ]){
  const i=sectors.length, bossHP=[.1,.21,.38,1].map(f=>Math.round(hp*f));
  sectors.push({title,hunter,ship,rating,x,y,color,risk,income,budget:income*6,bossHP,
   mini:sectors[1].mini.map((m,j)=>({...m,name:wing.split(" ")[j],x:m.x*(i===3?-1:1),y:m.y*(i===4?-1:1),hp:bossHP[j],damage:damage*(j+1)})),
   normal:{hp:hull,damage,coins:Math.round(income*1.25)},elite:{hp:hull*3,damage:damage*2,coins:income*3},
   bossGold:[16,30,48,96].map(v=>v*income),bounties:[4,8,12,24].map(v=>v*(i+1))});
  waypoints[i]={...waypoints[1],...waypoints[i],globe:"globe"+(i%2),vista:i===3?"ice":"reach",
   requires:()=>!!demoLevel||clearedSector(i-1),goals:()=>[[false,"Defeat "+zone(i-1).hunter],[true,"Any ship · No fee"]]};
 }
}
function warSky(){
 if(profile.sector<2)return;
 c.save();c.fillStyle=zone().color;c.globalAlpha=.14;c.fillRect(0,0,W,H);
 // Derelict carrier train, battle line, and the last blockade.
 const stride=H+490,i=profile.sector;
 c.globalAlpha=.29;
 for(let n=0;n<4;n++){
  const x=((180+n*448-camX*.24)%(W+620)+W+620)%(W+620)-310;
  const y=((360+n*311-camY*.24)%stride+stride)%stride-245;
  c.save();c.translate(x,y);c.rotate(i===2?n*1.84:i===3?-.7:.32);
  if(i===2)c.drawImage(imgs.miner,-165,-165,330,330);
  else for(let j=-2;j<=2;j++){
   const size=j===0?185:90;
   c.drawImage(i===3?imgs.boss2:imgs.ice4,j*105-size/2,Math.abs(j)*48-size/2,size,size);
  }
  c.restore();
 }
 c.restore();
}
function barrage(e,rank,hot){
 const sector=profile.sector;
 e.wait=hot?.92:1.22;
 if(sector===2 || (sector===4 && e.cycle%3===0)){
  for(let j=-3;j<=3;j++){
   const d=j*91;
   e.cross.push({ox:-Math.sin(e.aim)*d,oy:Math.cos(e.aim)*d,dir:e.aim});
  }
 }else if(sector===3 || e.cycle%3===1){
  const n=hot?18:13;
  for(let j=0;j<n;j++)e.lines.push(TAU*j/n+e.cycle*.19);
 }else{
  for(let j=-6;j<=6;j++)if(Math.abs(j)>1||hot&&j===0)e.lines.push(j*.16);
 }
 playSfx("alarm");
}

function welcome(){
 if(!profile.intro || typeof forceOpening!=="undefined"&&forceOpening)$("opening").showModal();
 else if(clearedSector(4))portMessage("THE WAR IS OVER · CAMPAIGN COMPLETE");
}
function startStory(){
 if(H>W||!docked())return;
 $("opening").close();
 story={original:profile,kills,beat:0,selectedSlot};selectedSlot=0;
 profile=freshProfile();profile.kind="eternity";profile.owned.eternity=true;profile.sector=4;
 profile.hull.eternity=20;for(const s of profile.slots.eternity)s.lv=20;
 applyProfile();refreshHangar();launchSortie();
 enemies=enemies.filter(regular);boss.x=99999;run.signal=null;
 document.body.classList.add("story");
 say("ETERNITY  /  HOLD THE LINE");
}
function storyStep(){
 const a=run.elapsed;
 if(a>=19&&!story.beat){
  story.beat=1;Object.assign(boss,{x:px,y:py+(py>0?-1:1)*550,aggro:true,s:292});
  enemies.push(boss);playSfx("alarm");say("OBLIVION  /  SIGNAL ACQUIRED");
 }
 if(a>=32&&story.beat===1){
  story.beat=2;playSfx("alarm");say("FLEET LOST · UNAVOIDABLE STRIKE");
 }
 if(a>=37&&story.beat===2){story.beat=3;burst(px,py,3,"capital");shield=0}
 if(a>=39){endStory(false);return true}
 return false;
}
function lastLight(){
 if(!story||story.beat<2)return;
 const f=clamp((run.elapsed-32)/5,0,1);
 c.save();c.strokeStyle="#ff7357";c.lineWidth=2;
 c.beginPath();c.arc(px,py,70+270*(1-f),0,TAU);c.stroke();
 c.beginPath();c.moveTo(boss.x,boss.y);c.lineTo(px,py);
 c.lineWidth=f<1?2:115;c.stroke();if(f===1){c.lineWidth=52;c.strokeStyle="#fff4df";c.stroke()}
 c.restore();
}
function endStory(skip){
 if(story){
  stopInput();inSortie=paused=false;profile=story.original;kills=story.kills;selectedSlot=story.selectedSlot;story=null;$("flightDeck").hidden=true;
  document.body.classList.remove("story");$("pausePanel").hidden=true;
  run=emptyRun();enemies=[];boss=bossLock=null;bullets=[];fx=[];beams=[];openHangar();
 }
 $("opening").close();
 const first=!profile.intro;profile.intro=true;saveProfile();
 const deploy=()=>{if(first&&docked())launchSortie()};
 if(skip)deploy();
 else{
  $("epilogue").showModal();
  setTimeout(()=>{$("epilogue").close();deploy()},1600);
 }
}
function bindWar(){
$("opening").oncancel=$("epilogue").oncancel=e=>e.preventDefault();
$("replay").onclick=startStory;
$("enter").onclick=startStory;
$("skipStory").onclick=$("bypass").onclick=()=>endStory(true);
$("priority").onclick=()=>{
 if(!inSortie||paused||warp)return;
 run.priority=!run.priority;
 $("priority").textContent=run.priority?"BOSS LOCK · ON":"ESCORTS FIRST";
};
$("again").onclick=()=>{
 if(!receipt||pendingAd||!saveProfile())return;
 $("returnPort").click();launchSortie();
};
}
const nemesisArt=["boss2","boss3","finale"];
function portrait(sector,n){
 if(sector===4&&n===3)return icon(imgs.finale);
 const id=sector>=2&&n===3?nemesisArt[sector-2]:sector?"ice"+(n+2):"boss"+n;
 return "art/"+id+".webp";
}
