from browser import *
old=os.getenv('OLD')=='1'
label='old' if old else 'new'
with sync_playwright() as w:
 b=browser(w)
 for width in (667,932):
  for k,lv,ice in [('fighter',0,0),('siege',20,0),('lance',10,1)]:
   p=setup(b,width,old,query=f'?ads=test&demo={lv}' if lv else '')
   def shot(tag):snap(p,f'{label}-{tag}-{width}')
   if ice:
    p.tap('#sectorBtn');p.tap('[data-id="1"]');p.tap('#plot')
   if lv:p.tap('#'+k+'Select')
   if k=='siege':shot('atlas-port')
   p.wait_for_timeout(450)
   p.tap('#close')
   p.evaluate('for(let n=0;n<28;n++)update(1/60);draw()')
   shot(k)
   print(width,k,p.evaluate('[ships[kind].w,Z,frame(kind).scale,frame(kind).box]'))
   if lv:
    p.evaluate('px=camX=boss.x-253;py=camY=boss.y+104;for(let n=0;n<69;n++)update(1/60);draw()')
    shot(k+'-boss')
   p.close()
 p=setup(b,932,old,True)
 p.tap('#close');p.keyboard.down('d');p.wait_for_function('inSortie&&px>110');p.keyboard.up('d')
 p.wait_for_timeout(1800);snap(p,label+'-real')
 print('flight',p.evaluate('[run.elapsed,hp,shield,run.coins,px]'))
