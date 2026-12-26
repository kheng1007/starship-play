import sys;sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w);errors=[]
 p=page(b,'war-qa/base/orbital-lab-v74',query='',manual=True)
 p.set_default_timeout(25000);p.on('pageerror',lambda a:errors.append(a.stack))
 e=p.evaluate
 old=e("""()=>{Object.assign(profile,{coins:53211,cores:392,xp:3232,kind:'siege',conquered:true,iceConquered:true,sector:1,victories:[1,2,3,4],iceVictories:[2,4],sorties:28});for(const k of names){profile.owned[k]=true;profile.hull[k]=15;profile.slots[k][0].lv=14}volume=37;musicLevel=41;syncGain();document.querySelector('input:not(.musicVolume)').oninput();saveProfile();return localStorage[SAVE_KEY]}""")
 def go(path):
  p.goto(base+path);p.wait_for_function('ready || $("loading").textContent.includes("FAILED")');assert e("ready"),e('$("loading").textContent')
 def check(exp):
  if not e(exp):raise RuntimeError(exp)
 go('orbital-lab-v74/')
 print('migrated',e('[kind,profile.sector,profile.hull.siege,volume,musicLevel,profile.coins,SAVE_KEY]'))
 check('profile.veteran&&profile.intro&&profile.iceConquered&&profile.iceVictories.length===2&&profile.coins===53211&&profile.cores===392&&profile.slots.siege[0].lv===14&&volume===37&&musicLevel===41&&!profile.owned.titan')
 p.tap('#replay');check('story&&kind==="eternity"&&profile.slots.eternity.every(s=>s.lv===20)')
 p.tap('#skipStory');check('kind==="siege"&&profile.sorties===28&&docked()')
 assert old==e('localStorage["rc74.starship.evolution.v73"]')
 go('review-v74/out/public-beta-v74/?ads=test&demo=20');print('friend',e('[SAVE_KEY,profile.kind,profile.coins,sandboxAds]'))
 check('!sandboxAds&&!profile.intro&&profile.coins===80&&!canOffer()')
 p.tap('#bypass');check('inSortie&&run.training')
 go('orbital-lab-v74/?ads=test&demo=1')
 for k in e('names'):
  check('choose("'+k+'")&&writeUpgrade(-1)&&writeUpgrade(0)&&profile.hull[kind]===2&&profile.slots[kind][0].lv===2')
  check('launchSortie()&&frames[kind].every(f=>f.ports.length===FIXED[kind].length-1)')
  check('finishSortie("SHIP LOST")&&!finishSortie("SHIP LOST")')
  e('$("returnPort").click()')
 print('10 hull/gun upgrades, mount counts and 10 settlements PASS')
 for i in range(3):
  for j in range(3):
   check('launchSortie()')
   for idx,sec in [(i,30),(j,90)]:
    e('n=>{run.elapsed=n;update(.016)}',sec)
    check('paused&&$("tech").open&&!setPaused(false)')
    p.tap('.cards button:nth-child(%d)'%(idx+1))
   check('run.tech.join("")=="'+''.join(str([i,j].count(k)) for k in range(3))+'"&&!paused')
   e('finishSortie("SHIP LOST");$("returnPort").click()')
 print('all nine ordered tech pairs PASS')
 e('launchSortie();run.elapsed=30;update(.01)')
 p.tap('.cards button:nth-child(1)');p.tap('#priority');check('!run.priority')
 e('run.coins=201;run.cores=7;hp=0;defeat()')
 p.tap('#revive');p.tap('#simulate')
 check('inSortie&&run.revived&&run.picks===1&&run.tech[0]===1')
 old=e('[profile.coins,profile.cores]');e('hp=0;defeat()')
 check('receipt.dead&&receipt.gold===100&&receipt.cores===7&&receipt.lost===101')
 p.tap('#double');p.tap('#simulate');e('$("double").click()')
 p.tap('#again');check('inSortie&&!receipt&&run.picks===0&&!run.revived&&!run.tech.some(Boolean)')
 assert e('[profile.coins,profile.cores]')==[old[0]+200,old[1]+14]
 print('revive, priority, loss, double, retry PASS')
 e('finishSortie("SHIP LOST");$("returnPort").click();profile=freshProfile();profile.intro=true;profile.coins=2000000;profile.cores=9000;applyProfile()')
 for k in e('names.slice(1)'):
  check("""()=>{const k='%s',u=SHIP_UNLOCK[k];if(choose(k))return false;
   profile.hull[kind]=10;profile.slots[kind].forEach(s=>s.lv=10);profile.sector=u.sector||0;
   launchSortie();damage(enemies.find(e=>e.mini===u.boss),1e6);gate.x=px;gate.y=py;gate.lock=0;gateStep(.1);for(let i=0;i<94;i++)update(1/60);
   if(!receipt||!receipt.cleared)return false;$("returnPort").click();return choose(k)&&validProfile(profile)}"""%k)
 print('all 9 purchase gates with fixture payouts & simulated rift PASS')
 go('orbital-lab-v74/?ads=test&demo=20')
 e('choose("eternity");profile.sector=4;launchSortie();run.elapsed=180;run.picks=2;run.tech=[1,0,1]')
 print('soak',e("""()=>{let peaks=[0,0,0],max=0;for(let i=0;i<18000&&inSortie&&!paused;i++){stick={x:Math.cos(t*.24),y:Math.sin(t*.24)};update(1/60);if(i%90===0)draw();[enemies.length,bullets.length,fx.length].forEach((v,i)=>peaks[i]=Math.max(peaks[i],v));max=Math.max(max,run.arcs.length)}return [run.elapsed-180,peaks,max,kills,hp,boss.hp,profile.cleared]}"""))
 print('errors',errors);assert not errors
 p.close()
 p=b.new_page(viewport=dict(width=1366,height=768))
 p.goto(base+'orbital-lab-v74/');p.wait_for_function('ready');e=p.evaluate
 p.click('#bypass');p.keyboard.down("KeyD");p.wait_for_timeout(850);p.keyboard.up("KeyD")
 check('inSortie&&px>35&&getComputedStyle(joy).visibility==="hidden"')
 p.screenshot(path='shots/desktop.jpg');print('keyboard OK')
