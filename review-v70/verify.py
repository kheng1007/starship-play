from browser import *
with sync_playwright() as w:
 b=browser(w)
 p=setup(b,667)
 ev=p.evaluate
 def goto(path):
    p.goto(base+path);p.wait_for_function('ready')
 assert ev('!selectSector(1)&&!yardOpen()')
 p.tap('#sectorBtn');snap(p,'locked');p.tap('#atlas>button')
 print(ev("""()=>{
   let report=[]
   for(let [i,u] of Rules.unlocks.entries()){
     const k=u.previous
     profile.coins=u.gold;profile.cores=u.cores
     profile.hull[k]=10;profile.slots[k][0].lv=10
     refreshHangar()
     if(!selectSector(i>1?1:0)||!launchSortie())throw Error('start')
     if(selectSector(0))throw Error('switch')
     run.down=[u.boss];finishSortie('SHIP LOST');$('returnPort').click()
     if(permits(u.ship).ready)throw Error('death')
     if(i>=2){selectSector(0);launchSortie();run.down=[u.boss];finishSortie('EXTRACTED');$('returnPort').click()
      if(permits(u.ship).ready||!selectSector(1))throw Error('wrong map')}
     launchSortie();damage(enemies[u.boss+3],999999);finishSortie('EXTRACTED');$('returnPort').click()
     if(!choose(u.ship)||profile.coins||profile.cores)throw Error('unlock '+u.ship)
     report.push(kind)
   }
   if(profile.victories.join()!=="2,3"||profile.iceVictories.join()!=="2,3")throw Error('record')
   return report
 }"""))
 p.tap('#sectorProgress');snap(p,'yard-log')
 goto('orbital-lab-v70/?ads=test&demo=10')
 assert ev('profile.owned.siege&&yardOpen()&&profile.hull.lance===10')
 goto('orbital-lab-v70/?ads=test&demo=20')
 assert ev('profile.owned.siege&&yardOpen()&&profile.hull.lance===20')
 before=ev('JSON.stringify(localStorage)')
 goto('review-v70/out/public-beta/?ads=test&demo=20')
 assert ev('profile.coins===80&&profile.kind==="fighter"&&!profile.owned.bomber&&!canOffer()&&!demoLevel&&!yardOpen()&&!$("testFlag")&&!$("testAd")&&validProfile(profile)')
 p.wait_for_selector('#brief[open]');snap(p,'welcome')
 p.tap('#toPort');p.tap('#settings');snap(p,'settings')
 p.tap('#notes');snap(p,'feedback')
 p.fill('textarea','Flight test');p.tap('#backNotes');p.tap('#sound .gold')
 snap(p,'fresh')
 p.tap('#equipTab');p.tap('#itemDetail .commit')
 assert ev('profile.coins===40&&profile.slots.fighter[0].lv===2')
 p.tap('#close');ev("for(let i=0;i<45;i++)update(1/60);draw()");snap(p,'first-flight')
 ev("run.coins=40;hp=0;update(.01)")
 assert ev('!inSortie&&profile.coins===60&&$("double").hidden&&!$("wreck").open')
 goto('review-v70/out/public-beta/')
 assert ev('!$("brief").open&&profile.coins===60')
 assert ev('b=>Object.entries(JSON.parse(b)).every(([k,v])=>localStorage.getItem(k)===v)',before)
 goto('orbital-lab-v70/')
 assert ev('profile.kind==="siege"&&profile.sector===1')
 p.tap('#settings');p.once("dialog",lambda d:d.dismiss());p.tap('#resetProgress')
 assert ev('profile.kind==="siege"')
 p.once("dialog",lambda d:d.accept());p.tap('#resetProgress');p.wait_for_function('ready && !profile.coins && !profile.owned.siege')
 assert ev('profile.kind==="fighter"&&profile.sector===0&&localStorage.getItem(SAVE_KEY)===localStorage.getItem(BACKUP)&&JSON.parse(localStorage.getItem(SAVE_KEY+".sim20")).hull.lance===20')
 goto('review-v70/out/public-beta/')
 assert ev('profile.coins===60')
 print("PASS cross-sector kills, death, extraction, paid unlocks, demos, beta guide, settings, feedback, isolation, test parameters, charge, death, reload, cancel & confirm reset")
