import numpy as np,glob
from scipy.io import wavfile
for f in sorted(glob.glob('raw/*')):
 sr,x=wavfile.read(f);x=x.astype(float)
 if x.ndim>1:x=x.mean(axis=1)
 v=x[:sr*2];a=np.abs(np.fft.rfft(v*np.hanning(len(v)),sr*3))
 print(f[4:16],round(len(x)/sr,1),round(np.argmax(abs(x)>max(abs(x))*.035)/sr,3),[int(i/3) for i in sorted(np.where((a[1:-1]>a[2:])&(a[1:-1]>a[:-2]))[0]+1,key=lambda i:-a[i])[:4]])
