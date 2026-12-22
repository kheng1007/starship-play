from capture import *
import time,math,sys
with sync_playwright() as w:
 b=launch(w);errors=[]
 p=b.new_page(viewport=dict(width=932,height=430),has_touch=True,record_video_dir='/tmp/cinemaAudio',record_video_size=dict(width=932,height=430))
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.goto(base+'orbital-lab-v74/?ads=test&demo=10');p.wait_for_function('ready')
 def snap(t):
  p.screenshot(path='frames/'+t+'.jpg',quality=93)
 def wait(n=950):p.wait_for_timeout(n)
 wait();p.tap('#settings');p.wait_for_function('currentSong?.name==="hangar"');print('offset',p.evaluate('performance.now()'));record(p,'gameaudio');wait(2400);p.tap('#sound .gold');snap('start');p.tap('#lanceSelect');wait();snap('vega');p.tap('#close');wait(350)
 r=p.locator('#joy').bounding_box();cx=r['x']+r['width']/2;cy=r['y']+r['height']/2
 p.mouse.move(cx,cy);p.mouse.down()
 p.evaluate("""()=>{window.stats=[];let last=performance.now();function tick(now){
 if(!inSortie)return
 stats.push([now-last,enemies.length,fx.length,t,voices,currentSong?.name]);last=now;requestAnimationFrame(tick)}requestAnimationFrame(tick)}""")
 milestones=[(2,'laser'),(29,'first30'),(105,'fleet'),(180,'pursuit')]
 start=time.monotonic();seen=set();lastLog=-10
 while time.monotonic()-start<390:
  state=p.evaluate('[t,hp,kills,director.chained,run.hunted,Math.round(distanceTo(boss)),boss.hp,Math.round(distanceTo(gate)),warp?.age,inSortie,paused,receipt,px,py,gate.x,gate.y,boss.x,boss.y,run.bossKilled]')
  t,hp,kills,ch,hunt,dist,bh,gd,age,live,paused,receipt,x,y,gx,gy,bx,by,dead=state
  if t-lastLog>9.9 or not live or paused:print(state[:12]);lastLog=t
  if not live or paused:break
  tx,ty=940*math.cos(.17*t),940*math.sin(.17*t)
  if 180<t<202 and bh>0:tx,ty=bx,by
  elif t>=202 or dead:tx,ty=gx,gy
  m=r['width']*.325/max(100,math.hypot(tx-x,ty-y))
  if age is None:p.mouse.move(cx+(tx-x)*m,cy+(ty-y)*m)
  for key,ok in [('boss',hunt and dist<390 and bh>0),('rift',dead and 148<gd<300),('pull',age and age>.18),('jump',age and age>.88),('chain',ch>0),('boost',10<t<12)]:
   if ok and key not in seen:snap(key);seen.add(key)
  if milestones and t>=milestones[0][0]:snap(milestones.pop(0)[1])
  if t>9 and 'speed' not in seen:p.keyboard.down('Space');seen.add('speed')
  if t>11.5 and 'release' not in seen:p.keyboard.up('Space');seen.add('release')
  wait(70)
 p.mouse.up();wait(1400);snap('settlement')
 print('STATS',p.evaluate("""()=>{let a=stats.slice(2);let dt=a.map(v=>v[0]).sort((a,b)=>a-b);return [a.length,1000*a.length/dt.reduce((x,y)=>x+y,0),dt[Math.floor(dt.length*.95)],Math.max(...a.map(v=>v[1])),Math.max(...a.map(v=>v[2]))]}"""))
 if not live and receipt and not receipt['dead']:
  p.tap('#returnPort');wait();p.tap('#hullUpgrade');wait()
  p.tap('#forge .boostOdds');wait();p.tap('#simulate');wait(1600);snap('after');assert p.evaluate('profile.hull.lance===11&&$("forge").open')
  p.tap('#forge > button');wait();p.tap('#close');wait(2600);snap('relaunch')
  print('RELAUNCH',p.evaluate('[inSortie,profile.hull.lance,run.elapsed]'))
 print("mix",p.evaluate("[Math.max(...stats.map(s=>s[4])),Array.from(new Set(stats.map(s=>s[5]))),tracks.size]"))
 finish(p,"gameaudio");v=p.video;p.close();v.save_as('/tmp/visual.webm');print('ERRORS',errors);b.close()
