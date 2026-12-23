# Monte Carlo dei livelli dal 21 al 100

Quanto è difficile un livello dal 21 al 100, misurato con due giocatori che usano la fisica vera del gioco.

- `caso`: lascia cadere ogni cocchia in un punto a caso della bocca, scuote quando il cocchiodromo sta per riempirsi, gratta i biglietti;
- `esperto`: prima di lasciare la cocchia prova una trentina di punti nella fisica, guarda anche la cocchia dopo e sceglie il migliore.

## I file

| File | Cosa fa |
|---|---|
| `montecarlo.c` | la fisica di `index.html` in C, i due giocatori e i comandi (la spiegazione è in testa al file) |
| `livelli.js` | legge i livelli dal gioco vero e scrive `livelli.txt`; con `prova` rigioca le stesse partite nel gioco e in C e pretende numeri identici |
| `livelli.txt` | la geometria degli 80 livelli, e dal 121 al 200 delle loro versioni 2D: si rigenera ogni volta che cambia `LV2` in `index.html` |
| `tara2.py` | cerca la grandezza delle cocchie (`m`) che dà la probabilità voluta |
| `verifica.py` | le misure finali con i due giocatori |
| `risultati.csv` | i risultati: `misurato` viene solo da partite giocate dopo la taratura, con altri semi; `misure` dice quante volte è stato rifatto il conto |

## Rifare le misure

Servono gcc, Node e Playwright con Chromium.

```bash
gcc -O3 -march=native -ffp-contract=off -o montecarlo montecarlo.c -lm -lpthread
```

```bash
node livelli.js && node livelli.js prova
```

Probabilità del giocatore a caso al livello 60 (0 = usa la `m` del gioco, 300 partite per passaggio, 1 giro, seme 1):

```bash
./montecarlo livelli.txt split 60 0 300 1 1
```

Quante ne vince l'esperto al livello 60 su 4:

```bash
./montecarlo livelli.txt esperto 60 0 4 1
```

## Perché non basta contare

Al livello 60 chi gioca a caso vince una volta su centomila: per vederne dieci servirebbe un milione di partite da centinaia di cadute l'una. La *multilevel splitting* divide la partita in traguardi (i ranghi della cocchia più grossa): si gioca fino al primo, si riparte tante volte dalle partite che ci sono arrivate, e così via. La probabilità di vincere è il prodotto delle frazioni che passano ogni traguardo.

Fatta così, però, con poche centinaia di partite sbagliava anche di cento volte, quasi sempre per difetto: a vincere sono le rare partite che hanno messo da parte delle scosse, e un campione piccolo non le vede. Per questo si riparte più spesso da chi ha più scosse, e ogni partita porta con sé un peso che corregge la scelta (`guida` in `montecarlo.c`). Al livello 60, nove misure indipendenti con la stessa `m` sono rimaste tutte fra 2 e 7 su 100.000. Sui livelli facili, dove si può anche contare, i due modi danno lo stesso risultato nei limiti del rumore (`conta` e `split`).
