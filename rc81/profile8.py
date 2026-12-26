import sys;sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w);pass
 p=page(b,path=sys.argv[1],width=667,query="?ads=test&demo=20")
 e=p.evaluate
 e('profile.sector=4;choose("eternity")')
 p.tap('#close')
 cd=p.context.new_cdp_session(p);cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
 e("""()=>{window.cost={};for(let k of "draw update depthField horizon drawParallax warSky drawHostile drawShots drawShield3D drawBeams renderCraft drawLoot midfield renderRadar".split(" ")){let f=window[k];window[k]=(...args)=>{const a=performance.now(),r=f(...args);cost[k]=(cost[k]||0)+performance.now()-a;return r}}}""")
 print("4x CPU",e("""()=>new Promise(done=>{run.picks=2;run.tech=[1,0,1];run.elapsed=186;let start=performance.now(),n=0,peak=[0,0,0,0];function tick(now){
 [enemies.length,fx.length,bullets.length,voices].forEach((v,i)=>peak[i]=Math.max(v,peak[i]))
 if(++n<210)requestAnimationFrame(tick);else done({fps:210000/(now-start),quality,peak,hp})}requestAnimationFrame(tick)})"""))
 p.screenshot(path="shots/stress.jpg")
 print(e("cost"))
