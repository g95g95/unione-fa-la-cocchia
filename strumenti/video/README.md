# Il video di lancio

`./fai.sh` rifa' `video/lancio.mp4` da capo: 67 secondi, 1920x1080, 30 fotogrammi al secondo.

| File | Cosa fa |
|---|---|
| `traiettorie.js`, `parete.js`, `partita.js` | aprono il gioco vero e registrano le cadute, i mucchi dei 40 livelli e la partita sul telefono |
| `main.js`, `film.js`, `film.html` | la scena in Three.js: cocchie da `suite/art.js`, cocchiodromi, luci, testi, montaggio |
| `render.js` | disegna i fotogrammi, un secondo di video alla volta |
| `musica.py` | la musica e i rumori, sintetizzati |

Se cambiano le forme o la grandezza delle cocchie dei livelli, il video va rifatto: le scene dei cocchiodromi vengono dalla fisica del gioco.
