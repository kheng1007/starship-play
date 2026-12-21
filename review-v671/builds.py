"""Compare direct and orbiting attacks in the live game logic. No injected damage."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 p=setup(b)
 for row in p.evaluate('''()=>{
 const rows=[]
 for(let k of names)for(let mode of ["solo","second","missile","laser","shield","gate","escort","all"])for(let targetId of [1,2,3])for(let moving of [false,true]){
 profile=freshProfile();profile.kind=k;profile.owned[k]=true
 const solo=["solo","second","missile","laser","shield"].includes(mode)
 const slot=mode==="solo"?0:mode==="second"?1:profile.slots[k].findIndex(it=>it.type===mode)
 if(solo&&slot<0)continue
 profile.hull[k]=solo?1:10
 profile.slots[k].forEach((it,i)=>it.lv=solo?(i===slot?20:1):i===0?10:mode==="gate"?6:mode==="escort"&&it.type==="gun"?6:10)
 applyProfile();launchSortie()
 let target=enemies[4+targetId],down=0
 for(let n=0;n<5400&&inSortie;n++){
 const dx=target.x-px,dy=target.y-py,d=Math.hypot(dx,dy)||1
 if(target.hp>0){
 const r=clamp((d-213)/75,-1,1),s=moving?Math.sqrt(1-r*r):0
 stick={x:(r*dx-s*dy)/d,y:(r*dy+s*dx)/d}
 }else if(!run.cores){stick={x:dx/d,y:dy/d}}
 else{if(!extractLeft)openHangar();stick={x:-.5,y:.87}}
 update(1/60)
 if(target.hp<=0&&!down)down=run.elapsed
 }
 const end=inSortie?"timeout":$('resultTitle').textContent
 if(inSortie)finishSortie('TIMEOUT')
 rows.push([k,mode,target.name||"Ironwing",moving?"circle":"kite",Math.round(down*10)/10,Math.round(run.elapsed*10)/10,end])
 $('returnPort').click()
 }
 return rows
 }'''):print(*row)
 b.close()
