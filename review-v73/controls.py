from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width,dpr in [(667,2),(932,3)]:
    p=setup(b,width,dpr=dpr)
    ev=p.evaluate
    rect="""()=>{const r=joy.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,joy.firstElementChild.getBoundingClientRect().width]}"""
    ev('localStorage.clear()')
    p.goto(base+'play-v671/');p.wait_for_function('ready')
    raw=ev('profile.coins=0;saveProfile();localStorage.getItem(SAVE_KEY)')
    p.tap('#close');a=ev(rect);raw=ev("localStorage.getItem(SAVE_KEY)")
    p.goto(base+'orbital-lab-v73/');p.wait_for_function('ready')
    assert ev('profile.coins===0&&profile.v===70')
    p.tap('#close');x,y,d,k=ev(rect)
    assert max(abs(x-a[0]),abs(y-a[1]),abs(d-a[2]*1.1),abs(k-a[3]*1.1))<.05
    assert x>d/2 and y+d/2<p.viewport_size['height']
    ev('enemies=[];director.next=999;window.step=n=>{while(n--)update(1/60);driveHUD()}')
    client=p.context.new_cdp_session(p)
    def touch(t,*pts):
        client.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[dict(id=i,x=u,y=v) for i,(u,v) in enumerate(pts)]})
    touch('touchStart',(x+d*.48,y))
    assert ev('stick.x>.99')
    touch("touchMove",(x,y));p.wait_for_function("stick.x===0");assert ev('!stick.x&&!stick.y')
    touch('touchStart',(x,y),(width-90,y))
    touch('touchMove',(x+140,y),(width-90,y))
    p.wait_for_function("stick.x>.999")
    assert ev('step(15);boost&&stick.x>.999&&Math.abs(energy-3.75)<.001')
    touch('touchEnd')
    assert ev('step(15);!stick&&!boost&&!lock&&Math.abs(energy-3.85)<.001')
    for event in ["pointercancel","lostpointercapture","touchcancel","blur","pagehide","orientationchange"]:
        assert ev("""name=>{joy.dispatchEvent(new PointerEvent("pointerdown",{pointerId:81,buttons:1}));startBoost(82);joy.dispatchEvent(new PointerEvent(name,{pointerId:81,bubbles:true}));let clean=!stick&&!boost;setPaused(false);return clean}""",event)
    ev('step(60)');p.keyboard.down('Space')
    assert ev('step(239);energy>0&&boost')
    assert ev('step(1);energy===0&&lock===3&&!boost')
    assert ev('setPaused(true);step(600);lock===3')
    assert ev('setPaused(false);step(180);!lock&&energy===0')
    assert ev('step(149);exhausted')
    assert ev('step(1);!exhausted&&!boost')
    assert ev('step(450);energy===4&&!boost')
    p.keyboard.up('Space')
    ev("run.coins=50;px=gate.x;py=gate.y;step(110);$('returnPort').click()")
    p.tap('#settings')
    p.once('dialog',lambda dlg:dlg.dismiss());p.tap('#resetProgress')
    assert ev('profile.coins===50')
    p.once('dialog',lambda dlg:dlg.accept())
    with p.expect_navigation():p.tap('#resetProgress')
    p.wait_for_function('ready')
    assert ev('profile.coins===0&&profile.xp===0&&profile.cores===0&&localStorage.getItem(SAVE_KEY)===localStorage.getItem(BACKUP)')
    assert ev('localStorage.getItem(LEGACY_KEYS[0])')==raw
    print('PASS',width,dpr,a,[x,y,d,k])
    p.close()
 b.close()
