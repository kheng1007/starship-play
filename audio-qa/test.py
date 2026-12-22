from capture import *
with sync_playwright() as w:
 b=launch(w);p=page(b,width=667);p.set_default_timeout(6800);e=p.evaluate
 wait=p.wait_for_timeout;tap=p.tap;check=p.wait_for_function
 tap('#settings');check('currentSong?.name==="hangar"')
 assert e('musicLevel===50&&volume===75&&audioCtx.state==="running"')
 e('window.ac=audioCtx;window.startSong=currentSong.src;startSong.playbackRate.value=80')
 wait(1850);assert e('startSong===currentSong.src&&startSong.loop')
 e('startSong.playbackRate.value=1')
 p.locator('#sound input.musicVolume').evaluate("(x)=>{x.value=34;x.dispatchEvent(new Event('input'))}")
 tap('#portSound');wait(350);assert e('mix.sfx.gain.value<.001&&mix.music.gain.value>.1')
 tap('#portSound');tap('#portSoundMusic');wait(350);assert e('mix.music.gain.value<.001&&mix.sfx.gain.value>.7')
 tap('#portSoundMusic');tap('#sound .gold');tap('#hullUpgrade');tap('#forge .boostOdds')
 check('pendingAd&&masterGain.gain.value===0');tap('#skip');check('!pendingAd&&masterGain.gain.value>.99')
 print('ad, gains, continuity',e('[musicLevel,volume,currentSong.src===startSong]'))
 tap('#forge > button');tap('#close');check('currentSong.name==="combat"')
 tap('#pauseBtn');wait(1300);p.screenshot(path='frames/pause.jpg')
 assert e('mix.score.gain.value<.28&&paused')
 print('priority',e("""()=>{for(let i=0;i<20;i++)layer(50,20,.5,.001);playSfx("hullLow");return [...liveVoices.values()]}"""))
 assert e('voices<=16&&[...liveVoices.values()].includes(5)')
 wait(1600);assert e('voices===0')
 tap('#resumeBtn');e('run.hunted=true;run.elapsed=181');check('currentSong.name==="boss"')
 e('damage(boss,boss.hp)');check('currentSong.name==="combat"')
 print('combat return',e('[ac===audioCtx,tracks.size]'))
 p.reload();check('ready');assert e('musicLevel===34&&volume===75&&sfxOn&&bgmOn')
 print("reload ok")
 for path,key in [("orbital-lab-v74","v72"),("review-v74/out/public-beta-v74","beta73")]:
  p=page(b,path,query="");e=p.evaluate;e("key=>{localStorage.removeItem(key==='v72'?'fleet.audio':'fleet.audio.beta');localStorage.setItem('starship.sfx.'+key,'off')}",key);p.reload();p.wait_for_function("ready");assert e("!bgmOn&&!sfxOn");print(key,"mute ok")
 b.close()
