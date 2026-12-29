# Open Cocchia

La suite delle cocchie: un viaggio a tappe per Ascoli Piceno attraverso i suoi giochi. Le cocchie sono i gusci, in ascolano: quindici, dal pistacchio alla Cocchia d'oro, con la faccina, più il formaggio, che arriva dal livello 21 del cocchiodromo.

Il video di presentazione, un minuto e sette secondi, è `video/lancio.mp4` (sotto: «Il video»).

Gioca: https://g95g95.github.io/unione-fa-la-cocchia/

## Il viaggio

L'indirizzo del sito apre come sempre L'unione fa la cocchia; sotto l'intestazione c'è una riga di tre pillole: quella gialla «Viaggio», con l'etichetta «Novità» finché non ci si entra la prima volta, che porta al viaggio (`viaggio.html`), e accanto «Cocchie speciali» e «Cocchie generali», che aprono i due giochi della relatività (speciale e generale: sotto). Le tre pillole stanno sempre su una riga sola: se lo schermo è stretto perdono prima il disegnino, poi l'etichetta «Novità». Sei capitoli, ognuno un luogo di Ascoli, più un settimo nello spazio; otto tappe per capitolo, l'ottava contro un boss.

| Capitolo | Luogo | Boss | Stelle per aprirlo |
|---|---|---|---|
| 1 | Piazza del Popolo | Mastro Pistacchio (ping pong) | 0 |
| 2 | Ponte di Cecco | Sor Cecco (bocce) | 8 |
| 3 | Le rue | La Comare delle Rue (corsa) | 20 |
| 4 | Forte Malatesta | Il Castellano (biliardo) | 34 |
| 5 | Colle San Marco | L'Eremita (bocce) | 50 |
| 6 | La Quintana | Il Cavaliere della Quintana (ping pong) | 68 |
| 7 | Oltre il Tronto | Il Gran Guscio (buco nero) | aperto da subito |

- Ogni tappa è una sfida in uno dei giochi, con tre obiettivi: uno per stella. In tutto le stelle sono 168.
- Una tappa si apre con almeno una stella in quella prima; un capitolo con le stelle della tabella e con il capitolo prima già cominciato.
- La prima tappa vinta di un gioco lo apre anche tra i giochi liberi. L'unione fa la cocchia, Ascoli e i due giochi della relatività sono aperti da subito; il curling non ha tappe sue e si apre insieme alle bocce.
- Il capitolo 7, «Oltre il Tronto», è quello della relatività: alterna Cocchia a Proxima e Il tuffo nel buco nero, ed è aperto da subito (in `CHAPTERS` ha `free:1`; per metterlo dopo gli altri basta togliere `free` e dargli un `gate` di stelle). Le stelle dei primi sei capitoli e le loro soglie non cambiano.
- Tutte le tappe e gli obiettivi sono in `suite/core.js`, nell'array `CHAPTERS`. Le soglie sono state tarate con giocatori automatici, gioco per gioco.

## I giochi

| Gioco | File | In breve |
|---|---|---|
| L'unione fa la cocchia | `index.html` | il gioco storico: le cocchie uguali che si toccano si uniscono, 100 cocchiodromi (sotto) |
| Ascoli | `index.html?ascoli` | gli scacchi delle cocchie contro il computer, 10 livelli (sotto) |
| Biliardo delle cocchie | `biliardo.html` | l'uovo è la bilia battente; due cocchie uguali che si scontrano si uniscono, e imbucare le grosse vale molto di più |
| Ping pong delle cocchie | `pingpong.html` | la pallina è una cocchia che sale di rango a ogni colpo dello scambio, e diventa più grossa e veloce |
| Bocce delle cocchie | `bocce.html` | animate contro inanimate: le tue bocce hanno la faccina, quelle del computer sono d'acciaio, il pallino è un pistacchio |
| Curling delle cocchie | `curling.html` | le pietre di granito portano le cocchie: animate le tue, inanimate quelle del computer; nel bottone della casa c'è un pistacchio |
| Corsa nelle rue | `corsa.html` | la cocchia corre nei vicoli di travertino; i pistacchi la fanno crescere, gli ostacoli la fanno tornare indietro di rango |
| Cocchia a Proxima | `proxima.html` | la relatività speciale: il viaggio verso Proxima Centauri con due orologi, quello della cocchia e quello di Ascoli |
| Il tuffo nel buco nero | `buconero.html` | la relatività generale: si tira la cocchia attorno a un buco nero e la si fa tornare, saltata nel futuro |

- **Biliardo.** Si tira trascinando all'indietro dall'uovo. Imbucare vale 10, 25, 60, 140, 320, 750… punti a seconda del rango; più cocchie nello stesso tiro contano doppio, triplo e così via. Tiri contati; svuotare il tavolo dà 500 punti per ogni tiro avanzato. Uovo in buca: un tiro in meno. Dieci tavoli, dal quarto con pilastri, sponde a onde, bastioni, fontana e buche strette.
- **Ping pong.** Si muove la racchetta col dito, col mouse o con le frecce. Il centro della racchetta tira dritto, il bordo angola; muoversi mentre si colpisce dà l'effetto, andare incontro alla pallina la schiaccia. Si cambia battuta ogni 2 punti, si vince con 2 punti di scarto. In partita libera, dieci avversari sempre più forti.
- **Bocce.** Si tira come con una fionda: direzione e forza. Regole delle bocce: prima il pallino, poi tira chi è più lontano; a fine giocata un punto per ogni boccia più vicina della migliore avversaria. Il computer simula i tiri e dalla forza 5 in su sa bocciare. In partita libera, dodici campi di Ascoli con pendenze, dossi, conche e sassi.
- **Curling.** Si tira come alle bocce, trascinando all'indietro: direzione e forza; con ↺ e ↻ si sceglie l'effetto, e la pietra curva da quella parte sempre di più man mano che rallenta. I puntini mostrano l'inizio della strada. Mentre la propria pietra corre si tiene premuto sul ghiaccio per spazzare: va più lontano e curva meno. Quattro pietre a testa per mano, tirate a turno; la pietra deve passare la linea rossa, ed esce se tocca le sponde o supera la linea di fondo. Segna solo chi è più vicino al centro della casa, un punto per ogni pietra più vicina della migliore avversaria; l'ultima pietra della mano dopo va a chi non ha segnato. Vince chi arriva ai punti della partita, o chi è avanti dopo 10 mani. Il computer simula i tiri (accosti, guardie, bocciate) sul ghiaccio vero. In partita libera, otto piste dalla Piazza del Popolo d'inverno al Tronto gelato, con ghiaccio veloce o lento, curva forte e pista storta. L'ordine dei livelli è stato controllato facendo giocare il computer contro sé stesso, ogni livello contro quello dopo: vince quasi sempre il più forte.
- **Cocchia a Proxima.** La cocchia parte da Ascoli e accelera sempre come la gravità di casa (1 g). Si guida con un dito (o col mouse, o con le frecce) per prendere i pistacchi, che la fanno salire di rango, e schivare i sassi; il motore ha tre pulsanti: Accelera, Folle, Frena. In alto i due orologi, «Sulla cocchia» e «Ad Ascoli»: più si va forte più quello di Ascoli corre, e il gettone giallo dice quante volte. Davanti le stelle si ammucchiano e diventano azzurre, dietro il Sole arrossisce; i sassi arrivano schiacciati e la strada che manca si accorcia («per te»). A metà strada bisogna girarsi e frenare, altrimenti si passa oltre la stella: il triangolino sulla barra mostra dove ci si fermerebbe frenando adesso. Uno scontro costa un rango, due o tre se si va forte. I numeri sono quelli veri: a Proxima (4,24 anni luce) si arriva in circa 3 anni e mezzo di cocchia mentre ad Ascoli ne passano quasi 6. Otto stelle, da Proxima a Tau Ceti.
- **Il tuffo nel buco nero.** Si tira la cocchia come una fionda (trascinando all'indietro; da tastiera frecce e spazio) attorno a un buco nero e la si fa tornare: quando esce dal cerchio è a casa. Vicino al buco il suo orologio resta indietro rispetto a quello di Ascoli (la sorella rimasta alla base), e i punti sono i minuti di salto nel futuro, moltiplicati per il valore della cocchia. Mirando troppo vicino la cocchia viene catturata: da fuori la si vede rallentare sul bordo, arrossire e svanire, senza mai entrare. Le cocchie grosse hanno un limite di marea (l'anello rosso): se lo passano si spezzano e scendono di rango. Cinque cocchie per partita, otto buchi neri; dal quinto il buco gira e trascina lo spazio con sé. La strada è la geodetica vera di un buco nero di Schwarzschild (per i buchi che girano, il trascinamento è quello del campo debole); le distanze si contano in raggi del buco nero.
- **Corsa.** Tre corsie: si cambia scorrendo o toccando a destra e sinistra, si salta scorrendo in su o con spazio. Vasi, sedie e gatti si saltano; ombrelloni, motorini, stendini e l'Ape si schivano. Pistacchio d'oro (vale 5) e calamita. Dieci percorsi e la corsa senza fine.

## Gusci, rango e negozio

- Ogni partita dà **gusci** ed **esperienza**: un po' giocando, di più con le stelle delle tappe (15 a stella, 10 alla prima vittoria, 50 contro il boss), con la sfida del giorno e con i trofei (25 l'uno).
- Il **rango** sale con l'esperienza: quindici ranghi, uno per cocchia, dal Pistacchio alla Cocchia d'oro. Il rango è anche il ritratto in alto nel viaggio.
- Nel **negozio** si comprano i panni del biliardo, i tavoli del ping pong, i campi delle bocce, le scie della corsa e le cornici del ritratto, più cinque **potenziamenti** da una partita: scossa in più (cocchiodromo), mira lunga (biliardo), racchetta larga (ping pong), metro (bocce), scudo (corsa). Un potenziamento si usa da solo all'inizio della partita dopo, se è spuntato "Usalo nella prossima partita".
- Chi aveva già vinto livelli del cocchiodromo o di Ascoli, entrando la prima volta nel viaggio, riceve 25 gusci per livello vinto e 30 per livello di Ascoli.

## L'avviso di chi gioca troppo

Dopo 15 e dopo 30 minuti di gioco di fila compare «Stai giocando troppo!», in tutte le pagine della suite: il conto continua passando da un gioco all'altro, e riparte da zero dopo cinque minuti senza toccare niente. OK mette in pausa finché non si preme Riprendi, Annulla fa continuare subito. Sotto l'avviso il gioco sta fermo. I minuti sono in `suite/core.js`, in `REST_AT`.

## La sfida del giorno

Una sfida nuova ogni giorno, uguale per tutti: il gioco cambia da un giorno all'altro e la difficoltà sale dal lunedì alla domenica. Basta una stella per farla. Farla più giorni di fila allunga la **serie**, che alza il premio (fino a 50 gusci in più); saltare un giorno la fa ripartire. Nei giochi, le cose casuali della preparazione (disposizione, percorso, campo, avversario) vengono da un seme fisso, così la sfida e le tappe sono uguali per tutti e uguali a ogni tentativo.

## La bacheca

- **Cocchiopedia**: le 16 cocchie animate, le 16 inanimate (le quindici di sempre più il formaggio) e le lucenti, che compaiono di rado (una su 150) in tutti i giochi. Una cocchia entra quando la vedi nascere o comparire in un gioco.
- **Trofei**: 39, tra capitoli finiti, stelle, ranghi, giorni di fila, collezione e imprese nei singoli giochi.

## Esportare e importare i progressi

Dalle impostazioni (la rotella in alto nel viaggio) si esportano i progressi in un file JSON e lo si importa su un altro telefono o computer. Il file contiene tutti i salvataggi di Open Cocchia in quel browser: viaggio, gusci, negozio, trofei, record e livelli di ogni gioco, partita di Ascoli, lingua. Importando, i progressi del dispositivo vengono sostituiti da quelli del file.

## L'unione fa la cocchia

Fai cadere le cocchie nel cocchiodromo. Due cocchie uguali che si toccano si fondono in quella più grossa. Si vince un livello arrivando alla Cocchia d'oro, si perde se il cocchiodromo si riempie. I livelli sono 100, ognuno con un cocchiodromo di forma diversa: nel primo giro, dall'1 al 20, sedici sono piatti, tre a tre dimensioni e uno a quattro; dal 21 al 100 sono tutti in 3D, ognuno anche in versione 2D, le cocchie arrivano a 32 e ci sono anche le inanimate e il formaggio (sotto: «Il secondo giro» e «Il terzo giro»). Il pulsante «Viaggio» sotto il punteggio porta alla suite. Nelle tappe il livello è quello della tappa, il titolo in alto riporta al viaggio, e la partita libera salvata non si tocca.

### Le cocchie

1. pistacchio
2. arachide
3. nocciola
4. mandorla
5. castagna
6. noce
7. uovo
8. vongola
9. cozza
10. lumaca
11. riccio di mare
12. granchio
13. cocco
14. tartaruga
15. Cocchia d'oro

### Espansione: le cocchie inanimate

Dalla finestra "Cocchie" si passa dalle cocchie animate a quelle inanimate e ritorno, anche a partita in corso. Le regole e le misure restano le stesse; cambia solo cosa cade nel cocchiodromo. Essendo cose, le cocchie inanimate non hanno la faccina.

1. sassolino
2. biglia (di vetro)
3. bottone
4. tappo
5. metacrilato
6. sasso
7. ginocchio
8. boccia
9. pietra
10. vetro
11. oblò
12. palla da bowling
13. macina
14. travertino
15. Cocchia d'oro

Con le inanimate cambiano anche lo scocchia e vinci (caselle e legenda in fondo al biglietto) e la Slop-Machine. I premi dei livelli restano quelli delle cocchie animate.

### Come si gioca

- All'inizio cadono solo pistacchi. Poi cade fino alla cocchia subito sotto la più grossa che hai creato, e dalla noce in su resta sempre più indietro.
- Parti con 2 scosse, senza limite massimo.
- La scossa muove il cocchiodromo tutto insieme: va, torna e va di nuovo (nei livelli 3D anche in profondità, nel tesseratto pure nella quarta dimensione), così il mucchio si rimescola e le cocchie uguali si trovano. Durante la scossa il cocchiodromo è come chiuso: nessuna cocchia sale oltre la linea né esce dal bordo, e quelle già sopra la linea non salgono di più. Dopo la scossa il conto del cocchiodromo pieno riparte da zero e resta fermo per 2 secondi, più altri 2 al massimo se il mucchio si muove ancora.
- La prima volta che crei una cocchia dalla nocciola (cocchia 3) alla tartaruga (cocchia 14) esce uno scocchia e vinci "Cocchie d'oro": gratti 6 caselle e con 3 cocchie uguali guadagni una scossa; se le 3 uguali sono Cocchie d'oro le scosse sono tre. La probabilità parte da 0,33 e sale di 0,05 a ogni biglietto.
- Se il biglietto finisce senza tris compare il pulsante "Slop-Machine": un solo giro di slot machine per biglietto perso. Con 3 cocchie uguali sui rulli guadagni una scossa; la probabilità è 0,05.

### I livelli

Ogni livello ha il suo cocchiodromo. Facendo la Cocchia d'oro vinci la cocchia del livello e apri quello dopo; dal pulsante Livelli scegli quale giocare tra quelli aperti.

| Livello | Cocchiodromo | Spazio | Premio |
|---|---|---|---|
| 1 | Classico | 99% | Cocchia pistacchio |
| 2 | Smussato | 98% | Cocchia arachide |
| 3 | Tinozza | 97% | Cocchia nocciola |
| 4 | Scivolo | 96% | Cocchia mandorla |
| 5 | Emme | 95% | Cocchia castagna |
| 6 | Tramoggia | 94% | Cocchia noce |
| 7 | Conca | 93% | Cocchia uovo |
| 8 | Scalinata | 92% | Cocchia vongola |
| 9 | Gradino | 91% | Cocchia cozza |
| 10 | Dosso | 90% | Cocchia lumaca |
| 11 | Pozzo | 89% | Cocchia riccio di mare |
| 12 | Dente | 88% | Cocchia granchio |
| 13 | Cocchia | 87% | Cocchia cocco |
| 14 | Clessidra | 86% | Cocchia tartaruga |
| 15 | Sega | 85% | Cocchia perla |
| 16 | Pettine | 84% | Cocchia corallo |
| 17 | Vasca | 3D | Cocchia bronzo |
| 18 | Cilindro | 3D | Cocchia argento |
| 19 | Imbuto | 3D | Cocchia oro |
| 20 | Tesseratto | 4D | Cocchia Dark Matter |

- Nella finestra dei Livelli i primi 20 cocchiodromi sono divisi come nella filastrocca delle cocchie: 9 + 7 + 3 + 1. I primi 9 sono le cocchie degli uomini mortali («che la dura cocchia attende»), dal 10 al 16 quelle dei signori dei nani («nelle loro sale scocchiate»), i tre in 3D quelle dei re degli elfi («sotto il sole che ti scocchia»), e il tesseratto in 4D è la cocchia dell'Oscuro Signore Cocchion, «nella terra di Cocchior, dove l'ombra scocchia»: la Cocchia Dark Matter. I versi sono in tutte e sei le lingue, nell'oggetto `RING` di `index.html`.
- Dal livello 1 al 16 la bocca resta uguale e ogni livello toglie l'1% di spazio sotto la linea: il primo ha il 99%, il sedicesimo l'84%.
- Ogni livello è stato reso un 1% più difficile: i livelli piatti hanno perso un altro 1% di spazio (prima andavano dal 100% all'85%), e nei livelli 3D e 4D il fondo è più alto di quanto toglie l'1% del volume sotto la linea. Le misure del giocatore automatico scritte qui sotto sono di prima di questa modifica.
- Nei livelli 17, 18 e 19 il cocchiodromo ha anche la profondità e le cocchie sono sfere. Col dito (o col mouse) destra e sinistra spostano la cocchia, su e giù scelgono la profondità: in basso vicino, in alto lontano. Un'ombra gialla segna dove andrà a cadere. Da tastiera: frecce per spostarla, spazio per lasciarla.
- Il livello 20 è un tesseratto, un ipercubo: oltre alla profondità c'è una quarta dimensione, che si sceglie col cursore sotto il cocchiodromo (o con i tasti Q ed E). Il cubo piccolo disegnato dentro quello grande è l'altro capo della quarta dimensione: le cocchie che stanno da quella parte si vedono più piccole e violacee. Due cocchie si fondono solo se si toccano in tutte e quattro le dimensioni.
- L'ordine dei livelli piatti è stato tarato con un giocatore automatico (120 partite per livello, sempre la stessa strategia): i suoi punti medi scendono da circa 18.800 al livello 1 a circa 12.400 al livello 16. Nei livelli 3D e 4D lo stesso giocatore arriva di solito al cocco e non vince quasi mai; lì i punti non sono confrontabili con quelli dei livelli piatti, perché le fusioni a catena sono molto più frequenti.
- Anche la scossa è stata tarata con il giocatore automatico, su mucchi a un passo dal cocchiodromo pieno (150 per livello): con la scossa di prima, che spingeva ogni cocchia a caso, la partita finiva lo stesso in circa 6 casi su 10 nei livelli piatti; con questa in circa 1 su 10, e le fusioni per scossa passano da 3 a più di 8.
- Le cocchie sono state rimpicciolite per rendere il gioco un po' più facile: le piccole di poco, le grosse fino a un quarto (la Cocchia d'oro passa da 100 a 72 di raggio). Con lo stesso giocatore automatico semplice, prima non vinceva mai; ora vince circa 3 o 4 partite su 10 al livello 1 e al 12, circa 2 su 8 all'8 e al 14, e ancora nessuna al 16. Le medie di punti scritte sopra sono di prima della modifica.
- Per provare tutti i livelli senza vincerli, apri il gioco aggiungendo `?sblocca` all'indirizzo.

### Il secondo giro: 40 livelli in 3D, 32 cocchie

Finito il livello 20 si riparte: dal 21 al 60 i cocchiodromi sono tutti in 3D e la catena delle cocchie si allunga, fino a 32.

- **Le cocchie.** Animate e inanimate cadono insieme, a coppie: il sassolino diventa pistacchio, il pistacchio diventa biglia, la biglia arachide e così via. Al livello 21 ci sono le 16 animate (le quindici di sempre più il **formaggio**); poi ogni due livelli entra un'inanimata, e dal 53 ci sono tutte e 32. Le ultime quattro sono forma di formaggio, formaggio, Cocchia d'oro grezza e Cocchia d'oro. La catena di ogni livello la fa `g2Chain` in `index.html`.
- **La gemella.** Con 32 tipi capita che una cocchia piccola resti sola sul fondo: ogni sette cadute arriva la gemella di una cocchia piccola rimasta senza compagna.
- **Girare il cocchiodromo.** Il pulsante in alto a destra (o il tasto R) gira il cocchiodromo di un ottavo di giro, per vedere e mirare dietro il mucchio.
- **Le forme.** Botteghe (21-30), cento torri di Ascoli (31-40), Sibillini (41-50), terra di Cocchior (51-60). Alcuni cocchiodromi hanno colonne e pioli, altri una regola loro: la Torre storta pende, il Nevaio scivola, il Vento del Vettore soffia, sulla Luna si pesa meno, la Giostra gira, la Molla rimbalza, la Marea va e viene.
- **3D o 2D.** Ogni livello a tre dimensioni (dal 17 in su, il tesseratto compreso) si può giocare anche piatto: si sceglie nella finestra dei Livelli, livello per livello, e la scelta resta salvata. La versione 2D è la sagoma dello stesso cocchiodromo, con le stesse cocchie e le stesse regole; le cocchie sono più piccole, con una misura (`M2`) tarata a parte sugli stessi obiettivi. Chi vince in 2D trova in 2D anche il livello dopo, e il premio è lo stesso. Dal 17 al 20 la versione 2D segue la regola dei primi sedici livelli (il livello n toglie l'n% di spazio) e non è stata misurata col Monte Carlo.
- Vincendo un livello si vince la cocchia che porta il suo nome. I biglietti e la Slop-Machine funzionano come nel primo giro, un po' più di rado perché i ranghi sono di più.
- Le partite salvate restano valide: chi aveva già finito il livello 20 trova aperto il 21.

#### La difficoltà, misurata col Monte Carlo

La difficoltà è decisa da un numero solo: quante volte vince chi lascia cadere le cocchie **a caso**. Va da 1 su 3 al livello 21 a 1 su 100.000 al livello 60, e ogni livello è, nelle intenzioni, circa un quarto più difficile di quello prima. Per arrivarci, di ogni livello si regola una misura sola, la grandezza delle cocchie (`m` in `LV2` per il 3D, `M2` per il 2D).

`strumenti/montecarlo/montecarlo.c` è la stessa fisica del gioco riscritta in C: `node livelli.js prova` rigioca le stesse partite nel gioco vero (Chromium) e in C e controlla che posizioni e fusioni coincidano fino all'ultima cifra. Eventi da 1 su 100.000 non si contano a mano: si usa la *multilevel splitting*, cioè si stima la probabilità di passare da un rango al successivo ripartendo ogni volta dalle partite che ci sono arrivate, e si moltiplicano i passaggi.

Lo stesso programma ha un secondo giocatore, l'**esperto**, che prima di lasciare la cocchia prova una trentina di punti nella fisica vera e sceglie il migliore. Serve a controllare che ogni livello si possa vincere ragionando.

| Livello | Cocchiodromo | Cocchie | A caso, obiettivo: 1 su | 3D, misurato: 1 su | 3D, esperto: vinte | 2D, esperto: vinte |
|---|---|---|---|---|---|---|
| 21 | Boccale | 16 | 3 | 4 | 2 su 2 | 2 su 2 |
| 22 | Latta | 16 | 4 | 4 | 2 su 2 | 2 su 2 |
| 23 | Ciotola | 17 | 5 | 5 | 2 su 2 | 2 su 2 |
| 24 | Cesto | 17 | 7 | 10 | 2 su 2 | 2 su 2 |
| 25 | Cassetta | 18 | 9 | 6 | 2 su 2 | 2 su 2 |
| 26 | Pentola | 18 | 11 | 20 | 2 su 2 | 2 su 2 |
| 27 | Colino | 19 | 15 | 20 | 2 su 2 | 2 su 2 |
| 28 | Teglia | 19 | 19 | 18 | 2 su 2 | 2 su 2 |
| 29 | Barattolo | 20 | 25 | 23 | 2 su 2 | 2 su 2 |
| 30 | Damigiana | 20 | 33 | 27 | 4 su 6 | 2 su 2 |
| 31 | Torre | 21 | 43 | 47 | 2 su 2 | 2 su 2 |
| 32 | Cisterna | 21 | 57 | 43 | 2 su 2 | 2 su 2 |
| 33 | Cantone | 22 | 74 | 130 | 1 su 2 | 2 su 2 |
| 34 | Ponte | 22 | 97 | 170 | 1 su 2 | 2 su 2 |
| 35 | Gradinata | 23 | 130 | 110 | 2 su 2 | 2 su 2 |
| 36 | Torre storta | 23 | 160 | 200 | 2 su 2 | 2 su 2 |
| 37 | Campana | 24 | 220 | 120 | 5 su 10 | 2 su 2 |
| 38 | Rua | 24 | 280 | 240 | 1 su 2 | 2 su 2 |
| 39 | Due torri | 25 | 370 | 210 | 3 su 6 | 2 su 2 |
| 40 | Chiostro | 25 | 480 | 610 | 2 su 2 | 2 su 2 |
| 41 | Dolina | 26 | 630 | 460 | 1 su 2 | 2 su 2 |
| 42 | Cresta | 26 | 820 | 460 | 1 su 2 | 2 su 2 |
| 43 | Grotta | 27 | 1.100 | 310 | 3 su 10 | 2 su 2 |
| 44 | Vulcano | 27 | 1.400 | 1.700 | 1 su 2 | 2 su 2 |
| 45 | Nevaio | 28 | 1.800 | 2.000 | 5 su 22 | 2 su 2 |
| 46 | Lago di Pilato | 28 | 2.400 | 1.400 | 1 su 2 | 2 su 2 |
| 47 | Stalagmiti | 29 | 3.100 | 1.500 | 2 su 2 | 2 su 2 |
| 48 | Crepaccio | 29 | 4.100 | 13.000 | 2 su 4 | 2 su 2 |
| 49 | Gola | 30 | 5.300 | 8.700 | 1 su 2 | 2 su 2 |
| 50 | Vento del Vettore | 30 | 6.900 | 3.600 | 2 su 2 | 2 su 2 |
| 51 | Luna | 31 | 9.000 | 23.000 | 2 su 2 | 2 su 2 |
| 52 | Giostra | 31 | 12.000 | 9.400 | 2 su 2 | 2 su 2 |
| 53 | Molla | 32 | 15.000 | 33.000 | 2 su 2 | 2 su 2 |
| 54 | Croce | 32 | 20.000 | 15.000 | 2 su 2 | 2 su 2 |
| 55 | Anello | 32 | 26.000 | 19.000 | 2 su 2 | 2 su 2 |
| 56 | Flipper | 32 | 34.000 | 92.000 | 2 su 2 | 2 su 2 |
| 57 | Stella | 32 | 45.000 | 43.000 | 1 su 2 | 2 su 2 |
| 58 | Marea | 32 | 59.000 | 34.000 | 3 su 4 | 2 su 2 |
| 59 | Clessidra di Cocchior | 32 | 77.000 | 92.000 | 2 su 16 | 2 su 2 |
| 60 | Cocchia madre | 32 | 100.000 | 100.000 | 1 su 2 | 2 su 2 |

Le probabilità misurate sono stime, e negli ultimi livelli possono sbagliare di due o tre volte in più o in meno; per questo un livello può risultare un po' più facile di quello prima. Al livello 60 tre misure indipendenti danno fra 0,6 e 1,5 su 100.000. La versione 2D è stata portata agli stessi obiettivi con meno partite e senza una seconda misura indipendente: lì l'incertezza è maggiore. L'esperto ha giocato poche partite per livello: dice che il livello si può vincere, non quanto spesso. Come si rifanno le misure è scritto in `strumenti/montecarlo/README.md`.

### Il terzo giro: i livelli dal 61 al 100

Dal 61 al 100 altri quaranta cocchiodromi, tutti con le 32 cocchie, anche questi in 3D e in 2D. Il giro riparte più dolce, da 1 su 100 giocando a caso al livello 61, e arriva a 1 su 100.000 al livello 100.

- **Le forme.** Il mare (61-70), il luna park (71-80), lo spazio (81-90) e le leggende (91-100).
- **Gli ostacoli che si muovono.** È la novità del giro: la Boa va su e giù, il Pendolo dondola, l'Ascensore solleva il mucchio, la Ruota panoramica e le lune di Saturno girano, i tentacoli del Kraken si agitano. In `LV2` un ostacolo che si muove ha cinque numeri in più: quanto si sposta in x, in z e in y, il periodo in secondi e la fase.
- **Le regole del posto.** Nello spazio cambia la gravità: metà o meno sull'Asteroide e nella Stazione orbitale, una volta e mezza su Giove. Il Buco nero e il Frullatore trascinano tutto in tondo, l'Acquascivolo non ha attrito, la Mareggiata e il Tagadà vanno e vengono.
- Chi aveva già finito il livello 60 trova aperto il 61.

| Livello | Cocchiodromo | Cocchie | A caso, obiettivo: 1 su | 3D, misurato: 1 su | 3D, esperto: vinte | 2D, esperto: vinte |
|---|---|---|---|---|---|---|
| 61 | Scoglio | 32 | 100 | 84 | 3 su 3 | 2 su 2 |
| 62 | Faro | 32 | 120 | 210 | 3 su 3 | 2 su 2 |
| 63 | Barca | 32 | 140 | 98 | 3 su 3 | 2 su 2 |
| 64 | Onda | 32 | 170 | 180 | 3 su 3 | 2 su 2 |
| 65 | Rete | 32 | 200 | 190 | 3 su 3 | 2 su 2 |
| 66 | Conchiglia | 32 | 240 | 290 | 3 su 3 | 2 su 2 |
| 67 | Pontile | 32 | 290 | 400 | 3 su 3 | 2 su 2 |
| 68 | Boa | 32 | 350 | 650 | 3 su 3 | 2 su 2 |
| 69 | Mareggiata | 32 | 410 | 360 | 3 su 3 | 2 su 2 |
| 70 | Abisso | 32 | 490 | 620 | 3 su 3 | 2 su 2 |
| 71 | Montagne russe | 32 | 590 | 500 | 3 su 3 | 2 su 2 |
| 72 | Autoscontro | 32 | 700 | 350 | 2 su 3 | 2 su 2 |
| 73 | Pendolo | 32 | 840 | 950 | 3 su 3 | 2 su 2 |
| 74 | Ascensore | 32 | 1.000 | 750 | 3 su 3 | 2 su 2 |
| 75 | Frullatore | 32 | 1.200 | 1.300 | 6 su 6 | 2 su 2 |
| 76 | Casa stregata | 32 | 1.400 | 1.600 | 3 su 3 | 2 su 2 |
| 77 | Tagadà | 32 | 1.700 | 950 | 3 su 3 | 2 su 2 |
| 78 | Tiro a segno | 32 | 2.000 | 1.700 | 2 su 3 | 2 su 2 |
| 79 | Acquascivolo | 32 | 2.400 | 1.400 | 3 su 3 | 2 su 2 |
| 80 | Ruota panoramica | 32 | 2.900 | 1.400 | 2 su 3 | 2 su 2 |
| 81 | Asteroide | 32 | 3.500 | 2.900 | 3 su 3 | 2 su 2 |
| 82 | Marte | 32 | 4.100 | 1.700 | 3 su 3 | 2 su 2 |
| 83 | Cometa | 32 | 4.900 | 7.800 | 2 su 3 | 2 su 2 |
| 84 | Saturno | 32 | 5.900 | 14.000 | 2 su 3 | 2 su 2 |
| 85 | Giove | 32 | 7.000 | 9.700 | 6 su 6 | 2 su 2 |
| 86 | Razzo | 32 | 8.400 | 2.100 | 2 su 3 | 2 su 2 |
| 87 | Stazione orbitale | 32 | 10.000 | 17.000 | 6 su 6 | 2 su 2 |
| 88 | Pulsar | 32 | 12.000 | 7.300 | 2 su 3 | 2 su 2 |
| 89 | Nebulosa | 32 | 14.000 | 9.500 | 5 su 6 | 2 su 2 |
| 90 | Buco nero | 32 | 17.000 | 7.700 | 9 su 10 | 2 su 2 |
| 91 | Labirinto | 32 | 20.000 | 22.000 | 10 su 10 | 2 su 2 |
| 92 | Colosseo | 32 | 24.000 | 14.000 | 3 su 3 | 2 su 2 |
| 93 | Piramide | 32 | 29.000 | 21.000 | 3 su 3 | 2 su 2 |
| 94 | Drago | 32 | 35.000 | 41.000 | 3 su 3 | 2 su 2 |
| 95 | Kraken | 32 | 41.000 | 14.000 | 3 su 3 | 2 su 2 |
| 96 | Averno | 32 | 49.000 | 26.000 | 3 su 3 | 2 su 2 |
| 97 | Torre di Babele | 32 | 59.000 | 57.000 | 3 su 3 | 2 su 2 |
| 98 | Macchina del tempo | 32 | 70.000 | 15.000 | 1 su 3 | 2 su 2 |
| 99 | Occhio di Cocchion | 32 | 84.000 | 37.000 | 3 su 15 | 2 su 2 |
| 100 | Cocchia eterna | 32 | 100.000 | 91.000 | 5 su 12 | 2 su 2 |

Valgono le stesse avvertenze della tabella sopra. Quasi tutti i livelli stanno entro due o tre volte dall'obiettivo; lo scarto più grande è al 98, quasi cinque volte più facile. Al livello 100 tre misure indipendenti danno fra 0,5 e 1,4 su 100.000. La versione 2D è stata vinta sempre dall'esperto, due partite su due a livello.

### Il video

`video/lancio.mp4` è fatto in casa dall'inizio alla fine: le cocchie sono quelle di `suite/art.js` messe su sfere vere e illuminate, i cocchiodromi hanno la forma dei livelli, i mucchi cadono con la fisica del gioco, la partita sul telefono è il gioco vero e la musica è sintetizzata. È stato girato quando i livelli erano 60: i cocchiodromi dal 61 in poi non ci sono. Il codice è in `strumenti/video`.

### Ascoli: gli scacchi delle cocchie

Il pulsante "Ascoli" apre una partita a scacchi contro il computer. Lo scacco qui si chiama ascolo, e vince chi dà ascolo matto.

| Pezzo | Cocchia |
|---|---|
| Pedone | pistacchio |
| Cavallo | uovo |
| Alfiere | cozza |
| Torre | granchio |
| Regina | tartaruga |
| Re | Cocchia d'oro (con la corona) |

- Si sceglie il livello, da 1 a 10, e se giocare con le chiare (si muove per primi) o con le scure. Le cocchie del computer hanno le sopracciglia arrabbiate.
- Si muove toccando una propria cocchia e poi la casa d'arrivo, oppure trascinandola. I puntini segnano le mosse possibili.
- Valgono tutte le regole: arrocco, presa en passant, promozione del pistacchio (si sceglie in cosa diventa), patta per stallo, per tre ripetizioni, per cinquanta mosse senza catture né pistacchi mossi e per materiale insufficiente.
- "Annulla mossa" riporta indietro la tua ultima mossa e la risposta del computer. La partita in corso resta salvata anche chiudendo il gioco; una stella sul numero segna i livelli già battuti.

| Livello | Nome | Come gioca il computer |
|---|---|---|
| 1 | Muove a caso | mosse a caso, ogni tanto mangia un pezzo |
| 2 | Distratto | guarda solo la mossa che fa, molto rumore e molte mosse a caso |
| 3 | Goloso | come il 2 ma controlla le catture, meno sviste |
| 4 | Furbetto | due mosse avanti, con qualche svista |
| 5 | Attento | due mosse avanti, quasi senza sviste |
| 6 | Esperto | tre mosse avanti, sbaglia di rado |
| 7 | Scaltro | tre mosse avanti, quasi senza rumore |
| 8 | Maestro | quattro mosse avanti, al massimo 1,5 secondi |
| 9 | Gran maestro | fino a sei mosse avanti, al massimo 2,5 secondi |
| 10 | Cocchia d'oro | fino a dieci mosse avanti, al massimo 4 secondi |

L'ordine è stato controllato facendo giocare il computer contro sé stesso, ogni livello contro quello dopo. Il livello più alto vince quasi sempre; l'unica coppia vicina è 6 contro 7, dove il 7 vince circa due partite su tre (10 vinte, 5 perse, 1 patta). Dal livello 8 in su le partite sono state poche, perché sono lente.

## Lingue

La suite parla sei lingue: italiano, inglese, francese, tedesco, spagnolo e russo. La pillola col mappamondo accanto al record (con la sigla della lingua, per esempio `IT`) apre la scelta; si può cambiare anche a partita in corso.

- La prima volta il gioco usa la lingua del browser; se non è tra le sei, l'inglese. La scelta poi resta salvata nel browser.
- Con `?lang=en` (o `fr`, `de`, `es`, `ru`, `it`) nell'indirizzo si apre direttamente in quella lingua.
- Restano uguali in tutte le lingue i nomi propri del gioco: L'unione fa la cocchia, Open Cocchia, Ascoli, Slop-Machine. "Cocchia" resta com'è (in russo коккья); lo scacco di Ascoli resta "ascolo".
- Sul biglietto e sulla Slop-Machine le scritte stampate nell'immagine si coprono con quelle tradotte, e la legenda in fondo al biglietto si ridisegna coi nomi giusti. Resta solo il titolo "Cocchie d'oro".
- La lingua scelta vale per tutte le pagine della suite. Ogni gioco ha i suoi testi nel proprio file; quelli comuni (schermata finale, obiettivi, negozio, trofei) sono in `suite/core.js`.
- I testi del gioco storico sono in `index.html`, nell'oggetto `I18N`: per ogni lingua i testi fissi (legati agli elementi con `data-t` e `data-ta`) e le frasi che cambiano, scritte come funzioni perché articoli, generi e casi non si traducono parola per parola.

## L'app: Open Cocchia

La suite si può installare sul telefono come app, con il nome Open Cocchia e la Cocchia d'oro grattata per metà come icona. Una volta installata si apre a tutto schermo sul cocchiodromo, come prima, e funziona anche senza rete: il service worker tiene una copia del viaggio, di tutti i giochi e del nucleo comune.

Dove l'app si può installare compare il pulsante "Installa Open Cocchia": nel cocchiodromo sopra i comandi (la × accanto lo nasconde per sempre su quel telefono) e nel viaggio tra le impostazioni.

- Android (Chrome): tocca il pulsante e conferma. In alternativa menu ⋮ e "Installa app" (o "Aggiungi a schermata Home").
- iPhone (Safari): lì l'installazione passa per forza da Condividi, quindi il pulsante mostra solo la strada: Condividi, poi "Aggiungi alla schermata Home".

## Condividere il risultato

A fine partita "Copia risultato" copia il punteggio con sotto il link al gioco, pronto da incollare su WhatsApp:

```
L'unione fa la cocchia, livello 3 (Tinozza): 15230 punti. Ho vinto la Cocchia nocciola.
https://g95g95.github.io/unione-fa-la-cocchia/
```

## Statistiche

Le visite si contano con [GoatCounter](https://www.goatcounter.com), senza cookie e senza dati personali. Oltre alle visite il cocchiodromo manda tre eventi: `partita-finita` (ogni partita arrivata alla fine, vinta o persa), `livello-N-vinto` e `risultato-copiato`; ogni gioco della suite manda `<gioco>-fine` a fine partita, con `-tappa` o `-sfida` in coda quando serve. Il conteggio non parte in anteprima, da file locale né da `localhost`; senza rete semplicemente non conta.

Il codice del sito è `unionefalacocchia`, scritto in `suite/core.js` (e in `index.html`) nella variabile `GC`: i numeri si vedono su https://unionefalacocchia.goatcounter.com dopo aver registrato il sito con quel codice.

## Contatti

Nella finestra "Cocchie" del cocchiodromo e nelle impostazioni del viaggio il link "Contatta gli sviluppatori" apre in una nuova scheda un Google Form. Serve la rete. Le risposte arrivano nel modulo, senza nessun server del gioco.

## Aiuta gli sviluppatori

"Aiuta gli sviluppatori" è in due posti: nel cocchiodromo in alto a destra, sopra "Poi tocca a" (solo in partita libera, non nelle tappe), e nelle impostazioni del viaggio. Nel cocchiodromo è una pillola su due righe con la noce accanto: il carattere è il più grande che sta a destra del titolo, fino a 22 px. Mostra il messaggio "Una Cocchia per gli sviluppatori" e un pulsante per fare un'offerta libera con la carta (un Payment Link di Stripe), con il simbolo al posto del nome, che apre il link in una nuova scheda. Il Payment Link è una pagina di Stripe: nel sito non c'è nessuna chiave di Stripe. Per ora il link è quello della sandbox di Stripe (comincia con `test_`) e accetta solo carte di prova: va sostituito con quello reale quando l'account Stripe è attivo. L'offerta non dà nulla in cambio nel gioco. Nome, link e simbolo sono in `suite/core.js`, nella variabile `DONATE`; un link vuoto non mostra il suo pulsante, e senza link la sezione non compare. I testi sono in `suite/core.js`, nelle voci `help`, `helpT` e `helpP` di `T`, nelle sei lingue.

## Com'è fatto

Nessuna installazione e nessun server (a parte il contatore di GoatCounter): solo pagine HTML, ognuna con il suo gioco dentro.

- `index.html`: L'unione fa la cocchia e Ascoli, cioè la pagina che si apre all'indirizzo del sito.
- `viaggio.html`: il viaggio (mappa, giochi, sfida del giorno, negozio, bacheca, impostazioni).
- Il gioco storico funziona anche da solo: se `suite/` non si carica, gioca come prima senza viaggio. Il computer di Ascoli pensa in un Web Worker, così la pagina non si blocca mentre cerca la mossa.
- `biliardo.html`, `pingpong.html`, `bocce.html`, `curling.html`, `corsa.html`: i giochi nuovi.
- `proxima.html`, `buconero.html`: i due giochi della relatività. In cima alla parte di codice di ognuno c'è la fisica usata, con le formule; le soglie delle tappe sono state tarate con giocatori automatici.
- `suite/core.js`: il nucleo comune. In cima c'è il contratto che ogni gioco rispetta: come legge la tappa o la sfida, come usa il seme, come registra le cocchie viste, come chiude la partita con `Cocchia.finish()`. Dentro ci sono anche capitoli e tappe, negozio, trofei, sfida del giorno, esportazione e la schermata finale comune.
- `suite/art.js`: il disegno delle cocchie, preso dal gioco storico e uguale in tutti i giochi.
- `suite/suite.css`: colori e stile comuni.
- `manifest.webmanifest`, `sw.js` e la cartella `icons`: quello che serve all'app.
- `paper/`: il paper scientifico sulle cocchie (LaTeX e PDF), raggiungibile anche dalle impostazioni del viaggio.

Tutto quello che si salva resta nel browser di chi gioca, in chiavi che cominciano per `cocchia`: `cocchia-suite-v1` (viaggio, gusci, negozio, trofei), `cocchia-g-<gioco>` (livelli e record dei giochi nuovi), `cocchia-merge-v1` (cocchiodromo), `cocchia-ascoli-v1` (Ascoli), `cocchia-lang` (lingua). Sono le chiavi che l'esportazione mette nel file JSON.
