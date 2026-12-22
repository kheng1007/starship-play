from pilot import *
with sync_playwright() as w:
 b=launch(w);states={}
 for old in (True,False):
  for ship in ('fighter','siege'):
   p=page(b,'final-qa/original' if old else 'orbital-lab-v74','' if ship=='fighter' else '?ads=test&demo=20',manual=True)
   ev=p.evaluate
   p.tap('#'+ship+'Select');p.wait_for_timeout(400);p.tap('#close')
   def sample(name,code):
    state=ev(code+';draw();JSON.stringify([px,py,Z,hp,shield,kills,run,profile,director.chained,enemies.map(e=>[e.x,e.y,e.hp]),bullets.map(b=>[b.x,b.y,b.d])])')
    if old:states[name]=state
    else:assert state==states[name],name
    print(old,name,ev('[t,hp,shield,kills,director.chained,enemies.length,bullets.filter(b=>b.missile).length]'))
    p.screenshot(path='frames/'+('old-' if old else 'rc-')+name+'.jpg',quality=93)
   ev('window.step=n=>{for(let j=0;j<n&&inSortie&&!paused;j++)update(1/60)}')
   if ship=='fighter':
    sample('gun','step(151)')
    sample('dense','run.elapsed=148;step(260)')
   else:
    sample('missile','px=camX=boss.x-340;py=camY=boss.y+64;step(17)')
    sample('boss','step(47)')
   p.close()
 p=page(b,manual=True);ev=p.evaluate
 p.tap('#lanceSelect');p.wait_for_timeout(400);p.tap('#close')
 for i in range(20):
  s=ev(pilot,600)
  if not s[9] or s[10]:break
 assert s[3]>0 and s[4] and not s[9] and not s[11]['dead']
 print('flight',s)
 expected=ev('[profile.coins+receipt.gold,profile.cores+receipt.cores]')
 p.tap('#double');p.tap('#simulate');p.wait_for_function('receipt.doubled')
 ev('$("double").click()');assert expected==ev('[profile.coins,profile.cores]')
 print('settlement once',expected)
 p.close()
 # Real legacy save emitted by the unmodified V7.4
 p=page(b,'final-qa/original','');ev=p.evaluate
 p.tap('#equipTab');p.tap('#itemDetail .commit')
 raw=ev('localStorage.getItem(SAVE_KEY)');assert raw
 p.goto(base+'orbital-lab-v74/');p.wait_for_function('ready')
 assert ev('JSON.stringify(profile)')==raw
 p.tap('#hullUpgrade');p.tap('#forge .commit')
 assert ev('profile.hull.fighter===2&&$("forge").open')
 p.reload();p.wait_for_function('ready')
 assert ev('profile.hull.fighter===2&&profile.slots.fighter[0].lv===2')
 assert ev('localStorage.getItem("starship.evolution.v73")')==raw
 print('V74 read, upgrade, RC persisted, original intact',ev('SAVE_KEY'))
 p.close()
 p=page(b,width=667);ev=p.evaluate
 ev('document.querySelector("#forge").style.maxHeight="205px"')
 p.tap('#hullUpgrade')
 ev('Math.random=()=>0;$("forge").scrollTop=60')
 pos=ev('$("forge").scrollTop')
 p.tap('#forge .commit');p.wait_for_timeout(450)
 print('scroll',pos,ev('$("forge").scrollTop'));assert pos>0 and pos==ev('$("forge").scrollTop')
 before=ev('JSON.stringify(profile)')
 ev('Storage.prototype.setItem=()=>{throw Error("quota")};void 0')
 p.tap('#forge .commit');assert before==ev('JSON.stringify(profile)') and ev('$("forge").open&&$("forgeStatus").innerText.includes("NO CHARGE")')
 print('save failure rolled back')
 p.close()
 for steer in (False,True):
  p=page(b,'review-v74/out/public-beta-v74','',667,True)
  p.tap('#toPort');p.wait_for_timeout(370);p.tap('#close')
  for j in range(6):
   if steer:p.evaluate(pilot,300)
   else:p.evaluate('for(let j=0;j<300&&inSortie&&!paused;j++)update(1/60);if(inSortie)draw()')
   state=p.evaluate('[t,hp,kills,run.coins,inSortie,receipt?.dead]')
   print('newbie',steer,state)
   if not state[4]:break
  p.close()
