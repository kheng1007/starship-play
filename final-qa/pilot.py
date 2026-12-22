from playwright.sync_api import sync_playwright
import os
base='http://127.0.0.1:4180/'
def launch(w):
 return w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
def page(b,path='orbital-lab-v74',query='?ads=test&demo=10',width=932,manual=False):
 p=b.new_page(viewport=dict(width=width,height={667:375,932:430,1366:768}[width]),has_touch=True)
 p.on('pageerror',lambda e:print('ERROR',e))
 if manual:p.add_init_script('window.requestAnimationFrame=fn=>fn.name==="loop"?0:setTimeout(()=>fn(performance.now()),16)')
 p.goto(base+path+'/'+query);p.wait_for_function('ready')
 return p
pilot="""n=>{for(let i=0;i<n&&inSortie&&!paused;i++){
 let a=t*.17, x=940*Math.cos(a), y=940*Math.sin(a)
 if(t>180&&t<202&&boss.hp>0){x=boss.x;y=boss.y}
 else if(t>=202||run.bossKilled){x=gate.x;y=gate.y}
 let d=Math.max(100,len(x-px,y-py))
 if(!warp)stick={x:(x-px)/d,y:(y-py)/d}
 update(1/60)}
 if(inSortie)draw()
 return [Math.round(t*100)/100,hp,kills,director.chained,run.hunted,Math.round(distanceTo(boss)),boss.hp,Math.round(distanceTo(gate)),warp?.age,inSortie,paused,receipt]}"""
if __name__=='__main__':
 with sync_playwright() as w:
  b=launch(w)
  for ship in ['siege','lance','fighter']:
   p=page(b,'final-qa/original',manual=True)
   p.tap('#'+ship+'Select');p.wait_for_timeout(420);p.tap('#close')
   print(ship)
   for i in range(24):
    s=p.evaluate(pilot,600)
    if i in [2,17,18,19] or not s[9] or s[10]:print(s)
    if not s[9] or s[10]:break
   p.close()
