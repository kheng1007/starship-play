from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width in [932,667]:
    p=setup(b,width)
    ev=p.evaluate
    def shot(n,code=''):
        ev('()=>{'+code+'}')
        snap(p,n+str(width))
    shot('dock')
    shot('flight','launchSortie();for(let i=0;i<32;i++)update(1/60);draw()')
    ev("finishSortie('EXTRACTED');$('returnPort').click();profile.owned.bomber=profile.owned.cruiser=true;profile.coins=15000;profile.xp=4999;profile.cores=89")
    for k in ['fighter','bomber','cruiser']:
        for lv in [1,10,20]:
            name=k+str(lv)+'-'
            shot(name+'dock',f"choose('{k}');profile.hull[kind]={lv};profile.slots[kind].forEach(w=>w.lv={lv});setPortPage('fleet');refreshHangar()")
            if k=='cruiser':shot('gear'+str(lv)+'-',"setPortPage('equip');selectedSlot=3;renderEquipment()")
            shot(name+"combat",f"""launchSortie();let target=enemies[{4+([1,10,20].index(lv) if k!='cruiser' else 3)}];enemies=[target];target.x=248;target.y=20;target.hp=target.max=99999;target.wait=.2;angle={0 if lv==1 else 1.07 if lv==10 else -1};stick={{x:.36*Math.sin(angle),y:-.36*Math.cos(angle)}};for(let i=0;i<26;i++)update(1/60);draw()""")
            ev("finishSortie('EXTRACTED');$('returnPort').click()")
    p.close()
