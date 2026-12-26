import sys
sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w)
 p=page(b,width=932,manual=True,query='?ads=test&demo=20&opening=1');e=p.evaluate
 p.set_default_timeout(6500)
 p.tap('#enter');assert e('!!story');p.tap('#skipStory')
 p.tap('#eternitySelect');p.wait_for_timeout(550);p.tap('#equipTab')
 p.tap('#weaponSlots button:nth-child(10)');p.wait_for_timeout(390)
 p.screenshot(path='shots/shield.jpg')
 p.tap('#replay');p.tap('#skipStory')
 assert e('selectedSlot===9&&docked()')
 p.tap('#close')
 print('rounds',e("""()=>{
  const before=profile.slots.eternity[0].lv;
  const setup=tech=>{run.tech=tech;run.nextArc=0;run.arcs=[];bullets=[];
    enemies=[0,1,2,3,4].map((x)=>({...enemy(20*x,0),hp:100000,max:100000}))};
  for(let i=1;i<3;i++){
   setup([i,0,0]);let b={d:100,life:1};spread(b,0);
   if(bullets.length!==2||bullets[1].d!==10*(i+1)||Math.abs(Math.atan2(bullets[1].vy,bullets[1].vx)-Math.PI/15)>.001)throw Error('spread');
   setup([0,i,0]);b={d:100,life:1};
   for(const enemy of enemies)if(b.life)gunImpact(b,enemy);
   if(b.hits.length!==1+i||enemies[1].hp!==100000-(i===1?50:40))throw Error('pierce');
   setup([0,0,i]);gunImpact({d:40,life:1},enemies[0]);gunImpact({d:40,life:1},enemies[0]);
   if(new Set(run.arcs.map(a=>a.b)).size!==i+1||run.arcs.length!==i+1)throw Error('arc');
   if(Math.abs(100000-enemies[1].hp-.6*slotDef(0).dmg/slotDef(0).delay)>.001)throw Error('DPS');
  }
  return before===profile.slots.eternity[0].lv
 }"""))
 e('finishSortie("SHIP LOST");$("returnPort").click()')
 p.set_viewport_size(dict(width=1600,height=1090))
 e("""()=>{const el=document.createElement("main");el.style="inset:0;position:fixed;z-index:99999;background:radial-gradient(ellipse at center,#13263a,#040a13);display:grid;grid-template-columns:repeat(5,1fr);padding:22px 32px;gap:16px;color:white;font:600 18px sans-serif;letter-spacing:3px;text-align:center";
 el.innerHTML='<header style="grid-column:span 5;font:italic bold 32px sans-serif;letter-spacing:6px;color:#87deef;padding:16px">STARSHIP EVOLUTION　 /　 V8.0　　<span style="color:#f7d397">THE FINAL WAR</span></header>';
 for(let k of names){
 let cell=document.createElement('section');cell.style='background:linear-gradient(#09132766,#17273677);border:1px solid #324454;display:flex;flex-wrap:wrap;justify-content:space-evenly;align-items:center';
 for(let i of [2,0,1]){
 const im=previewHull(k,i);im.style.width=i===2?'248px':'117px';cell.append(im);
 if(i===2)cell.insertAdjacentHTML('beforeend','<div style="width:100%;padding:4px 0">'+ships[k].name.split(" · ")[0]+' <small style="color:#ffcf77">20</small></div>');
 }
 cell.insertAdjacentHTML('beforeend','<small style="width:100%;color:#8fb4cc;padding:7px">LV.01　　　 LV.10</small>');el.append(cell)}
 document.body.append(el)}""")
 p.screenshot(path='fleet.jpg',quality=95)
 p.close();b.close()
