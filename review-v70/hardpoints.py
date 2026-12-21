from browser import *
with sync_playwright() as w:
 b=browser(w)
 p=setup(b)
 print(p.evaluate('''()=>{
 let sockets=0,visual=0,hits=0,damageTests=0,thresholds=0,maxError=0
 function check(t,msg){if(!t)throw Error(msg)}
 function near(a,b){let err=Math.abs(a-b);maxError=Math.max(maxError,err);check(err<.0001,[a,b])}
 for(let k of names){
 profile.owned[k]=true;choose(k);launchSortie()
 let w=ships[k].w
 for(let h of [1,10,20])for(let l of [1,10,20]){
 profile.hull[k]=h;profile.slots[k].forEach(it=>it.lv=l);applyProfile()
 for(let roll of [-1,0,1])for(let deg=0;deg<360;deg++){
 angle=deg*Math.PI/180;bank=roll
 const aim=angle+1.5
 const obj=enemy(px+Math.cos(aim)*210,py+Math.sin(aim)*210)
 obj.hp=obj.max=10000
 enemies=[obj];bullets=[];beams=[]
 mountState=frame(k).ports.map(([x,y],i)=>{
 const expectedX=px+(x*Math.cos(.285*roll)*Math.cos(angle)-y*Math.sin(angle))*w/320
 const expectedY=py+(x*(Math.sin(angle)*Math.cos(.285*roll)+Math.sin(.285*roll)/.78)+y*Math.cos(angle))*w/320
 const pos=mountPos(i);near(pos.x,expectedX);near(pos.y,expectedY);sockets++
 return {a:Math.atan2(obj.y-pos.y,obj.x-pos.x),flash:0,cd:0}
 })
 updateMounts(0,null,false)
 for(let [i,id] of loadout[k].entries()){
 const shot=id==='laser'?beams.find(r=>r.i===i):bullets[loadout[k].slice(0,i).filter(x=>x!=='laser').length]
 check(!!shot,id)
 const p=mountPos(i),m=mountState[i],reach=fixtures[id].length[Rules.visual(l)]
 near(shot.origin.x,p.x+Math.cos(m.a)*reach)
 near(shot.origin.y,p.y+Math.sin(m.a)*reach)
 if(id!=='laser')near(Math.atan2(shot.vy,shot.vx),m.a)
 const dmg=Math.round(({gun:9,laser:5,missile:35})[id]*[1,1.65,2.7,4.5,5.6][names.indexOf(k)]*Rules.grow(l)*10)/10
 near(id==='laser'?(10000-obj.hp)/beams.length:shot.d,dmg);damageTests++
 }
 if(deg%45===0){
 let n=0
 const drawImage=c.drawImage
 c.drawImage=function(img,...args){
 const id=loadout[k][n]
 if(id&&img===turret(id,Rules.visual(l))){
 const tip=new DOMPoint(fixtures[id].length[Rules.visual(l)],0).matrixTransform(c.getTransform())
 const shot=id==='laser'?beams.find(r=>r.i===n):bullets[loadout[k].slice(0,n).filter(x=>x!=='laser').length]
 near(tip.x,shot.origin.x);near(tip.y,shot.origin.y);visual++;n++
 }
 return drawImage.call(c,img,...args)
 }
 renderCraft();c.drawImage=drawImage
 check(n===loadout[k].length,'missing draw')
 }
 }
 for(let inside of [false,true]){
 const dir=inside?-.01:.01
 enemies=[];hp=ships[k].hp;shield=0;shieldDelay=2
 bullets=[{enemy:true,x:px+.34*w+dir,y:py,d:10,vx:0,vy:0,life:1}]
 update(.001);near(ships[k].hp-hp,inside?10*(1-armor(h)/100):0);thresholds++
 let e=enemy(px+200,py);e.s=100;enemies=[e];mountState.forEach(m=>m.cd=1)
 bullets=[{x:e.x+42+dir,y:py,vx:0,vy:0,d:10,life:1}]
 update(0);near(e.hp,inside?80:90);thresholds++
 }
 }
 finishSortie('EXTRACTED');$('returnPort').click()
 }
 return {sockets,damageTests,visual,thresholds,maxError}
}'''))
 b.close()
