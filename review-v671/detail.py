"""Check camera registration even after adaptive resolution changes, and take exact fixtures."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width,dpr in [(667,1),(667,2),(932,3)]:
    p=setup(b,width,dpr=dpr,query='?ads=test&demo=10')
    ev=p.evaluate
    p.tap('#bomberSelect');p.tap('#close')
    print(width,dpr,ev('''()=>{
      let n=0,worst=0;
      for(let tier of [1,10,20])for(let q of [0,1,2])for(let a of [0,-1,1.533,2.8]){
        angle=a;quality=q;scaleBuffer();thrust=.77;impactShake=2.1;bank=Math.sin(a);
        profile.hull.bomber=tier;profile.slots.bomber.forEach(it=>it.lv=tier);
        mountState=loadout.bomber.map((_,i)=>({a:a+i*1.2,cd:.1,flash:.08}));
        px=2950.5;py=-1540;camX=px+44;camY=py-26;
        const ctx=$("flightDeck").getContext('2d'),drawImage=ctx.drawImage;
        let i=0;
        ctx.drawImage=function(img,x,y,w,h){
          const id=loadout.bomber[i]
          if(id&&img===turret(id,Rules.visual(tier))){
            let size=fixtures[id].length[Rules.visual(tier)];
            let pt=ctx.getTransform().transformPoint({x:x+w*(24+size)/48,y:y+h/2})
            const r=ctx.canvas.getBoundingClientRect(), scale=r.width/ctx.canvas.width
            const tip=c.getTransform().transformPoint(muzzle(i,mountState[i].a))
            worst=Math.max(worst,Math.hypot(r.left+pt.x*scale-tip.x/dpr,r.top+pt.y*scale-tip.y/dpr))
            i++;n++
          }
          return drawImage.apply(ctx,arguments)
        }
        draw();ctx.drawImage=drawImage
        if(i!==3)throw Error("mount count")
      }
      if(worst>.01)throw Error("registration "+worst);
      return {n,worst,canvas:$("flightDeck").width}
    }'''))
    ev("""quality=2;scaleBuffer();profile.hull.bomber=10;profile.slots.bomber.forEach(it=>it.lv=10);
    enemies=[];px=py=camX=camY=0;angle=-.8;bank=.38;thrust=impactShake=0;mountState=[];draw()""")
    snap(p,'detail'+str(dpr))
    p.close()
 p=setup(b,667,dpr=2)
 ev=p.evaluate
 p.tap('#close')
 ev('enemies=[];spawnClock=999;window.tick=n=>{for(let i=0;i<n;i++)update(1/60);driveHUD()}')
 p.keyboard.down('Space');ev('tick(299)')
 assert ev('energy>0&&boost&&!lock')
 ev('tick(1)')
 assert ev('energy===0&&lock===3&&!boost')
 ev('tick(179)')
 assert ev('energy===0&&lock>0')
 ev('tick(1);tick(119)')
 assert ev('!lock&&energy<1&&exhausted')
 ev('tick(1)')
 assert ev('!exhausted&&!boost&&Math.abs(energy-1)<.00001')
 ev('tick(480)')
 assert ev('energy===5&&!boost&&$("boostbar").style.width==="100%"')
 p.keyboard.up("Space")
 print('PASS 300 frame burn, 180 frame lock, 600 frame refill, fresh press required')
 for rank in range(4):
    ev('''i=>{run.cores=0;resetSector();let e=enemies[i+4];enemies=[e];e.x=164;e.y=58;
    e.hp=1;arrival=null;fx=[];rings=[];wrecks.length=0;bullets=[];loot=[];mountState=[];damage(e,1);tick(22);draw()}''',rank)
    snap(p,'fracture'+str(rank+1))
    assert ev("run.cores+loot.reduce((a,o)=>a+o.cores,0)==="+str([1,3,8,20][rank]))
    ev("tick(100)")
 p.close()
 b.close()
