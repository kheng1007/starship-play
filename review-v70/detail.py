"""Check camera registration even after adaptive resolution changes, and take exact fixtures."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width,dpr in [(w,d) for w in [667,932] for d in [1,2,3]]:
    p=setup(b,width,dpr=dpr,query='?ads=test&demo=10')
    ev=p.evaluate
    p.tap("#sectorBtn");p.tap("#routes button:last-child");p.tap("#"+("siege" if width==932 else "lance")+"Select");p.tap("#close")
    print(width,dpr,ev('''()=>{
      let n=0,worst=0;
      for(let tier of [1,10,20])for(let q of [0,1,2])for(let a of [0,-1,1.533,2.8]){
        angle=a;quality=q;scaleBuffer();thrust=.77;impactShake=2.1;bank=Math.sin(a);
        profile.hull[kind]=tier;profile.slots[kind].forEach(it=>it.lv=tier);
        mountState=loadout[kind].map((_,i)=>({a:a+i*1.2,cd:.1,flash:.08}));
        px=2950.5;py=-1540;camX=px+44;camY=py-26;
        const ctx=$("flightDeck").getContext('2d'),drawImage=ctx.drawImage;
        let i=0;
        ctx.drawImage=function(img,x,y,w,h){
          const id=loadout[kind][i]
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
        if(i!==loadout[kind].length)throw Error("mount count")
      }
      if(worst>.01)throw Error("registration "+worst);
      return {n,worst,canvas:$("flightDeck").width}
    }'''))
    ev("""quality=2;scaleBuffer();profile.hull[kind]=10;profile.slots[kind].forEach(it=>it.lv=10);
    enemies=[];px=py=camX=camY=0;angle=-.8;bank=.38;thrust=impactShake=0;mountState=[];draw()""")
    snap(p,'detail'+str(width)+'-'+str(dpr))
    p.close()
