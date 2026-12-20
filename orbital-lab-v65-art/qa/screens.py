from playwright.sync_api import sync_playwright
import os,sys
art=len(sys.argv)>1
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for w,h in [(932,430),(667,375)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  p.on("pageerror",lambda e:print("ERROR",e))
  p.on('response',lambda r:print(r.url,r.status) if r.status>=400 else None)
  p.add_init_script('window.requestAnimationFrame = fn=>fn.name==="loop"?0:setTimeout(()=>fn(performance.now()),16)')
  p.goto('http://localhost:4173/orbital-lab-v65'+('-art' if art else '')+'/')
  p.wait_for_function('ready')
  ev=p.evaluate
  print(ev('[!!relief,...Object.entries(imgs).map(([k,i])=>[k,i.width,i.height])]'))
  folder='orbital-lab-v65-art/evidence/'+('after' if art else 'before')+'/'+str(w)
  os.makedirs(folder,exist_ok=True)
  def snap(n,code=''):
   if code:ev('()=>{'+code+'}')
   p.wait_for_timeout(430)
   p.screenshot(path=folder+'/'+n+'.jpg',quality=94)
  snap('fleet')
  if art:
   snap("audio","$('settings').click()")
   ev("$('sound').close()")
  snap('equipment',"setPortPage('equip')")
  ev('profile.xp=3000;profile.coins=6000')
  for k in ['fighter','bomber','cruiser']:
   ev(f"choose('{k}')")
   if art:ev("setPortPage('equip')")
   if k=='cruiser': snap('slots')
   if art and k!="fighter":snap(k+"-dock","setPortPage('fleet')")
   snap(k,"launchSortie();for(let i=0;i<32;i++)update(1/60);draw()")
   if k!='cruiser':ev("finishSortie('EXTRACTED');$('returnPort').click()")
  for i,k in enumerate(['razor','barrage','bastion','ironwing']):
   snap(k,f"resetSector();let e=enemies[{4+i}];enemies=[e];e.x=230;e.y=-20;e.wait=.1;mountState=[];bullets=[];fx=[];beams=[];for(let i=0;i<24;i++)update(1/60);draw()")
  snap('salvo',"burst(-155,-10,1.6);for(let i=0;i<7;i++)update(1/60);draw()")
  snap('pause','setPaused(true)')
  snap('report',"setPaused(false);finishSortie('EXTRACTED')")
  if art:
   snap("loss","$('returnPort').click();launchSortie();for(let i=0;i<120;i++)update(1/60);hp=0;update(.01)")
   snap("fallback","$('returnPort').click();relief=null;launchSortie();for(let i=0;i<70;i++)update(1/60);draw()")
  p.close()
