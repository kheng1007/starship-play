"""Real-time input run on an unmodified page. No save seeding or simulation calls."""
import check
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as w:
    check.b=w.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader'])
    for width,height in [(667,375),(932,430)]:
        p=check.page(live=True)
        p.set_viewport_size(dict(width=width,height=height))
        p.tap('#equipTab')
        p.tap('.primaryAction')
        assert p.evaluate("profile.coins===45&&profile.slots.fighter[0].lv===2")
        p.tap('#fleetTab')
        p.tap('#close')
        session=p.context.new_cdp_session(p)
        r=p.locator('#joy').bounding_box()
        first=dict(x=r['x']+.80*r['width'],y=r['y']+.38*r['height'],id=1)
        for points in [[first],[first,dict(x=width-65,y=height-54,id=2)]]:
            session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=points))
        p.wait_for_timeout(750)
        assert p.evaluate("boost>0&&px>50&&py<0")
        session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        p.tap('#pauseBtn')
        time=p.evaluate("run.elapsed")
        p.wait_for_timeout(220)
        assert p.evaluate('run.elapsed')==time
        p.tap('#resumeBtn')
        p.wait_for_timeout(2000)
        p.screenshot(path=f'orbital-lab-v65-art/evidence/after/{width}/live.jpg',quality=94)
        p.tap('#hangarBtn')
        p.wait_for_timeout(200)
        print(width,p.evaluate('[run.elapsed,px,py,hp,shield,kills,extractLeft]'))
        assert p.evaluate('run.elapsed>2&&inSortie&&audioCtx.state==="running"')
        p.close()
    assert not check.issues,check.issues
    check.stress(667,375,2)
