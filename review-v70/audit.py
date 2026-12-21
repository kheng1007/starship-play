from browser import *
with sync_playwright() as w:
 b=browser(w)
 for width in [667,932]:
    p=setup(b,width)
    for ver in ['play-v671','orbital-lab-v70']:
        p.goto(base+ver+'/');p.wait_for_function('ready')
        snap(p,f'{ver}-dock-{width}')
        p.tap('#close');p.evaluate('stick={x:.6,y:-.3};for(let i=0;i<32;i++)update(1/60);draw()')
        snap(p,f'{ver}-flight-{width}')
    p.close()
 p=setup(b)
 print(p.evaluate("""()=>{
 const board=canvasTile(920);board.height=430
 const g=board.getContext('2d')
 let count=0
 for(let [i,k] of names.entries())for(let tier=0;tier<3;tier++){
   const spec=frames[k][tier], [x,y,w,h]=spec.box
   const art=tierIndex[k]>=3?imgs.shipyard:k==="bomber"?imgs.raptor:imgs.fleet
   const a=canvasTile(Math.max(w,h)).getContext('2d')
   a.drawImage(art,x,y,w,h,0,0,w,h)
   for(const [u,v] of spec.ports){
    if(a.getImageData(Math.round(w/2+u/spec.scale),Math.round(h/2+v/spec.scale/spec.depth),1,1).data[3]<200)throw Error([k,tier,u,v])
    count++
   }
   g.drawImage(plating(k,tier),184*i+22,143*tier,140,140)
 }
 g.globalCompositeOperation="source-in";g.fillStyle="#09131e";g.fillRect(0,0,920,430)
 board.style='background:#f1f3f4;width:920px;height:430px;display:block'
 document.body.replaceChildren(board)
 return {ports:count}
}"""))
 snap(p,'silhouettes')
