from browser import *
with sync_playwright() as w:
 b=browser(w);p=setup(b)
 for line in p.evaluate("""()=>{
 const rows=[]
 for(let sector of [0,1])for(let k of names){
  const result=[]
  for(let start of [5,41,506]){
   let gold=0,cores=0,n=0,sec=0
   while(sec<600){
    profile=freshProfile();profile.sector=sector;profile.owned.bomber=profile.owned[k]=true;profile.victories=[3];profile.kind=k;profile.sorties=start+n++;profile.hull[k]=20;profile.slots[k].forEach(s=>s.lv=20);refreshHangar();launchSortie()
    while(sec<600&&inSortie){update(1/60);sec+=1/60}
    if(inSortie)finishSortie('SHIP LOST')
    gold+=receipt.gold;cores+=receipt.cores
    $('returnPort').click();sec+=8
   }
   result.push([n,gold,cores])
  }
  rows.push([sector+1,k,...result])
 }
 return rows
 }"""):print(*line)
