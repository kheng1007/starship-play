import sys;sys.path.insert(0,'../final-qa')
from pilot import *
with sync_playwright() as w:
 b=launch(w)
 for width,height in [(667,375),(800,450),(844,390),(932,430),(1366,768)]:
  p=page(b,width=667,query='',manual=True);p.set_viewport_size(dict(width=width,height=height));p.wait_for_timeout(210);p.set_default_timeout(4000);e=p.evaluate
  def snap(tag):
   p.wait_for_timeout(240);p.screenshot(path='shots/'+tag+str(width)+'.jpg',quality=93)
  p.tap('#bypass')
  print(width,e("""()=>{let shot,kill,pick;for(let j=0;j<700&&!paused;j++){if(j===254)stick={x:0,y:-.5};if(j===368)stick=null;update(1/60);if(bullets.some(b=>!b.enemy))shot??=run.elapsed;if(kills)kill??=run.elapsed;if(run.coins)pick??=run.elapsed}draw();return [shot,kill,pick,run.elapsed,run.coins,document.activeElement.id]}"""))
  snap('card');p.tap('.cards button:nth-child(2)');snap('hud')
  e('run.elapsed=90;update(.01)');snap('second');p.tap('.cards button:nth-child(2)')
  e('finishSortie("SHIP LOST")');snap('loss')
  p.tap('#again');assert e('inSortie&&!run.training&&!run.picks')
  e('run.elapsed=10;update(.01)');assert e('!paused')
  e('run.elapsed=30;update(.01)');assert e('paused')
  p.tap('.cards button:first-child');e('finishSortie("SHIP LOST")');p.tap('#improve');assert e('$("forge").open')
  p.close()
