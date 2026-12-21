from playwright.sync_api import sync_playwright
from pathlib import Path
import os
shots=Path(__file__).parent/'frames'
base=os.getenv('GAME_SERVER','http://127.0.0.1:4174/')
def setup(b,width=932,old=False,live=False,query='',dpr=1):
    p=b.new_page(viewport={'width':width,'height':430 if width==932 else 375},has_touch=True,device_scale_factor=dpr)
    p.set_default_timeout(9000)
    p.on('pageerror',lambda e: print('ERROR',e))
    p.on('response',lambda r: print('BAD',r.url,r.status) if r.status>=400 else None)
    if not live:p.add_init_script('window.requestAnimationFrame=fn=>fn.name==="loop"?0:setTimeout(()=>fn(performance.now()),16)')
    p.goto(base+('play-v65-art/' if old else os.getenv('GAME_PATH','orbital-lab-v66/'))+query)
    p.wait_for_function('ready')
    return p
def snap(p,name):
    p.wait_for_timeout(440)
    p.screenshot(path=shots/(name+'.jpg'),quality=93)
def browser(w):
    return w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
if __name__=='__main__':
 with sync_playwright() as w:
    b=browser(w)
    for width in (932,667):
        p=setup(b,width,True)
        snap(p,'old-dock'+str(width))
        p.evaluate('launchSortie();for(let i=0;i<32;i++)update(1/60);draw()')
        snap(p,'old-flight'+str(width))
        p.close()
