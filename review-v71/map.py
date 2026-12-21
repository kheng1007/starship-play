from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width in (667,932):
    p=setup(b,width)
    def take(tag):
      p.wait_for_timeout(320);snap(p,tag+'-'+str(width))
      print(tag,width,p.evaluate('''()=>{const a=document.querySelector(".readPanel");return [a.clientHeight,a.scrollHeight,a.clientWidth,a.scrollWidth,$("plot").getBoundingClientRect().bottom]}'''))
    p.tap('#sectorBtn');take('kepler')
    p.tap('[data-id="1"]');take('lock')
    p.tap('[data-id="2"]');take('future')
    p.tap('#goBack')
    p.evaluate("profile.owned.bomber=true;profile.victories=[3];profile.iceVictories=[1,3];choose('bomber')")
    p.tap('#sectorBtn');p.tap('[data-id="1"]');take('yard')
    p.tap('#plot')
    p.evaluate('profile.iceConquered=true;profile.iceVictories=[1,2,3,4]')
    p.tap('#sectorBtn');take('won')
    p.close()
