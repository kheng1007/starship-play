from browser import *
with sync_playwright() as w:
 b=browser(w)
 for query in ["","?ads=test&demo=10","?ads=test&demo=20","beta","backup"]:
    beta=query=="beta"
    arg=query if query.startswith("?") else ""
    p=setup(b,667,True,query=arg)
    ev=p.evaluate
    def go(path):
        p.goto(base+path);p.wait_for_function("ready")
    def reset():
        p.tap('#settings')
        p.once('dialog',lambda d:d.accept())
        with p.expect_navigation():p.tap('#resetProgress')
        p.wait_for_function("ready")
    if beta:
        ev('profile.coins=8888;saveProfile()')
        go('public-beta/');p.tap('#toPort')
        assert ev('profile.coins===80')
        p.wait_for_function('localStorage.getItem(SAVE_KEY+".guide")')
    old=ev("SAVE_KEY")
    key="beta70" if beta else "v70"
    ev("key=>{localStorage.setItem('kepler.volume.'+key,'29');localStorage.setItem('starship.sfx.'+key,'off')}",key)
    raw=ev('profile.coins=12345;profile.owned.bomber=true;profile.victories=[3];profile.sector=1;profile.iceVictories=[1];saveProfile();saveProfile();localStorage.getItem(SAVE_KEY)')
    if query=="backup":ev("localStorage.setItem(SAVE_KEY,'bad')")
    data=ev("JSON.stringify({...localStorage})")
    go('review-v71/out/public-beta-v71/?ads=test&demo=20' if beta else 'orbital-lab-v71/'+arg)
    assert ev('JSON.stringify(profile)')==raw
    assert ev('!sfxOn&&volume===29&&$("atlas").open===false')
    if beta:
        assert ev('!$("brief").open&&!demoLevel&&!sandboxAds&&!$("testFlag")&&!$("testAd")&&!canOffer()')
        p.tap('#settings');snap(p,'beta-settings');p.tap('#notes');p.fill('#note','test');p.tap('#backNotes')
        assert ev('!$("note").value');p.keyboard.press('Escape')
    assert ev("profile.coins=789;saveProfile()")
    p.reload();p.wait_for_function('ready')
    assert ev("profile.coins===789")
    if not arg:
        reset()
        assert ev("profile.coins===0&&profile.sector===0&&localStorage.getItem(BACKUP)===localStorage.getItem(SAVE_KEY)")
    assert ev('s=>Object.entries(JSON.parse(s)).every(([k,v])=>localStorage.getItem(k)===v)',data)
    print("PASS",query,old,ev("SAVE_KEY"),"profile + audio, write priority, initial storage unchanged")
    p.close()
 p=setup(b)
 ev=p.evaluate
 ev('profile.coins=44444;saveProfile();localStorage.setItem("starship.evolution.v70",JSON.stringify(profile))')
 p.goto(base+'review-v71/out/public-beta-v71/?ads=test&demo=20')
 p.tap('#toPort')
 assert ev('profile.coins===80&&!demoLevel&&!sandboxAds&&profile.kind==="fighter"&&!profile.owned.bomber')
 print("PASS beta ignores dev saves, demo and ad parameters")
