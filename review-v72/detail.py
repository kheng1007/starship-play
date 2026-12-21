from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width in (667,932):
    p=setup(b,width,query="?ads=test&demo=10")
    p.tap('#siegeSelect')
    def shot(tag):
        snap(p,tag+'-'+str(width))
        print(tag,width,p.evaluate('''()=>[...document.querySelectorAll("#itemDetail,dialog[open],.resultCard,.readPanel,.shipChoice,.telemetry,.route")].filter(d=>d.clientHeight&&(d.scrollWidth>d.clientWidth+2||d.scrollHeight>d.clientHeight+2)).map(d=>[d.id,d.className,d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight])'''))
    shot('demo')
    p.tap('#viewForms');shot('forms')
    p.keyboard.press('Escape');p.tap('#hullUpgrade');shot('upgrade')
    p.keyboard.press('Escape');p.tap('#equipTab');shot('gear10')
    p.tap('#sectorBtn')
    p.set_viewport_size(dict(width=375,height=667));p.wait_for_timeout(200)
    assert p.is_visible(".rotate")
    p.set_viewport_size(dict(width=width,height=430 if width==932 else 375))
    p.tap('[data-id="1"]')
    p.tap('#plot');p.wait_for_timeout(450)
    p.tap('#close')
    p.evaluate("run.bossKilled=true;run.coins=22222;run.cores=71;run.xp=3107;finishSortie('EXTRACTED')")
    shot('end')
    p.close()
