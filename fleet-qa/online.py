"""Fresh-browser live input checks. Compare each fetched package byte to the release candidate."""
import sys;sys.path.insert(0,"../review-v74")
from browser import *
shots=Path(__file__).resolve().parent/"frames"
import browser as runner
runner.shots=shots
import hashlib,time
remote=base.startswith('https://')
with sync_playwright() as w:
 b=browser(w)
 for path,q in [('play-v74-fleet/',''),('play-v74-fleet/','?ads=test&demo=10'),('play-v74-fleet/','?ads=test&demo=20'),('public-beta-v74-fleet/','')]:
    beta=path=='public-beta-v74-fleet/'
    if os.getenv("ONLY_BETA") and not beta:continue
    local='review-v74/out/public-beta-v74/' if beta else 'orbital-lab-v74/'
    source=shots.parent.parent/local
    url=base+(path if remote else local)
    p=b.new_page(viewport=dict(width=932 if beta else 667,height=430 if beta else 375),has_touch=True)
    errors=[];responses={}
    p.on("response",lambda r:responses.update({r.url:r}))
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)
    p.on('requestfailed',lambda r:errors.append((r.url,r.failure)))
    p.on("response",lambda r:print("HTTP",r.status,r.url) if r.status>=400 else None)
    p.on("pageerror",lambda e:print("JS error",str(e)))
    p.on("requestfailed",lambda r:print(r.url,r.failure))
    p.set_default_timeout(35000)
    start=time.monotonic()
    assert p.goto(url+q).status==200
    p.wait_for_function('ready')
    print(url+q,'ready in %.2fs'%(time.monotonic()-start),flush=True)
    if beta:
        p.tap('#toPort')
        assert p.evaluate('profile.coins===80&&profile.kind==="fighter"&&!canOffer()&&SAVE_KEY==="rc74.starship.evolution.beta73"&&!$("testAd")&&!$("testFlag")')
    if not q:
        p.tap('#sectorBtn');p.tap('[data-id="1"]');assert p.is_disabled('#plot')
        p.tap('#goBack')
    if q:
        p.tap('#sectorBtn');p.tap('[data-id="1"]');p.tap('#plot')
        p.tap('#lanceSelect' if q.endswith("10") else '#siegeSelect')
        assert p.evaluate('profile.sector===1&&names.every(k=>profile.owned[k]&&profile.hull[k]===demoLevel)&&profile.hull.lance')==int(q[-2:])
    elif not beta:
        p.tap('#equipTab');p.tap('#itemDetail .commit')
        assert p.evaluate('profile.coins===50&&profile.slots.fighter[0].lv===2')
    p.wait_for_timeout(400);p.tap('#close')
    p.keyboard.down('d')
    p.wait_for_function('inSortie&&run.elapsed>.65&&px>60')
    p.keyboard.up('d')
    if remote:snap(p,'pages-'+('public' if beta else q[-2:] or 'normal'))
    p.tap('#pauseBtn')
    assert p.evaluate('paused&&run.elapsed>0')
    p.tap('#resumeBtn')
    print(p.evaluate('[kind,zone().title,run.elapsed,paused,audioCtx.state,cv.width]'),errors)
    assert not errors and p.evaluate('inSortie&&!paused')
    if not q:
        files=[f for f in source.rglob('*') if f.is_file()]
        for f in files:
            u=url+f.relative_to(source).as_posix()
            response=responses.get(url if f==source/'index.html' else u)
            if response:
                assert response.status==200
                digest=hashlib.sha256(response.body()).hexdigest()
            else:
                digest=p.evaluate("""async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await r.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('')}""",u)
            assert digest==hashlib.sha256(f.read_bytes()).hexdigest(),u
        print(len(files),'package files identical')
    p.close()
 b.close()
