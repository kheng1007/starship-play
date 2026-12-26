from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium')
 for path in ('play-v74-fleet','public-beta-v74-fleet'):
  p=b.new_page(viewport={'width':812,'height':375},has_touch=True)
  p.goto('https://kheng1007.github.io/starship-play/'+path+'/')
  p.wait_for_function('ready')
  p.evaluate("""()=>{window.sounds=[];const old=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    const name=[...sampleBank].find(([,s])=>s.buffer===this.buffer)?.[0];
    if(name)sounds.push(name);return old.apply(this,args)
   }}""")
  if path.startswith('public'):p.tap('#toPort')
  p.tap('#settings')
  p.wait_for_function('sounds.includes("ui")&&[...sampleBank.values()].every(s=>s.buffer)&&currentSong?.name==="hangar"')
  p.tap('#sound .gold');p.tap('#close')
  p.wait_for_function('currentSong?.name==="combat"&&sounds.includes("gun")&&sounds.includes("boom")')
  print(path,p.evaluate('[sampleBank.size,audioCtx.state,currentSong.name,[...new Set(sounds)],kills]'))
  p.close()
 b.close()
