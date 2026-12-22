from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for root in ['original','../review-v74/out/public-beta-v74']:
  p=b.new_page(viewport=dict(width=667,height=375),has_touch=True)
  p.goto('http://127.0.0.1:4180/final-qa/'+root+'/' + ('?ads=test&demo=10' if root=='original' else ''))
  p.wait_for_function('ready')
  def snap(t):
   p.wait_for_timeout(440);p.screenshot(path='frames/'+t+'.jpg',quality=93)
  if root=='original':
   snap('menu');p.tap('#hullUpgrade');snap('before');p.tap('#forge .commit')
   print('open',p.evaluate('$("forge").open'));snap('returned')
   p.tap('#equipTab');snap('equipment')
  else:
   snap('guide');p.tap('#toPort');p.tap('#close');p.wait_for_timeout(2800);snap('newbie')
   print(p.evaluate('[hp,shield,t,kills]'))
  p.close()
