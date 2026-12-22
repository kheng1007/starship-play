import sys
sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w)
 p=page(b,width=932,manual=True,query='')
 e=p.evaluate;p.tap('#close')
 e('window.ramp=[];window.regularDeploy=deploy;deploy=function(f,n,a){ramp.push([run.elapsed,f]);return regularDeploy(f,n,a)};void 0')
 for i in range(6):
  state=e("""()=>{let sum=0;for(let n=0;n<1800&&inSortie;n++){
    const a=t*.37;stick={x:Math.cos(a),y:Math.sin(a)}
    update(1/60);sum+=enemies.filter(regular).length
    if(t<30&&enemies.some(o=>o.elite)) throw Error('early elite')
   }
   if(inSortie)draw()
   return [run.elapsed,hp,run.coins,kills,sum/1800,run.hunted,inSortie]}""")
  print('elapsed,hp,gold,kills,avgEnemies,hunted,active',state)
  if not state[-1]:break
 print('first new deployments by form',e('[0,1,2,3,4].map(i=>ramp.find(a=>a[1]===i)?.[0])'))
 assert e('ramp.every(([s,f])=>s>=[0,0,45,30,15][f])')
 p.close()
