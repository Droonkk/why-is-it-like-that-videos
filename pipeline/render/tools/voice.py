# usage: python3 voice.py page.html out_prefix
# Voices each script line with Piper, writes out_prefix.wav and out_prefix.json (start/end per line)
import re, sys, subprocess, json, wave, os
page, out = sys.argv[1], sys.argv[2]
MODEL = os.environ.get('VOICE', '/tmp/claude-0/s/906243221346/scratchpad/voice/en_US-ryan-high.onnx')
lines = re.findall(r'^ \["(.*?)","\w+"', open(page).read(), re.M)
LEAD, GAP, RATE = 0.15, 0.28, 22050
pcm = bytearray(b'\0\0' * int(LEAD * RATE)); t = LEAD; timing = []
for i, s in enumerate(lines):
    f = f'{out}-{i}.wav'
    subprocess.run(['python3', '-m', 'piper', '-m', MODEL, '--length-scale', '0.88', '-f', f], input=s.replace('…', '.').encode(), check=True, capture_output=True)
    w = wave.open(f); RATE = w.getframerate(); data = w.readframes(w.getnframes()); w.close(); os.remove(f)
    d = len(data) / 2 / RATE
    timing.append([round(t, 3), round(t + d, 3)])
    pcm += data + b'\0\0' * int(GAP * RATE); t += d + GAP
w = wave.open(out + '.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(bytes(pcm)); w.close()
json.dump(timing, open(out + '.json', 'w'))
print(len(lines), 'lines, total', round(t, 2), 's')
