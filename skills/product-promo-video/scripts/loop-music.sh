#!/bin/sh
# 用法：loop-music.sh <原曲> <输出 m4a> <至少多少秒> [交叉淡化秒数，默认 1.5]
# 把原曲首尾交叉淡化循环拼接，直到长度够用。交叉淡化最好落在节拍点上，先听原曲再定秒数。
set -eu
in="${1:?用法：loop-music.sh <原曲> <输出> <秒数> [交叉淡化]}"
out="${2:?缺少输出文件}"
need="${3:?缺少目标秒数}"
fade="${4:-1.5}"

len=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
copies=$(awk -v n="$need" -v l="$len" -v f="$fade" 'BEGIN { c = 1; while (c * l - (c - 1) * f < n) c++; print c }')

if [ "$copies" = 1 ]; then
  ffmpeg -v error -y -i "$in" -c:a aac -b:a 192k "$out"
else
  inputs=""
  i=0
  while [ $i -lt "$copies" ]; do inputs="$inputs -i $in"; i=$((i + 1)); done
  graph="[0][1]acrossfade=d=$fade:c1=tri:c2=tri[a1]"
  i=2
  while [ $i -lt "$copies" ]; do
    graph="$graph;[a$((i - 1))][$i]acrossfade=d=$fade:c1=tri:c2=tri[a$i]"
    i=$((i + 1))
  done
  # shellcheck disable=SC2086
  ffmpeg -v error -y $inputs -filter_complex "$graph" -map "[a$((copies - 1))]" -c:a aac -b:a 192k "$out"
fi
ffprobe -v error -show_entries format=duration -of csv=p=0 "$out" | awk '{ printf "已生成：%s（%.2f 秒）\n", "'"$out"'", $1 }'
