import sys,math,os,time
sys.path.insert(0,'../audio-qa')
from capture import *
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH','/tmp/v74-browser')
with sync_playwright() as w:
 b=launch(w);errors=[]
 p=b.new_page(viewport=dict(width=1280,height=720),has_touch=True,record_video_dir='/tmp/rcVideo',record_video_size=dict(width=1280,height=720))
 p.set_default_timeout(6000)
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.goto(base+'orbital-lab-v74/');p.wait_for_function('ready')
 e=p.evaluate;wait=p.wait_for_timeout
 def snap(t):p.screenshot(path='shots/'+t+'.jpg',quality=92)
 wait(750);snap('title')
 p.tap('#enter');record(p,'rcSound')
 print('offset',e('recTime/1000'))
 r=p.locator('#joy').bounding_box();cx=r['x']+r['width']/2;cy=r['y']+r['height']/2
 def move(x,y):
  m=r['width']*.325/max(85,math.hypot(x,y))
  p.mouse.move(cx+(x*m),cy+(y*m))
 def hold():move(0,0);p.mouse.down()
 hold();seen=set();music=set();peak=0;active=True
 start=time.monotonic()
 while time.monotonic()-start<185:
  t,st,live,paused,x,y,gx,gy,age,song,voices,kills,hp=e('[run.elapsed,!!story,inSortie,paused,px,py,gate.x,gate.y,warp?.age,currentSong?.name,voices,kills,hp]')
  music.add(song);peak=max(peak,voices)
  if not live:
   if active:p.mouse.up();active=False
   if e("!!receipt"):break
   wait(80);continue
  if not active:hold();active=True
  if paused:
   p.mouse.up();active=False
   if e('$("tech").open'):
    print("cards",e("performance.now()/1000"));wait(2400);snap('choice');p.tap('.cards button:nth-child(3)');continue
   break
  if st:move(140*math.cos(t*.65),170*math.sin(t*.65))
  elif t<10:move(-635-x,-400-y)
  elif t<41:move(640*math.cos(t*.17)-x,510*math.sin(t*.17)-y)
  elif age is None:move(gx-x,gy-y)
  for stage,ok in [('flagship',st and t>10),('oblivion',st and t>29),('strike',st and t>37),('aegis',not st and t>16),('rift',age and age>.4)]:
   if ok and stage not in seen:print(stage,t,kills,hp,e("performance.now()/1000"));snap(stage);seen.add(stage)
  wait(70)
 p.mouse.up();wait(1250);snap('cargo')
 print('end',e('[receipt,profile.coins,inSortie,run.elapsed]'),music,peak,errors)
 if e('!!receipt'):
  p.tap('#returnPort');wait(740);snap('port');p.tap('#hullUpgrade');wait(500);p.tap('#forge .commit');wait(1050);snap('forge');p.tap('#forge > button');wait(700)
 finish(p,'rcSound');v=p.video;p.close();v.save_as('/tmp/rcScreen.webm');b.close()
