from playwright.sync_api import sync_playwright
import time,urllib.request
root="https://kheng1007.github.io/starship-play/"
for attempt in range(15):
 try:
  with urllib.request.urlopen(root+'play-v81/war.js',timeout=12) as resp:
   if b'initWar' in resp.read():break
 except Exception:pass
 time.sleep(9)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for suffix,selector,width in [('play-v81/','#bypass',932),('public-beta-v81/','#enter',667)]:
  p=b.new_page(viewport=dict(width=width,height=430 if width==932 else 375),has_touch=True)
  errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
  resp=p.goto(root+suffix,timeout=60000);print(resp.status,p.url);p.wait_for_function('ready',timeout=40000)
  if selector=='#close':p.tap('#eternitySelect')
  p.tap(selector);p.wait_for_function('inSortie&&run.elapsed>1&&currentSong?.name==="combat"',timeout=40000)
  data=p.evaluate('[kind,profile.hull[kind],SAVE_KEY,!!story,run.training,mountState.length,audioCtx.state,[...sampleBank.values()].filter(s=>s.buffer).length]')
  print(data,errors)
  assert data[-1]==13 and not errors
  if suffix=='public-beta-v81/':p.screenshot(path="shots/friend.jpg")
  p.close()
 for file in ['Basic-Launch.zip','vertical.mp4','landscape.mp4','playthrough.mp4']:
  r=urllib.request.urlopen(root+'play-v81/kit/'+file,timeout=55);data=r.read()
  print(file,r.status,len(data));assert data==open('kit/'+file,'rb').read()
