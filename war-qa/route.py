import sys;sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w);p=page(b,manual=True,query="");e=p.evaluate
 e('$("opening").close()')
 sim="""([stage,variation,mode])=>{
 if(receipt)$("returnPort").click()
 if(stage===-1||mode==='new'){profile=freshProfile();profile.intro=true}
 if(stage>=0){
  const k=names[stage];profile.kind=k;profile.owned[k]=true;profile.sector=Math.floor(stage/2);
  profile.hull[k]=mode==='boss'?20:10;for(let s of profile.slots[k])s.lv=profile.hull[k]
 }
 if(!launchSortie())throw Error("launch")
 let first=null,down=null,start=kills,loss=false,contacts=0, maxTime=mode==='boss'?110:mode==='new'?185:60;
 let choices=[];
 for(let j=0;j<maxTime*60&&inSortie;j++){
  const a=run.elapsed, phi=a*(.17+variation*.015)+variation*.65;
  let x=640*Math.cos(phi),y=510*Math.sin(phi)
  if(mode==='boss'){
    if(distanceTo(boss)<410&&first===null)first=a
    if(boss.hp<=0&&down===null)down=a
    if(down===null){x=boss.x+180*Math.cos(a*1.1);y=boss.y+180*Math.sin(a*1.1)}
    else {x=gate.x;y=gate.y}
  }else if(mode==='route'){
   if(a<11&&!run.down.includes(1)){x=zone().mini[0].x;y=zone().mini[0].y}
   if(a>41){x=gate.x;y=gate.y}
  }
  const d=Math.max(60,len(x-px,y-py))
  if(!warp)stick={x:(x-px)/d,y:(y-py)/d}
  update(1/60);
  if($("tech").open){const i=(variation+run.picks)%3;choices.push(i);document.querySelectorAll(".cards button")[i].click()}
  if(paused)break
 }
 const data=[stage,variation,+run.elapsed.toFixed(2),kills-start,run.coins,run.cores,choices.join(''),receipt?.dead??'-',down&&+(down-first).toFixed(2),run.down,!!run.bossKilled]
 if(inSortie)finishSortie("SHIP LOST")
 return data
}"""
 for mode,items in [('boss',range(1,10,2)),('fleet',range(10)),('new',[-1]*9)]:
  for i,k in enumerate(items):print(mode,e(sim,[k,i,mode]))
 e('$("returnPort").click();profile=freshProfile();profile.intro=true')
 for i in range(6):
  print('route',e(sim,[-2,i,'route']))
  print(e('''()=>{$("returnPort").click();for(let j of [-1,0])while(currentTrack(j).lv<4&&offer(j).gold<=profile.coins)writeUpgrade(j);return [permits("bomber").ready,profile.coins,profile.cores,profile.clearances]}'''))
  if e('permits("bomber").ready'):print('purchase',e('choose("bomber")'));break
