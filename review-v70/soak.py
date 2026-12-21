from browser import *
with sync_playwright() as w:
 b=browser(w)
 p=setup(b,667)
 print(p.evaluate('''()=>{
 profile.owned.cruiser=true;profile.hull.cruiser=20
 profile.slots.cruiser.forEach(x=>x.lv=20)
 choose("cruiser");launchSortie()
 let max=[0,0,0,0],warned=false,hunt=false
 for(let j=0;j<60*600;j++){
 stick={x:Math.cos(t*.85),y:Math.sin(t*.85)}
 update(1/60)
 if(j%120===0)draw()
 if(!inSortie||!Number.isFinite(px+py+hp+shield))throw Error('aborted at '+t)
 warned||=run.warned;hunt||=run.hunted
 max=[bullets.length,fx.length,enemies.length,loot.length].map((n,i)=>Math.max(n,max[i]))
 }
 if(!warned||!hunt||!run.bossKilled)throw Error('missing hunt')
 const summary={elapsed:run.elapsed,hp,shield,kills,max,coins:run.coins,cores:run.cores,warned,hunt,conquered:profile.conquered}
 finishSortie('EXTRACTED');$('returnPort').click()
 profile=freshProfile();refreshHangar();launchSortie();stick={x:1,y:1}
 for(let j=0;j<1200;j++)update(1/60)
 if(!inSortie||px!==WORLD.x||py!==WORLD.y)throw Error('perimeter')
 draw()
 return {summary,corner:[px,py]}
}'''))
 b.close()
