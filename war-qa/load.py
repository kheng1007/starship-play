import sys;sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w);p=page(b,width=667,manual=True,query="?ads=test&demo=20")
 e=p.evaluate
 e('profile.sector=4;choose("eternity");launchSortie()')
 for i in range(65):
  res=e("""()=>{for(let j=0;j<60&&inSortie;j++){
  let target=run.bossKilled?gate:boss,x=target.x-px+(run.bossKilled?0:180*Math.cos(run.elapsed*1.1)),y=target.y-py+(run.bossKilled?0:180*Math.sin(run.elapsed*1.1));
  let d=Math.max(60,len(x,y));if(!warp)stick={x:x/d,y:y/d};update(1/60);if($("tech").open)document.querySelector(".cards button:nth-child(2)").click()}
  if(inSortie)draw();return [run.elapsed,boss.hp,run.bossKilled,profile.cleared[2],inSortie]}""")
  if i==18:p.screenshot(path='shots/final.jpg')
  if not res[-1]:break
 print('final',res,e('[receipt,records(),$("routeReward").textContent]'))
 assert res[2] and res[3] and not res[4]
 p.screenshot(path='shots/victory.jpg')
 p.reload();p.wait_for_function("ready")
 assert e('profile.cleared[2]&&profile.logs[2].includes(4)')
 print('clear persisted')
 p.close()
 p=page(b,width=667,query="?ads=test&demo=20")
 e=p.evaluate
 e('profile.sector=4;choose("eternity")')
 p.tap('#close')
 cd=p.context.new_cdp_session(p);cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
 print("4x CPU",e("""()=>new Promise(done=>{run.picks=2;run.tech=[1,0,1];run.elapsed=186;let start=performance.now(),n=0,peak=[0,0,0,0];function tick(now){
 [enemies.length,fx.length,bullets.length,voices].forEach((v,i)=>peak[i]=Math.max(v,peak[i]))
 if(++n<210)requestAnimationFrame(tick);else done({fps:210000/(now-start),quality,peak,hp})}requestAnimationFrame(tick)})"""))
 p.screenshot(path="shots/stress.jpg")
