// Single context. Voices feed the existing compressor; score bypasses the SFX fader.
let bgmOn=true, musicLevel=50, mix, route="Impact", rank=2;
const liveVoices=new Map(), tracks=new Map(), pendingTracks=new Map();
let theme="",currentSong=null, nextPoll=0, retryMusic=0,locked=false;
const audioKey=k=>"rc81."+k+(sandboxAds?".sim"+demoLevel:"");
const previousMusic=location.pathname.includes("public-beta")?"fleet.audio.beta":"fleet.audio";
const musicKey=audioKey(previousMusic);
try {
 const v=JSON.parse(localStorage.getItem(musicKey)??localStorage.getItem(musicKey.replace(/^rc81/,"war8"))??localStorage.getItem(previousMusic));
 if(v && Number.isFinite(v.level)){musicLevel=Math.max(0,Math.min(100,v.level));bgmOn=v.on!==false}
 else if(priorSetting("starship.sfx.beta73")==="off")bgmOn=false;
} catch {}
function fader(dest,value=1){
 const n=audioCtx.createGain();n.gain.value=value;n.connect(dest);return n
}
function setupMix(){
 const out=audioCtx.createDynamicsCompressor();
 out.threshold.value=-7;out.knee.value=6;out.ratio.value=16;out.attack.value=.002;
 out.connect(masterGain);
 const sfx=fader(out,0), music=fader(out,0);
 audioMaster.connect(sfx);
 mix={sfx,music,score:fader(music),out};
 for(const [k,v] of Object.entries({Weapon:.86,Impact:.92,Alert:1,Reward:.92,UI:.68}))
   mix[k]=fader(audioMaster,v)
}
function setLevel(n,v,r=.022){
 const a=n.gain, t=audioCtx.currentTime;
 a.cancelScheduledValues(t);a.setTargetAtTime(v,t,r)
}
function musicControls(){
 for(const id of ["portSound","pauseSound"]){
  const btn=$(id),label=btn.parentElement.querySelector("label");
  label.firstChild.nodeValue="";label.prepend(btn);
  const row=label.cloneNode(true), toggle=row.querySelector("button"), slider=row.querySelector("input");
  toggle.id=id+"Music";slider.className="musicVolume";slider.setAttribute("aria-label","Music volume");
  label.before(row);
  toggle.onclick=()=>{bgmOn=!bgmOn;syncSoundUI();if(bgmOn)unlockAudio()};
  slider.oninput=()=>{musicLevel=+slider.value;syncGain()};
 }
}
function musicSettings(){
 for(const input of document.querySelectorAll(".musicVolume")){
  input.value=musicLevel;input.nextElementSibling.value=musicLevel+"%";
  input.previousElementSibling.textContent=bgmOn?"BGM ON":"BGM OFF";
  input.previousElementSibling.setAttribute("aria-pressed",bgmOn)
 }
 try{localStorage.setItem(musicKey,JSON.stringify({on:bgmOn,level:musicLevel}))}catch{}
 if(!mix)return;
 setLevel(mix.sfx,sfxOn?volume/100:0);
 setLevel(mix.music,bgmOn?musicLevel*.0039:0);
 setLevel(masterGain,pendingAd?0:1);
}
async function cue(name){
 theme=name;
 try{
  if(!tracks.has(name)){
   if(!pendingTracks.has(name)){
    const task=fetch("music/"+name+".mp3").then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
     .then(buf=>audioCtx.decodeAudioData(buf)).finally(()=>pendingTracks.delete(name));
    pendingTracks.set(name,task);
   }
   const data=await pendingTracks.get(name);
   if(theme!==name)return;
   tracks.set(name,data)
  }
  if(currentSong?.name===name)return;
  const src=audioCtx.createBufferSource(), gain=fader(mix.score,0), now=audioCtx.currentTime;
  src.buffer=tracks.get(name);src.loop=true;src.connect(gain);
  src.onended=()=>{gain.disconnect();src.disconnect()};
  const old=currentSong;
  currentSong={name,src,gain};src.start();
  gain.gain.linearRampToValueAtTime(1,now+1.65);
  if(old){
   const a=old.gain.gain,level=a.value;
   a.cancelScheduledValues(now);a.setValueAtTime(level,now);a.linearRampToValueAtTime(0,now+1.65);
   old.src.stop(now+1.7)
  }
  for(const key of tracks.keys())if(key!==name&&key!=="combat")tracks.delete(key)
 }catch(err){if(theme===name){theme="";retryMusic=performance.now()+5000}console.warn("Score unavailable",name,err)}
}
let lastBed=-1, lastDuck=0;
function scoreTick(now){
 if(!mix||now<nextPoll||document.hidden||pendingAd)return;
 nextPoll=now+90;
 const danger=inSortie&&boss?.hp>0&&(run.hunted||boss.aggro);
 const name=!inSortie?"hangar":danger?"boss":"combat";
 if(bgmOn&&musicLevel&&theme!==name&&now>retryMusic)cue(name);
 const bed=warp ? .12 : paused ? .26 : inSortie ? .69 : 1;
 if(bed!==lastBed){setLevel(mix.score,bed,.18);lastBed=bed}
 const active=inSortie&&bossLock?.hp>0;
 if(active&&!locked)playSfx("acquire");
 locked=active
}
const groups={
 Weapon:"gun missile laser drive",Alert:"hullLow alarm lock contact acquire",
 Reward:"pickup rare forge unlock install evolve charge fault cascade extracted",UI:"ui"
};
function classify(id){
 route="Impact";
 for(const k in groups)if(groups[k].split(" ").includes(id)){route=k;break}
 rank=route==="Alert"?5:/^(capital|evolve|unlock|rupture|collapse|cascade|bossBoom|warp|lost|extracted)$/.test(id)?4:
  route==="Reward"?2:/^(plink|boom|chain)$/.test(id)?1:3;
 if(volume>0&&rank>=4&&audioCtx.currentTime>=lastDuck){
  const t=audioCtx.currentTime;lastDuck=t+.3;
  for(const bus of [mix.Weapon,mix.music]){
   const a=bus.gain;
   const value=bus===mix.music?(bgmOn?musicLevel*.0039:0):.86;
   a.cancelScheduledValues(t);a.setTargetAtTime(value*.45,t,.035);
   a.setTargetAtTime(value,t+.38,.19)
  }
 }
}
function admit(priority=rank){
 if(liveVoices.size<16)return true;
 let victim,lowest=priority;
 for(const [o,k] of liveVoices)if(k<lowest){lowest=k;victim=o}
 if(!victim)return false;
 victim.stop();liveVoices.delete(victim);voices=liveVoices.size;return true
}

// Fetch the small audition assets once. Decode on the existing gesture-unlocked context.
const samples = {
  ui:["A3",.96], gun:["B2",.49], missile:["C2",.64], plink:["D2",.37],
  boom:["E3",.40], capital:["F3",1.02], forge:["G3",.82], fault:["H3",.88],
  evolve:["I2",.99], unlock:["J3",.95], pickup:["K1",.56], rare:["L1",.86],
  install:["M2",.78]
};
const sampleBank=new Map();
for(const [id,[file]] of Object.entries(samples)){
  const bytes=fetch("sfx/"+file+".mp3").then(r=>{
    if(!r.ok)throw Error(r.status);
    return r.arrayBuffer();
  }).catch(()=>null);
  sampleBank.set(id,{bytes});
}
function decodeSamples(){
  for(const entry of sampleBank.values()){
    entry.ready=entry.bytes.then(buf=>buf && audioCtx.decodeAudioData(buf))
      .catch(()=>null).then(buf=>{entry.buffer=buf;entry.bytes=null;return buf});
  }
}
function sampleVoice(id,buffer,bus,priority){
  if(!sfxOn||!volume||pendingAd||document.hidden||audioCtx.state!=="running"||!admit(priority))return;
  const src=audioCtx.createBufferSource(), gain=fader(mix[bus],samples[id][1]);
  src.buffer=buffer;
  src.connect(gain);
  src.onended=()=>{
    liveVoices.delete(src);voices=liveVoices.size;
    src.disconnect();gain.disconnect();
  };
  // The review player includes a 50 ms pre-roll and 100 ms of trailing silence.
  src.start(0,.048,buffer.duration-.138);
  liveVoices.set(src,priority);voices=liveVoices.size;
}
function playSample(id){
  const entry=sampleBank.get(id);
  if(!entry || entry.buffer===null)return false;
  const bus=route, priority=rank;
  if(entry.buffer)sampleVoice(id,entry.buffer,bus,priority);
  else {
    const requested=performance.now();
    entry.ready.then(buffer=>{
      if(buffer && performance.now()-requested<(id==="ui"?450:180))
        sampleVoice(id,buffer,bus,priority);
    });
  }
  return true;
}
