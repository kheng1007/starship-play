from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width in [667,932]:
  for lv in [1,10,20]:
   p=setup(b,width,query=f'?ads=test&demo={lv}',dpr={1:1,10:2,20:3}[lv])
   for k in ('lance','siege'):
    p.tap('#'+k+'Select')
    assert p.evaluate(f'kind==="{k}"')
    snap(p,f'{k}-{width}-{lv}')
    p.tap('#equipTab');snap(p,f'{k}-kit-{width}-{lv}');p.tap('#fleetTab')
   p.close()
