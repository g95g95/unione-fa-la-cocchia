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
seq 0 30 $((FINE-1)) | xargs -P"$P" -I{} sh -c 'node render.js "q=s=1&o=1&n=8" out=finale frames={}-$(({}+29))'
mkdir -p ../../video
ffmpeg -y -v error -framerate 30 -i finale/%05d.jpg -i musica.wav -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -movflags +faststart -af loudnorm=I=-14:TP=-1:LRA=8 -c:a aac -b:a 192k -ar 48000 -shortest ../../video/lancio.mp4
