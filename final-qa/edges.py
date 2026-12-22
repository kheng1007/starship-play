from pilot import *
with sync_playwright() as w:
 b=launch(w)
 for width in (667,932):
  p=page(b,'orbital-lab-v74','?ads=test',width,True);ev=p.evaluate
  p.context.new_cdp_session(p).send("Emulation.setSafeAreaInsetsOverride",{"insets":{"left":47,"right":47,"bottom":21}})
  p.tap('#close');p.wait_for_timeout(350)
  ev('window.check=audioCtx.createAnalyser();masterGain.connect(check);for(let i=0;i<110;i++)update(1/60);draw()')
  ev("playSfx('alarm')");p.wait_for_timeout(45)
  print(width,'audio',ev('''()=>{let a=new Float32Array(check.fftSize);check.getFloatTimeDomainData(a);return [audioCtx.state,Math.max(...a)]}'''))
  p.screenshot(path=f'frames/safe{width}.jpg',quality=93)
  boxes=ev('''[".stats",".hunt","#pauseBtn","#radar","#joy",".boost"].map(id=>{const r=document.querySelector(id).getBoundingClientRect();return [id,r.left,r.top,r.right,r.bottom]})''')
  print(width,boxes)
  for idx,(name,x,y,X,Y) in enumerate(boxes):
   assert x>=46 and y>=0 and X<=width-46 and Y<=p.viewport_size['height']
   for _,a,d,A,D in boxes[:idx]:assert x>=A or a>=X or y>=D or d>=Y
  ev('for(let i=0;i<1200&&!paused&&inSortie;i++)update(1/60)')
  assert ev('$("wreck").open')
  p.tap('#revive');p.tap('#simulate')
  assert ev('run.revived&&!paused&&hp===ships[kind].hp')
  ev('for(let i=0;i<2400&&!paused&&inSortie;i++)update(1/60)')
  assert ev('!inSortie&&receipt.dead&&!$("wreck").open')
  print('revive once OK')
  p.close()
