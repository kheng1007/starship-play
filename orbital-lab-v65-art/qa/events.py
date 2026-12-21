"""Isolate time-sensitive cues without changing runtime code."""
import os
import check
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    check.b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"), args=["--enable-unsafe-swiftshader"])
    p = check.page()
    p.tap('#close')
    p.wait_for_function("audioCtx?.state==='running'")
    print(p.evaluate("""()=>{
        const ok=(v,m)=>{if(!v)throw Error(m)}
        for(let index=0;index<4;index++){
            resetSector()
            const e=enemies[4+index]
            e.x=225;e.y=0;e.wait=.01;enemies=[e];bullets=[];update(.02);draw()
            ok(arrival.name===(e.name||'IRONWING'),'arrival')
            if(index>=2){
                ok(e.telegraph>0,'telegraph')
                for(let i=0;i<41;i++)update(1/60)
            }
            ok(bullets.filter(b=>b.enemy).length===(index===0?1:3),'volley')
            damage(e,e.hp)
        }
        ok(run.bossKilled&&run.miniKills===3,'boss defeats')
        enemies=[];spawnClock=30;loot=[];bullets=[]
        openHangar()
        const hit=d=>{bullets.push({x:px,y:py,vx:0,vy:0,life:1,d,enemy:true});update(.01);draw()}
        hit(12);ok(!extractLeft&&shield===53,'interrupt')
        hit(53);ok(!shield&&rings.some(r=>r.blue),'break')
        for(let i=0;i<245;i++)update(1/60)
        draw();ok(shield>0&&t-chargeAt<.15,'charge')
        loot.push({x:px,y:py,age:0,coins:12,crystals:1,orange:1,red:1})
        update(.01);draw()
        ok(run.red===1&&run.orange===1&&pickup,'loot')
        for(let i=0;i<100;i++)layer(220,110,.12,.01)
        ok(voices<=16,'polyphony')
        return {voices,cues:Object.keys(lastSfx)}
    }"""))
    p.close()
    assert not check.issues,check.issues
