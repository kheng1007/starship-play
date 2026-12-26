const protocols=[
 ["SCATTER","╲│╱","Twin side shots · ±12°",["20% each","30% each"]],
 ["PIERCE","≋➤","Rounds pass through armor",["1 extra hit · 50%","2 extra hits · 40%"]],
 ["ARC","ϟ","Chain lightning · 1s relay",["2 targets · 20% DPS","3 targets · 20% DPS"]]
];
function chooseTech(){
 stopInput();paused=true;
 const menu=$("tech");
 menu.innerHTML='<small>FIELD RESEARCH　/　'+(run.picks+1)+' OF 2　·　THIS SORTIE ONLY</small><h2>TACTICAL OVERDRIVE</h2><div class="cards"></div>';
 for(const [i,[name,icon,hint,scale]] of protocols.entries()){
  const b=document.createElement("button"),n=run.tech[i];
  b.innerHTML='<i>'+icon+'</i><strong>'+name+'　'+(n?'II':'I')+'</strong><span>'+hint+'</span><b>'+scale[n]+'</b>';
  b.onclick=()=>{
   if(!menu.open)return;
   run.tech[i]++;run.picks++;menu.close();paused=false;last=performance.now();
   playSfx("forge");say(name+" "+run.tech[i]+" ONLINE");
   $("activeTech").textContent=run.tech.map((v,i)=>v?protocols[i][0]+" "+v:"").filter(Boolean).join(" · ");
  };
  menu.querySelector(".cards").append(b);
 }
 menu.oncancel=e=>e.preventDefault();menu.showModal();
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
  for(const [time,msg] of [[0,"STEER · AUTO-FIRE IN RANGE"],[10,"MOVE TOWARD RED CONTACTS"],[20,"SWEEP UP GOLD · HOLD BOOST"],[26,"RESEARCH ONLINE IN 4s"],[40,"CYAN RIFT · 5s WITHOUT HULL DAMAGE"],[55,"HUNT RAZOR · EXTRACT TO EARN RAPTOR CLEARANCE"]]){
   if(run.elapsed>=time&&time>run.tipAt){run.tipAt=time;say(msg)}
  }
 }
 run.arcs=run.arcs.filter(a=>t-a.at<.2);
}
