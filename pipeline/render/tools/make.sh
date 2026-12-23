#!/bin/bash
# usage: tools/make.sh <page-name> <output-name> [music-seed]
# Voice (Kokoro "Heart", calm pace) + original music bed + mix + render.
set -e
cd "$(dirname "$0")/.."
P=$1; OUT=$2; SEED=${3:-3}
python3 tools/voice_kokoro.py $P.html voice/$P-voice af_heart 0.92 2>&1 | grep -v -i warn | tail -1
DUR=$(python3 -c "import json;print(json.load(open('voice/$P-voice.json'))[-1][1]+0.8)")
python3 tools/music.py voice/$P-music.wav $DUR $SEED
ffmpeg -v error -y -i voice/$P-voice.wav -i voice/$P-music.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v][sc];[1:a]aresample=48000,volume=${MUSICVOL:-0.07}[m];[m][sc]sidechaincompress=threshold=0.03:ratio=4:attack=80:release=900[md];[v][md]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 voice/$P-mix.wav
cp voice/$P-voice.json voice/$P-mix.json
if [ "$PREVIEW" ]; then VOICE=voice/$P-mix node render.js $P.html /tmp/claude-0/s/906243221346/scratchpad/chk/$P --preview $PREVIEW
else VOICE=voice/$P-mix node render.js $P.html ../videos/$OUT.mp4; fi
