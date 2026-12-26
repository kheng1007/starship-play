import shutil,re,zipfile
from pathlib import Path
src=Path('../orbital-lab-v74')
out=Path('basic')
for f in src.rglob('*'):
 if not f.is_file():continue
 dest=out/f.relative_to(src);dest.parent.mkdir(parents=True,exist_ok=True)
 if f.parent.name=="sfx" and f.name=="index.html":
  dest.write_text(re.sub(r'<a href="[^"]+\.mp3">[^<]+</a>',"Sample",f.read_text()));continue
 if f.suffix not in ['.js','.css','.html'] or f.parent.name=='sfx':shutil.copyfile(f,dest);continue
 s=f.read_text().replace("#testAd button,","")
 if f.name=='index.html':
  s=re.sub(r'<div id="testFlag".*?</div>|<dialog id="testAd".*?</dialog>','',s,flags=re.S)
 if f.name=='rewards.js':
  s=s[:s.index('const sandboxAds')]+ 'const sandboxAds=false,demoLevel=0,canOffer=()=>false,pendingAd=false;\nasync function requestReward(){return false}\nfunction rewardButton(id){$(id).hidden=true}\n'
 if f.name=='game.js':
  s=re.sub(r'\$\("testFlag"\).*','',s)
  s=s.replace(' + (sandboxAds ? ".sim" + (demoLevel || "") : "")','')
 if f.name=='progression.js':
  s=re.sub(r'  if \(demoLevel\) \{.*?  return fresh;', '  return fresh;',s,flags=re.S)
  s=re.sub(r'  ad.hidden = .*?ad.onclick = .*?;', '  ad.remove();',s,flags=re.S)
 if f.name=='settlement.js':
  s=re.sub(r'function defeat\(\).*?\$\("wreck"\).oncancel','function defeat(){finishSortie("SHIP LOST")}\n$("wreck").oncancel',s,flags=re.S)
  s=re.sub(r'  if \(!\$\("double"\).hidden\).*?;\n}', '}',s,flags=re.S)
 if f.suffix=='.css':s=re.sub(r'#testFlag\s*\{[^}]*\}','',s)
 assert not any(t in s for t in ['testFlag','testAd','URLSearchParams','Public Beta','WATCH AD','simulate','starshipPortal']),f
 dest.write_text(s)
with zipfile.ZipFile('kit/Basic-Launch.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in out.rglob('*'):
  if f.is_file():z.write(f,f.relative_to(out))
 print(len(z.filelist),sum(f.file_size for f in z.filelist))
