"""Play unmodified sectors using the Lv10 entry. Keep normal enemies, HP, shots and drops."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 p=setup(b,667,query='?ads=test&demo=10',dpr=2)
 ev=p.evaluate
 p.tap('#bomberSelect')
 for attempt in range(1,6):
    p.tap('#close')
    result=ev('''()=>{
      const s=run.signal
      let contact=0
      for(let i=0;i<60*132&&inSortie;i++){
        const active=s.state==="active"
        const clearing=s.state==="collected"||s.state==="skipped"
        const x=(active?s.x:1080)-px,y=(active?s.y:0)-py,d=Math.hypot(x,y)
        stick=d>36?{x:x/d,y:y/d}:null
        if(clearing&&run.elapsed>4&&!extractLeft)openHangar()
        update(1/60)
        if(!contact&&s.state==="active")contact=run.elapsed
        if(i%90===0&&inSortie)draw()
      }
      return {sortie:profile.sorties,type:s.type,state:s.state,start:contact,paid:s.received,elapsed:run.elapsed,cores:receipt?.cores,gold:receipt?.gold,result:$("resultTitle").textContent}
    }''')
    print(result)
    assert not ev("inSortie")
    p.tap('#returnPort')
 b.close()
