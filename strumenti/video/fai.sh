#!/bin/bash
# Rifa' il video da capo: fisica vera -> fotogrammi -> musica -> mp4. Servono Node, Playwright con Chromium, Python con numpy, ffmpeg.
# Uso: ./fai.sh [processi]      con 4 processi su 4 core ci vuole circa un'ora
set -e
cd "$(dirname "$0")"; P=${1:-4}; export NODE_PATH=$(npm root -g); FINE=2010
npm install --no-audit --no-fund
cp ../../suite/art.js .
cp node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2 b8.woff2
cp node_modules/@fontsource/figtree/files/figtree-latin-700-normal.woff2 f7.woff2
cp node_modules/@fontsource/figtree/files/figtree-latin-500-normal.woff2 f5.woff2
node traiettorie.js; node parete.js; node partita.js
node_modules/.bin/esbuild main.js --bundle --outfile=bundle.js --log-level=warning
python3 musica.py
mkdir -p finale # ogni pezzo e' un secondo di video (30 fotogrammi), gia' compresso quasi senza perdita
seq 0 30 $((FINE-1)) | xargs -P"$P" -I{} sh -c 'node render.js "q=s=1&o=1&n=8" out=finale seg=1 frames={}-$(({}+29))'
for i in $(seq 0 30 $((FINE-1))); do printf "file 'finale/seg_%05d.mkv'\n" $i; done > pezzi.ffconcat
mkdir -p ../../video
ffmpeg -y -v error -f concat -safe 0 -i pezzi.ffconcat -i musica.wav -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -af loudnorm=I=-14:TP=-1:LRA=8 -c:a aac -b:a 192k -ar 48000 -shortest ../../video/lancio.mp4
# la versione per WhatsApp: 720p, sotto i 16 MB
V="-vf scale=1280:720:flags=lanczos,format=yuv420p -c:v libx264 -preset slow -profile:v high -level 4.0 -b:v 1600k -maxrate 3500k -bufsize 5000k -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709"
ffmpeg -y -v error -f concat -safe 0 -i pezzi.ffconcat $V -pass 1 -passlogfile finale/wa -an -f null /dev/null
ffmpeg -y -v error -f concat -safe 0 -i pezzi.ffconcat -i musica.wav $V -pass 2 -passlogfile finale/wa -af loudnorm=I=-14:TP=-1:LRA=8 -c:a aac -b:a 128k -ar 48000 -ac 2 -movflags +faststart -shortest ../../video/lancio-whatsapp.mp4
