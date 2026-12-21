from browser import *
with sync_playwright() as w:
 b=browser(w);p=setup(b)
 print(p.evaluate("""()=>{launchSortie();enemies=[];spawnClock=900;run.batteryAt=0;update(.016);let e=enemies[0],peak=shield;for(let i=0;i<60;i++)update(1/60);draw();if(e.phase!=='lock'||len(px-e.x,py-e.y)<=e.reach)throw Error('range');for(let i=0;i<365;i++)update(1/60);if(shield>=peak||e.salvos<1)throw Error('pass'); return [e.range,e.reach,peak,shield,e.hp]}"""))
