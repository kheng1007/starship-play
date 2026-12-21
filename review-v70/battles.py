from browser import *
with sync_playwright() as w:
 b=browser(w)
 for i,k in enumerate(['bomber','cruiser','lance','siege']):
  p=setup(b,667 if i==1 else 932,query='?ads=test&demo='+('10' if i<3 else '20'),dpr=2)
  p.tap('#sectorBtn')
  if not i:snap(p,'sectors')
  p.tap('#routes button:last-child')
  p.tap('#'+k+'Select')
  if i==1:snap(p,'fleet')
  p.tap('#close')
  print(p.evaluate("""i=>{const e=enemies[i+4];px=camX=e.x-302;py=camY=e.y+155
  for(let n=0;n<94;n++)update(1/60)
  draw();return [e.name,e.hp,e.telegraph,profile.sector]}""",i))
  snap(p,'boss'+str(i))
  p.evaluate('for(let n=0;n<78;n++)update(1/60);draw()')
  snap(p,'fight'+str(i))
  p.close()
