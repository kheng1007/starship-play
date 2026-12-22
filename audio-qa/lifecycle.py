from capture import *
with sync_playwright() as w:
 b=launch(w);p=page(b);p.set_default_timeout(8000)
 p.tap('#settings');p.wait_for_function('currentSong?.name==="hangar"')
 e=p.evaluate
 e('window.original=audioCtx;window.count=1;window.high=1;const make=audioCtx.createBufferSource.bind(audioCtx);audioCtx.createBufferSource=()=>{const s=make();s.addEventListener("ended",()=>{if(s.loop)count--});let start=s.start.bind(s);s.start=(...a)=>{if(s.loop)high=Math.max(high,++count);start(...a)};return s};currentSong.src.addEventListener("ended",()=>count--)')
 for name in ['combat','boss','combat','hangar']*3:
  e('async name=>{nextPoll=Infinity;await cue(name)}',name)
  p.wait_for_timeout(2010)
  print(name,e('[count,high,tracks.size,original===audioCtx]'))
  assert e('count===1&&tracks.size<=2&&original===audioCtx')
 for hidden in ['true','false']:
  e('Object.defineProperty(document,"hidden",{configurable:true,value:'+hidden+'});document.dispatchEvent(new Event("visibilitychange"))')
  p.wait_for_timeout(300);print(hidden,e('audioCtx.state'))
  assert e('audioCtx.state')==('suspended' if hidden=='true' else 'running')
 b.close()
