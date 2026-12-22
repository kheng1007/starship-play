from pilot import *
with sync_playwright() as w:
 b=launch(w)
 for path in ['final-qa/original','orbital-lab-v74','review-v74/out/public-beta-v74']:
  p=page(b,path,'',667);ev=p.evaluate
  if 'beta' in path:
   p.tap('#toPort')
   assert ev('!canOffer()&&!$("testAd")')
  p.tap('#equipTab');ev('for(let i=0;i<2;i++)document.querySelector("#itemDetail .commit").click()')
  print(path,ev('[profile.coins,profile.slots.fighter[0].lv]'))
  if 'original' not in path:
   assert ev('profile.slots.fighter[0].lv===2')
   p.wait_for_timeout(450);p.tap('#hullUpgrade');p.tap('#forge .commit')
   assert ev('$("forge").open&&profile.hull.fighter===2')
   p.wait_for_timeout(350);p.screenshot(path='frames/free'+('beta' if 'beta' in path else 'normal')+'.jpg')
   p.tap('#forge > button');p.tap('#close');p.wait_for_timeout(900)
   assert ev('inSortie&&run.elapsed>0')
  p.close()
