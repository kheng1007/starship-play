"""Actual circuit, automatic fire and kill effects without overriding enemy HP."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width,dpr in [(667,2),(932,1)]:
    p=setup(b,width,dpr=dpr,query="?ads=test&demo=10")
    p.tap('#bomberSelect')
    p.tap('#close')
    print(p.evaluate('''()=>{
      for(let n=0;n<5400&&inSortie&&boss.hp>0;n++){
        const dx=boss.x-px,dy=boss.y-py,d=Math.hypot(dx,dy)||1
        const r=clamp((d-213)/75,-1,1),s=Math.sqrt(1-r*r)
        stick={x:(r*dx-s*dy)/d,y:(r*dy+s*dx)/d}
        update(1/60)
      }
      for(let j=0;j<10;j++)update(1/60)
      draw()
      return [run.bossKilled,run.elapsed,hp]
    }'''))
    assert p.evaluate('run.bossKilled')
    snap(p,'victory'+str(width))
    p.close()
 b.close()
