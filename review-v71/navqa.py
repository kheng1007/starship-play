from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width in [667,932]:
  for dpr in [1,2,3]:
   p=setup(b,width,dpr=dpr)
   errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   tap=p.tap; ev=p.evaluate
   if dpr==2:
    p.add_style_tag(content=':root{--l:44px;--r:44px;--b:21px}.navConsole{padding-bottom:21px}')
    snap(p,'safe-port-'+str(width))
   if dpr==3:p.emulate_media(reduced_motion='reduce')
   tap('#sectorBtn')
   assert ev('docked()&&preview===0&&$("plot").disabled===false&&document.activeElement.dataset.id==="0"')
   assert ev('document.querySelectorAll(".targets div").length===4')
   if dpr==3:assert ev('$("atlas").getAnimations({subtree:true}).length===0')
   for i in [1,2,3,4]:
    tap(f'[data-id="{i}"]')
    assert ev('preview')==i and ev('!inSortie&&!boost&&!stick&&profile.sector===0&&$("plot").disabled')
    if i==1:
     assert 'BASTION' in p.inner_text('#intel') and 'RAPTOR' in p.inner_text('.requirements')
     if dpr==2:snap(p,'safe-nav-'+str(width))
    else:assert ev('!$("intel").querySelector(".lootLine,.targets,.requirements")&&!selectSector(preview)')
    size=ev('''()=>{let r=document.querySelector(".readPanel"),d=$("plot").getBoundingClientRect(),b=document.querySelector('[aria-pressed=true].waypoint').getBoundingClientRect();return [r.scrollWidth-r.clientWidth,r.scrollHeight-r.clientHeight,d.bottom,b.width,b.height]}''')
    assert size[0]<2 and size[1]<2 and size[2]<=p.viewport_size['height'] and min(size[3:])>=44,size
   p.keyboard.press('Escape')
   assert ev('!$("atlas").open&&docked()&&profile.sector===0')
   ev('profile.owned.bomber=true;refreshHangar()')
   p.click('#sectorBtn');p.keyboard.press("ArrowRight")
   assert ev('preview===1&&$("plot").disabled&&document.querySelectorAll(".met").length===1')
   tap('#goBack')
   ev('profile.victories=[3];profile.iceVictories=[2,3];refreshHangar()')
   tap('#sectorBtn');tap('[data-id="1"]')
   assert ev('preview===1&&!$("plot").disabled&&document.querySelectorAll(".secured").length>=2&&profile.sector===0')
   tap('#goBack');assert ev('docked()&&profile.sector===0')
   tap('#sectorBtn');p.click('[data-id="1"]')
   ev('window.original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error("test")};true')
   tap('#plot')
   assert ev('profile.sector===0&&$("atlas").open&&!!$("routeError").textContent')
   ev('Storage.prototype.setItem=window.original;true')
   r=p.locator('#plot').bounding_box()
   for j in range(2):p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
   assert ev('docked()&&!$("atlas").open&&profile.sector===1&&!boost&&!stick')
   p.reload();p.wait_for_function('ready')
   assert ev('profile.sector===1')
   ev('profile.iceConquered=true;profile.iceVictories=[1,2,3,4]')
   tap('#sectorBtn')
   assert ev('preview===1&&document.querySelector(".waypoint[aria-current]").dataset.state==="crown"')
   p.keyboard.press('ArrowLeft')
   p.focus('#plot');p.keyboard.press('Enter')
   assert ev('docked()&&profile.sector===0&&!$("atlas").getAnimations({subtree:true}).length')
   tap('#close');tap('.map')
   assert ev('inSortie&&!boost&&!stick&&energy===4')
   p.keyboard.press('Escape');assert ev('paused');p.keyboard.press('Escape');assert ev('!paused')
   assert not errors,errors
   print('PASS',width,dpr,'future/locked/partial/open/conquered, cancel, rollback, confirm, double tap, reload, keyboard, radar, pause')
   p.close()
