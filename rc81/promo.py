import subprocess as sp
for vertical in (False,True):
 size='1080:1620' if vertical else '1920:1080'
 times={r.split()[0]:float(r.split()[-1]) for r in open('movie.txt') if r.split()[0] in ['rift','cards','oblivion','strike','aegis']}
 clips=[(times['oblivion']-3,3.5),(None,3),(times['cards']+.18,2.5),(times['aegis']+6,2.5),(times['strike']-3,3),(times['rift']-2.55,4)]
 filters=[]
 for i,(start,duration) in enumerate(clips):
  src='[1:v]' if start==None else '[0:v]'
  crop='crop=480:720' if vertical else 'scale=1920:1080'
  f=src+f'trim=start={start or 0}:duration={duration},setpts=PTS-STARTPTS,fps=25,setsar=1'
  if i==1 or vertical and i==2:
   w,h=size.split(':')
   f+=f',split[b{i}][t{i}];[b{i}]scale={size}:force_original_aspect_ratio=increase,crop={size},scale=96:-2,boxblur=9,scale={size},eq=brightness=-0.18[back{i}];[t{i}]scale={size}:force_original_aspect_ratio=decrease[fg{i}];[back{i}][fg{i}]overlay=(W-w)/2:(H-h)/2'
  else:f+=','+crop+',scale='+size
  filters.append(f+f',setsar=1,format=yuv420p[v{i}]')
 filters.append(''.join('[v%d]'%i for i in range(len(clips)))+'concat=n=6:v=1:a=0[out]')
 sp.run(['ffmpeg','-loglevel','error','-y','-i','kit/playthrough.mp4','-loop','1','-t','3','-i','../war-qa/fleet.jpg','-filter_complex_threads','2','-filter_complex',';'.join(filters),'-map','[out]','-an','-c:v','libx264','-threads','4','-preset','veryfast','-crf','21','-movflags','+faststart','kit/'+('vertical' if vertical else 'landscape')+'.mp4'],check=True)
