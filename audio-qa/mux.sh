set -e
ffmpeg -loglevel error -y -i /tmp/visual.webm -itsoffset 3.19 -i /tmp/gameaudio.webm -map 0:v -map 1:a -c:v libx264 -threads 3 -preset veryfast -crf 24 -pix_fmt yuv420p -af 'aresample=async=2000:min_hard_comp=0.08,atempo=0.9978' -c:a aac -b:a 160k -movflags +faststart -shortest loop.mp4
python -Bu meters.py loop.mp4 >>meters.txt
