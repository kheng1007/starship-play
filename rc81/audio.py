import sys;sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w);p=page(b,query='?ads=test&demo=10');p.tap('#settings');e=p.evaluate
 p.wait_for_function('currentSong && [...sampleBank.values()].every(x=>x.buffer)')
 print(e('[sampleBank.size,currentSong.name,volume,musicLevel]'))
 for id in ['ui','gun','laser','missile','hit','boom','forge','fault','evolve']:
  p.wait_for_timeout(490);print(id,e('id=>{playSfx(id);return [lastSfx[id],voices]}',id))
 print('muted',e('toggleSound();[sfxOn,volume]'))
 e('toggleSound()')
 for hidden in ['true','false']:
  e('Object.defineProperty(document,"hidden",{configurable:true,value:'+hidden+'});document.dispatchEvent(new Event("visibilitychange"))')
  p.wait_for_timeout(400);print(hidden,e('audioCtx.state'))
