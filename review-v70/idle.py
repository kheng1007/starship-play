from browser import *
with sync_playwright() as w:
 b=browser(w);p=setup(b)
 print('Real simulation at 60Hz. Gold/core banked by 1/3/10/20 min. Single launch unless active, which repeats a boss route after 8s menus. Last column = time of first settlement. Unbanked holds shown separately.')
 for mode in ['idle','edge','corner','loop','active']:
  for row in p.evaluate("""mode=>{
 const rows=[]
 for(let sector of [0,1])for(let k of names)for(let lv of (mode==='idle'?[1,10,20]:[20])){
 let row=[mode,sector+1,k,lv],g=0,c=0,first=0,rest=0,target=null
 const start=()=>{
  profile=freshProfile();profile.kind=k;profile.owned[k]=true;profile.sector=sector;profile.owned.bomber=true;profile.victories=[3];profile.sorties=rows.length+Math.trunc(g/200);profile.slots[k].forEach(it=>it.lv=lv);profile.hull[k]=lv;
  refreshHangar();if(!launchSortie())throw Error("launch")
  target=enemies[4+(sector&&k==='fighter'?0:sector?1:2)]
 }
 start()
 for(let i=1;i<=72000;i++){
   if(!inSortie&&mode==='active'&&i>=rest)start()
   if(inSortie){
    if(mode==='loop')stick={x:Math.cos(t),y:Math.sin(t)}
    if(mode==='edge'||mode==='corner')stick={x:1,y:mode==='corner'?1:0}
    if(mode==='active'){
     let dx=target.x-px,dy=target.y-py,d=Math.hypot(dx,dy)||1
     if(!run.cores&&d>(target.hp>0?177:14))stick={x:dx/d,y:dy/d}
     else if(!run.cores)stick={x:dy/d,y:-dx/d}
     else{stick={x:Math.cos(t),y:Math.sin(t)};if(!extractLeft)openHangar()}
    }
    update(1/60)
    if(!inSortie){g+=receipt.gold;c+=receipt.cores;first||=i/60;rest=i+480;$('returnPort').click()}
   }
   if([3600,10800,36000,72000].includes(i))row.push(g+'/'+c)
 }
 rows.push(row.concat(+first.toFixed(1),inSortie?'cargo:'+run.coins+'/'+run.cores:'-'))
 if(inSortie){finishSortie("SHIP LOST");$("returnPort").click()}
 }
 return rows}""",mode):print(*row,flush=True)
