"""Capture actual compositor frames. Drive with keyboard events in live RAF time."""
from browser import *
from tempfile import TemporaryDirectory
from pathlib import Path
import base64,subprocess
with sync_playwright() as w, TemporaryDirectory(dir=shots.parent) as folder:
 b=browser(w)
 clips=[]
 for i,query in enumerate(["","?ads=test&demo=10"]):
    p=setup(b,932,live=True,query=query)
    if i:p.tap('#bomberSelect')
    client=p.context.new_cdp_session(p)
    frames=[]
    def receive(e):
        frames.append((e['metadata']['timestamp'],base64.b64decode(e['data'])))
        client.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
    client.on('Page.screencastFrame',receive)
    client.send('Page.startScreencast',dict(format='jpeg',quality=90,everyNthFrame=2))
    p.wait_for_timeout(700)
    p.tap('#close')
    def steer(keys,until):
        for k in keys:p.keyboard.down(k)
        p.wait_for_function('n=>run.elapsed>=n||!inSortie',arg=until,timeout=16000)
        for k in keys:p.keyboard.up(k)
    if not i:
        steer(['w','a','Space'],.75);steer(['a'],1.52);steer(['w'],2);steer(['a'],2.9);steer(['s'],3.8);steer(['d'],4.8);steer(['w'],5.7);steer(['a'],6.7);steer(['s'],7.6)
    else:
        steer(['s','d'],3.8);steer(['d'],4.9);steer(['w'],5.7);steer(['a'],6.6);steer(['s'],7.5)
    p.wait_for_timeout(550)
    client.send('Page.stopScreencast')
    print(query or 'normal',len(frames),'frames in',round(frames[-1][0]-frames[0][0],2),'sec',p.evaluate('[kind,run.elapsed,hp,run.down]'))
    p.close()
    clips.append(frames)
 b.close()
 proc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','-','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(shots.parent/'live.mp4')],stdin=subprocess.PIPE)
 for frames in clips:
    for n in range(round(24*(frames[-1][0]-frames[0][0]))):
        proc.stdin.write(min(frames,key=lambda pair:abs(pair[0]-frames[0][0]-n/24))[1])
 proc.stdin.close()
 assert proc.wait()==0
