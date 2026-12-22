"""New profile, real browser clock, no position or resource injections."""
import sys
sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w);p=page(b,'review-v74/out/public-beta-v74','',667)
 p.tap('#toPort');p.wait_for_timeout(350);p.tap('#close')
 p.wait_for_function('receipt?.dead',timeout=60000)
 assert p.evaluate('receipt.gold===Math.floor(run.coins/2)&&receipt.cores===run.cores&&profile.coins===80+receipt.gold&&profile.cores===receipt.cores&&profile.xp===run.xp')
 print(p.evaluate('[run.elapsed,run.coins,receipt,profile.coins]'))
 p.screenshot(path='frames/live.jpg',quality=94)
 p.tap('#returnPort');p.tap('#hullUpgrade');p.tap('#forge .commit')
 assert p.evaluate('$("forge").open&&profile.hull.fighter===2')
 p.tap('#forge > button');p.tap('#close');p.wait_for_function('inSortie&&run.elapsed>.6')
 assert p.evaluate('!receipt')
 print('Return, upgrade, relaunch OK');b.close()
