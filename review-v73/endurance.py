"""Continuous 60 Hz simulation. No invulnerability, no time skips, no fake radar contacts."""
from browser import *
with sync_playwright() as w:
 b=browser(w);errors=[]
 p=setup(b,932,query='?ads=test&demo=20')
 p.on('pageerror',lambda e:errors.append(str(e)))
 ev=p.evaluate
 ev('profile.sector=1;profile.sorties=Array.from({length:15},(_,i)=>i+1).find(n=>Rules.signalPlan(n).type==="raid")-1;profile.slots.fighter[0].lv=profile.slots.fighter[1].lv=1;refreshHangar()')
 p.tap('#close')
 ev("""window.watch=(seconds)=>{
 const start=run.elapsed;let sum=0,min=100,max=0,steps=0,leap=0
 while(inSortie&&run.elapsed<seconds){
   const a=run.elapsed*1.4
   stick={x:Math.cos(a)*.9,y:Math.sin(a)*.9}
   const x=boss.x,y=boss.y;update(1/60)
   const n=enemies.filter(regular).length
   leap=Math.max(leap,len(boss.x-x,boss.y-y));sum+=n;steps++;min=Math.min(n,min);max=Math.max(max,n)
 }
 if(inSortie)draw()
 return [+run.elapsed.toFixed(2),min,+(sum/steps).toFixed(1),max,Math.ceil(hp),Math.ceil(shield),run.hunted,Math.round(distanceTo(boss)),+leap.toFixed(2),run.signal.state,kills]
 }""")
 print('seconds min mean max regulars / hp shield hunted distance maxStep event kills')
 for sec in [30,60,120,165,180.32,188,195]:
    row=ev('watch('+str(sec)+')');print(row)
    if not ev('inSortie'): break
    if sec in (120,165,180.32,188):snap(p,'wave-'+str(int(sec)))
 assert row[0]>=188 and row[6] and row[8]<8
 assert ev('director.forms.size===5')
 p.close()
 p=setup(b,932,query='?ads=test&demo=20');p.on('pageerror',lambda e:errors.append(str(e)));ev=p.evaluate
 print('hull projection, hit radius, weapon range, exit distance min/max over 20 sorties')
 for kind in ['fighter','bomber','cruiser','lance','siege']:
    p.tap('#'+kind+'Select')
    data=ev("""()=>{let ex=[]
    for(let i=0;i<20;i++){
     if(!launchSortie())throw Error('launch')
     if(Math.abs(gate.x)>WORLD.x-gate.r||Math.abs(gate.y)>WORLD.y-gate.r||distanceTo(gate)<800)throw Error('illegal gate')
     ex.push(Math.round(distanceTo(gate)))
     hp=0;finishSortie('SHIP LOST');$('returnPort').click()
    }
    return [hullFraming(),ships[kind].w*.34,profile.slots[kind].map((s,i)=>slotDef(i).range||0),Math.min(...ex),Math.max(...ex)]}""")
    print(kind,data)
 p.tap('#close')
 print('outer cells, nearby count < 900 after 8s; isolated starts with fresh patrols')
 values=ev("""()=>{const counts=[];for(let x of [-4750,0,4750])for(let y of [-3400,0,3400]){
  if(!x&&!y)continue;px=camX=x;py=camY=y;enemies=enemies.filter(e=>e.mini||e.boss);director.next=0;
  for(let n=0;n<480;n++)update(1/60)
  if(!inSortie||Math.abs(px)>WORLD.x||Math.abs(py)>WORLD.y)throw Error('bound')
  counts.push([x,y,enemies.filter(e=>regular(e)&&distanceTo(e)<900).length,kills])
 }return counts}""")
 print(values)
 assert ev('WORLD.x===4950&&WORLD.y===3600')
 assert not errors,errors
 p.close();b.close()
