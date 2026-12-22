import sys
sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w)
 for path in ['combat-qa/base/orbital-lab-v74','orbital-lab-v74']:
  p=page(b,path,'?ads=test&demo=20',932,True)
  p.tap('#siegeSelect');p.wait_for_timeout(430);p.tap('#close')
  result=p.evaluate("""()=>{for(let i=0;i<1200;i++){stick={x:.46*Math.cos(t*.65),y:.46*Math.sin(t*.65)};update(1/60)}
  draw();return [kind,t,hp,shield,kills,run.coins,enemies.length,bullets.length,inSortie]}""")
  print(path,result)
  assert result[-1] and result[1]>19.9 and result[4]>0
  if path.startswith('combat'):old=result
  else:
   assert result==old
   p.screenshot(path='frames/atlas.jpg',quality=94)
  p.close()
