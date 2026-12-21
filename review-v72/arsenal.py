"""Controlled resources and a fixed failure roll. Flight, UI and save paths are production code."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 p=setup(b,667)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 ev=p.evaluate
 ev('profile.hull.fighter=9;profile.slots.fighter[0].lv=9;profile.coins=9999;refreshHangar()')
 p.tap('#equipTab')
 assert p.is_disabled('#itemDetail .commit')
 snap(p,'need-core')
 ev('profile.cores=18;refreshHangar()')
 p.tap('#itemDetail .commit');p.tap('#hullUpgrade');p.tap('#hullOffer .commit')
 assert ev('profile.hull.fighter===10&&profile.slots.fighter[0].lv===10&&profile.cores===16')
 print('PASS evolution',ev('[profile.hull.fighter,profile.slots.fighter[0].lv,profile.coins,profile.cores]'))
 assert ev('''()=>{const q=offer(0),before=profile.coins;writeUpgrade(0,false,()=>.995)
 return profile.slots.fighter[0].lv===10&&profile.coins===before-q.gold&&offer(0).normal===85}''')
 print('PASS pity, paid failure')
 ev("profile.coins=3600;profile.clearances=['bomber'];profile.victories=[2,3];refreshHangar()")
 p.tap("#fleetTab");p.tap("#bomberSelect");p.tap("#acquire")
 p.reload();p.wait_for_function('ready')
 assert ev('profile.owned.bomber&&!yardOpen()&&profile.coins===0&&profile.cores===0')
 print('PASS exact-price purchase does not buy a route')
 p.tap('#close')
 ev('''for(let i=0;i<28;i++)update(1/60);
  bullets.push({enemy:true,x:px+2,y:py,vx:0,vy:0,d:shield+1,life:.1});
  for(let i=0;i<7;i++)update(1/60);draw()''')
 assert ev('t-shockTime<.15&&shield===0&&hp<ships[kind].hp')
 snap(p,'shield-break')
 print('PASS break')
 p.close()
 p=setup(b,932,query='?ads=test&demo=20')
 p.on('pageerror',lambda e:errors.append(str(e)))
 ev=p.evaluate
 for k in ['fighter','bomber','cruiser','lance','siege']:
    p.tap('#'+k+'Select')
    print(k,ev('[hullFraming(),ships[kind].w*.34,profile.slots[kind].map((s,i)=>slotDef(i).range||0)]'))
    p.tap('#viewForms');snap(p,'forms-'+k);p.keyboard.press('Escape')
 p.tap('#close')
 ev('for(let i=0;i<9;i++)update(1/60);draw()')
 snap(p,'salvo')
 assert ev('bullets.some(b=>b.missile)&&bullets.some(b=>!b.enemy&&!b.missile)')
 p.close()
 p=setup(b,667)
 p.on('pageerror',lambda e:errors.append(str(e)))
 ev=p.evaluate
 ev("profile.coins=900;saveProfile();saveProfile();localStorage.setItem(SAVE_KEY,'{')")
 p.reload();p.wait_for_function('ready')
 assert ev('profile.coins===900')
 p.goto(base+'review-v72/out/public-beta-v72/?ads=test&demo=20');p.wait_for_function('ready')
 assert ev('!canOffer()&&!demoLevel&&!profile.owned.siege&&profile.coins===80&&profile.cores===0&&localStorage.getItem("starship.evolution.v72")!==localStorage.getItem(SAVE_KEY)')
 print('PASS fallback and public isolation')
 assert not errors,errors
 b.close()
