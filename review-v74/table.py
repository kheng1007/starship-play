from pathlib import Path
import ast
def rows(name):
 for line in Path(name+'.txt').read_text().splitlines()[1:]:
    w,d,mode,counts=line.split(' ',3)
    if mode=='stress':yield w,d,ast.literal_eval(counts)
for (w,d,a),(_,_,b) in zip(rows('base'),rows('new')):
 print('|',w,'/',d,'|',a['fps'],'|',b['fps'],'|',f"{(b['fps']/a['fps']-1)*100:+.1f}%","|",b["p95"],"|",'/'.join(map(str,b["peak"])),'|')
