from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width,dpr in [(667,1),(932,3)]:
    p=setup(b,width,live=True,dpr=dpr)
    p.tap('#sectorBtn')
    print(width,dpr,p.evaluate('''()=>new Promise(resolve=>{
      let n=-20,last=0,samples=[]
      function tick(t){
        if(n>=0)samples.push(t-last)
        if(n%36===0)inspect((preview+1)%5)
        last=t
        if(++n<180)return requestAnimationFrame(tick)
        samples.sort((a,b)=>a-b)
        resolve({fps:+(180000/samples.reduce((x,y)=>x+y,0)).toFixed(1),p95:+samples[170].toFixed(2),over25:samples.filter(x=>x>25).length})
      }
      requestAnimationFrame(tick)
    })'''))
    p.tap('#goBack')
    p.wait_for_timeout(160)
    assert p.evaluate('!$("atlas").getAnimations({subtree:true}).length')
    p.evaluate('quality=1')
    p.tap('#sectorBtn');p.tap('[data-id="1"]')
    assert p.evaluate('$("atlas").classList.contains("simple")&&!$("atlas").getAnimations({subtree:true}).length')
    p.close()
