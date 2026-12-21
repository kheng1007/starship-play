from browser import *
with sync_playwright() as w:
 b=browser(w)
 p=setup(b,667)
 print(p.evaluate('''()=>{
 let results=[]
 for(let seedOffset=0;seedOffset<10;seedOffset++){
 profile=freshProfile();profile.sorties=seedOffset;refreshHangar();launchSortie()
 const target=enemies[4]
 let down=0
 for(let j=0;j<60*60&&inSortie;j++){
 let dx=target.x-px,dy=target.y-py,d=Math.hypot(dx,dy)||1
 if(target.hp>0){
 const r=clamp((d-152)/75,-1,1),v=Math.sqrt(1-r*r)
 stick={x:r*dx/d-v*dy/d,y:r*dy/d+v*dx/d}
 }else if(!run.cores){stick={x:dx/d,y:dy/d}}
 else{if(!extractLeft)openHangar();stick={x:-.8,y:-.55}}
 update(1/60)
 if(target.hp<=0&&!down)down=run.elapsed
 }
 results.push({route:seedOffset,kill:+down.toFixed(2),end:+run.elapsed.toFixed(2),hp:Math.round(hp),bank:receipt?.cores,result:$('resultTitle').textContent})
 if(inSortie)finishSortie('EXTRACTED')
 $('returnPort').click()
 }
 return results
}'''))
 b.close()
