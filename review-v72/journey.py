"""Real runtime, controlled 60 Hz. Pre-flight fixtures and exact placement are intentional."""
from browser import *
with sync_playwright() as w:
 b=browser(w)
 for scenario in ['extract','interrupt','loss','grandfather','wealth','desktop']:
    print(scenario,flush=True)
    p=setup(b,667 if scenario!='desktop' else 932,old=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    ev=p.evaluate
    if scenario=='grandfather':ev('profile.owned.bomber=true;profile.victories=[3];saveProfile()')
    elif scenario=='wealth':ev('profile.coins=1000000;profile.cores=200;saveProfile()')
    elif scenario=='desktop':ev('profile.coins=380;saveProfile()')
    else:ev('profile.coins=0;profile.hull.fighter=20;profile.slots.fighter.forEach(s=>s.lv=20);saveProfile()')
    raw=ev('localStorage.getItem(SAVE_KEY)')
    p.goto(base+'orbital-lab-v72/');p.wait_for_function('ready')
    if scenario=='grandfather':
        assert ev('yardOpen() && profile.yardPass')
        p.tap('#sectorBtn');p.tap('[data-id="1"]');p.tap('#plot')
    elif scenario=='wealth':
        assert ev('!yardOpen()')
        p.tap('#sectorBtn');p.tap('[data-id="1"]')
        assert p.is_disabled('#plot')
        snap(p,'locked')
    elif scenario=='desktop':
        p.set_viewport_size(dict(width=1366,height=768))
        p.click('#hullUpgrade');p.click('#hullOffer .commit')
        p.click('#equipTab');p.click('#itemDetail .commit')
        assert ev('profile.slots.fighter[0].lv===2&&profile.hull.fighter===2&&profile.coins<350')
        snap(p,'desktop-upgrade');p.reload();p.wait_for_function('ready')
        assert ev('profile.slots.fighter[0].lv===2&&profile.hull.fighter===2')
        p.click('#close');p.keyboard.down('d');p.keyboard.down('w')
        ev('for(let n=0;n<105;n++)update(1/60);draw()')
        p.keyboard.up('d');p.keyboard.up('w')
        assert ev('px>210&&py< -210')
        snap(p,'desktop-flight')
    else:
        assert ev('!yardOpen()&&!profile.coins&&!profile.owned.bomber')
        p.tap('#close')
        print(ev('''()=>{px=camX=boss.x-292;py=camY=boss.y+43;for(let n=0;n<1500&&inSortie&&!run.bossKilled;n++)update(1/60);
        draw();return [run.elapsed,run.bossKilled,profile.conquered,profile.coins,hp,shield,run.coins]}'''))
        assert ev('inSortie&&run.bossKilled&&yardOpen()&&!profile.coins&&JSON.parse(localStorage.getItem(SAVE_KEY)).conquered')
        if scenario=='extract':
            ev('for(let n=0;n<22;n++)update(1/60);draw()')
            snap(p,'collapse')
            p.tap('#hangarBtn')
            p.keyboard.down('a');p.keyboard.down('s');p.keyboard.down('Space')
            ev("""for(let n=0;n<1200&&inSortie;n++){
              if(!extractLeft)$("hangarBtn").click();
              update(1/60);
            }draw()""")
            for key in ['Space','a','s']:p.keyboard.up(key)
            print(ev('[profile.coins,profile.cores,run.coins,run.cores,profile.victories]'))
            assert ev('!inSortie&&profile.coins>=940&&profile.cores>=25&&profile.victories.includes(4)')
            snap(p,'victory');p.tap('#returnPort')
        if scenario=='loss':
            ev('for(let n=0;n<120;n++)update(1/60);hp=0;update(1/60);draw()')
            assert ev('!inSortie&&profile.coins===Math.floor(run.coins/2)&&profile.cores===Math.floor(run.cores/2)&&profile.cores>=12')
        p.reload();p.wait_for_function('ready')
        assert ev('yardOpen()&&!profile.owned.bomber')
        balance=ev('profile.coins')
        p.tap('#sectorBtn');p.tap('[data-id="1"]')
        if scenario=='extract':snap(p,'unlocked')
        p.tap('#plot')
        p.reload();p.wait_for_function('ready')
        assert ev('profile.sector===1&&yardOpen()') and balance==ev('profile.coins')
        if scenario=='interrupt':assert balance==0
    assert ev("localStorage.getItem('starship.evolution.v71')")==raw and not errors,errors
    p.close()
    print("PASS",scenario)
