# Monte Carlo del secondo giro

Quanto è difficile un livello dal 21 al 60, misurato con due giocatori che usano la fisica vera del gioco.

- `caso`: lascia cadere ogni cocchia in un punto a caso della bocca, scuote quando il cocchiodromo sta per riempirsi, gratta i biglietti;
- `esperto`: prima di lasciare la cocchia prova una trentina di punti nella fisica, guarda anche la cocchia dopo e sceglie il migliore.

## I file

| File | Cosa fa |
|---|---|
| `montecarlo.c` | la fisica di `index.html` in C, i due giocatori e i comandi (la spiegazione è in testa al file) |
| `livelli.js` | legge i livelli dal gioco vero e scrive `livelli.txt`; con `prova` rigioca le stesse partite nel gioco e in C e pretende numeri identici |
| `livelli.txt` | la geometria dei 40 livelli: si rigenera ogni volta che cambia `LV2` in `index.html` |
| `tara2.py` | cerca la grandezza delle cocchie (`m`) che dà la probabilità voluta |
| `verifica.py` | le misure finali con i due giocatori |
| `risultati.csv` | i risultati: `misurato` mette insieme tutte le partite fatte vicino alla `m` finale, `errore` è lo scarto in potenze di dieci |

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

Al livello 60 chi gioca a caso vince una volta su centomila: per vederne dieci servirebbe un milione di partite da centinaia di cadute l'una. La *multilevel splitting* divide la partita in traguardi (i ranghi della cocchia più grossa): si gioca fino al primo, si riparte tante volte dalle partite che ci sono arrivate, e così via. La probabilità di vincere è il prodotto delle frazioni che passano ogni traguardo. Sui livelli facili, dove si può anche contare, i due modi danno lo stesso risultato nei limiti del rumore (`conta` e `split`).
