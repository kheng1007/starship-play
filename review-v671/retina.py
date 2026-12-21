from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width,dpr in [(932,3),(667,1)]:
    p=setup(b,width,dpr=dpr,query="?ads=test&demo=10")
    ev=p.evaluate
    p.tap('#bomberSelect')
    ev("profile.hull.bomber=9;profile.slots.bomber.forEach(s=>s.lv=9);refreshHangar()")
    p.tap('#hullUpgrade');p.tap('#hullOffer .commit')
    assert ev('profile.hull.bomber===10&&profile.slots.bomber[0].lv===9')
    snap(p,'refit'+str(width))
    ev("profile.hull.bomber=20;profile.slots.bomber.forEach(s=>s.lv=20);refreshHangar();launchSortie();toastUntil=0;$('toast').style.opacity=0")
    ev("""let foe=enemies[6];enemies=[foe];foe.x=218;foe.y=11;foe.wait=.18;foe.homeX=foe.x;foe.homeY=foe.y;
    stick={x:.3,y:-.37};for(let i=0;i<28;i++)update(1/60);draw()""")
    snap(p,'combatDPR'+str(dpr))
    assert ev('''()=>{
      const r=s=>document.querySelector(s).getBoundingClientRect()
      const visible=['.stats','.map','#course','.boost','#weaponHud','#pauseBtn','#hangarBtn','#joy','#kills']
      return visible.every(s=>r(s).top>=0&&r(s).left>=0&&r(s).bottom<=H+1&&r(s).right<=W+1)&&r('.map').bottom<=r('#course').top&&r('#weaponHud').right<r('.boost').left
    }''')
    ev("px=camX=WORLD.x-70;py=camY=0;enemies=[];bullets=[];fx=[];beams=[];arrival=null;stick=null;for(let i=0;i<15;i++)update(1/60);draw()")
    snap(p,'edge'+str(width))
    print('PASS HUD bounds, banked mixed tiers, refit',width,dpr)
    p.close()
 b.close()
