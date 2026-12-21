"""Capture actual compositor frames. Drive with keyboard events in live RAF time."""
from browser import *
from tempfile import TemporaryDirectory
from pathlib import Path
import base64,subprocess
boss_run=os.getenv("BOSS_RUN")=="1"
with sync_playwright() as w, TemporaryDirectory(dir=shots.parent) as folder:
 b=browser(w)
 clips=[];pcm=bytearray()
 for i,query in enumerate(["?ads=test&demo=20"] if boss_run else ["","?ads=test&demo=10"]):
    os.environ["GAME_PATH"]="orbital-lab-v72/" if i or boss_run else "review-v72/out/public-beta-v72/"
    p=setup(b,932,live=True,query=query)
    p.evaluate('''async()=>{
     unlockAudio();await audioCtx.resume()
     const dest=audioCtx.createMediaStreamDestination(),r=new MediaRecorder(dest.stream,{mimeType:"audio/webm;codecs=opus"})
     masterGain.connect(dest)
     const parts=[]
     r.ondataavailable=e=>parts.push(e.data)
     const data=new Promise(resolve=>r.onstop=()=>{
       const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(parts))
     })
     window.stopFilm=()=>{r.stop();return data};window.recStart=Date.now()/1000;r.start()
    }''')
    client=p.context.new_cdp_session(p)
    frames=[]
    def receive(e):
        frames.append((e['metadata']['timestamp'],base64.b64decode(e['data'])))
        client.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
    client.on('Page.screencastFrame',receive)
    client.send('Page.startScreencast',dict(format='jpeg',quality=90,everyNthFrame=2))
    if boss_run:
        p.tap('#siegeSelect')
        p.wait_for_timeout(1120)
        p.tap('#close')
        for _ in range(3):p.tap('.map')
        for key in ['w','d','Space']:p.keyboard.down(key)
        p.wait_for_function("py < -1120", timeout=22000)
        p.keyboard.up('w')
        p.keyboard.up('Space')
        p.wait_for_function("px>1400 || run.bossKilled")
        p.keyboard.up('d')
        p.wait_for_function('run.bossKilled',timeout=18000)
        p.wait_for_timeout(1250)
        p.tap('#hangarBtn')
        p.wait_for_function('!inSortie',timeout=12000)
        assert p.is_visible('#returnPort') and p.evaluate('!receipt.dead&&run.bossKilled')
        # Static dialogs do not necessarily generate compositor events. Include the actual final frame.
        p.wait_for_timeout(420)
        end=p.screenshot(path=shots/"hunt-end.jpg",type="jpeg",quality=94)
        frames.append((p.evaluate("Date.now()/1000"),end))
        p.wait_for_timeout(1600)
        frames.append((p.evaluate("Date.now()/1000"),end))
    else:
        if not i:p.wait_for_timeout(1900);p.tap("#toPort")
        def tap(target,wait=1150):
            p.tap(target)
            p.wait_for_timeout(wait)
        p.wait_for_timeout(1050)
        if i:tap("#lanceSelect")
        tap('#sectorBtn',1650)
        tap('[data-id="1"]',1950)
        if i:tap('#plot')
        else:
            tap('[data-id="3"]')
            tap('#goBack',650)
            tap('#sectorProgress')
            p.keyboard.press("Escape")
            tap('#equipTab')
        p.tap('#close')
        p.wait_for_function('inSortie&&run.elapsed>.25')
        p.keyboard.down("s")
        p.keyboard.down("d")
        p.keyboard.down("Space")
        p.wait_for_timeout(1750)
        p.keyboard.up("Space")
        p.keyboard.up("d")
        p.keyboard.up("s")
        tap("#pauseBtn",980)
        tap("#resumeBtn",800)
    client.send('Page.stopScreencast')
    print(query or 'normal',len(frames),'frames in',round(frames[-1][0]-frames[0][0],2),'sec',p.evaluate('[kind,run.elapsed,hp,run.down,run.bossKilled]'))
    audio=base64.b64decode(p.evaluate("stopFilm()"))
    offset=max(0,frames[0][0]-p.evaluate("recStart"))
    raw=subprocess.check_output(["ffmpeg","-v","error","-i","pipe:","-ss",str(offset),"-f","s16le","-ac","2","-ar","48000","pipe:"],input=audio)
    n=round(24*(frames[-1][0]-frames[0][0]))*8000
    pcm.extend(raw[:n].ljust(n,b'\0'))
    p.close()
    clips.append(frames)
 b.close()
 sound=Path(folder)/'mix.pcm';sound.write_bytes(pcm)
 proc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','-','-f','s16le','-ar','48000','-ac','2','-i',str(sound),'-af','volume=4dB','-c:a','aac','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(shots.parent/('hunt.mp4' if boss_run else 'live.mp4'))],stdin=subprocess.PIPE)
 for frames in clips:
    for n in range(round(24*(frames[-1][0]-frames[0][0]))):
        proc.stdin.write(min(frames,key=lambda pair:abs(pair[0]-frames[0][0]-n/24))[1])
 proc.stdin.close()
 assert proc.wait()==0
