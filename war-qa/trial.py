import sys;sys.path.insert(0,"../final-qa")
from pilot import *
with sync_playwright() as w:
 b=launch(w)
 p=page(b,query='',manual=True,width=667);e=p.evaluate
 def snap(s):p.wait_for_timeout(300);p.screenshot(path="shots/"+s+".jpg",quality=94)
 snap("opening")
 p.tap("#enter");print(e('[story?.original.kind,profile.kind,validProfile(profile),inSortie]'))
 for n in [11,15,9,5]:
  print(e('n=>{for(let i=0;i<n*60&&inSortie;i++)update(1/60);if(inSortie)draw();return [t,run.elapsed,hp,kills,run.xp,profile.kind,boss?.hp,enemies.length]}',n));snap("story"+str(n))
 p.wait_for_timeout(2250)
 print(e('[kind,run.training,inSortie,profile.coins,profile.sorties]'))
 for n in range(19):
  print(e("""()=>{for(let j=0;j<600&&inSortie&&!paused;j++){stick={x:.55*Math.cos(t*.4),y:.65*Math.sin(t*.4)};update(1/60)};if(inSortie)draw();return [run.elapsed,hp,kills,run.coins,run.cores,paused,inSortie,run.picks]}"""))
  if e('$("tech").open'):snap("pick");p.tap(".cards button:nth-child(3)")
  if not e("inSortie&&!paused"):break
 snap("rookie")
 p.close()
 p=page(b,width=667,manual=True)
 e=p.evaluate
 for i,k in enumerate(e('names')):
  print(k,e('([i,k])=>{profile.sector=Math.floor(i/2);choose(k);setPortPage("equip");return [kind,validProfile(profile),frames[k][1].ports.length,offer(-1),offer(0)]}',[i,k]))
  if i==9:snap("gear")
  print(e("""()=>{launchSortie();for(let j=0;j<1200&&inSortie&&!paused;j++)update(1/60);draw();return [hp,kills,run.coins,mountState.length,kind]}"""))
  if i==9:snap("dense")
  e('finishSortie("SHIP LOST")')
  if i==9:snap("bank")
  e('$("returnPort").click()')
 e('openAtlas();inspect(4)');snap("atlas")
