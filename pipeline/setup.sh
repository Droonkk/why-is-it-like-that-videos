#!/bin/bash
# Rebuild the Shorts pipeline on a fresh machine.
# usage: bash pipeline/setup.sh [workdir]   (default workdir: /home/user/shorts-channel)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
W=${1:-/home/user/shorts-channel}
K=${KOKORO_DIR:-/tmp/claude-0/s/906243221346/scratchpad/kokoro}
mkdir -p "$W/render/voice" "$W/videos" "$K"
cp -n "$HERE"/render/*.html "$HERE"/render/*.js "$W/render/" 2>/dev/null || true
mkdir -p "$W/render/tools"; cp -n "$HERE"/render/tools/* "$W/render/tools/" 2>/dev/null || true
pip install -q kokoro-onnx soundfile numpy
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s "$K/$f" ] || curl -sL -o "$K/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
command -v ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg)
echo "pipeline ready in $W"
