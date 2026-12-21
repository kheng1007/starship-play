from browser import *
with sync_playwright() as w:
 b=browser(w)
 print('Chromium',b.version,'headless, touch, RAF ms. 30 warmup + 240 measured intervals per sample')
 for width,dpr in [(w,d) for w in [932,667] for d in [1,2,3]]:
    for stress in [False,True]:
        p=setup(b,width,False,True,dpr=dpr)
        if stress:p.evaluate("profile.owned.siege=true;profile.owned.bomber=true;profile.conquered=true;profile.sector=1;choose('siege');profile.hull.siege=20;profile.slots.siege.forEach(it=>it.lv=20);refreshHangar()")
        p.tap('#close')
        print(width,dpr,'stress' if stress else 'flight',p.evaluate('''stress=>new Promise(resolve=>{
         let n=-30,ts=0,samples=[]
         function sample(now){
          if(n++>=0)samples.push(now-ts);ts=now
          stick={x:Math.cos(t*1.8),y:Math.sin(t*1.8)}
          if(stress){
           if(n%6===0)burst(px+120,py+60)
           while(bullets.length<90)bullets.push({enemy:true,x:px-300,y:py+Math.random()*360-180,life:1,vx:180,vy:0,d:5})
          }
          if(n<240)return requestAnimationFrame(sample)
          samples.sort((a,b)=>a-b)
          let avg=samples.reduce((a,b)=>a+b,0)/samples.length
          resolve({fps:+(1000/avg).toFixed(2),mean:+avg.toFixed(2),p95:+samples[227].toFixed(2),over25:samples.filter(x=>x>25).length,canvas:[cv.width,cv.height],alive:inSortie,audio:audioCtx?.state})
         }
         requestAnimationFrame(sample)
        })''',stress))
        p.close()
 b.close()
