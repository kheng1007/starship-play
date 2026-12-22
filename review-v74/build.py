"""Produce the public package from the exact same combat runtime. No ad provider or dev flags."""
from pathlib import Path
from shutil import copyfile
import re
home=Path(__file__).resolve().parent
src=home.parent/'orbital-lab-v74'
out=home/'out'/'public-beta-v74'
out.mkdir(parents=True,exist_ok=True)
def rewrite(name, edits):
 s=(src/name).read_text()
 for pattern,sub in edits:
    s,n=re.subn(pattern,lambda _:sub,s,flags=re.S)
    assert n,(name,pattern)
 (out/name).write_text(re.sub(r"[ \t]+\n","\n",s))
for f in src.rglob('*'):
 if f.is_file():
    target=out/f.relative_to(src)
    target.parent.mkdir(exist_ok=True)
    copyfile(f,target)
beta=home/'beta'
copyfile(beta/'welcome.js',out/'welcome.js')
(out/'rewards.js').write_text('''const sandboxAds=false,demoLevel=0,pendingAd=false,canOffer=()=>false;
async function requestReward(){return false}
function rewardButton(id){$(id).hidden=true}
''')
rewrite('index.html',[
 (r'<title>.*?</title>','''<title>Starship Evolution · Public Beta RC</title>
 <meta name="description" content="Pilot five starships across two sectors. Free browser game · Play in landscape.">
 <meta property="og:title" content="Starship Evolution · Public Beta RC">
 <meta property="og:description" content="Fly, dodge and extract. Play instantly in landscape.">
 <meta property="og:image" content="https://kheng1007.github.io/starship-play/public-beta-v74-audio/art/ice.webp">'''),
 (r'<div id="testFlag".*?</div>',''),(r'<dialog id="testAd".*?</dialog>',''),
 ('FLIGHT AUDIO','FLIGHT SETTINGS'),('Audio settings','Settings and feedback'),
 ('<p id="saveStatus">','<div><button id="how">HOW TO PLAY</button><button id="notes">FEEDBACK</button></div><p id="saveStatus">'),
 ('</body>',(beta/'welcome.html').read_text()+'</body>')])
rewrite('game.js',[(r'"starship.evolution.v73".*?,\s*BACKUP','"starship.evolution.beta73", BACKUP'),(r'LEGACY_KEYS = .*?\]\);','LEGACY_KEYS=[];'),(r'\$\("testFlag"\).*?;[^\n]*',''),(r'\.v73"', '.beta73"'),('V7.4 RC','Public Beta RC')])
rewrite('mix.js',[(r'starship\.sfx\.v73','starship.sfx.beta73')])
rewrite('progression.js',[(r'  if \(demoLevel\) \{.*?  return fresh;', '  return fresh;'),(r'  ad.hidden = .*?ad.onclick = .*?;', '  ad.remove();')])
rewrite('settlement.js',[(r'function defeat\(\).*?\$\("wreck"\).oncancel','function defeat(){finishSortie("SHIP LOST")}\n$("wreck").oncancel'),(r'  if \(!\$\("double"\).hidden\).*?;\n}', '}')])
rewrite('deck.css',[(r'#testFlag\s*\{[^}]*\}',(beta/'welcome.css').read_text())])
for f in out.glob('*.js'):
 assert not any(x in f.read_text() for x in ['testAd','testFlag','simulate','URLSearchParams','starshipPortal','WATCH AD','starship.evolution.v73'])
