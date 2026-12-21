"""Fixed-step 300 seconds of play. Fresh profile, orbit & collect, auto-spend on guaranteed upgrades."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 for old in (True,False):
    p=setup(b,932,old)
    errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.tap('#close')
    result=p.evaluate("""()=>{
      let bank=0,unload=0,loss=0,track=[0,1,-1,2],turn=0,summary=[],thirty
      for(let n=0;n<18000;n++){
        if(!inSortie){
          if(receipt.dead)loss++
          bank+=receipt.gold
          $('returnPort').click()
          for(let i=0;i<10;i++){
             const j=track[turn%4],q=offer(j)
             if(!q||q.normal!==100||profile.coins<q.gold||profile.cores<q.cores)break
             if(!writeUpgrade(j,false))throw Error("upgrade")
             turn++
          }
          summary.push([Math.round(n/60),bank,profile.coins,turn,loss])
          if(!launchSortie())throw Error('launch')
        }
        const a=run.elapsed*.95
        stick={x:Math.cos(a)*.64,y:Math.sin(a)*.64}
        if(run.elapsed>45&&!extractLeft)$("hangarBtn").click()
        update(1/60)
        if(n===1799)thirty=[kills,run.coins,hp,shield,loss]
      }
      return {thirty,summary,kills,loss,turn,hull:profile.hull.fighter,weapons:profile.slots.fighter.map(x=>x.lv),bank}
    }""")
    assert not errors and result['turn']>=1,errors
    print('V7.1' if old else 'V7.2',result)
    p.close()
