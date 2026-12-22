"""Matched orbits. Harvested resources per active minute, before extraction or losses."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 for old in [True,False]:
    p=setup(b,932,old)
    p.on("pageerror",lambda e:print("ERROR",e))
    for k,lv,ice in [('fighter',1,0),('fighter',9,0),('bomber',10,0),('lance',10,1),('siege',20,1)]:
      metrics=p.evaluate("""([k,lv,ice])=>{
        profile.owned[k]=true;profile.owned.bomber=true;profile.victories=[3,4];profile.conquered=true
        profile.hull[k]=lv;profile.slots[k].forEach(s=>s.lv=lv);profile.sector=ice;choose(k)
        const sets=[]
        for(const speed of [.45,.85,1]){
          let n=0,bank=0,loss=0,core=0,total=0,near=0,flights=0,initial=kills
          profile.sorties=0
          while(n<3600){
            if(!inSortie){if(!$('resultPanel').hidden)$('returnPort').click();launchSortie();flights++}
            const a=run.elapsed*1.24
            stick={x:speed*Math.cos(a),y:speed*Math.sin(a)}
            update(1/60);n++
            if(n%60===0)for(const e of enemies)if(!e.boss&&!e.mini&&e.hp>0){
              total++;if(len(px-e.x,py-e.y)<540)near++
            }
            if(!inSortie||n===3600){bank+=run.coins;core+=run.cores;if(!inSortie)loss++}
          }
          if(inSortie)finishSortie('SHIP LOST')
          sets.push([speed,bank,core,kills-initial,loss,+(total/60).toFixed(1),+(near/60).toFixed(1)])
        }
        $('returnPort').click()
        return sets
      }""",[k,lv,ice])
      print(72 if old else 73,k,lv,ice,metrics)
    p.close()
