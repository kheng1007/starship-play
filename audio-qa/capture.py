import sys,time,base64
sys.path.insert(0,'../final-qa')
from pilot import *
def record(p,name):
 p.evaluate("""()=>{const dst=audioCtx.createMediaStreamDestination();masterGain.connect(dst)
 window.parts=[];window.rec=new MediaRecorder(dst.stream,{mimeType:"audio/webm;codecs=opus",audioBitsPerSecond:160000});
 rec.ondataavailable=e=>parts.push(e.data);window.recTime=performance.now();rec.start(1000)}""")
def finish(p,name):
 raw=p.evaluate("""()=>new Promise(r=>{rec.onstop=()=>{let f=new FileReader;f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(new Blob(parts))};rec.stop()})""")
 open('/tmp/'+name+'.webm','wb').write(base64.b64decode(raw))
 print('record ms',p.evaluate('performance.now()-recTime'))
if __name__=='__main__':
 with sync_playwright() as w:
  b=launch(w);p=page(b,width=667);p.set_default_timeout(5000);e=p.evaluate
  p.on('console',lambda msg:print(msg.text[:160]) if msg.type in ('warning','error') else None)
  p.tap('#settings');p.wait_for_timeout(1400)
  print(e('[theme,currentSong?.name,audioCtx.state,musicLevel,volume]'))
  p.screenshot(path='frames/audio.jpg')
  p.tap('#portSoundMusic');p.wait_for_timeout(400);record(p,'sounds')
  for group in ['gun gun gun gun','missile','laser laser laser','plink hit shield break','boom elite chain','contact lock acquire alarm hullLow','drive fault charge','pickup rare forge evolve','bossBoom rupture collapse cascade','warp','extracted','lost ui']:
   print(group)
   for sound in group.split():
    e('id=>playSfx(id)',sound);p.wait_for_timeout(dict(gun=167,laser=195,rupture=250,collapse=460,warp=1700,extracted=1800).get(sound,690))
   p.wait_for_timeout(470)
  finish(p,'sounds');b.close()
