from browser import *
with sync_playwright() as w:
 b=browser(w)
 for old in [True,False]:
  if os.getenv('ONLY','')==('new' if old else 'old'):continue
  for width in (667,932):
   p=setup(b,width,old)
   def shot(name):
    snap(p,('old-' if old else 'new-')+name+'-'+str(width))
   def close():p.keyboard.press('Escape')
   shot('port')
   p.tap('#sectorBtn');shot('map');close()
   p.tap('#sectorProgress');shot('record');close()
   p.tap('#lanceSelect');shot('permit');close()
   p.tap('#settings');shot('settings');close()
   p.tap('#equipTab');shot('gear')
   p.tap('#close')
   p.evaluate("stick={x:.15,y:-.18};for(let n=0;n<39;n++)update(1/60);draw()")
   shot('hud')
   p.tap('#pauseBtn');shot('pause');p.tap('#resumeBtn')
   p.evaluate("run.coins=1234;run.cores=10;run.xp=123;finishSortie('EXTRACTED')")
   shot('report');p.close()
   p=setup(b,width,old)
   p.goto(base+('public-beta-v71/' if old else 'review-v72/out/public-beta-v72/'));p.wait_for_selector('#brief[open]');shot('guide')
   p.close()
   print('PASS',old,width)
