"""Isolate triggers from patrol RNG, then play out the real reward, damage and extraction code."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width,dpr in [(667,2),(932,1)]:
    p=setup(b,width,old=True,dpr=dpr)
    ev=p.evaluate
    p.goto(base+'play-v67/');p.wait_for_function('ready')
    raw=ev('''profile.clearances=["bomber"];profile.conquered=true;profile.coins=339;profile.owned.bomber=true;profile.slots.bomber[1].lv=16;profile.slots.bomber[1].miss=2;saveProfile();localStorage.getItem(SAVE_KEY)''')
    p.goto(base+os.getenv('GAME_PATH','orbital-lab-v70/'));p.wait_for_function('ready')
    assert ev('profile.conquered&&profile.owned.bomber&&profile.coins===339&&profile.victories.join()==="2"&&profile.slots.bomber[1].lv===16&&profile.slots.bomber[1].miss===2')
    assert ev("localStorage.getItem(LEGACY_KEYS[2])")==raw
    p.tap('#sectorProgress');snap(p,'records'+str(width));p.tap('#nextGoal')
    assert ev("$('permit').open&&$('permitName').innerText.includes('VANGUARD')")
    p.tap('#permit button:first-child')
    ev('''()=>{
    window.sim=n=>{for(let i=0;i<n;i++)update(1/60);if(inSortie)draw()}
    window.start=n=>{
     if(inSortie)finishSortie('EXTRACTED')
     if(!$('resultPanel').hidden)$('returnPort').click()
     profile=freshProfile();profile.sorties=n-1;refreshHangar()
     if(!launchSortie())throw Error("launch")
     enemies=[];spawnClock=9999;run.batteryAt=9999;px=camX=1050;py=camY=-400;toastUntil=0
     window.s=run.signal
    }
    window.fireEvent=n=>{start(n);sim(60*s.at+3)}
    }''')
    assert ev('''()=>{for(let i=1;i<=500;i++){
      const plan=planSignal(i)
      if(plan.at<30||plan.at>86||JSON.stringify(plan)!==JSON.stringify(planSignal(i)))return false
      for(let x of [-3300,0,3300])for(let y of [-2400,0,2400]){
        px=x;py=y;const pos=signalSite(plan)
        if(pos&&(Math.abs(pos.x)>3090||Math.abs(pos.y)>2190||len(pos.x,pos.y)<550))return false
      }
    }return true}''')
    ev('start(4);sim(1799)')
    assert ev('s.state==="waiting"&&run.elapsed<30')
    ev('sim(725)')
    assert ev('s.state==="active"&&s.type==="pod"')
    state=ev('JSON.stringify([s,run.elapsed,energy])')
    ev("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;sim(900)")
    assert ev('paused&&JSON.stringify([s,run.elapsed,energy])')==state
    ev('setPaused(false);sim(185);hp=65;px=camX=s.x-143;py=camY=s.y;sim(6)')
    snap(p,'pod'+str(width))
    ev('px=s.x;sim(16)')
    assert ev('hp===79&&s.state==="collected"&&run.coins===24&&!run.cores')
    snap(p,'repairs'+str(width))
    ev('sim(400);openHangar();sim(308)')
    assert ev('!inSortie&&receipt.gold===24&&profile.coins===104&&!finishSortie("EXTRACTED")')
    ev('fireEvent(5)')
    assert ev('s.type==="raid"&&s.state==="warning"')
    snap(p,'warning'+str(width))
    ev('sim(181);px=camX=s.x-236;py=camY=s.y;sim(33)')
    assert ev('s.state==="active"&&enemies.filter(e=>e.raider).length===3')
    snap(p,'raiders'+str(width))
    ev('for(const e of enemies)damage(e,999);sim(8)')
    assert ev('s.state==="collected"&&run.coins===56&&run.cores===0&&!loot.length')
    snap(p,'clearedRaid'+str(width))
    ev('paySignal(s);sim(150);hp=0;sim(1)')
    assert ev('!inSortie&&profile.coins===108&&receipt.gold===28&&!profile.cores')
    ev('fireEvent(5);sim(182);damage(enemies[0],999);openHangar();sim(305)')
    assert ev('s.state==="skipped"&&receipt.gold===0&&!enemies.length')
    ev('fireEvent(5);sim(185);boss.x=px+240;boss.y=py;enemies.push(boss);sim(10)')
    assert ev('s.state==="skipped"&&enemies.length===1&&!bullets.some(b=>b.raider)&&!run.coins')
    snap(p,'priority'+str(width))
    ev('fireEvent(4);sim(60*110)')
    assert ev('s.state==="skipped"&&run.warned&&run.coins===0')
    ev('fireEvent(5);sim(185);px+=1500;sim(5)')
    assert ev('s.state==="skipped"&&!run.coins&&!enemies.length')
    ev('start(2);sim(60*181)')
    assert ev('run.warned&&run.hunted&&s.state==="skipped"')
    ev('start(5);run.down=[1,2,3];run.bossKilled=true;finishSortie("SHIP LOST")')
    assert ev('profile.victories.length===0')
    ev('start(5);resetSector();for(const e of enemies.slice(4))damage(e,99999);finishSortie("EXTRACTED");$("returnPort").click()')
    assert ev('profile.victories.join()==="1,2,3,4"')
    ev('launchSortie();run.down=[1,1];finishSortie("EXTRACTED")');p.reload();p.wait_for_function('ready')
    assert ev('profile.victories.join()==="1,2,3,4"')
    p.tap('#sectorProgress');snap(p,'complete'+str(width))
    print('PASS import, records, 500 plans and edge positions, blackout pause, pod, raid, single payment, loss, escape, extraction, boss, hunt, replay',width,dpr)
    p.close()
 b.close()
