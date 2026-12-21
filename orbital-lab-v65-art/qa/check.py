"""Run from repository root with python -m http.server 4173 running."""
from playwright.sync_api import sync_playwright
import json, os

root='http://localhost:4173/orbital-lab-v65'
issues=[]
freeze='window.requestAnimationFrame=fn=>fn.name==="loop"?0:setTimeout(()=>fn(performance.now()),16)'
fallback="""const original=HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:original.call(this,type,...args)}
window.AudioContext=window.webkitAudioContext=undefined;"""
def page(art=True,flat=False,live=False,width=932,height=430,dpr=1):
    p=b.new_page(viewport=dict(width=width,height=height),has_touch=True,device_scale_factor=dpr)
    p.set_default_timeout(6000)
    p.on('pageerror',lambda e:issues.append(str(e)))
    p.on('requestfailed',lambda r:issues.append(r.url))
    p.on('response',lambda r:issues.append(r.url) if r.status>=400 or not r.url.startswith('http://localhost:4173/') else None)
    if not live:p.add_init_script(freeze)
    if flat:p.add_init_script(fallback)
    p.goto(root+('-art' if art else '')+'/')
    p.wait_for_function('ready')
    assert p.evaluate('!!relief')!=flat
    return p

replay="""k=>{
 profile=freshProfile();profile.owned[k]=true;profile.kind=k;seed=718; t=kills=0;
 launchSortie();let result=[]
 for(let i=0;i<11100&&inSortie;i++){
  stick={x:Math.cos(i/73),y:Math.sin(i/73)}
  update(1/60)
  if(i%60===0||!inSortie){
    if(i%1200===0)draw()
    result.push(JSON.stringify([seed,px,py,angle,hp,shield,kills,run,profile,enemies,bullets,loot,mountState]))
  }
 }
 if(inSortie)finishSortie('EXTRACTED')
 $('returnPort').click()
 return result
}"""

def verify():
    for flat in [False,True]:
        old=page(False,flat);new=page(True,flat)
        for k in ['fighter','bomber','cruiser']:
            a=old.evaluate(replay,k);z=new.evaluate(replay,k)
            assert a==z,(k,len(a),len(z))
            print('2D' if flat else 'WebGL',k,len(a),'matched',json.loads(a[-1])[4:7])
        old.close();new.close()
    p=page()
    ev=p.evaluate
    assert ev("validProfile(profile)&&profile.coins===80&&!choose('bomber')&&audioCtx===null")
    for v in [64,65]:
        ev("""v=>{localStorage.clear();localStorage['starship.evolution.v64']=JSON.stringify({...freshProfile(),coins:64})
        localStorage['starship.evolution.v65']=v===65?JSON.stringify({...freshProfile(),coins:65}):'bad'}""",v)
        data=ev("[localStorage['starship.evolution.v64'],localStorage['starship.evolution.v65']]")
        p.reload();p.wait_for_function('ready')
        assert ev("profile.coins")==v
        assert ev("upgradeSlot(0)")
        p.reload();p.wait_for_function('ready')
        assert ev("profile.slots.fighter[0].lv===2") and data==ev("[localStorage['starship.evolution.v64'],localStorage['starship.evolution.v65']]")
    assert ev("""()=>{
      profile=freshProfile();profile.coins=5000;profile.xp=2500
      if(!choose('bomber')||profile.coins!==4150||!choose('cruiser')||profile.coins!==1650)return false
      if(!upgradeHull()||profile.coins!==1475||!upgradeSlot(0)||!advanceQuality(0)||evolveSlot(0,4))return false
      profile.plans.cruiser={orange:1,red:1}
      return evolveSlot(0,4)&&evolveSlot(0,5)&&profile.slots.cruiser[0].lv===2&&validProfile(profile)
       &&Object.values(profile.slots).map(a=>a.length).join()==='3,4,5'
    }""")
    assert ev("""()=>{
      launchSortie();enemies=[boss];run.elapsed=149.99;update(.02)
      if(!run.warned||run.hunted)return false
      run.elapsed=179.99;update(.02)
      if(!run.hunted||!boss.aggro||arrival.name!=='IRONWING')return false
      boss.x=px;boss.y=py;damage(boss,22000);update(.02)
      if(!run.bossKilled||!profile.conquered||run.orange!==1)return false
      enemies=[];spawnClock=20;openHangar()
      const before=profile.coins
      for(let i=0;i<301;i++)update(1/60)
      if(inSortie||profile.coins!==before+1000||finishSortie('EXTRACTED'))return false
      $('returnPort').click();launchSortie();run.coins=15;run.xp=25;const xp=profile.xp
      hp=0;update(.01)
      return !inSortie&&profile.coins===before+1007&&profile.xp===xp+25&&!finishSortie('SHIP LOST')
    }""")
    p.close()
    for flat in [False,True]:
        p=page(flat=flat);ev=p.evaluate
        p.tap('#settings')
        if not flat:p.wait_for_function("audioCtx?.state==='running'")
        p.tap('#portSound')
        assert ev('!sfxOn')
        ev("let input=$('sound').querySelector('input');input.value=35;input.dispatchEvent(new Event('input'))")
        p.tap('#portSound');p.tap('dialog .gold')
        assert ev('sfxOn&&volume===35&&(!audioCtx||!!masterGain)')
        p.reload();p.wait_for_function('ready')
        assert ev('volume===35&&sfxOn')
        p.tap('#close')
        session=p.context.new_cdp_session(p)
        box=p.locator('#joy').bounding_box()
        pt=dict(x=box['x']+box['width']*.78,y=box['y']+box['height']*.5,id=1)
        for points in [[pt],[pt,dict(x=750,y=300,id=2)]]:
            session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=points))
        assert ev('stick.x>0&&boost===5')
        session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        assert ev('!stick&&!boost&&cd===10')
        p.tap('#pauseBtn')
        assert ev("paused&&(update(1),run.elapsed===0)")
        p.tap('#resumeBtn')
        assert ev("!paused")
        p.set_viewport_size(dict(width=375,height=667))
        assert p.locator('.rotate').is_visible()
        p.set_viewport_size(dict(width=667,height=375))
        ev("Object.defineProperty(document,'hidden',{value:true});document.dispatchEvent(new Event('visibilitychange'))")
        assert ev("paused")
        p.close()
    print('Migration, saves, refits, pursuit, settlement, sound, touch, pause, rotation and visibility passed')
    assert not issues,issues

def stress(width=932,height=430,dpr=1):
    p=page(live=True,width=width,height=height,dpr=dpr)
    p.evaluate("profile.xp=5000;profile.coins=5000;choose('cruiser')")
    p.tap('#close')
    p.keyboard.down('d')
    p.wait_for_timeout(400)
    p.keyboard.up('d')
    assert p.evaluate('px>0')
    p.evaluate("""()=>{
      for(let [i,e] of enemies.entries()){
       e.x=px+240*Math.cos(i*.61);e.y=py+185*Math.sin(i*.61);e.hp=e.max=100000
      }
      for(let i=0;i<90;i++)bullets.push({x:px+250*Math.cos(i),y:py+170*Math.sin(i),vx:2,vy:0,life:30,d:1,enemy:true})
    }""")
    print(p.evaluate("""async()=>{
     let times=[],last=0,peak=0
     for(let i=0;i<211;i++){
      let now=await new Promise(requestAnimationFrame)
      if(i%6===0)burst(px+Math.sin(i)*180,py-100,1.4)
      if(i>10)times.push(now-last)
      peak=Math.max(peak,fx.length);last=now
     }
     times.sort((a,b)=>a-b)
     return {fps:200000/times.reduce((a,b)=>a+b),median:times[100],p95:times[189],max:times[199],peak,live:inSortie,bullets:bullets.length}
    }"""))
    assert not issues,issues
    p.close()

if __name__=='__main__':
    with sync_playwright() as w:
        b=w.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader'])
        print('Chromium',b.version)
        verify()
        stress()
