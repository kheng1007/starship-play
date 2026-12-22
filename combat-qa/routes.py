import sys,json,statistics as st
sys.path.insert(0,'../final-qa')
from pilot import *
mode=sys.argv[1]
with sync_playwright() as w:
 b=launch(w);rows=[]
 for width in [667,932]:
  p=page(b, 'combat-qa/base/orbital-lab-v74' if mode=='base' else 'orbital-lab-v74','',width,True)
  p.evaluate('window.original=structuredClone(profile);sfxOn=false')
  for route in range(-1,15):
   data=p.evaluate("""route=>{
    if(!$('resultPanel').hidden)$('returnPort').click()
    profile=structuredClone(original);t=0;seed=718;kills=0;refreshHangar()
    if(!launchSortie())throw Error('launch')
    let avg=0,ticks=0,out=[],first=null,prev=0,firstBuy=null
    for(let i=0;i<3600&&inSortie;i++){
     let a=route*2.39996+i/60*(.17+.04*(route%5)),m=[.45,.68,1][route%3]
     if(!warp&&route>=0)stick={x:m*Math.cos(a),y:m*Math.sin(a)}
     update(1/60)
     if(kills&&!first)first=t
     if(run.coins>=30&&!firstBuy)firstBuy=t
     if(i%30===0){ticks++;avg+=enemies.filter(regular).length}
     if(i===1799||i===3599||!inSortie)out.push([+t.toFixed(2),kills,run.coins,Math.round(hp),+(avg/ticks).toFixed(2),first,firstBuy])
    }
    if(inSortie){if(warp){for(let j=0;j<100&&inSortie;j++)update(1/60)}else finishSortie('SHIP LOST')}
    return out
   }""",route)
   rows.append([width,route,data[0],data[-1]])
  p.close()
 print(mode,'idle',rows[0],rows[16])
 json.dump(rows,open(mode+'.json','w'))
 for j in (2,3):
  r=[a[j] for a in rows if a[1]>=0]
  print(j,'time kills gold hull density firstKill first30gold',*[round(st.mean(x[k] for x in r if x[k]!=None),2) for k in range(7)],'reach',sum(x[6]!=None for x in r),'alive',sum(x[3]>0 for x in r))
