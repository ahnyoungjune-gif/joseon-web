cd "$(dirname "$0")/.."
for id in $(cat web/_todo.txt); do
  [ -f web/$id.mp4 ] && continue
  ffmpeg -v error -y -i tech/$id.mp4 -vf "scale=960:540:flags=lanczos" -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p -c:a aac -b:a 96k -ac 2 -movflags +faststart web/_tmp.mp4 && mv web/_tmp.mp4 web/$id.mp4
done
echo DONE > web/_done
