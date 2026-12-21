from browser import *
with sync_playwright() as w:
 b=browser(w);p=setup(b,dpr=3);ev=p.evaluate
 for k in ev('names'):
  for level in [1,10,20]:
   print(k,level,ev("""([k,lv])=>{
   profile=freshProfile();profile.owned[k]=true;profile.hull[k]=lv;profile.slots[k].forEach(s=>s.lv=lv);choose(k)
   const {reach,range}=envelope()
   if(range<=reach+ships[k].w*.48||range>790)throw Error('bounds')
   for(let sector of [0,1])for(let moving of [0,1]){
    profile.sector=sector;launchSortie();enemies=[];run.batteryAt=0;spawnClock=999;update(1/60)
    let e=enemies[0];for(let i=0;i<60;i++)update(1/60)
    if(e.phase!=='lock'||e.hp!==e.max||len(e.x,e.y)<=reach)throw Error('lock')
    if(moving)stick={x:-Math.sin(e.heading),y:Math.cos(e.heading)}
    for(let i=0;i<268;i++)update(1/60)
    if((shield===shieldMax[k])!==!!moving||(!moving&&e.hp===e.max))throw Error([k,sector,moving,shield,e.hp,e.max])
    finishSortie("EXTRACTED");$("returnPort").click()
   }
   return [reach,range]}""",[k,level]))
 ev('profile.sector=1;launchSortie();enemies=[];run.batteryAt=0;spawnClock=999;for(let j=0;j<56;j++)update(1/60);draw()')
 snap(p,'lock')
