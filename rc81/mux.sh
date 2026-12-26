set -e
ffmpeg -y -loglevel error -i /tmp/rcScreen.webm -itsoffset $(awk 'NR==1{print $2}' movie.txt) -i /tmp/rcSound.webm -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -threads 3 -preset veryfast -crf 23 -c:a aac -b:a 160k -af 'aresample=async=2000:min_hard_comp=0.08' -movflags +faststart -shortest kit/playthrough.mp4
ffmpeg -hide_banner -i kit/playthrough.mp4 -af volumedetect -vn -f null - 2>&1 | grep -E 'mean_volume|max_volume|Duration|Stream #0:1' >mix.txt
