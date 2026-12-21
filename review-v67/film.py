from browser import *
from tempfile import TemporaryDirectory
import subprocess
with sync_playwright() as w, TemporaryDirectory() as folder:
 b=browser(w)
 for i,level in enumerate([1,10,20]):
    p=setup(b,query='?ads=test&demo='+str(level))
    k=['fighter','bomber','cruiser'][i]
    p.evaluate("choose('"+k+"');profile.sorties=1;launchSortie()")
    if i==2:p.evaluate("boss.x=476;boss.y=-90;boss.hp=boss.max=17000")
    if i==1:p.evaluate("enemies[5].x=460;enemies[5].y=135;enemies[5].homeX=460;enemies[5].homeY=135")
    for frame in range(72):
        p.evaluate('''i=>{
         for(let j=0;j<2;j++){
           if(i===0&&j===0&&t<.01)startBoost("film");if(i===0&&t>.9)stopBoost();let dir=[-2.65,.1,-.27][i]+.9*Math.sin(t*2.6)
           stick={x:.79*Math.cos(dir),y:.79*Math.sin(dir)}
           update(1/48)
         }
         draw()
        }''',i)
        p.screenshot(type='jpeg',quality=90,path=Path(folder)/('%03d.jpg'%(i*72+frame)))
    p.close()
 b.close()
 subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','24','-i',folder+'/%03d.jpg','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(shots.parent/'combat.mp4')],check=True)
