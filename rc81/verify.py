import sys,zipfile
sys.path.insert(0,'../final-qa')
from pilot import *
zipfile.ZipFile('kit/Basic-Launch.zip').extractall('isolated')
with sync_playwright() as w:
 b=launch(w)
 p=b.new_page(viewport={'width':800,'height':450},has_touch=True);e=p.evaluate
 errors=[];p.on('pageerror',lambda a:errors.append(a.stack));p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 cd=p.context.new_cdp_session(p);cd.send("Network.enable");cd.send("Network.setCacheDisabled",{"cacheDisabled":True})
 cd.send('Network.emulateNetworkConditions',dict(offline=False,latency=60,downloadThroughput=1250000,uploadThroughput=250000))
 p.goto(base+'rc81/host.html');f=p.frames[1];f.wait_for_function('ready');print('ready ms',f.evaluate('performance.now()'))
 f.tap('#bypass');f.wait_for_function('run.elapsed>.7')
 print(f.evaluate('[inSortie,run.training,kind,profile.coins,sandboxAds,canOffer(),audioCtx.state]'))
 p.screenshot(path='shots/iframe.jpg')
 print('small',f.evaluate('''Array.from(document.querySelectorAll("body *")).filter(n=>n.getBoundingClientRect().height&&parseFloat(getComputedStyle(n).fontSize)<11&&Array.from(n.childNodes).some(x=>x.nodeType===3&&x.textContent.trim())).map(n=>[n.id,n.className,getComputedStyle(n).fontSize])'''))
 p.set_viewport_size(dict(width=450,height=800));p.wait_for_timeout(300);p.set_viewport_size(dict(width=800,height=450));p.wait_for_timeout(350);print(f.evaluate('[W,H,stick,boost]'))
 print('errors',errors);p.close()
 p=page(b,path='rc81/base/orbital-lab-v74',query='',manual=True);e=p.evaluate
 e('$("opening").close();profile.intro=true;profile.coins=15237;profile.cleared[2]=true;profile.owned.eternity=true;profile.hull.eternity=18;saveProfile();launchSortie();run.elapsed=30;update(.016);draw()')
 p.wait_for_timeout(300);p.screenshot(path='shots/old.jpg')
 old=e('localStorage[SAVE_KEY]')
 p.goto(base+'orbital-lab-v74/');p.wait_for_function('ready')
 print('migration',e('[profile.coins,profile.cleared,profile.hull.eternity,profile.sorties,profile.intro]'))
 assert old==e('localStorage["war8.starship.evolution.v73"]')
 p.close()
