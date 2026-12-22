import sys
sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w);errors=[]
 def start(query='',width=667,path='orbital-lab-v74'):
  global p,e
  p=page(b,path,query,width,True);e=p.evaluate
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.set_default_timeout(5500)
 def snap(tag):
  p.wait_for_timeout(270);p.screenshot(path='frames/'+tag+'.jpg',quality=94)
 def launchShip(k):
  if k!='fighter':p.tap('#'+k+'Select')
  p.wait_for_timeout(400);p.tap('#close')
  assert e('inSortie&&kind')==k
 if 'settle' not in sys.argv:
  for ship in ['fighter','bomber','cruiser','lance','siege']:
   start('' if ship=='fighter' else '?ads=test&demo=20',667 if ship=='fighter' else 932)
   launchShip(ship)
   result=e("""()=>{let gold=195*Math.min(1.3,ships[kind].w/105);
    for(const cores of [0,1]){
     const reach=cores?390:gold
     for(const delta of [-.01,0,.01]){
      let x=reach+delta;loot=[{x,y:0,coins:17,cores,age:0}];updateLoot(1/60)
      if((loot[0].x<x)!==(delta<0))throw Error('reach '+x)
     }
    }
    loot=[];const add=enemies.find(regular),mini=enemies.find(o=>o.mini)
    Object.assign(boss,{x:185,y:-101,aggro:true});Object.assign(add,{x:-105,y:40});Object.assign(mini,{x:18,y:-160,aggro:true})
    enemies=[mini,boss,add];run.hunted=true;run.elapsed=180
    for(let i=0;i<22;i++){t+=1/60;updateMounts(1/60,null,false)}
    draw();return [gold,bossLock===boss,$('huntDetail').innerText]}""")
   assert result[1] and 'LOCK' in result[2],result
   if ship in ('fighter','siege'):snap(ship)
   ratios=e("""()=>{
    const [mini,hunter,add]=enemies
    for(const o of enemies)o.hp=o.max=1e8
    let results=[]
    for(const [list,goal,ratio] of [[[mini,hunter,add],hunter,6],[[mini,add],mini,6],[[hunter],hunter,10],[[add],add,10]]){
     enemies=list;mountState=[];const samples=loadout[kind].map(()=>[])
     for(let tick=0;tick<1500&&samples.some(a=>a.length<10);tick++){
      bullets=[];beams=[];t+=1/60;updateMounts(1/60,null,false)
      for(const shot of [...bullets,...beams]){
       const i=shot.i??mountState.findIndex((m,k)=>{const q=muzzle(k,m.a);return q.x===shot.origin.x&&q.y===shot.origin.y})
       if(samples[i].length<10)samples[i].push(shot.target)
      }
     }
     const counts=samples.map(a=>a.filter(o=>o===goal).length)
     if(samples.some(a=>a.length!==10)||counts.some(v=>v!==ratio))throw Error('allocation '+counts)
     results.push(counts)
    }
    hunter.x=3000;enemies=[add,hunter];updateMounts(1/60,null,false)
    if(bossLock)throw Error('range')
    hunter.x=190;hunter.hp=0;updateMounts(1/60,null,false)
    if(bossLock)throw Error('dead')
    return results
   }""")
   print(ship,result,ratios);p.close()
 assert not errors,errors
 if 'settle' in sys.argv:
  for case in ['death','extract','revive','skip','beta']:
   ad=case in ['revive','skip','extract']
   start('?ads=test' if ad else '',932 if case=='beta' else 667,'review-v74/out/public-beta-v74' if case=='beta' else 'orbital-lab-v74')
   if case=='beta':p.tap('#toPort')
   launchShip('fighter')
   e("""window.wallet=()=>[profile.coins,profile.cores,profile.xp];window.beforeCash=wallet()
    const mini2=enemies.find(o=>o.mini===2);damage(mini2,mini2.hp)
    window.lose=()=>{hp=0;defeat()};void 0""")
   if case in ('death','revive','beta'):
    e('damage(boss,boss.hp);loot.find(o=>o.cores===25).x=px;loot.find(o=>o.cores===25).y=py')
    assert e('yardOpen()&&profile.conquered&&!profile.victories.includes(4)')
   else:e('loot[0].x=px;loot[0].y=py')
   e('''loot.push({x:px,y:py,coins:1,cores:0,age:0},{x:900,y:900,coins:5000,cores:501,age:0})
   updateLoot(1/60);window.xpEarned=run.xp''')
   g,c=e('[run.coins,run.cores]')
   assert (g,c)==((211,5) if case in ('extract','skip') else (941,25)),(case,g,c)
   if case=='extract':
    e('px=gate.x;py=gate.y;gate.lock=0;gateStep(1/60);update(1.5)')
    assert e('inSortie&&warp&&!finishSortie("EXTRACTED")')
    e('update(.06)')
    assert e('profile.clearances.includes("bomber")&&records().includes(2)')
   else:
    e('lose()')
    if ad:
     assert e('$("wreck").open')
     p.tap('#revive')
     assert e('pendingAd&&!finishSortie("SHIP LOST")')
     p.tap('#simulate' if case=='revive' else '#skip')
     if case=='revive':
      assert e('run.revived&&hp===ships[kind].hp&&!receipt&&wallet().join()==beforeCash.join()')
      e('lose()')
     else:p.tap('#bank')
    assert e('!profile.clearances.includes("bomber")&&!records().includes(2)')
   gold=g if case=='extract' else g//2
   def check(n):
    assert e('[profile.coins-beforeCash[0],profile.cores-beforeCash[1],profile.xp-beforeCash[2]]')==[gold*n,c*n,e('xpEarned')]
    assert e('!inSortie&&!finishSortie("SHIP LOST")&&!finishSortie("EXTRACTED")')
    assert e('receipt.lost')==g-gold
    assert e('JSON.stringify(profile)===localStorage.getItem(SAVE_KEY)')
   check(1);snap(case)
   if ad:
    p.tap('#double');e('$("double").click()')
    p.tap('#skip' if case=='skip' else '#simulate')
    e('$("double").click()')
    check(1 if case=='skip' else 2)
    if case=='revive':snap('double')
   print(case,'picked',g,c,'lost',g-gold,'paid incl bonus',e('[profile.coins-beforeCash[0],profile.cores-beforeCash[1],profile.xp-beforeCash[2],receipt.doubled]'))
   raw=e('localStorage.getItem(SAVE_KEY)')
   p.reload();p.wait_for_function('ready')
   assert raw==e('JSON.stringify(profile)')
   if case=='death':assert e('yardOpen()&&!profile.clearances.includes("bomber")')
   p.close()
  start('',667,'release-qa/baseline/orbital-lab-v74')
  p.tap('#equipTab');p.tap('#itemDetail .commit');raw=e('localStorage.getItem(SAVE_KEY)')
  p.goto(base+'orbital-lab-v74/');p.wait_for_function('ready')
  assert e('JSON.stringify(profile)')==raw and e('profile.slots.fighter[0].lv===2')
  print('RC2 profile preserved exactly');p.close()
  assert not errors,errors
