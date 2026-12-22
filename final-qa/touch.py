"""Emulated mobile layout only. The engine remains Chromium, including for iPhone viewport tests."""
from pilot import *
browser=launch
with sync_playwright() as w:
 b=browser(w)
 for model in ['iPhone 14 Pro Max','Pixel 7']:
    opts=dict(w.devices[model]);opts.pop('default_browser_type',None)
    p=b.new_page(**opts);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('http://127.0.0.1:4180/review-v74/out/public-beta-v74/')
    p.wait_for_function('ready');assert p.is_visible('.rotate')
    s=p.viewport_size
    p.set_viewport_size(dict(width=s['height'],height=s['width']))
    p.tap('#toPort');p.tap('#sectorBtn');p.tap('[data-id="1"]');assert p.is_disabled('#plot')
    p.tap('#goBack');p.tap('#close');p.wait_for_function('inSortie')
    client=p.context.new_cdp_session(p)
    box=p.locator('#joy').bounding_box()
    x=box['x']+box['width']*.82;y=box['y']+box['height']/2
    client.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(id=1,x=x,y=y),dict(id=2,x=s['height']-100,y=y-18)]))
    p.wait_for_function('stick?.x>.9&&boost&&px>10')
    client.send('Input.dispatchTouchEvent',dict(type='touchCancel',touchPoints=[]))
    assert p.evaluate('!stick&&!boost')
    p.tap('#pauseBtn')
    clock=p.evaluate('run.elapsed');p.wait_for_timeout(450)
    assert p.evaluate('run.elapsed')==clock
    p.tap('#resumeBtn')
    p.wait_for_function('!paused&&inSortie')
    print('Chromium mobile emulation:',model,p.viewport_size,'portrait→guide→port→map→back→launch→dual touch→cancel→pause→resume',errors)
    assert not errors
    p.close()
