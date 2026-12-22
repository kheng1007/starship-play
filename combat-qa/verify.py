import sys
sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w);errors=[];baseline={}
 def load(path,width=667,q=''):
  global p,e
  p=page(b,path,q,width,True);e=p.evaluate
  p.on('pageerror',lambda x:errors.append(str(x)))
 def shot(name):
  p.wait_for_timeout(120);p.screenshot(path='frames/'+name+'.jpg',quality=93)
 for width in [667,932]:
  load('orbital-lab-v74',width)
  p.tap('#bomberSelect');shot('goals'+str(width))
  assert e('$("acquire").disabled&&document.querySelectorAll(".goal").length===5')
  e('$("permit").close();profile.hull.fighter=10;profile.slots.fighter[0].lv=10;profile.coins=3600;profile.clearances.push("bomber");refreshHangar()')
  p.tap('#bomberSelect');shot('progress'+str(width))
  assert e('document.querySelectorAll(".goal.done").length===4&&$("acquire").disabled')
  e('$("permit").close();profile.cores=16')
  p.tap('#bomberSelect');assert e('!$("acquire").disabled');p.tap('#acquire')
  assert e('profile.coins===0&&profile.cores===0&&profile.owned.bomber')
  print(width,'unlock partial & purchase OK')
  p.close()
  load('orbital-lab-v74',width)
  p.tap('#close');p.wait_for_function('audioCtx?.state==="running"')
  print(width,'targets',e('[0,30,60,120,135,150,165,179,180].map(t=>patrolTarget(t,t<30?0:t<60?1:t<120?2:t<180?3:4))'))
  assert e('director.starter&&enemies.filter(regular).length===10&&!enemies.some(o=>o.elite)')
  e('for(let i=0;i<150;i++)update(1/60);draw()');shot('opening'+str(width))
  e('''window.hitHull=()=>{bullets=[{x:px,y:py,vx:0,vy:0,life:1,d:1,enemy:true}];shield=0;shieldDelay=5;update(1/60);draw()};hp=26;hitHull()''')
  assert e('hp===25&&lastSfx.hullLow===undefined')
  e('hitHull();window.qaWarningAt=lastSfx.hullLow;hitHull()')
  assert e('hp===23&&qaWarningAt!==undefined&&lastSfx.hullLow===qaWarningAt')
  e('loot=[{x:px,y:py,coins:14,cores:0,age:0},{x:px,y:py,coins:14,cores:0,age:0}];updateLoot(1/60);for(let j=0;j<6;j++)update(1/60);draw()');shot('warning'+str(width))
  assert e('$("haul").innerText.includes("28 GOLD")&&parseInt($("hptext").innerText)<25')
  e('sfxOn=false;delete lastSfx.hullLow;hp=25;hitHull()')
  assert e('lastSfx.hullLow===undefined')
  print(width,'threshold, cooldown, mute, merged pickup OK')
  p.close()
 for old in (True,False):
  for ship,sector,lv in [('fighter',0,10),('fighter',0,1),('fighter',1,1),('siege',0,20)]:
   load('combat-qa/base/orbital-lab-v74' if old else 'orbital-lab-v74',932,'?ads=test&demo='+str(lv))
   if sector:e('profile.sector=1;refreshHangar()')
   if ship=='siege':p.tap('#siegeSelect')
   if not sector and lv==1:e('profile.slots.fighter[0].lv=10;refreshHangar()')
   p.wait_for_timeout(410);p.tap('#close')
   if not old:assert e('!director.starter')
   state=e('''for(let i=0;i<1200&&inSortie&&!paused;i++){stick={x:Math.cos(t*.24),y:Math.sin(t*.24)};update(1/60)}draw();JSON.stringify([px,py,hp,shield,kills,run,enemies.map(o=>[o.hp,o.x,o.y])])''')
   key=(ship,sector,lv)
   if old:baseline[key]=state
   else:
    assert baseline[key]==state,key
    print(key,'state identical')
    if ship=='siege':shot('advanced')
   p.close()
 assert not errors,errors
