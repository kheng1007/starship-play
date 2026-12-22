from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen
from urllib.parse import quote
from pathlib import Path
def fetch(path):
 Path('raw').mkdir(exist_ok=True)
 dest=Path('raw')/Path(path).name
 if dest.exists():return
 for rev in ['440300901dfe9275fd84e0b7763af1f8443ae62e']:
  try:
   data=urlopen('https://raw.githubusercontent.com/sgossner/VSCO-2-CE/'+rev+'/'+quote(path),timeout=22).read()
   assert data[:4]==b'RIFF'
   dest.write_bytes(data);return
  except Exception as err: print(dest,err)
with ThreadPoolExecutor(8) as pool:list(pool.map(fetch,Path('samples.txt').read_text().splitlines()))
