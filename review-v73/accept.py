"""Browser runtime checks. Controlled fixtures isolate mechanics from player skill."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 errors=[]
 def page(width=932,**kwargs):
    global p,ev
    p=setup(b,width,**kwargs)
    p.on('pageerror',lambda e:errors.append(str(e)))
    ev=p.evaluate
 def launch():
    p.tap('#close')
    ev('window.advance=n=>{for(let j=0;j<n&&inSortie;j++)update(1/60)};draw()')
 def shot(tag):
    ev('draw()');p.wait_for_timeout(100)
    p.screenshot(path=shots/(tag+'.jpg'),quality=95)
 page(old=True)
 raw=ev('profile.coins=0;profile.hull.fighter=20;profile.slots.fighter.forEach(s=>s.lv=20);saveProfile();localStorage.getItem(SAVE_KEY)')
 p.goto(base+'orbital-lab-v73/');p.wait_for_function('ready')
 assert ev('!profile.coins&&!profile.owned.bomber&&!yardOpen()&&!$("hangarBtn")&&profile.hull.fighter===20')
 launch()
 ev('px=camX=boss.x-290;py=camY=boss.y;for(let i=0;i<1500&&inSortie&&!run.bossKilled;i++)update(1/60)')
 print('IRONWING',ev('[run.elapsed,hp,run.bossKilled,profile.coins,profile.conquered]'))
 assert ev('run.bossKilled&&yardOpen()&&JSON.parse(localStorage.getItem(SAVE_KEY)).conquered')
 p.reload();p.wait_for_function('ready')
 assert ev('!profile.coins&&yardOpen()')
 p.tap('#sectorBtn');p.tap('[data-id="1"]');p.tap('#plot')
 assert ev('profile.sector===1&&localStorage.getItem("starship.evolution.v72")')==raw
 p.close()
 page(667)
 ev('profile.hull.fighter=9;profile.slots.fighter[0].lv=9;profile.cores=18;profile.coins=4025;profile.clearances=["bomber"];profile.victories=[2,3];refreshHangar()')
 p.tap('#hullUpgrade');p.tap('#hullOffer .commit');p.tap('#equipTab');p.tap('#itemDetail .commit');p.tap('#fleetTab');p.tap('#bomberSelect');p.tap('#acquire')
 assert ev('profile.kind==="bomber"&&!yardOpen()&&!profile.coins&&!profile.cores')
 p.reload();p.wait_for_function('ready');assert ev('profile.owned.bomber&&profile.hull.fighter===10')
 print("purchase, upgrades, independent progression PASS")
 launch()
 print("fleet spawn samples",ev("""()=>{let result=[]
 for(let f=0;f<5;f++){
   enemies=[];const count=deploy(f,5,f)
   result.push([count,Math.round(Math.min(...enemies.map(distanceTo))),enemies.every(o=>outside(o.x,o.y))])
   if(!result[f][2]||count!==5)throw Error("formation")
 }
 return result}"""))
 assert ev("""()=>{const old=rand;rand=()=>.01
 const list=enemies=[0,135,270,405,540].map(x=>({...enemy(x,40),hp:1}))
 const before=kills
 damage(list[0],50);damage(list[0],50);rand=old
 return kills-before===4&&director.depth===3&&list[4].hp===1&&loot.length<=4}""")
 print('chain stops at 3',ev('[director.depth,director.chained,loot.length]'))
 shot('chain')
 assert ev("""()=>{const old=rand;rand=()=>.01;const start=boss.hp;
 const a=enemy(boss.x+10,boss.y),b=enemy(boss.x+30,boss.y);enemies=[boss,a,b]
 damage(a,500);damage(b,500);rand=old
 return boss.hp<start&&start-boss.hp<=boss.max*.002+.001}""")
 assert ev("""()=>{enemies=[];director.next=9999;run.batteryAt=9999;loot=[];bullets=[];
 const o=enemy(px+300,py-160);enemies.push(o);radarAt=-1;renderRadar()
 const [x,y]=bearing(o)
 const rgb=()=>rc.getImageData(x*1.75,y*1.75,1,1).data[0]
 if(rgb()<200)throw Error('missing enemy');damage(o,999);renderRadar()
 return rgb()<200&&distanceTo(gate)>660}""")
 print("radar death pixel and boss shock cap PASS")
 ev('advance(332);px=gate.x;py=gate.y;shield=0;bullets.push({enemy:true,x:px,y:py,vx:0,vy:0,d:1,life:1});advance(1)')
 assert ev('gate.lock>4.9&&!warp')
 ev('advance(290)')
 assert ev('!warp&&inSortie')
 ev('advance(18);window.frozen=[hp,run.coins,kills,run.elapsed,px,py];bullets.push({enemy:true,x:px,y:py,d:99999,life:1});loot.push({x:px,y:py,coins:500,cores:12})')
 p.keyboard.down("d");p.keyboard.down('Space')
 assert ev('advance(25);!!warp&&!paused&&!boost&&!finishSortie("EXTRACTED")&&!finishSortie("SHIP LOST")&&!setPaused(true)&&frozen.every((n,i)=>n===[hp,run.coins,kills,run.elapsed,px,py][i])')
 assert ev('advance(100);!inSortie&&!receipt.dead&&profile.coins===run.coins&&!finishSortie("EXTRACTED")')
 print('hull interruption, lock and exactly-once extraction PASS')
 p.close()
 page(query='?ads=test&demo=10')
 launch()
 ev('hp=0;update(1/60)')
 p.tap('#revive');p.tap('#simulate')
 assert ev('run.revived&&inSortie&&hp>0')
 ev('run.coins=111;run.cores=5;hp=0;update(1/60)')
 assert ev('receipt.dead&&receipt.gold===55&&receipt.cores===2')
 p.tap('#double');p.tap('#skip')
 assert ev('!pendingAd&&!receipt.doubled&&profile.coins===30055&&profile.cores===192')
 p.tap('#returnPort');launch()
 ev('run.coins=99;gate.lock=0;px=gate.x;py=gate.y;advance(101)')
 p.tap('#double');p.tap('#simulate')
 assert ev('receipt.doubled&&profile.coins===30253&&$("double").hidden')
 print('revive, half salvage, cancel and double once PASS')
 p.close()
 page()
 p.set_viewport_size(dict(width=1366,height=768))
 p.click('#close');p.keyboard.down('w');p.keyboard.down('d')
 ev('for(let n=0;n<170;n++)update(1/60)')
 assert ev('px>400&&py< -400&&cv.width===Math.round(1366*dpr)')
 shot('desktop');p.close()
 assert not errors,errors
 b.close()
