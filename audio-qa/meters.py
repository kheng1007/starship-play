import subprocess,numpy as np,glob,sys
for path in sys.argv[1:] or sorted(glob.glob('../orbital-lab-v74/music/*'))+['effects.mp3','loop.mp4']:
 r=subprocess.run(['ffmpeg','-i',path,'-vn','-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,check=True)
 print(path,*[x.strip() for x in r.stderr.decode().split('Summary:')[-1].splitlines() if x.strip().startswith(('I:','Peak:','LRA:'))])
 if 'music/' in path:
  y=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',path,'-f','f32le','-']),np.float32).reshape(-1,2)
  print(len(y)/32000,'s, max seam step',max(abs(y[0]-y[-1])),'vs P99',np.percentile(abs(np.diff(y,axis=0)),99))
