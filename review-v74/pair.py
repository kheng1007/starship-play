from browser import *
with sync_playwright() as w:
 b=browser(w);errors=[];baseline={}
 for old in [True,False]:
  for k in ['fighter','siege','lance']:
   p=setup(b,932,old,query='?ads=test&demo=20' if k!='fighter' else '')
   p.on("pageerror",lambda e:errors.append(str(e)))
   ev=p.evaluate
   if k=='lance':
    p.tap('#sectorBtn');p.tap('[data-id="1"]');p.tap('#plot')
   if k!='fighter':p.tap('#'+k+'Select')
   p.wait_for_timeout(390);p.tap('#close')
   ev('window.step=n=>{for(let j=0;j<n&&inSortie;j++)update(1/60);if(inSortie)draw()}')
   def shot(tag,code):
    state=ev(code+';JSON.stringify([px,py,Z,hp,shield,kills,run,profile,enemies.map(e=>[e.x,e.y,e.hp]),bullets.map(b=>[b.x,b.y,b.d])])')
    if old:baseline[tag]=state
    else:assert baseline[tag]==state,tag
    p.screenshot(path=shots/(('73-' if old else '74-')+tag+'.jpg'),quality=94)
    print(old,tag,ev('[t,enemies.length,bullets.length,beams.length]'))
   if k=='fighter':
    shot('gun','step(151)')
    shot('fleet','run.elapsed=148;step(260)')
    for name,x,y in [('sun',2330,-1620),('ice',-2330,1250),('wreck',1470,2170),('deep',-3780,-2900)]:
     shot(name,f'px=camX={x};py=camY={y};draw()')
    shot('rift','gate.lock=0;px=camX=gate.x-211;py=camY=gate.y;draw()')
    shot('pull','px=gate.x-gate.r*.85;step(20)')
    shot('jump','step(42)')
    shot('bank','step(40)')
    assert ev('!inSortie&&!receipt.dead')
   else:
    shot('laser' if k=='lance' else 'missile','px=camX=boss.x-340;py=camY=boss.y+64;step(17)')
    if k=='lance':shot('boss','step(52)')
   p.close()
 assert not errors,errors
