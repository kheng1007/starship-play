from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width in (667,932):
  for old in ([True,False] if os.getenv("BASE") else [False]):
    errors=[]
    p=setup(b,width,old);p.on('pageerror',lambda e:errors.append(str(e)))
    ev=p.evaluate
    def shot(name):
        ev('draw()');p.wait_for_timeout(85)
        p.screenshot(path=shots/(name+str(width)+'.jpg'),quality=94)
    p.tap('#close')
    ev('window.advance=n=>{for(let i=0;i<n&&inSortie;i++)update(1/60)};advance(145);draw()')
    if old:shot('before');p.close();continue
    shot('after')
    print(width,ev('[W,H,gate,director.wave,enemies.length,Array.from(hudRects.values(),e=>[e.x,e.y,e.width,e.height])]'))
    ev('loot.push(...[14,36,14].map(coins=>({coins,age:0,x:px,y:py,cores:0})));advance(3);draw()')
    assert ev('!$("haul").hidden&&$("haul").getBoundingClientRect().top>document.querySelector(".stats").getBoundingClientRect().bottom')
    assert ev('Math.abs(W-document.querySelector(".map").getBoundingClientRect().right-8)<1.5')
    shot('gold')
    ev('px=camX=gate.x-205;py=camY=gate.y;advance(15)')
    shot('closed')
    ev('advance(155)')
    shot('rift')
    ev('px=gate.x-88;py=gate.y;advance(3)')
    assert ev('!!warp')
    ev('advance(22)');shot('pull')
    ev('advance(37)');shot('jump')
    ev('advance(50)')
    assert ev('!inSortie&&receipt&&!receipt.dead')
    snap(p,'bank'+str(width))
    p.tap('#returnPort');p.tap('#close')
    ev('advance(13);px=camX=WORLD.x-8;py=camY=-WORLD.y+15;advance(150)')
    shot('border')
    ev('hp=8;shield=0;advance(1)');shot('damage')
    assert not errors,errors
    p.close()
    p=setup(b,width,query='?ads=test&demo=20');ev=p.evaluate
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.tap('#sectorBtn');p.tap('[data-id="1"]');p.tap('#plot');p.tap('#siegeSelect');p.wait_for_timeout(410);p.tap('#close')
    ev('window.advance=n=>{for(let i=0;i<n&&inSortie;i++)update(1/60)};advance(62)')
    shot('atlas')
    ev('run.elapsed=174;run.warned=true;advance(350);draw()')
    shot('density')
    ev('advance(68)');shot('hunt')
    ev('px=camX=boss.x-285;py=camY=boss.y+85;advance(58)')
    shot('boss')
    print(width,'siege',ev('[director.wave,Array.from(director.forms),enemies.length,run.hunted,run.elapsed]'))
    assert not errors,errors
    p.close()
