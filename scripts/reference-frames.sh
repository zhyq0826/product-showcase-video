#!/bin/sh
# 用法：reference-frames.sh <参考视频> <输出目录> [每秒几帧，默认 1]
# 拆解参考片：按秒截帧、拼联系表、导出原曲，并打印时长和分辨率。
set -eu
video="${1:?用法：reference-frames.sh <参考视频> <输出目录> [fps]}"
out="${2:?缺少输出目录}"
fps="${3:-1}"
mkdir -p "$out/frames"

ffprobe -v error -show_entries format=duration:stream=width,height -of compact "$video"
ffmpeg -v error -y -i "$video" -vf "fps=$fps,scale=960:-1" "$out/frames/%03d.jpg"
count=$(ls "$out/frames" | wc -l | tr -d ' ')
cols=5
rows=$(( (count + cols - 1) / cols ))
ffmpeg -v error -y -framerate 1 -i "$out/frames/%03d.jpg" -vf "scale=384:-1,tile=${cols}x${rows}:padding=4" -frames:v 1 "$out/contact-sheet.jpg"
if ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 "$video" | grep -q audio; then
  ffmpeg -v error -y -i "$video" -vn -c:a aac -b:a 192k "$out/music.m4a"
  echo "原曲：$out/music.m4a"
fi
echo "截帧 $count 张：$out/frames/，联系表：$out/contact-sheet.jpg"
