import sys;sys.path.insert(0,"../review-v74")
from browser import *
with sync_playwright() as w:
 b=browser(w)
 print("Chromium",b.version,"headless CSS width / DPR / setup / RAF 240 frames")
 for width,dpr in [(932,1)]:
  for path in ("war-qa/base/orbital-lab-v74","orbital-lab-v74"):
    busy=True;os.environ["GAME_PATH"]=path+"/";print(path)
    p=setup(b,width,live=True,dpr=dpr)
    if width==1366:p.set_viewport_size(dict(width=1366,height=768))
    if busy:p.evaluate("profile.intro=true;document.getElementById(\"opening\")?.close();profile.conquered=true;profile.sector=1;profile.hull.fighter=20;profile.slots.fighter.at(-1).lv=20;refreshHangar()")
    p.tap('#close')
    print(width,dpr,'stress' if busy else 'start',p.evaluate("""busy=>new Promise(resolve=>{
     if(busy){run.picks=2;run.elapsed=186;for(let i=0;i<6;i++)deploy(i%5,5,i*1.2);burst(px+180,py+130)}
     let n=-30,last,samples=[],tot=[0,0,0],peak=[0,0,0]
     function record(now){
      if(n++>=0){
        samples.push(now-last)
        const counts=[enemies.filter(e=>e.hp>0).length,fx.length,bullets.length]
        counts.forEach((v,i)=>{tot[i]+=v;peak[i]=Math.max(peak[i],v)})
      }
      last=now
      if(busy&&n%9===0)burst(px+145,py+73)
      stick={x:.6*Math.cos(t*1.45),y:.6*Math.sin(t*1.45)}
      if(n<240)return requestAnimationFrame(record)
      samples.sort((a,b)=>a-b)
      resolve({fps:+(240000/samples.reduce((a,v)=>a+v,0)).toFixed(2),p95:+samples[227].toFixed(2),mean:tot.map(v=>+(v/240).toFixed(1)),peak,quality,alive:inSortie})
     } requestAnimationFrame(record)
    })""",busy))
    p.close()
