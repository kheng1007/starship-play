from browser import *
with sync_playwright() as w:
 b=browser(w)
 p=setup(b)
 print('Real engine, fixed 60 Hz. Start from dock. Direct approaches with and without escorts. Time to kill, remaining hull/shield at kill or loss, bankable gold/cores after approach to wreck and 5s extraction, time to bank.')
 print('Ship, gear, target, spawns, state, seconds, hp, shield, gold, cores, trip seconds, result')
 for stats in p.evaluate('''()=>{
 const rows=[]
 for(let map of [0,1])for(let k of names)for(let level of [1,10,20])for(let id=0;id<4;id++)for(let spawns of [0,1]){
 profile=freshProfile();profile.sector=map;profile.owned.bomber=true;profile.victories=[3];profile.kind=k;profile.owned[k]=true;profile.slots[k].forEach(it=>it.lv=level);profile.hull[k]=level;refreshHangar()
 launchSortie();let target=enemies[id+4]
 if(!spawns){spawnClock=999;enemies=[target]}
 const fly=limit=>{let dx=target.x-px,dy=target.y-py,d=Math.hypot(dx,dy);stick=d>limit?{x:dx/d,y:dy/d}:null;update(1/60)}
 for(let i=0;i<60*180&&target.hp>0&&inSortie;i++)fly(196)
 let row=[k,level,target.name||'Ironwing',spawns,target.hp<=0?'win':'loss',+run.elapsed.toFixed(2),Math.max(0,Math.round(hp)),Math.round(shield)]
 for(let i=0;i<240&&!run.cores&&inSortie;i++)fly(10)
 stick=null
 for(let i=0;i<1200&&inSortie;i++){if(!extractLeft)openHangar();update(1/60)}
 if(inSortie)finishSortie('TIMEOUT (unbanked)')
 rows.push([...row,$('resultTitle').textContent.startsWith('TIMEOUT')?0:receipt.gold,$('resultTitle').textContent.startsWith('TIMEOUT')?0:receipt.cores,+run.elapsed.toFixed(2),$('resultTitle').textContent])
 $('returnPort').click()
 }
 return rows
}'''):print(*stats)
 b.close()
