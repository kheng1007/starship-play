"""Run against the isolated Pages package or a local server, using ephemeral profiles."""
from browser import *
import hashlib
with sync_playwright() as w:
 b=browser(w)
 url=base+os.getenv('GAME_PATH','orbital-lab-v671/')
 source=shots.parent.parent/'orbital-lab-v671'
 for query in ['', '?ads=test&demo=10','?ads=test&demo=20']:
    p=b.new_page(viewport=dict(width=667,height=375),has_touch=True)
    errors=[]
    responses={}
    p.on("response",lambda r:responses.update({r.url:r}))
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)
    p.on('requestfailed',lambda r:errors.append((r.url,r.failure)))
    p.set_default_timeout(15000)
    assert p.goto(url+query).status==200
    if errors:print(errors)
    p.wait_for_function('ready')
    if query:
        p.tap('#cruiserSelect')
        assert p.evaluate('profile.hull.cruiser')==int(query[-2:])
    else:
        p.tap('#equipTab')
        p.tap('#itemDetail .commit')
        assert p.evaluate('profile.coins===40&&profile.slots.fighter[0].lv===2')
    p.tap('#close')
    p.wait_for_timeout(900);p.tap('#pauseBtn')
    assert p.evaluate('paused&&run.elapsed>0')
    p.tap('#resumeBtn')
    print(url+query,p.evaluate('[kind,run.elapsed,paused,audioCtx.state]'),errors)
    assert not errors
    if not query:
        files=[f for f in source.rglob('*') if f.is_file()]
        for f in files:
            u=url+f.relative_to(source).as_posix()
            response=responses[url if f.name=='index.html' else u]
            assert response.status==200 and hashlib.sha256(response.body()).digest()==hashlib.sha256(f.read_bytes()).digest(),u
        print(len(files),'package files identical')
    p.close()
 b.close()
