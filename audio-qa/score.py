"""The Star Fleet | 32 bars in D minor. Run from audio-qa after fetch.py."""
import numpy as np,glob,subprocess,warnings
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
from functools import lru_cache
warnings.filterwarnings('ignore',category=wavfile.WavFileWarning)
R=32000
@lru_cache(None)
def source(prefix):
 sr,a=wavfile.read(glob.glob('raw/'+prefix+'*.wav')[0]);a=a.astype(float)
 if a.ndim==2:a=a.mean(1)
 a=a/max(abs(a));a=a[max(0,np.argmax(abs(a)>.03)-int(.01*sr)):]
 return sr,a
banks={'horn':('MOHorn_sus_', [50,53,57,60]),'brass':('tenortbn_sus_',[41,50]),'bow':('susvib_',[40,50,57,60]),'cut':('spic_',[40,50,57]),'trem':('VlnEns_Trem_',[55,57,59,62,69,72,76,79,83,86])}
def add(x,b,g,p):
 i=round(b*beat*R)%N
 for j,pan in enumerate([1-p,1+p]):
  v=x*(g*np.sqrt(pan));n=min(N-i,len(v))
  mix[j,i:i+n]+=v[:n];mix[j,:len(v)-n]+=v[n:]
def play(k,b,n,g,d=1,p=0):
 if k in banks:
  prefix,notes=banks[k];m=min(notes,key=lambda a:abs(n-a))
  name=prefix+'CCDDEFFGGAAB'[m%12]+str(m//12-2)+'_'
  ratio=2**((n-m)/12)
 else:name=k;ratio=n
 sr,a=source(name);l=min(int(d*beat*R),int(len(a)*R/(sr*ratio)))
 v=np.interp(np.arange(l)*(sr*ratio/R),np.arange(len(a)),a)
 fade=min(l//2,int(R*(.26 if k in banks and k!='cut' else .08)))
 v[-fade:]*=np.linspace(1,0,fade)
 if k in banks:v*=.182/(.023+np.std(v))
 add(v,b,g,p)
def synth(b,n,g,d,p,pulse=False):
 t=np.arange(int(R*beat*d))/R;ph=2*np.pi*t*440*2**((n-69)/12)
 if pulse:x=(np.sin(ph)+.38*np.sin(ph*2)+.22*np.sin(ph*3))*np.exp(-t*8)*np.minimum(t*160,1)
 else:
  x=sum(np.sin(ph*r+.35*np.sin(t*1.7+r))*a for r,a in [(1,.56),(1.003,.28),(.998,.25),(2.001,.17),(3,.083),(6.997,.029)])
  x*=np.sin(np.pi*t/(d*beat))**1.4
 add(x,b,g,p)
# Bass roots, inner voice and upper pedal
ch={'d':(38,53,69),'b':(34,50,65),'f':(41,57,72),'c':(36,52,67),'g':(31,50,70),'a':(33,49,64),'s':(33,50,64),'e':(40,55,70)}
phrase='ddbgbfcs'+'dbfcgbsa'+'gbdfbeca'+'dbfgbbsa'
melody=[
 [(0,50,2.7),(3,57,.94)],[(0,60,1.42),(1.5,62,2.3)],[(0,57,2),(2,53,1.8)],[(.5,55,3)],
 [(0,50,1.6),(2,53,.9),(3,57,.9)],[(0,60,3)],[(0,55,1.4),(1.5,52,1.4),(3,50,1)],[(0,45,3.2)]]
for stage,(title,bpm) in enumerate([('hangar',76),('combat',104),('boss',120)]):
 beat=60/bpm;N=round(128*beat*R);mix=np.zeros((2,N));rng=np.random.default_rng(820+stage)
 for i,s in enumerate(phrase):
  b=4*i;r,v,h=ch[s];j=i%8;part=i//8
  strength=[.7,.91,.55,1][part] if stage==0 else [.85,1,.76,1][part]
  synth(b-.9,r,.19,5.8,0);synth(b-.8,h,.044,5.5,.55*(-1)**i)
  play('bow',b,r+12,.55,4.15,-.25)
  play('bow',b+.13,v,.33,3.88,.32)
  if stage or part in [1,3]:play('trem',b,h,.13+stage*.043,4.05,.43)
  if part!=2 and (stage!=1 or j<5):
   for off,n,d in melody[j]:
    if part==1:n=([62,58,57,55,58,62,52,49][j] if off==0 else v+7)
    if part==3 and j>=4:n=[58,53,50,49][j-4]
    play('horn',b+off,n,.68*strength,d,-.13)
    if j%2==0 or stage==2:play('brass',b+off+.027,n-12,.36*strength,d*.91,.18)
  elif j%2==0:play('brass',b+.25,r+12,.55,3.2,.09)
  if stage or part in (1,3):
   for k,step in enumerate([0,7,12,7,0,12,v-r,7]):
    if stage==0 and k%2:continue
    if stage==1 and k in [3,6]:continue
    play('cut',b+k/2+rng.uniform(0,.024),r+step,.43 if k%3==0 else .285,.63,(-1)**k*.33)
    if stage:synth(b+k/2+.25,r+step,.092,.38,0,True)
  hits=[[0,2.5],[0,1.5,3],[0,2,2.75],[0,3.5]][j%4]
  if stage==2:hits=hits+[1,3.5] if j!=3 else [0,.75,1.5,2.5,3]
  if part==2 and not stage:hits=[0] if not j%2 else []
  for k,off in enumerate(sorted(set(hits))):
   u=b+off;g=(1 if not off else .64)*strength
   play('bdrum_f_'+str(1+(k+i)%2),u,1.05+rng.uniform(-.06,.06),.87*g,2.6)
   play('tenor_f_',u+.021,.84+rng.uniform(-.04,.05),.54*g,1.55,-.13)
   synth(u,r,.24*g,.6,0,True)
  if j in [0,4,7]:play('Timpani2',b,2**((r+12-47)/12),.47,3.1,.25)
  if not j:play('gong_hit',b,.68,.32,9,-.26)
  if j==0 and part:play('crash_hit',b,.81,.175,6,.32)
  if part!=2 or stage:
   for k,off in enumerate(([2] if not stage else [1,3])+([3.25,3.5,3.75] if j in [3,7] else [.75,1.75] if stage==2 else [])):
    g=(.35 if int(off)==off else .155)*strength
    play('snare3_f_'+str(1+(i+k)%2),b+off,.84,g,1.45,.16)
    play('snare3_f_2',b+off+.034,.69,g*.63,1.5,-.38)
 # Circular stereo hall including tails from the previous cycle.
 mono=mix.mean(0)
 for c in range(2):
  t=np.arange(R*3)/R
  ir=sosfilt(butter(2,5300,fs=R,output='sos'),rng.normal(size=len(t))*np.exp(-2.7*t)*(t>.041))
  wet=fftconvolve(mono,ir/np.linalg.norm(ir))
  wet[:len(ir)-1]+=wet[N:]
  mix[c]+=.36*wet[:N]+.135*np.roll(mono,1850+621*c)
  mix[c]=sosfilt(butter(2,29,'highpass',fs=R,output='sos'),np.r_[mix[c,-R:],mix[c]])[R:]
 y=np.tanh(mix*(.172/mix.std()))
 y*=.86/np.max(abs(y))
 wavfile.write('/tmp/'+title+'.wav',R,y.T.astype('float32'))
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/'+title+'.wav','-codec:a','libmp3lame','-b:a','112k','../orbital-lab-v74/music/'+title+'.mp3'],check=True)
 print(title,bpm,N/R,y.std())
