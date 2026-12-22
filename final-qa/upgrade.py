from pilot import *
with sync_playwright() as w:
 b=launch(w)
 for width in [667,932,1366]:
  p=page(b,width=width);p.set_default_timeout(5000)
  ev=p.evaluate;tap=p.tap
  def shot(t):
   p.wait_for_timeout(230);p.screenshot(path=f'frames/{t}{width}.jpg',quality=94)
  def ready():
   p.wait_for_function('!upgrading&&performance.now()>nextPress')
  def intact():
   assert ev('''[...document.querySelectorAll("#forge[open] button,#itemDetail button,#wallet")].every(e=>{
    if(!e.offsetWidth)return true;const r=e.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+1})''')
  tap('#hullUpgrade');shot('quote');intact()
  ev('Math.random=()=>.9999')
  tap('#forge .commit');ready()
  assert ev('$("forge").open&&profile.hull.fighter===10&&profile.pity.fighter===1&&$("hullOffer").innerText.includes("85%")')
  shot('held');gold=ev('profile.coins')
  for action in ['skip','simulate']:
   tap('#forge .boostOdds');tap('#'+action);ready()
   assert ev('$("forge").open&&!pendingAd')
   if action=='skip':assert ev('profile.coins')==gold
  assert ev('profile.hull.fighter===11')
  ev('Math.random=()=>0;profile.hull.fighter=8;upgradeInfo(-1,$("hullOffer"))')
  for lv in range(9,12):
   cost=ev('profile.coins-offer(-1).gold')
   tap('#forge .commit')
   ev('document.querySelector("#forge .commit").click()')
   ready()
   assert ev('[$("forge").open,profile.hull.fighter,profile.coins]')==[True,lv,cost]
   if lv==10:p.wait_for_timeout(1000);shot('evolved')
  print(width,'hull x3, rapid press, fail, cancel, completion, L10 OK')
  ev('profile.hull.fighter=19;profile.coins=1;profile.cores=0;refreshHangar();upgradeInfo(-1,$("hullOffer"))')
  assert ev('document.querySelectorAll("#forge .commit .cash").length===2')
  shot('missing');intact()
  ev('profile.coins=900000;profile.cores=999;refreshHangar();upgradeInfo(-1,$("hullOffer"))')
  tap('#forge .commit');p.wait_for_timeout(1350)
  assert ev('$("forge").open&&$("hullOffer").innerText.includes("MAX LEVEL")&&profile.hull.fighter===20')
  shot('maximum');tap('#forge > button');shot('form')
  tap('#cruiserSelect');p.wait_for_timeout(350);tap('#equipTab')
  for i in [1,2,3,4]:
   p.locator('#weaponSlots > *').nth(i).tap()
   ev('Math.random=()=>.99')
   tap('#itemDetail .commit');ready()
   assert ev('[selectedSlot,currentTrack(selectedSlot).miss,portPage]')==[i,1,'equip']
   tap('#itemDetail .boostOdds');tap('#skip');ready()
   tap('#itemDetail .boostOdds');tap('#simulate');ready()
   assert ev('currentTrack(selectedSlot).lv===11')
   ev('Math.random=()=>0')
   for lv in range(12,15):
    cost=ev('profile.coins-offer(selectedSlot).gold')
    tap('#itemDetail .commit');ev('document.querySelector("#itemDetail .commit").click()');ready()
    assert ev('[selectedSlot,currentTrack(selectedSlot).lv,profile.coins,portPage]')==[i,lv,cost,'equip']
   shot('slot'+str(i));intact()
   ev('currentTrack(selectedSlot).lv=19;renderEquipment()')
   tap('#itemDetail .commit');ready()
   assert ev('$("itemDetail").innerText.includes("MAX LEVEL")')
   print(width,ev('currentTrack(selectedSlot).type'),'fail, cancel, reward, x3, rapid press, MAX OK')
  p.reload();p.wait_for_function('ready');assert ev('profile.hull.fighter===20&&profile.slots.cruiser.slice(1).every(v=>v.lv===20)')
  p.close()
