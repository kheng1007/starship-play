"""Fresh-browser live input checks. Compare each fetched package byte to the release candidate."""
from browser import *
import hashlib,time
remote=base.startswith('https://')
with sync_playwright() as w:
 b=browser(w)
 for path,q in [('play-v70/',''),('play-v70/','?ads=test&demo=10'),('play-v70/','?ads=test&demo=20'),('public-beta/','')]:
    beta=path=='public-beta/'
    local='review-v70/out/public-beta/' if beta else 'orbital-lab-v70/'
    source=shots.parent.parent/local
    url=base+(path if remote else local)
    p=b.new_page(viewport=dict(width=932 if beta else 667,height=430 if beta else 375),has_touch=True)
    errors=[];responses={}
    p.on("response",lambda r:responses.update({r.url:r}))
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)
    p.on('requestfailed',lambda r:errors.append((r.url,r.failure)))
    p.set_default_timeout(35000)
    start=time.monotonic()
    assert p.goto(url+q).status==200
    p.wait_for_function('ready')
    print(url+q,'ready in %.2fs'%(time.monotonic()-start),flush=True)
    if beta:
        p.tap('#toPort')
        assert p.evaluate('profile.coins===80&&profile.kind==="fighter"&&!canOffer()&&SAVE_KEY==="starship.evolution.beta70"&&!$("testAd")&&!$("testFlag")')
    if q:
        p.tap('#sectorBtn');p.tap('#routes button:last-child')
        p.tap('#lanceSelect' if q.endswith("10") else '#siegeSelect')
        assert p.evaluate('profile.sector===1&&names.every(k=>profile.owned[k]&&profile.hull[k]===demoLevel)&&profile.hull.lance')==int(q[-2:])
    elif not beta:
        p.tap('#equipTab');p.tap('#itemDetail .commit')
        assert p.evaluate('profile.coins===40&&profile.slots.fighter[0].lv===2')
    p.tap('#close')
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
            response=responses[url if f.name=='index.html' else u]
            assert response.status==200 and hashlib.sha256(response.body()).digest()==hashlib.sha256(f.read_bytes()).digest(),u
        print(len(files),'package files identical')
    p.close()
 b.close()
