"""Verify unchanged public entries and cold navigation in clean browser contexts."""
from browser import *
with sync_playwright() as w:
    b=browser(w)
    for entry in ['', 'play-v65-art/', 'play-v66/', 'play-v67/']:
        p=b.new_page()
        r=p.goto(base+entry,wait_until="domcontentloaded")
        assert r.ok and r.body()==(shots.parent.parent/entry/'index.html').read_bytes()
        print('Unchanged entry',base+entry,r.status)
        p.close()
    for i in range(3):
        p=setup(b,width=667,dpr=2,live=True)
        print('Fresh context, navigation through ready check (ms), requests, content bytes',p.evaluate('''()=>{
          const a=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
          return [Math.round(performance.now()),a.length,a.reduce((t,r)=>t+r.encodedBodySize,0)]
        }'''))
        p.close()
    b.close()
