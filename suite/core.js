/* Open Cocchia: il nucleo comune della suite delle cocchie.
   Va caricato dopo suite/art.js, in ogni pagina: il viaggio (viaggio.html) e ogni gioco.
   La pagina principale del sito (index.html) resta L'unione fa la cocchia, con il pulsante per il viaggio.

   ===================== CONTRATTO PER I GIOCHI =====================
   Ogni gioco e' una pagina a parte (biliardo.html, pingpong.html, ...) che:
   1. legge come giocare da Cocchia.mode:
        "tappa"  -> Cocchia.stage = {id, game, p:{parametri}, goal:{...}, boss:"nome"|null, chapter}
        "sfida"  -> Cocchia.stage come sopra (la sfida del giorno), Cocchia.daily = "AAAA-MM-GG"
        "libero" -> Cocchia.stage = null: il gioco sceglie da se' (livelli suoi, salvati con Cocchia.load/save)
      I parametri di ogni gioco sono in GAMES[id].params qui sotto.
   2. per tutto cio' che e' casuale nella preparazione (disposizione, ostacoli, seme) usa Cocchia.rand():
      in tappa e sfida e' un generatore con seme fisso, cosi' la sfida del giorno e' uguale per tutti.
   3. quando una cocchia compare o nasce chiama Cocchia.seen(rango, set, lucente) (rango 0..14, 15 per il formaggio; set "a"|"i").
      Cocchia.rollShiny() dice se una cocchia nuova deve essere lucente (1 su 150).
   4. a fine partita chiama Cocchia.finish({score, won, stats:{...}, earn}, {again:fn, againLabel:"testo", title:"testo", note:"una riga sotto il titolo"}).
      stats contiene le chiavi del gioco (GAMES[id].stats); earn sono i gusci guadagnati giocando (0..40).
      Il nucleo calcola stelle, gusci, esperienza, trofei e mostra la schermata finale comune.
   5. negozio: Cocchia.equip(slot) da' il valore dell'oggetto scelto (colori ecc.), Cocchia.boost(id) consuma
      un potenziamento se il giocatore ne ha e lo ha armato (true/false).
   6. testi: Cocchia.lang ("it","en","fr","de","es","ru"); Cocchia.tr({it:...,en:...}) sceglie la lingua.
      Cocchia.names("a"|"i") da' i nomi delle cocchie nella lingua giusta (15, piu' il formaggio al posto 15).
   7. audio: Cocchia.blip(freq,durata,tipo,volume,ritardo), Cocchia.buzz([ms...]); rispettano il muto comune.
   8. Cocchia.backUrl() e' l'indirizzo per tornare al viaggio (per il pulsante "‹" in alto).
   9. finche' Cocchia.resting e' vero c'e' l'avviso "stai giocando troppo": il ciclo del gioco deve stare fermo.
   ================================================================== */
(function(){
"use strict";
var A=window.CocchiaArt;
var LANGS=["it","en","fr","de","es","ru"],LKEY="cocchia-lang",PKEY="cocchia-suite-v1";

/* ---------- lingua: la stessa scelta del gioco principale ---------- */
function pickLang(){
  var q=/[?&]lang=([a-z]{2})/i.exec(location.search),l=null;
  /* la lingua chiesta nell'indirizzo resta anche passando da una pagina all'altra della suite */
  if(q&&LANGS.indexOf(q[1].toLowerCase())>=0){l=q[1].toLowerCase();try{localStorage.setItem(LKEY,l);}catch(e){}return l;}
  try{l=localStorage.getItem(LKEY);}catch(e){}
  if(l&&LANGS.indexOf(l)>=0)return l;
  var nl=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"it"];
  for(var i=0;i<nl.length;i++){var c=String(nl[i]).slice(0,2).toLowerCase();if(LANGS.indexOf(c)>=0)return c;}
  return"en";
}
var lang=pickLang();
function tr(t){if(t==null)return"";if(typeof t!=="object")return t;return t[lang]!=null?t[lang]:(t.en!=null?t.en:t.it);}
function setLang(l){if(LANGS.indexOf(l)<0)return;try{localStorage.setItem(LKEY,l);}catch(e){}lang=l;C.lang=l;}

var NAMES={
 a:{it:["pistacchio","arachide","nocciola","mandorla","castagna","noce","uovo","vongola","cozza","lumaca","riccio di mare","granchio","cocco","tartaruga","Cocchia d'oro","formaggio"],
    en:["pistachio","peanut","hazelnut","almond","chestnut","walnut","egg","clam","mussel","snail","sea urchin","crab","coconut","turtle","Golden Cocchia","cheese"],
    fr:["pistache","cacahuète","noisette","amande","châtaigne","noix","œuf","palourde","moule","escargot","oursin","crabe","noix de coco","tortue","Cocchia d'or","fromage"],
    de:["Pistazie","Erdnuss","Haselnuss","Mandel","Kastanie","Walnuss","Ei","Venusmuschel","Miesmuschel","Schnecke","Seeigel","Krabbe","Kokosnuss","Schildkröte","Goldene Cocchia","Käse"],
    es:["pistacho","cacahuete","avellana","almendra","castaña","nuez","huevo","almeja","mejillón","caracol","erizo de mar","cangrejo","coco","tortuga","Cocchia de oro","queso"],
    ru:["фисташка","арахис","фундук","миндаль","каштан","грецкий орех","яйцо","венерка","мидия","улитка","морской ёж","краб","кокос","черепаха","Золотая коккья","сыр"]},
 i:{it:["sassolino","biglia","bottone","tappo","metacrilato","sasso","ginocchio","boccia","pietra","vetro","oblò","palla da bowling","macina","travertino","Cocchia d'oro","forma di formaggio"],
    en:["pebble","marble","button","bottle cap","acrylic block","river stone","knee","bocce ball","granite","glass shard","porthole","bowling ball","millstone","travertine","Golden Cocchia","cheese wheel"],
    fr:["caillou","bille","bouton","capsule","plexiglas","galet","genou","boule","granit","verre","hublot","boule de bowling","meule","travertin","Cocchia d'or","meule de fromage"],
    de:["Kiesel","Murmel","Knopf","Kronkorken","Acrylwürfel","Flussstein","Knie","Bocciakugel","Granit","Glasscherbe","Bullauge","Bowlingkugel","Mühlstein","Travertin","Goldene Cocchia","Käselaib"],
    es:["piedrita","canica","botón","chapa","metacrilato","guijarro","rodilla","bocha","granito","vidrio","ojo de buey","bola de bolos","muela","travertino","Cocchia de oro","rueda de queso"],
    ru:["камешек","шарик","пуговица","пробка","оргстекло","камень","коленка","стальной шар","гранит","стекло","иллюминатор","шар для боулинга","жёрнов","травертин","Золотая коккья","головка сыра"]}
};
function names(set){return tr(NAMES[set==="i"?"i":"a"]);}
/* in italiano, con l'articolo: serve per "arriva al pistacchio", "all'uovo", "alla nocciola" */
var ART_IT={a:["il pistacchio","l'arachide","la nocciola","la mandorla","la castagna","la noce","l'uovo","la vongola","la cozza","la lumaca","il riccio di mare","il granchio","il cocco","la tartaruga","la Cocchia d'oro","il formaggio"],
 i:["il sassolino","la biglia","il bottone","il tappo","il metacrilato","il sasso","il ginocchio","la boccia","la pietra","il vetro","l'oblò","la palla da bowling","la macina","il travertino","la Cocchia d'oro","la forma di formaggio"]};
function alIt(set,t){return ART_IT[set==="i"?"i":"a"][t].replace(/^il /,"al ").replace(/^la /,"alla ").replace(/^l'/,"all'");}

/* ---------- testi del nucleo ---------- */
var T={
 it:{won:"Vittoria!",lost:"Partita finita",stage:"Tappa",daily:"Sfida del giorno",free:"Partita libera",
   stars:"Stelle",gusci:"gusci",xp:"esperienza",rank:"Rango",rankUp:"Nuovo rango!",trophy:"Trofeo",
   again:"Riprova",next:"Prossima tappa",journey:"Torna al viaggio",best:"Nuovo record",score:"Punti",
   streak:function(n){return"Serie di "+n+(n===1?" giorno":" giorni");},dailyDone:"Sfida del giorno completata",
   newGame:function(g){return"Nuovo gioco nel menu: "+g;},boostOn:"Potenziamento attivo",shiny:"Cocchia lucente!",
   goalNeedWin:"vinci",back:"Viaggio",news:"Il viaggio delle cocchie",newsTag:"Novità",relS:"Cocchie speciali",relG:"Cocchie generali",endStage:"Fine tappa",stageEnd:"Tappa conclusa",starWord:"stella",allStars:"Tre stelle!",nextGoal:"prossima",
   help:"Aiuta gli sviluppatori",helpT:"Una Cocchia per gli sviluppatori",
   helpP:"L'unione fa la Cocchia oltre che ad un titolo di un gioco è un ideale. Se vi fa piacere potete contribuire al progetto con un'offerta libera agli sviluppatori. Basta una Cocchia, quale la decidete voi.\nCon affetto, mr Cocchia"},
 en:{won:"Victory!",lost:"Game over",stage:"Stage",daily:"Daily challenge",free:"Free play",
   stars:"Stars",gusci:"shells",xp:"experience",rank:"Rank",rankUp:"New rank!",trophy:"Trophy",
   again:"Try again",next:"Next stage",journey:"Back to the journey",best:"New record",score:"Points",
   streak:function(n){return n+(n===1?"-day streak":"-day streak");},dailyDone:"Daily challenge complete",
   newGame:function(g){return"New game in the menu: "+g;},boostOn:"Power-up active",shiny:"Shiny cocchia!",
   goalNeedWin:"win",back:"Journey",news:"The cocchie's journey",newsTag:"New",relS:"Special cocchie",relG:"General cocchie",endStage:"End stage",stageEnd:"Stage complete",starWord:"star",allStars:"Three stars!",nextGoal:"next",
   help:"Support the developers",helpT:"A Cocchia for the developers",
   helpP:"L'unione fa la Cocchia is more than the title of a game: it is an ideal. If you like, you can contribute to the project with a voluntary donation to the developers. One Cocchia is enough, and you decide which one.\nWith love, mr Cocchia"},
 fr:{won:"Victoire !",lost:"Partie terminée",stage:"Étape",daily:"Défi du jour",free:"Partie libre",
   stars:"Étoiles",gusci:"coquilles",xp:"expérience",rank:"Rang",rankUp:"Nouveau rang !",trophy:"Trophée",
   again:"Réessayer",next:"Étape suivante",journey:"Retour au voyage",best:"Nouveau record",score:"Points",
   streak:function(n){return"Série de "+n+(n===1?" jour":" jours");},dailyDone:"Défi du jour réussi",
   newGame:function(g){return"Nouveau jeu dans le menu : "+g;},boostOn:"Bonus actif",shiny:"Cocchia brillante !",
   goalNeedWin:"gagne",back:"Voyage",news:"Le voyage des cocchie",newsTag:"Nouveau",relS:"Cocchie spéciales",relG:"Cocchie générales",endStage:"Finir l'étape",stageEnd:"Étape terminée",starWord:"étoile",allStars:"Trois étoiles !",nextGoal:"ensuite",
   help:"Soutenir les développeurs",helpT:"Une Cocchia pour les développeurs",
   helpP:"L'unione fa la Cocchia est plus que le titre d'un jeu : c'est un idéal. Si le cœur vous en dit, vous pouvez contribuer au projet avec un don libre aux développeurs. Une Cocchia suffit, à vous de choisir laquelle.\nAvec affection, mr Cocchia"},
 de:{won:"Sieg!",lost:"Spiel vorbei",stage:"Etappe",daily:"Tagesaufgabe",free:"Freies Spiel",
   stars:"Sterne",gusci:"Schalen",xp:"Erfahrung",rank:"Rang",rankUp:"Neuer Rang!",trophy:"Trophäe",
   again:"Nochmal",next:"Nächste Etappe",journey:"Zurück zur Reise",best:"Neuer Rekord",score:"Punkte",
   streak:function(n){return n+(n===1?" Tag in Folge":" Tage in Folge");},dailyDone:"Tagesaufgabe geschafft",
   newGame:function(g){return"Neues Spiel im Menü: "+g;},boostOn:"Power-up aktiv",shiny:"Glänzende Cocchia!",
   goalNeedWin:"gewinne",back:"Reise",news:"Die Reise der Cocchie",newsTag:"Neu",relS:"Spezielle Cocchie",relG:"Allgemeine Cocchie",endStage:"Etappe beenden",stageEnd:"Etappe geschafft",starWord:"Stern",allStars:"Drei Sterne!",nextGoal:"als Nächstes",
   help:"Die Entwickler unterstützen",helpT:"Eine Cocchia für die Entwickler",
   helpP:"L'unione fa la Cocchia ist mehr als der Titel eines Spiels: Es ist ein Ideal. Wenn ihr mögt, könnt ihr das Projekt mit einer freiwilligen Spende an die Entwickler unterstützen. Eine Cocchia genügt, und welche, entscheidet ihr.\nHerzlich, mr Cocchia"},
 es:{won:"¡Victoria!",lost:"Fin de la partida",stage:"Etapa",daily:"Reto del día",free:"Partida libre",
   stars:"Estrellas",gusci:"cáscaras",xp:"experiencia",rank:"Rango",rankUp:"¡Nuevo rango!",trophy:"Trofeo",
   again:"Reintentar",next:"Siguiente etapa",journey:"Volver al viaje",best:"Nuevo récord",score:"Puntos",
   streak:function(n){return"Racha de "+n+(n===1?" día":" días");},dailyDone:"Reto del día superado",
   newGame:function(g){return"Nuevo juego en el menú: "+g;},boostOn:"Potenciador activo",shiny:"¡Cocchia brillante!",
   goalNeedWin:"gana",back:"Viaje",news:"El viaje de las cocchie",newsTag:"Novedad",relS:"Cocchie especiales",relG:"Cocchie generales",endStage:"Terminar etapa",stageEnd:"Etapa terminada",starWord:"estrella",allStars:"¡Tres estrellas!",nextGoal:"siguiente",
   help:"Apoyar a los desarrolladores",helpT:"Una Cocchia para los desarrolladores",
   helpP:"L'unione fa la Cocchia es más que el título de un juego: es un ideal. Si os apetece, podéis contribuir al proyecto con una donación libre a los desarrolladores. Basta una Cocchia, y cuál lo decidís vosotros.\nCon cariño, mr Cocchia"},
 ru:{won:"Победа!",lost:"Игра окончена",stage:"Этап",daily:"Задание дня",free:"Свободная игра",
   stars:"Звёзды",gusci:"скорлупок",xp:"опыта",rank:"Ранг",rankUp:"Новый ранг!",trophy:"Трофей",
   again:"Ещё раз",next:"Следующий этап",journey:"Назад к путешествию",best:"Новый рекорд",score:"Очки",
   streak:function(n){return"Серия: "+n+" дн.";},dailyDone:"Задание дня выполнено",
   newGame:function(g){return"Новая игра в меню: "+g;},boostOn:"Усиление включено",shiny:"Блестящая коккья!",
   goalNeedWin:"победи",back:"Путешествие",news:"Путешествие коккий",newsTag:"Новинка",relS:"Специальные коккьи",relG:"Общие коккьи",endStage:"Закончить этап",stageEnd:"Этап пройден",starWord:"звезда",allStars:"Три звезды!",nextGoal:"дальше",
   help:"Поддержать разработчиков",helpT:"Коккья для разработчиков",
   helpP:"L'unione fa la Cocchia — это не только название игры, но и идеал. Если хотите, можете поддержать проект добровольным пожертвованием разработчикам. Хватит одной коккьи, а какой — решайте сами.\nС любовью, мистер Коккья"}
};
function S(){return T[lang]||T.en;}

/* ---------- aiuta gli sviluppatori: nome, link e simbolo per ogni offerta libera; un link vuoto non mostra il suo pulsante ---------- */
var DONATE=[
 ["Stripe","https://buy.stripe.com/test_28E5kD8XDgKk5zw5Ibds400",'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#635BFF" fill-rule="evenodd" d="M4 4h16a3 3 0 0 1 3 3v1.5H1V7a3 3 0 0 1 3-3Zm-3 7.5h22V17a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3Zm4 3.75a.75.75 0 0 0 0 1.5h4a.75.75 0 0 0 0-1.5Z"/></svg>']
].filter(function(d){return d[1];});
function payLinks(box){DONATE.forEach(function(d){var a=document.createElement("a");a.className="ck-pay";a.href=d[1];a.target="_blank";a.rel="noopener";a.title=d[0];a.setAttribute("aria-label",d[0]);a.innerHTML=d[2];box.appendChild(a);});}

/* ---------- i giochi ---------- */
var GAMES={
 unione:{url:"index.html",icon:14,name:{it:"L'unione fa la cocchia",en:"L'unione fa la cocchia",fr:"L'unione fa la cocchia",de:"L'unione fa la cocchia",es:"L'unione fa la cocchia",ru:"L'unione fa la cocchia"},
   short:{it:"Cocchiodromo",en:"Cocchiodromo",fr:"Cocchiodromo",de:"Cocchiodromo",es:"Cocchiodromo",ru:"Коккьодром"},
   params:"lv: livello 1..60 (dal 21 il secondo giro, con catene da 16 a 32 cocchie)", stats:"tier: rango massimo raggiunto 1..15; score"},
 ascoli:{url:"index.html?ascoli",icon:13,name:{it:"Ascoli",en:"Ascoli",fr:"Ascoli",de:"Ascoli",es:"Ascoli",ru:"Асколи"},
   short:{it:"Scacchi",en:"Chess",fr:"Échecs",de:"Schach",es:"Ajedrez",ru:"Шахматы"},
   params:"lv: livello del computer 1..10", stats:"won; moves: mosse tue; lv"},
 biliardo:{url:"biliardo.html",icon:7,name:{it:"Biliardo delle cocchie",en:"Cocchia Billiards",fr:"Billard des cocchie",de:"Cocchia-Billard",es:"Billar de cocchie",ru:"Бильярд коккий"},
   short:{it:"Biliardo",en:"Billiards",fr:"Billard",de:"Billard",es:"Billar",ru:"Бильярд"},
   params:"lv: tavolo/difficolta' 1..10; shots: tiri a disposizione", stats:"score; pocket: cocchie imbucate; tier: rango massimo creato o imbucato 1..15; combo: imbucate nel tiro migliore"},
 pingpong:{url:"pingpong.html",icon:0,name:{it:"Ping pong delle cocchie",en:"Cocchia Ping Pong",fr:"Ping-pong des cocchie",de:"Cocchia-Tischtennis",es:"Ping-pong de cocchie",ru:"Пинг-понг коккий"},
   short:{it:"Ping pong",en:"Ping pong",fr:"Ping-pong",de:"Tischtennis",es:"Ping-pong",ru:"Пинг-понг"},
   params:"cpu: forza del computer 1..10; to: punti per vincere", stats:"won; pf: punti tuoi; pa: punti del computer; diff: pf-pa; rally: scambio piu' lungo; tier: rango massimo della pallina 1..15"},
 bocce:{url:"bocce.html",icon:7,set:"i",name:{it:"Bocce delle cocchie",en:"Cocchia Bocce",fr:"Pétanque des cocchie",de:"Cocchia-Boccia",es:"Bochas de cocchie",ru:"Бочче коккий"},
   short:{it:"Bocce",en:"Bocce",fr:"Pétanque",de:"Boccia",es:"Bochas",ru:"Бочче"},
   params:"cpu: forza del computer 1..10; to: punti per vincere", stats:"won; pf; pa; diff: pf-pa; kiss: bocce finite a contatto col pallino"},
 /* il curling si apre insieme alle bocce (with): non ha tappe sue */
 curling:{url:"curling.html",icon:5,set:"i",with:"bocce",name:{it:"Curling delle cocchie",en:"Cocchia Curling",fr:"Curling des cocchie",de:"Cocchia-Curling",es:"Curling de cocchie",ru:"Кёрлинг коккий"},
   short:{it:"Curling",en:"Curling",fr:"Curling",de:"Curling",es:"Curling",ru:"Кёрлинг"},
   params:"cpu: forza del computer 1..10; to: punti per vincere", stats:"won; pf; pa; diff: pf-pa; button: tue pietre sul bottone nelle mani vinte; big: punti nella tua mano migliore"},
 corsa:{url:"corsa.html",icon:9,name:{it:"Corsa nelle rue",en:"Run through the Rue",fr:"Course dans les rue",de:"Lauf durch die Rue",es:"Carrera por las rue",ru:"Бег по улочкам"},
   short:{it:"Corsa",en:"Run",fr:"Course",de:"Lauf",es:"Carrera",ru:"Бег"},
   params:"lv: difficolta' 1..10; len: metri del percorso (0 = senza fine)", stats:"won: arrivato al traguardo; dist: metri percorsi; pist: pistacchi raccolti; tier: rango massimo della cocchia 1..15"},
 /* i due giochi della relativita': aperti da subito tra i giochi liberi (open) */
 proxima:{url:"proxima.html",icon:6,open:1,name:{it:"Cocchia a Proxima",en:"Cocchia to Proxima",fr:"Cocchia vers Proxima",de:"Cocchia nach Proxima",es:"Cocchia a Proxima",ru:"Коккья к Проксиме"},
   short:{it:"Proxima",en:"Proxima",fr:"Proxima",de:"Proxima",es:"Proxima",ru:"Проксима"},
   params:"dest: stella d'arrivo 0..7 (0 = Proxima); lv: difficolta' 1..10", stats:"won: arrivata e fermata; pist: pistacchi raccolti; tier: rango all'arrivo 1..15; anni: anni passati sulla cocchia; terra: anni passati ad Ascoli; vmax: velocita' massima in centesimi di quella della luce"},
 buconero:{url:"buconero.html",icon:12,open:1,name:{it:"Il tuffo nel buco nero",en:"Black Hole Dive",fr:"Le plongeon dans le trou noir",de:"Sprung zum Schwarzen Loch",es:"El salto al agujero negro",ru:"Прыжок к чёрной дыре"},
   short:{it:"Buco nero",en:"Black hole",fr:"Trou noir",de:"Schwarzes Loch",es:"Agujero negro",ru:"Чёрная дыра"},
   params:"lv: buco nero 1..8", stats:"won: almeno meta' delle cocchie tornate; score; prof: passaggio piu' vicino di una cocchia tornata, in raggi dell'orizzonte; giri: giri attorno al buco nel tuffo migliore; futuro: minuti di salto nel futuro; ritorni; cadute; integre: tornate senza spezzarsi"}
};
var GAME_IDS=["unione","biliardo","pingpong","bocce","curling","corsa","ascoli","proxima","buconero"];
function gameUrl(id){return GAMES[id].url;}
function withQ(u,q){return u+(u.indexOf("?")<0?"?":"&")+q;}

/* ---------- il viaggio: sei capitoli per Ascoli e uno nello spazio, otto tappe ciascuno, l'ultima col boss ----------
   goal: key = statistica che conta, s = soglie per 1, 2, 3 stelle, lo = true se meno e' meglio, w = true se bisogna anche vincere */
var CHAPTERS=[
 {id:"c1",gate:0,place:{it:"Piazza del Popolo",en:"Piazza del Popolo",fr:"Piazza del Popolo",de:"Piazza del Popolo",es:"Piazza del Popolo",ru:"Пьяцца-дель-Пополо"},
  boss:"Mastro Pistacchio",col:["#e9dfc9","#c9b78f"],
  st:[["unione",{lv:1},{key:"tier",s:[7,9,11]}],
      ["biliardo",{lv:1,shots:15},{key:"pocket",s:[3,6,9]}],
      ["pingpong",{cpu:1,to:5},{key:"diff",s:[1,3,5],w:1}],
      ["bocce",{cpu:1,to:5},{key:"diff",s:[1,3,5],w:1}],
      ["corsa",{lv:1,len:400},{key:"pist",s:[10,22,36],w:1}],
      ["ascoli",{lv:1},{key:"moves",s:[999,50,30],lo:1,w:1}],
      ["biliardo",{lv:2,shots:15},{key:"tier",s:[5,6,7]}],
      ["pingpong",{cpu:4,to:7},{key:"diff",s:[1,3,5],w:1}]]},
 {id:"c2",gate:8,place:{it:"Ponte di Cecco",en:"Ponte di Cecco",fr:"Ponte di Cecco",de:"Ponte di Cecco",es:"Ponte di Cecco",ru:"Понте-ди-Чекко"},
  boss:"Sor Cecco",col:["#d9e2c4","#93a86a"],
  st:[["corsa",{lv:2,len:600},{key:"pist",s:[20,40,60],w:1}],
      ["unione",{lv:3},{key:"tier",s:[8,10,11]}],
      ["bocce",{cpu:2,to:7},{key:"diff",s:[1,3,5],w:1}],
      ["biliardo",{lv:3,shots:14},{key:"pocket",s:[5,8,11]}],
      ["pingpong",{cpu:4,to:7},{key:"rally",s:[5,10,15],w:1}],
      ["ascoli",{lv:2},{key:"moves",s:[999,50,30],lo:1,w:1}],
      ["corsa",{lv:3,len:800},{key:"tier",s:[4,5,6],w:1}],
      ["bocce",{cpu:4,to:7},{key:"diff",s:[1,3,5],w:1}]]},
 {id:"c3",gate:20,place:{it:"Le rue",en:"The Rue",fr:"Les rue",de:"Die Rue",es:"Las rue",ru:"Улочки-руэ"},
  boss:"La Comare delle Rue",col:["#ecd3b8","#c08a5a"],
  st:[["unione",{lv:5},{key:"tier",s:[9,11,12]}],
      ["corsa",{lv:4,len:1000},{key:"pist",s:[30,55,80],w:1}],
      ["biliardo",{lv:4,shots:13},{key:"tier",s:[6,7,8]}],
      ["pingpong",{cpu:5,to:7},{key:"diff",s:[1,3,5],w:1}],
      ["bocce",{cpu:5,to:7},{key:"diff",s:[1,3,5],w:1}],
      ["ascoli",{lv:3},{key:"moves",s:[999,55,35],lo:1,w:1}],
      ["unione",{lv:8},{key:"tier",s:[9,11,12]}],
      ["corsa",{lv:5,len:1500},{key:"pist",s:[40,70,100],w:1}]]},
 {id:"c4",gate:34,place:{it:"Forte Malatesta",en:"Forte Malatesta",fr:"Forte Malatesta",de:"Forte Malatesta",es:"Forte Malatesta",ru:"Форте-Малатеста"},
  boss:"Il Castellano",col:["#d8d2c4","#8f8670"],
  st:[["biliardo",{lv:5,shots:12},{key:"pocket",s:[6,9,12]}],
      ["bocce",{cpu:6,to:9},{key:"diff",s:[1,3,5],w:1}],
      ["unione",{lv:11},{key:"tier",s:[9,11,12]}],
      ["pingpong",{cpu:6,to:9},{key:"rally",s:[8,14,20],w:1}],
      ["corsa",{lv:6,len:1500},{key:"tier",s:[5,6,7],w:1}],
      ["ascoli",{lv:4},{key:"moves",s:[999,60,40],lo:1,w:1}],
      ["bocce",{cpu:7,to:9},{key:"diff",s:[1,3,5],w:1}],
      ["biliardo",{lv:6,shots:12},{key:"tier",s:[8,9,10]}]]},
 {id:"c5",gate:50,place:{it:"Colle San Marco",en:"Colle San Marco",fr:"Colle San Marco",de:"Colle San Marco",es:"Colle San Marco",ru:"Колле-Сан-Марко"},
  boss:"L'Eremita",col:["#cfe0c8","#6f9a5c"],
  st:[["corsa",{lv:7,len:2000},{key:"pist",s:[50,85,120],w:1}],
      ["pingpong",{cpu:7,to:11},{key:"diff",s:[1,4,7],w:1}],
      ["unione",{lv:14},{key:"tier",s:[9,11,12]}],
      ["biliardo",{lv:7,shots:12},{key:"pocket",s:[7,10,13]}],
      ["bocce",{cpu:8,to:9},{key:"diff",s:[1,3,5],w:1}],
      ["ascoli",{lv:5},{key:"moves",s:[999,60,40],lo:1,w:1}],
      ["unione",{lv:17},{key:"tier",s:[8,10,11]}],
      ["bocce",{cpu:9,to:9},{key:"diff",s:[1,3,5],w:1}]]},
 {id:"c6",gate:68,place:{it:"La Quintana",en:"The Quintana",fr:"La Quintana",de:"Die Quintana",es:"La Quintana",ru:"Кинтана"},
  boss:"Il Cavaliere della Quintana",col:["#f3dca0","#c68a10"],
  st:[["biliardo",{lv:8,shots:11},{key:"tier",s:[8,9,10]}],
      ["corsa",{lv:8,len:2400},{key:"pist",s:[60,100,140],w:1}],
      ["pingpong",{cpu:8,to:11},{key:"diff",s:[1,4,7],w:1}],
      ["unione",{lv:19},{key:"tier",s:[8,10,11]}],
      ["bocce",{cpu:10,to:9},{key:"diff",s:[1,3,5],w:1}],
      ["ascoli",{lv:6},{key:"moves",s:[999,70,45],lo:1,w:1}],
      ["unione",{lv:20},{key:"tier",s:[8,10,11]}],
      ["pingpong",{cpu:10,to:11},{key:"diff",s:[1,4,7],w:1}]]},
 /* la relativita': un capitolo nello spazio, aperto da subito (free). Per chiuderlo dietro alle stelle basta togliere free e mettere gate */
 {id:"c7",gate:0,free:1,place:{it:"Oltre il Tronto",en:"Beyond the Tronto",fr:"Au-delà du Tronto",de:"Jenseits des Tronto",es:"Más allá del Tronto",ru:"За рекой Тронто"},
  boss:"Il Gran Guscio",col:["#d9cff5","#7a52cf"],
  st:[["proxima",{dest:0,lv:1},{key:"pist",s:[30,55,80],w:1}],
      ["buconero",{lv:1},{key:"score",s:[50,100,150]}],
      ["proxima",{dest:0,lv:2},{key:"tier",s:[4,5,6],w:1}],
      ["buconero",{lv:2},{key:"prof",s:[5,3.5,2.7],lo:1}],
      ["proxima",{dest:0,lv:3},{key:"anni",s:[5,4.2,3.6],lo:1,w:1}],
      ["buconero",{lv:4},{key:"giri",s:[.6,.8,1]}],
      ["proxima",{dest:4,lv:5},{key:"tier",s:[5,6,7],w:1}],
      ["buconero",{lv:6},{key:"score",s:[120,220,310]}]]}
];
var STAGES={},STAGE_LIST=[];
CHAPTERS.forEach(function(ch,ci){ch.stages=ch.st.map(function(s,si){
  var o={id:ch.id+"s"+(si+1),game:s[0],p:s[1],goal:s[2],chapter:ci,index:si,boss:si===7?ch.boss:null,seed:hash(ch.id+"s"+(si+1))};
  STAGES[o.id]=o;STAGE_LIST.push(o);return o;});});
var MAX_STARS=STAGE_LIST.length*3;
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/* ---------- rango: le quindici cocchie, dal pistacchio alla Cocchia d'oro ---------- */
function rankAt(k){return 50*k*(k+1);}           /* esperienza per arrivare al rango k (0..14) */
function rankOf(xp){var k=0;while(k<14&&xp>=rankAt(k+1))k++;return k;}

/* ---------- negozio ---------- */
var SHOP=[
 /* biliardo: il panno */
 {id:"felt-verde",slot:"felt",price:0,v:{cloth:"#1f6b3a",rail:"#6b3d1e"},n:{it:"Panno verde",en:"Green cloth",fr:"Tapis vert",de:"Grünes Tuch",es:"Paño verde",ru:"Зелёное сукно"}},
 {id:"felt-blu",slot:"felt",price:150,v:{cloth:"#1d4f86",rail:"#3b2a1a"},n:{it:"Panno blu",en:"Blue cloth",fr:"Tapis bleu",de:"Blaues Tuch",es:"Paño azul",ru:"Синее сукно"}},
 {id:"felt-bordeaux",slot:"felt",price:150,v:{cloth:"#6e1d2a",rail:"#2d1d12"},n:{it:"Panno bordeaux",en:"Burgundy cloth",fr:"Tapis bordeaux",de:"Bordeaux-Tuch",es:"Paño burdeos",ru:"Бордовое сукно"}},
 {id:"felt-trav",slot:"felt",price:300,v:{cloth:"#b9a77f",rail:"#6e5a3a"},n:{it:"Panno travertino",en:"Travertine cloth",fr:"Tapis travertin",de:"Travertin-Tuch",es:"Paño travertino",ru:"Травертиновое сукно"}},
 {id:"felt-notte",slot:"felt",price:500,v:{cloth:"#141a2e",rail:"#c68a10"},n:{it:"Panno notte e oro",en:"Night and gold cloth",fr:"Tapis nuit et or",de:"Tuch Nacht und Gold",es:"Paño noche y oro",ru:"Сукно «ночь и золото»"}},
 /* ping pong: il tavolo */
 {id:"table-blu",slot:"table",price:0,v:{top:"#1f5ea8",line:"#ffffff",edge:"#0f2f55"},n:{it:"Tavolo blu",en:"Blue table",fr:"Table bleue",de:"Blauer Tisch",es:"Mesa azul",ru:"Синий стол"}},
 {id:"table-verde",slot:"table",price:150,v:{top:"#1d6b45",line:"#ffffff",edge:"#0d3522"},n:{it:"Tavolo verde",en:"Green table",fr:"Table verte",de:"Grüner Tisch",es:"Mesa verde",ru:"Зелёный стол"}},
 {id:"table-oliva",slot:"table",price:200,v:{top:"#4e5a2b",line:"#eadfc6",edge:"#2b3619"},n:{it:"Tavolo oliva",en:"Olive table",fr:"Table olive",de:"Olivgrüner Tisch",es:"Mesa oliva",ru:"Оливковый стол"}},
 {id:"table-rosa",slot:"table",price:200,v:{top:"#c2577a",line:"#fff4f7",edge:"#6d2440"},n:{it:"Tavolo rosa",en:"Pink table",fr:"Table rose",de:"Rosa Tisch",es:"Mesa rosa",ru:"Розовый стол"}},
 {id:"table-oro",slot:"table",price:500,v:{top:"#b88914",line:"#fff6d8",edge:"#5e4306"},n:{it:"Tavolo d'oro",en:"Golden table",fr:"Table dorée",de:"Goldener Tisch",es:"Mesa dorada",ru:"Золотой стол"}},
 /* bocce: il campo */
 {id:"campo-terra",slot:"campo",price:0,v:{ground:"#b9925f",edge:"#6b4f2a"},n:{it:"Campo in terra",en:"Clay court",fr:"Terrain en terre",de:"Lehmbahn",es:"Cancha de tierra",ru:"Грунтовая площадка"}},
 {id:"campo-erba",slot:"campo",price:150,v:{ground:"#5f8f3a",edge:"#33521e"},n:{it:"Campo d'erba",en:"Grass court",fr:"Terrain en herbe",de:"Rasenbahn",es:"Cancha de césped",ru:"Травяная площадка"}},
 {id:"campo-sabbia",slot:"campo",price:200,v:{ground:"#e3cf9a",edge:"#a88c55"},n:{it:"Campo sulla spiaggia",en:"Beach court",fr:"Terrain sur la plage",de:"Strandbahn",es:"Cancha en la playa",ru:"Пляжная площадка"}},
 {id:"campo-trav",slot:"campo",price:300,v:{ground:"#e2d6ba",edge:"#9c8a64"},n:{it:"Campo di travertino",en:"Travertine court",fr:"Terrain en travertin",de:"Travertinbahn",es:"Cancha de travertino",ru:"Травертиновая площадка"}},
 {id:"campo-notte",slot:"campo",price:500,v:{ground:"#273044",edge:"#c68a10"},n:{it:"Campo di notte",en:"Night court",fr:"Terrain de nuit",de:"Nachtbahn",es:"Cancha nocturna",ru:"Ночная площадка"}},
 /* corsa: la scia della cocchia */
 {id:"scia-no",slot:"scia",price:0,v:{kind:"none"},n:{it:"Nessuna scia",en:"No trail",fr:"Pas de traînée",de:"Keine Spur",es:"Sin estela",ru:"Без следа"}},
 {id:"scia-polvere",slot:"scia",price:100,v:{kind:"dust",color:"#d8c9a3"},n:{it:"Scia di polvere",en:"Dust trail",fr:"Traînée de poussière",de:"Staubspur",es:"Estela de polvo",ru:"Пыльный след"}},
 {id:"scia-stelle",slot:"scia",price:250,v:{kind:"stars",color:"#f5b93b"},n:{it:"Scia di stelle",en:"Star trail",fr:"Traînée d'étoiles",de:"Sternenspur",es:"Estela de estrellas",ru:"Звёздный след"}},
 {id:"scia-arcobaleno",slot:"scia",price:400,v:{kind:"rainbow"},n:{it:"Scia arcobaleno",en:"Rainbow trail",fr:"Traînée arc-en-ciel",de:"Regenbogenspur",es:"Estela arcoíris",ru:"Радужный след"}},
 {id:"scia-oro",slot:"scia",price:600,v:{kind:"gold",color:"#ffd34d"},n:{it:"Scia d'oro",en:"Golden trail",fr:"Traînée dorée",de:"Goldspur",es:"Estela dorada",ru:"Золотой след"}},
 /* il viaggio: la cornice del ritratto */
 {id:"cornice-legno",slot:"cornice",price:0,v:{color:"#8a6a3f"},n:{it:"Cornice di legno",en:"Wooden frame",fr:"Cadre en bois",de:"Holzrahmen",es:"Marco de madera",ru:"Деревянная рамка"}},
 {id:"cornice-bronzo",slot:"cornice",price:200,v:{color:"#c27c3c"},n:{it:"Cornice di bronzo",en:"Bronze frame",fr:"Cadre en bronze",de:"Bronzerahmen",es:"Marco de bronce",ru:"Бронзовая рамка"}},
 {id:"cornice-argento",slot:"cornice",price:400,v:{color:"#cfd6dc"},n:{it:"Cornice d'argento",en:"Silver frame",fr:"Cadre en argent",de:"Silberrahmen",es:"Marco de plata",ru:"Серебряная рамка"}},
 {id:"cornice-oro",slot:"cornice",price:800,v:{color:"#f5c542"},n:{it:"Cornice d'oro",en:"Golden frame",fr:"Cadre en or",de:"Goldrahmen",es:"Marco de oro",ru:"Золотая рамка"}},
 {id:"cornice-dark",slot:"cornice",price:1500,v:{color:"#7a52cf"},n:{it:"Cornice Dark Matter",en:"Dark Matter frame",fr:"Cadre Dark Matter",de:"Dark-Matter-Rahmen",es:"Marco Dark Matter",ru:"Рамка Dark Matter"}}
];
var BOOSTS=[
 {id:"scossa",game:"unione",price:60,n:{it:"Scossa in più",en:"Extra shake",fr:"Secousse en plus",de:"Extra-Schüttler",es:"Sacudida extra",ru:"Лишняя встряска"},
  d:{it:"Una scossa in più all'inizio della prossima partita al cocchiodromo.",en:"One extra shake at the start of your next cocchiodromo game.",fr:"Une secousse de plus au début de ta prochaine partie au cocchiodromo.",de:"Ein Schüttler mehr zu Beginn deines nächsten Cocchiodromo-Spiels.",es:"Una sacudida más al empezar tu próxima partida en el cocchiodromo.",ru:"Одна лишняя встряска в начале следующей игры в коккьодроме."}},
 {id:"mira",game:"biliardo",price:50,n:{it:"Mira lunga",en:"Long aim",fr:"Visée longue",de:"Lange Zielhilfe",es:"Mira larga",ru:"Длинный прицел"},
  d:{it:"Per una partita a biliardo la linea di mira mostra anche il rimbalzo.",en:"For one billiards game the aiming line also shows the bounce.",fr:"Pour une partie de billard, la ligne de visée montre aussi le rebond.",de:"Für ein Billardspiel zeigt die Ziellinie auch den Abpraller.",es:"Durante una partida de billar la línea de mira muestra también el rebote.",ru:"На одну партию в бильярд линия прицела показывает и отскок."}},
 {id:"racchetta",game:"pingpong",price:50,n:{it:"Racchetta larga",en:"Wide paddle",fr:"Raquette large",de:"Breiter Schläger",es:"Pala ancha",ru:"Широкая ракетка"},
  d:{it:"Per una partita a ping pong la tua racchetta è più larga di un terzo.",en:"For one ping pong match your paddle is a third wider.",fr:"Pour un match de ping-pong ta raquette est plus large d'un tiers.",de:"Für ein Tischtennisspiel ist dein Schläger ein Drittel breiter.",es:"Durante un partido de ping-pong tu pala es un tercio más ancha.",ru:"На один матч в пинг-понг твоя ракетка шире на треть."}},
 {id:"metro",game:"bocce",price:40,n:{it:"Metro",en:"Tape measure",fr:"Mètre",de:"Maßband",es:"Metro",ru:"Рулетка"},
  d:{it:"Per una partita a bocce vedi chi è più vicino al pallino.",en:"For one bocce match you see who is closest to the jack.",fr:"Pour une partie de pétanque tu vois qui est le plus près du cochonnet.",de:"Für ein Bocciaspiel siehst du, wer dem Pallino am nächsten ist.",es:"Durante una partida de bochas ves quién está más cerca del boliche.",ru:"На одну партию в бочче видно, кто ближе к паллино."}},
 {id:"scudo",game:"corsa",price:50,n:{it:"Scudo",en:"Shield",fr:"Bouclier",de:"Schild",es:"Escudo",ru:"Щит"},
  d:{it:"Nella prossima corsa il primo ostacolo che prendi non conta.",en:"In your next run the first obstacle you hit doesn't count.",fr:"Dans ta prochaine course, le premier obstacle touché ne compte pas.",de:"Beim nächsten Lauf zählt das erste Hindernis nicht.",es:"En tu próxima carrera el primer obstáculo que toques no cuenta.",ru:"В следующем забеге первое препятствие не считается."}}
];
function item(id){for(var i=0;i<SHOP.length;i++)if(SHOP[i].id===id)return SHOP[i];return null;}
function boostDef(id){for(var i=0;i<BOOSTS.length;i++)if(BOOSTS[i].id===id)return BOOSTS[i];return null;}

/* ---------- profilo ---------- */
function blank(){return{v:1,created:Date.now(),gusci:50,xp:0,stars:{},best:{},plays:{},coll:{a:[],i:[],as:[],is:[]},trophies:{},
  owned:{},equip:{felt:"felt-verde",table:"table-blu",campo:"campo-terra",scia:"scia-no",cornice:"cornice-legno"},
  boosts:{},armed:{},daily:{last:"",streak:0,bestStreak:0,done:{}},spent:0,muted:false,unlockedGames:{unione:1,ascoli:1},seenNew:{}};}
var P=load();
function load(){var p=null;try{p=JSON.parse(localStorage.getItem(PKEY)||"null");}catch(e){}
  var b=blank();if(!p||typeof p!=="object")return b;
  for(var k in b)if(!(k in p))p[k]=b[k];
  ["a","i","as","is"].forEach(function(s){if(!Array.isArray(p.coll[s]))p.coll[s]=[];});
  for(var e in b.equip)if(!p.equip[e])p.equip[e]=b.equip[e];
  return p;}
function save(){try{localStorage.setItem(PKEY,JSON.stringify(P));}catch(e){}}
function owns(id){var it=item(id);return !!(it&&(it.price===0||P.owned[id]));}
function totalStars(){var n=0;for(var k in P.stars)if(STAGES[k])n+=P.stars[k];return n;}
function chapterOpen(ci){var ch=CHAPTERS[ci];if(ch.free)return true;return totalStars()>=ch.gate&&(ci===0||P.stars[CHAPTERS[ci-1].stages[0].id]!=null);}
function stageOpen(id){var s=STAGES[id];if(!s||!chapterOpen(s.chapter))return false;if(s.index===0)return true;
  return P.stars[CHAPTERS[s.chapter].stages[s.index-1].id]>0;}
function gameUnlocked(g){return !!(P.unlockedGames[g]||(GAMES[g]&&(GAMES[g].open||GAMES[g].with&&P.unlockedGames[GAMES[g].with])));}

/* ---------- la modalita' della pagina: tappa, sfida del giorno o libera ---------- */
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}
function dayIndex(s){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s);if(!m)return 0;return Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/864e5);}
/* la sfida del giorno: il gioco gira, la difficolta' sale da lunedi' a domenica; stessa per tutti */
function dailyFor(date){
  var di=dayIndex(date),r=A.rng(hash("sfida"+date)),order=["biliardo","pingpong","unione","corsa","bocce","biliardo","ascoli","corsa","pingpong","bocce","unione","corsa"];
  var g=order[di%order.length],wd=(new Date(di*864e5).getUTCDay()+6)%7,k=wd/6; /* 0 lunedi' .. 1 domenica */
  var p,goal;
  if(g==="unione"){p={lv:1+Math.floor(r()*16)};goal={key:"tier",s:[8+Math.round(k),10+Math.round(k),11+Math.round(k)]};}
  else if(g==="biliardo"){p={lv:2+Math.round(k*6),shots:14-Math.round(k*3)};goal={key:"pocket",s:[4+Math.round(k*2),7+Math.round(k*3),10+Math.round(k*3)]};}
  else if(g==="pingpong"){p={cpu:3+Math.round(k*6),to:7};goal={key:"diff",s:[1,3,5],w:1};}
  else if(g==="bocce"){p={cpu:3+Math.round(k*6),to:7};goal={key:"diff",s:[1,3,5],w:1};}
  else if(g==="corsa"){p={lv:2+Math.round(k*6),len:800+Math.round(k*1200)};goal={key:"pist",s:[20+Math.round(k*30),45+Math.round(k*45),70+Math.round(k*60)],w:1};}
  else{p={lv:2+Math.round(k*4)};goal={key:"moves",s:[999,60,40],lo:1,w:1};}
  return{id:"sfida-"+date,game:g,p:p,goal:goal,chapter:-1,index:-1,boss:null,seed:hash("sfida"+date),daily:date};
}
var q=location.search,mode="libero",stage=null,daily=null;
(function(){
  var mt=/[?&]tappa=([a-z0-9]+)/i.exec(q),md=/[?&]sfida=(\d{4}-\d\d-\d\d)/.exec(q);
  if(mt&&STAGES[mt[1]]){mode="tappa";stage=STAGES[mt[1]];}
  else if(md){mode="sfida";daily=md[1];stage=dailyFor(daily);}
})();
/* aperta con la tappa o la sfida di un altro gioco: si passa alla pagina giusta, cosi' il risultato va al gioco giusto */
(function(){var pg=pageGame();if(stage&&pg&&pg!==stage.game){var u=gameUrl(stage.game),qs=q.replace(/^\?/,"").split("&").filter(function(x){return x&&x!=="ascoli";}).join("&");
  location.replace(qs?withQ(u,qs):u);mode="libero";stage=null;daily=null;}})();
var seeded=stage?A.rng(stage.seed):null;
function rand(){return seeded?seeded():Math.random();}

/* ---------- stelle ---------- */
function starsFor(goal,res){
  if(!goal)return 0;if(goal.w&&!res.won)return 0;
  var v=res.stats&&res.stats[goal.key];if(v==null&&goal.key==="score")v=res.score;if(typeof v!=="number")return 0;
  var n=0;for(var i=0;i<3;i++)if(goal.lo?v<=goal.s[i]:v>=goal.s[i])n=i+1;return n;
}
/* la frase dell'obiettivo, per il viaggio e per la schermata finale */
var GOALT={
 it:{anni:function(v){return"arriva in meno di "+num(v)+" anni di cocchia";},prof:function(v){return"torna dopo essere passata a meno di "+num(v)+" raggi dal buco";},giri:function(v){return v>=1?"fai "+num(v)+(v===1?" giro":" giri")+" attorno al buco e torna":"fai il "+pct(v)+" di un giro attorno al buco e torna";},futuro:function(v){return"salta "+v+" minuti nel futuro";},
   tier:function(v){return"arriva "+alIt(stage&&GAMES[stage.game]&&GAMES[stage.game].set||"a",Math.max(0,Math.min(14,v-1)));},pocket:function(v){return"imbuca "+v+" cocchie";},diff:function(v){return"vinci con "+v+(v===1?" punto":" punti")+" di scarto";},
   rally:function(v){return"vinci, con uno scambio di "+v+" colpi";},pist:function(v){return"arriva in fondo con "+v+" pistacchi";},moves:function(v){return v>=999?"vinci la partita":"vinci in "+v+" mosse";},score:function(v){return"fai "+v+" punti";}},
 en:{anni:function(v){return"arrive in under "+num(v)+" cocchia years";},prof:function(v){return"come back after passing within "+num(v)+" radii of the hole";},giri:function(v){return v>=1?"loop "+num(v)+(v===1?" time":" times")+" around the hole and come back":"go "+pct(v)+" of the way around the hole and come back";},futuro:function(v){return"jump "+v+" minutes into the future";},
   tier:function(v){return"reach the "+art(v);},pocket:function(v){return"pot "+v+" cocchie";},diff:function(v){return"win by "+v+(v===1?" point":" points");},
   rally:function(v){return"win, with a "+v+"-hit rally";},pist:function(v){return"finish with "+v+" pistachios";},moves:function(v){return v>=999?"win the game":"win in "+v+" moves";},score:function(v){return"score "+v+" points";}},
 fr:{anni:function(v){return"arrive en moins de "+num(v)+" ans de cocchia";},prof:function(v){return"reviens après être passée à moins de "+num(v)+" rayons du trou";},giri:function(v){return v>=1?"fais "+num(v)+(v===1?" tour":" tours")+" du trou et reviens":"fais "+pct(v)+" d'un tour du trou et reviens";},futuro:function(v){return"saute "+v+" minutes dans le futur";},
   tier:function(v){return"atteins : "+art(v);},pocket:function(v){return"empoche "+v+" cocchie";},diff:function(v){return"gagne avec "+v+(v===1?" point":" points")+" d'écart";},
   rally:function(v){return"gagne, avec un échange de "+v+" coups";},pist:function(v){return"finis avec "+v+" pistaches";},moves:function(v){return v>=999?"gagne la partie":"gagne en "+v+" coups";},score:function(v){return"marque "+v+" points";}},
 de:{anni:function(v){return"komm in unter "+num(v)+" Cocchia-Jahren an";},prof:function(v){return"komm zurück, nachdem du näher als "+num(v)+" Radien am Loch warst";},giri:function(v){return v>=1?"umrunde das Loch "+num(v)+"-mal und komm zurück":"schaffe "+pct(v)+" einer Runde ums Loch und komm zurück";},futuro:function(v){return"spring "+v+" Minuten in die Zukunft";},
   tier:function(v){return"erreiche: "+art(v);},pocket:function(v){return"versenke "+v+" Cocchie";},diff:function(v){return"gewinne mit "+v+(v===1?" Punkt":" Punkten")+" Vorsprung";},
   rally:function(v){return"gewinne, mit einem Ballwechsel von "+v+" Schlägen";},pist:function(v){return"komm mit "+v+" Pistazien ins Ziel";},moves:function(v){return v>=999?"gewinne die Partie":"gewinne in "+v+" Zügen";},score:function(v){return"mach "+v+" Punkte";}},
 es:{anni:function(v){return"llega en menos de "+num(v)+" años de cocchia";},prof:function(v){return"vuelve tras pasar a menos de "+num(v)+" radios del agujero";},giri:function(v){return v>=1?"da "+num(v)+(v===1?" vuelta":" vueltas")+" al agujero y vuelve":"da el "+pct(v)+" de una vuelta al agujero y vuelve";},futuro:function(v){return"salta "+v+" minutos al futuro";},
   tier:function(v){return"llega a: "+art(v);},pocket:function(v){return"entronera "+v+" cocchie";},diff:function(v){return"gana por "+v+(v===1?" punto":" puntos");},
   rally:function(v){return"gana, con un peloteo de "+v+" golpes";},pist:function(v){return"llega a la meta con "+v+" pistachos";},moves:function(v){return v>=999?"gana la partida":"gana en "+v+" jugadas";},score:function(v){return"haz "+v+" puntos";}},
 ru:{anni:function(v){return"долети быстрее; лет по часам коккьи — меньше "+num(v);},prof:function(v){return"вернись, пройдя ближе "+num(v)+" радиусов от дыры";},giri:function(v){return v>=1?"облети дыру: кругов — "+num(v)+", и вернись":"облети дыру на "+pct(v)+" круга и вернись";},futuro:function(v){return"прыгни в будущее на "+v+" мин";},
   tier:function(v){return"дойди до: "+art(v);},pocket:function(v){return"забей коккий: "+v;},diff:function(v){return"победи с разницей "+v;},
   rally:function(v){return"победи, разыграв "+v+" ударов подряд";},pist:function(v){return"добеги с фисташками: "+v;},moves:function(v){return v>=999?"выиграй партию":"выиграй за "+v+" ходов";},score:function(v){return"набери очков: "+v;}}
};
/* i numeri con la virgola dove si usa, e le parti di giro in percento */
function num(v){var t=String(Math.round(v*100)/100);return lang==="en"?t:t.replace(".",",");}
function pct(v){return Math.round(v*100)+(lang==="fr"||lang==="de"||lang==="ru"?" %":"%");}
function art(v){var n=names(stage&&GAMES[stage.game]&&GAMES[stage.game].set||"a");return n[Math.max(0,Math.min(14,v-1))];}
function goalText(goal,i,gameId){var g=GOALT[lang]||GOALT.en,f=g[goal.key];if(!f)return"";
  var old=stage;if(gameId)stage={game:gameId};var s=f(goal.s[i]);stage=old;return s;}

/* ---------- collezione ---------- */
function seen(t,set,shiny){t=t|0;if(t<0||t>15)return;var k=(set==="i"?"i":"a")+(shiny?"s":"");
  if(!P.coll[k][t]){P.coll[k][t]=1;save();if(shiny)toast(S().shiny,t,set);}}
function rollShiny(){return Math.random()<1/150;}

/* ---------- trofei ---------- */
function tn(it,en,fr,de,es,ru){return{it:it,en:en,fr:fr,de:de,es:es,ru:ru};}
var TROPHIES=[
 {id:"primi-passi",t:14,n:tn("Primi passi","First steps","Premiers pas","Erste Schritte","Primeros pasos","Первые шаги"),
  d:tn("Completa la prima tappa del viaggio.","Complete the first stage of the journey.","Termine la première étape du voyage.","Schaffe die erste Etappe der Reise.","Completa la primera etapa del viaje.","Пройди первый этап путешествия."),ok:function(){return totalStars()>0;}},
 {id:"tuttofare",t:6,n:tn("Tuttofare","Jack of all trades","Touche-à-tout","Alleskönner","Todoterreno","Мастер на все руки"),
  d:tn("Gioca a tutti e nove i giochi.","Play all nine games.","Joue aux neuf jeux.","Spiele alle neun Spiele.","Juega a los nueve juegos.","Сыграй во все девять игр."),ok:function(){return GAME_IDS.every(function(g){return P.plays[g]>0;});}},
 {id:"primo-acquisto",t:4,n:tn("Primo acquisto","First purchase","Premier achat","Erster Einkauf","Primera compra","Первая покупка"),
  d:tn("Compra qualcosa nel negozio.","Buy something in the shop.","Achète quelque chose à la boutique.","Kaufe etwas im Laden.","Compra algo en la tienda.","Купи что-нибудь в лавке."),ok:function(){return P.spent>0;}},
 {id:"spendaccione",t:12,n:tn("Spendaccione","Big spender","Panier percé","Verschwender","Derrochador","Транжира"),
  d:tn("Spendi 2000 gusci.","Spend 2000 shells.","Dépense 2000 coquilles.","Gib 2000 Schalen aus.","Gasta 2000 cáscaras.","Потрать 2000 скорлупок."),ok:function(){return P.spent>=2000;}},
 {id:"coll-animate",t:13,n:tn("Cocchiopedia animata","Living Cocchiopedia","Cocchiopédie animée","Lebende Cocchiopädie","Cocchiopedia animada","Живая коккьопедия"),
  d:tn("Trova tutte e 15 le cocchie animate.","Find all 15 animate cocchie.","Trouve les 15 cocchie animées.","Finde alle 15 belebten Cocchie.","Encuentra las 15 cocchie animadas.","Найди все 15 живых коккий."),ok:function(){return cnt(P.coll.a)>=15;}},
 {id:"coll-inanimate",t:13,set:"i",n:tn("Cocchiopedia inanimata","Lifeless Cocchiopedia","Cocchiopédie inanimée","Unbelebte Cocchiopädie","Cocchiopedia inanimada","Неживая коккьопедия"),
  d:tn("Trova tutte e 15 le cocchie inanimate.","Find all 15 inanimate cocchie.","Trouve les 15 cocchie inanimées.","Finde alle 15 unbelebten Cocchie.","Encuentra las 15 cocchie inanimadas.","Найди все 15 неживых коккий."),ok:function(){return cnt(P.coll.i)>=15;}},
 {id:"lucente",t:9,shiny:1,n:tn("Che luccichio","What a sparkle","Quel éclat","Was für ein Glanz","Qué brillo","Вот это блеск"),
  d:tn("Trova una cocchia lucente.","Find a shiny cocchia.","Trouve une cocchia brillante.","Finde eine glänzende Cocchia.","Encuentra una cocchia brillante.","Найди блестящую коккью."),ok:function(){return cnt(P.coll.as)+cnt(P.coll.is)>0;}},
 {id:"unione-oro",t:14,n:tn("L'unione fa la cocchia","Unity makes the cocchia","L'union fait la cocchia","Einigkeit macht die Cocchia","La unión hace la cocchia","В единстве — коккья"),
  d:tn("Crea la Cocchia d'oro nel cocchiodromo.","Make the Golden Cocchia in the cocchiodromo.","Crée la Cocchia d'or dans le cocchiodromo.","Erschaffe die Goldene Cocchia im Cocchiodromo.","Crea la Cocchia de oro en el cocchiodromo.","Создай Золотую коккью в коккьодроме."),ok:function(r){return r&&r.game==="unione"&&r.stats&&r.stats.tier>=15;}},
 {id:"biliardo-tris",t:7,n:tn("Tris di sponda","Triple pot","Triplé","Dreifachtreffer","Triplete","Тройной удар"),
  d:tn("A biliardo imbuca 3 cocchie con un solo tiro.","In billiards, pot 3 cocchie with one shot.","Au billard, empoche 3 cocchie d'un seul coup.","Versenke beim Billard 3 Cocchie mit einem Stoß.","En el billar, entronera 3 cocchie de un solo tiro.","В бильярде забей 3 коккьи одним ударом."),ok:function(r){return r&&r.game==="biliardo"&&r.stats&&r.stats.combo>=3;}},
 {id:"biliardo-grande",t:10,n:tn("Stecca d'oro","Golden cue","Queue d'or","Goldenes Queue","Taco de oro","Золотой кий"),
  d:tn("A biliardo crea o imbuca un riccio di mare.","In billiards, make or pot a sea urchin.","Au billard, crée ou empoche un oursin.","Erschaffe oder versenke beim Billard einen Seeigel.","En el billar, crea o entronera un erizo de mar.","В бильярде создай или забей морского ежа."),ok:function(r){return r&&r.game==="biliardo"&&r.stats&&r.stats.tier>=11;}},
 {id:"pingpong-rally",t:0,n:tn("Scambio infinito","Endless rally","Échange sans fin","Endloser Ballwechsel","Peloteo infinito","Бесконечный розыгрыш"),
  d:tn("A ping pong fai uno scambio di 20 colpi.","In ping pong, play a 20-hit rally.","Au ping-pong, fais un échange de 20 coups.","Spiele beim Tischtennis einen Ballwechsel mit 20 Schlägen.","En ping-pong, haz un peloteo de 20 golpes.","В пинг-понге разыграй 20 ударов подряд."),ok:function(r){return r&&r.game==="pingpong"&&r.stats&&r.stats.rally>=20;}},
 {id:"pingpong-cappotto",t:3,n:tn("Cappotto al tavolo","Table whitewash","Fanny au ping-pong","Zu-null am Tisch","Paliza en la mesa","Всухую за столом"),
  d:tn("Vinci a ping pong senza perdere un punto.","Win at ping pong without losing a point.","Gagne au ping-pong sans perdre un point.","Gewinne beim Tischtennis ohne Punktverlust.","Gana al ping-pong sin perder un punto.","Выиграй в пинг-понг, не отдав ни очка."),ok:function(r){return r&&r.game==="pingpong"&&r.won&&r.stats&&r.stats.pa===0;}},
 {id:"bocce-cappotto",t:7,set:"i",n:tn("Cappotto alle bocce","Bocce whitewash","Fanny","Zu-null beim Boccia","Paliza en las bochas","Всухую в бочче"),
  d:tn("Vinci a bocce senza dare punti al computer.","Win at bocce without giving the computer a point.","Gagne à la pétanque sans donner un point à l'ordinateur.","Gewinne beim Boccia, ohne dem Computer einen Punkt zu lassen.","Gana a las bochas sin dar un punto al ordenador.","Выиграй в бочче, не отдав компьютеру ни очка."),ok:function(r){return r&&r.game==="bocce"&&r.won&&r.stats&&r.stats.pa===0;}},
 {id:"bocce-bacio",t:5,set:"i",n:tn("Il bacio","The kiss","Le bisou","Der Kuss","El beso","Поцелуй"),
  d:tn("A bocce fai fermare una boccia a contatto col pallino.","In bocce, stop a ball touching the jack.","À la pétanque, arrête une boule contre le cochonnet.","Bring beim Boccia eine Kugel direkt am Pallino zum Stehen.","En bochas, deja una bocha tocando el boliche.","В бочче останови шар вплотную к паллино."),ok:function(r){return r&&r.game==="bocce"&&r.stats&&r.stats.kiss>0;}},
 {id:"curling-tre",t:8,set:"i",n:tn("Mano da tre","Three-ender","Manche à trois","Dreier-End","Entrada de tres","Тройка за энд"),
  d:tn("A curling fai 3 punti in una sola mano.","In curling, score 3 points in a single end.","Au curling, marque 3 points en une seule manche.","Mach beim Curling 3 Punkte in einem End.","En curling, haz 3 puntos en una sola entrada.","В кёрлинге набери 3 очка за один энд."),ok:function(r){return r&&r.game==="curling"&&r.stats&&r.stats.big>=3;}},
 {id:"corsa-km",t:9,n:tn("Il chilometro","The kilometre","Le kilomètre","Der Kilometer","El kilómetro","Километр"),
  d:tn("Corri 1000 metri in una sola corsa.","Run 1000 metres in a single run.","Cours 1000 mètres en une seule course.","Laufe 1000 Meter in einem Lauf.","Corre 1000 metros en una sola carrera.","Пробеги 1000 метров за один забег."),ok:function(r){return r&&r.game==="corsa"&&r.stats&&r.stats.dist>=1000;}},
 {id:"corsa-100",t:0,n:tn("Cento pistacchi","A hundred pistachios","Cent pistaches","Hundert Pistazien","Cien pistachos","Сто фисташек"),
  d:tn("Raccogli 100 pistacchi in una corsa.","Collect 100 pistachios in one run.","Ramasse 100 pistaches en une course.","Sammle 100 Pistazien in einem Lauf.","Recoge 100 pistachos en una carrera.","Собери 100 фисташек за один забег."),ok:function(r){return r&&r.game==="corsa"&&r.stats&&r.stats.pist>=100;}},
 {id:"ascoli-5",t:13,n:tn("Ascolo attento","Careful ascolo","Ascolo attentif","Aufmerksames Ascolo","Ascolo atento","Внимательное асколо"),
  d:tn("Batti il livello 5 di Ascoli.","Beat level 5 of Ascoli.","Bats le niveau 5 d'Ascoli.","Besiege Stufe 5 von Ascoli.","Vence el nivel 5 de Ascoli.","Победи 5-й уровень Асколи."),ok:function(r){return r&&r.game==="ascoli"&&r.won&&r.stats&&r.stats.lv>=5;}},
 {id:"ascoli-10",t:14,n:tn("Ascolo matto d'oro","Golden ascolo mate","Ascolo et mat en or","Goldenes Ascolo-Matt","Ascolo mate de oro","Золотое асколо и мат"),
  d:tn("Batti il livello 10 di Ascoli.","Beat level 10 of Ascoli.","Bats le niveau 10 d'Ascoli.","Besiege Stufe 10 von Ascoli.","Vence el nivel 10 de Ascoli.","Победи 10-й уровень Асколи."),ok:function(r){return r&&r.game==="ascoli"&&r.won&&r.stats&&r.stats.lv>=10;}},
 {id:"proxima-arrivo",t:6,n:tn("La gemella più giovane","The younger twin","La jumelle la plus jeune","Der jüngere Zwilling","La gemela más joven","Младшая из близнецов"),
  d:tn("Arriva su Proxima e fermati.","Reach Proxima and stop there.","Arrive sur Proxima et arrête-toi.","Erreiche Proxima und halte dort an.","Llega a Proxima y detente.","Долети до Проксимы и остановись."),ok:function(r){return r&&r.game==="proxima"&&r.won;}},
 {id:"proxima-luce",t:11,n:tn("Quasi la luce","Almost light","Presque la lumière","Fast das Licht","Casi la luz","Почти свет"),
  d:tn("Arriva a destinazione dopo aver toccato il 95% della velocità della luce.","Reach your star after touching 95% of the speed of light.","Arrive à destination après avoir touché 95 % de la vitesse de la lumière.","Komm ans Ziel, nachdem du 95 % der Lichtgeschwindigkeit erreicht hast.","Llega a tu destino tras tocar el 95 % de la velocidad de la luz.","Долети до цели, разогнавшись до 95 % скорости света."),ok:function(r){return r&&r.game==="proxima"&&r.won&&r.stats&&r.stats.vmax>=95;}},
 {id:"buconero-orlo",t:12,n:tn("Sull'orlo","On the brink","Au bord du gouffre","Am Abgrund","Al borde","На краю"),
  d:tn("Riporta a casa una cocchia passata a meno di 2,5 raggi dal buco nero.","Bring home a cocchia that passed within 2.5 radii of the black hole.","Ramène une cocchia passée à moins de 2,5 rayons du trou noir.","Bring eine Cocchia heim, die näher als 2,5 Radien am Schwarzen Loch war.","Trae a casa una cocchia que pasó a menos de 2,5 radios del agujero negro.","Верни домой коккью, прошедшую ближе 2,5 радиуса от чёрной дыры."),ok:function(r){return r&&r.game==="buconero"&&r.stats&&r.stats.prof>0&&r.stats.prof<=2.5;}},
 {id:"buconero-giro",t:8,n:tn("Il giro completo","Full circle","Le tour complet","Die volle Runde","La vuelta entera","Полный круг"),
  d:tn("Fai fare a una cocchia un giro intero attorno al buco nero, e falla tornare.","Send a cocchia all the way around the black hole, and get it back.","Fais faire à une cocchia un tour entier du trou noir, et fais-la revenir.","Schick eine Cocchia einmal ganz um das Schwarze Loch und hol sie zurück.","Haz que una cocchia dé una vuelta entera al agujero negro, y que vuelva.","Пусть коккья облетит чёрную дыру целиком и вернётся."),ok:function(r){return r&&r.game==="buconero"&&r.stats&&r.stats.giri>=1;}}
];
/* trofei in serie: capitoli, stelle, rango, giorni di fila */
CHAPTERS.forEach(function(ch,ci){TROPHIES.push({id:"cap"+(ci+1),t:2+ci*2,n:ch.place,
  d:{it:"Finisci il capitolo «"+ch.place.it+"».",en:"Finish the chapter “"+ch.place.en+"”.",fr:"Termine le chapitre « "+ch.place.fr+" ».",de:"Schließe das Kapitel „"+ch.place.de+"“ ab.",es:"Termina el capítulo «"+ch.place.es+"».",ru:"Пройди главу «"+ch.place.ru+"»."},
  ok:function(){return ch.stages.every(function(s){return P.stars[s.id]>0;});}});});
[25,72,MAX_STARS].forEach(function(n,i){TROPHIES.push({id:"stelle-"+n,t:[4,9,14][i],n:{it:n+" stelle",en:n+" stars",fr:n+" étoiles",de:n+" Sterne",es:n+" estrellas",ru:n+" звёзд"},
  d:{it:"Raccogli "+n+" stelle nel viaggio.",en:"Collect "+n+" stars on the journey.",fr:"Récolte "+n+" étoiles pendant le voyage.",de:"Sammle "+n+" Sterne auf der Reise.",es:"Reúne "+n+" estrellas en el viaje.",ru:"Собери "+n+" звёзд в путешествии."},ok:function(){return totalStars()>=n;}});});
[5,10,14].forEach(function(k){TROPHIES.push({id:"rango-"+k,t:k,rk:k,ok:function(){return rankOf(P.xp)>=k;}});});
[3,7,30].forEach(function(n,i){TROPHIES.push({id:"serie-"+n,t:[1,6,12][i],n:{it:n+" giorni di fila",en:n+" days in a row",fr:n+" jours d'affilée",de:n+" Tage in Folge",es:n+" días seguidos",ru:n+" дней подряд"},
  d:{it:"Fai la sfida del giorno per "+n+" giorni di fila.",en:"Do the daily challenge "+n+" days in a row.",fr:"Fais le défi du jour "+n+" jours d'affilée.",de:"Mach die Tagesaufgabe "+n+" Tage in Folge.",es:"Haz el reto del día "+n+" días seguidos.",ru:"Выполняй задание дня "+n+" дней подряд."},ok:function(){return P.daily.bestStreak>=n;}});});
function cnt(a){var n=0;for(var i=0;i<15;i++)if(a[i])n++;return n;}
function trophyName(t){if(t.rk!=null){var nm=NAMES.a[lang]||NAMES.a.en;return tr({it:"Rango ",en:"Rank: ",fr:"Rang : ",de:"Rang: ",es:"Rango: ",ru:"Ранг: "})+nm[t.rk];}return tr(t.n);}
function trophyDesc(t){if(t.rk!=null){var nm=NAMES.a[lang]||NAMES.a.en;return tr({it:"Arriva al rango ",en:"Reach the rank ",fr:"Atteins le rang ",de:"Erreiche den Rang ",es:"Llega al rango ",ru:"Достигни ранга "})+nm[t.rk]+".";}return tr(t.d);}
function checkTrophies(r){var got=[];TROPHIES.forEach(function(t){if(P.trophies[t.id])return;var ok=false;try{ok=t.ok(r);}catch(e){}
  if(ok){P.trophies[t.id]=Date.now();P.gusci+=25;got.push(t);}});return got;}

/* ---------- la fine di una partita ---------- */
var finished=false;
function finish(res,opt){
  opt=opt||{};res=res||{};res.stats=res.stats||{};var g=res.game&&GAMES[res.game]?res.game:C.game;res.game=g;
  if(typeof res.stats.diff!=="number"&&typeof res.stats.pf==="number"&&typeof res.stats.pa==="number")res.stats.diff=res.stats.pf-res.stats.pa;
  var out={game:g,mode:mode,stars:0,oldStars:0,gusci:0,xp:0,rankBefore:rankOf(P.xp),rankAfter:0,trophies:[],record:false,streak:0,daily:false,newGames:[]};
  var earn=Math.max(0,Math.min(40,Math.round(+res.earn||0)));
  out.gusci+=earn;out.xp+=10+earn+(res.won?15:0);
  P.plays[g]=(P.plays[g]||0)+1;
  if(typeof res.score==="number"&&res.score>(P.best[g]||0)){if(P.best[g])out.record=true;P.best[g]=res.score;}
  if(stage){
    out.stars=starsFor(stage.goal,res);
    if(mode==="tappa"){
      out.oldStars=P.stars[stage.id]||0;
      if(out.stars>out.oldStars){out.gusci+=(out.stars-out.oldStars)*15+(out.oldStars===0?10:0)+(stage.boss&&out.oldStars===0?50:0);out.xp+=(out.stars-out.oldStars)*20;P.stars[stage.id]=out.stars;}
      else if(P.stars[stage.id]==null)P.stars[stage.id]=0;
      /* la prima tappa vinta di un gioco lo apre anche nel menu libero */
      if(out.stars>0&&!P.unlockedGames[g]){P.unlockedGames[g]=1;if(!GAMES[g].open)out.newGames.push(g);}
    }else if(mode==="sfida"&&out.stars>0&&!P.daily.done[daily]){
      out.daily=true;
      var prev=P.daily.last,y=prev?dayIndex(prev):-9;
      P.daily.streak=(dayIndex(daily)-y===1)?P.daily.streak+1:1;P.daily.last=daily;P.daily.done[daily]=out.stars;
      P.daily.bestStreak=Math.max(P.daily.bestStreak,P.daily.streak);out.streak=P.daily.streak;
      out.gusci+=30+out.stars*10+Math.min(50,P.daily.streak*5);out.xp+=40;
    }
  }
  P.gusci+=out.gusci;P.xp+=out.xp;
  out.trophies=checkTrophies(res);out.gusci+=out.trophies.length*25;
  out.rankAfter=rankOf(P.xp);save();
  track(g+"-fine"+(mode!=="libero"?"-"+mode:""));
  finished=true;
  if(!opt.quiet)showResult(res,out,opt);
  return out;
}

/* ---------- interfaccia comune: schermata finale, avvisi ---------- */
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function starRow(n,max){var d=el("div","ck-stars");for(var i=0;i<(max||3);i++){var s=el("span","ck-star"+(i<n?" on":""),"★");s.style.animationDelay=(.25+i*.28)+"s";d.appendChild(s);}return d;}
function coin(){var c=document.createElement("canvas");c.width=c.height=36;c.className="ck-coin";A.paintInto(c,0,{face:false});return c;}
function nextStage(){if(!stage||mode!=="tappa")return null;var i=STAGE_LIST.indexOf(stage),n=STAGE_LIST[i+1];return n&&stageOpen(n.id)?n:null;}
function stageUrl(s){return withQ(gameUrl(s.game),"tappa="+s.id);}
function showResult(res,out,opt){
  var s=S(),ov=el("div","ck-ovl on"),card=el("div","ck-card");ov.appendChild(card);
  var head=el("div","ck-kicker",mode==="tappa"?s.stage+" "+(stage.chapter+1)+"·"+(stage.index+1)+" · "+tr(CHAPTERS[stage.chapter].place):mode==="sfida"?s.daily:s.free);
  card.appendChild(head);
  card.appendChild(el("h2","ck-title",opt.title||(res.won?s.won:s.lost)));
  if(opt.note)card.appendChild(el("p","ck-say",opt.note));
  if(typeof res.score==="number"){var sc=el("div","ck-big",String(res.score));card.appendChild(sc);if(out.record)card.appendChild(el("div","ck-rec",s.best));}
  if(stage){card.appendChild(starRow(out.stars));
    var gl=el("ul","ck-goals");for(var i=0;i<3;i++){var li=el("li",i<out.stars?"ok":"",(i<out.stars?"★ ":"☆ ")+goalText(stage.goal,i));gl.appendChild(li);}card.appendChild(gl);}
  if(out.daily)card.appendChild(el("p","ck-note",s.dailyDone+" · "+s.streak(out.streak)));
  var rw=el("div","ck-rew");var g1=el("div","ck-pill");g1.appendChild(coin());g1.appendChild(el("b",null,"+"+out.gusci));g1.appendChild(el("span",null," "+s.gusci));rw.appendChild(g1);
  var g2=el("div","ck-pill");g2.appendChild(el("b",null,"+"+out.xp));g2.appendChild(el("span",null," "+s.xp));rw.appendChild(g2);card.appendChild(rw);
  /* barra del rango */
  var k=out.rankAfter,lo=rankAt(k),hi=k<14?rankAt(k+1):lo+1,bar=el("div","ck-rank");var cv=document.createElement("canvas");cv.width=cv.height=40;A.paintInto(cv,k);bar.appendChild(cv);
  var bx=el("div","ck-rankbox");bx.appendChild(el("div","ck-rankname",s.rank+": "+names("a")[k]+(out.rankAfter>out.rankBefore?" · "+s.rankUp:"")));
  var tb=el("div","ck-bar"),fill=el("i");fill.style.width=Math.min(100,(P.xp-lo)/(hi-lo)*100)+"%";tb.appendChild(fill);bx.appendChild(tb);bar.appendChild(bx);card.appendChild(bar);
  out.trophies.forEach(function(t){var d=el("div","ck-trophy");var c=document.createElement("canvas");c.width=c.height=32;A.paintInto(c,t.t,{set:t.set,shiny:!!t.shiny});d.appendChild(c);d.appendChild(el("span",null,s.trophy+": "+trophyName(t)));card.appendChild(d);});
  out.newGames.forEach(function(g){card.appendChild(el("p","ck-note",s.newGame(tr(GAMES[g].short))));});
  var row=el("div","ck-row"),ns=nextStage();
  var bA=el("button","ck-btn",opt.againLabel||s.again);bA.type="button";bA.onclick=function(){ov.remove();finished=false;if(opt.again)opt.again();else location.reload();};row.appendChild(bA);
  if(ns&&out.stars>0){var bN=el("button","ck-btn primary",s.next);bN.type="button";bN.onclick=function(){location.href=stageUrl(ns);};row.appendChild(bN);}
  var bJ=el("button","ck-btn"+(ns&&out.stars>0?"":" primary"),s.journey);bJ.type="button";bJ.onclick=function(){location.href=backUrl();};row.appendChild(bJ);
  card.appendChild(row);document.body.appendChild(ov);
  if(out.stars>0||res.won){blip(523,.15,"triangle",.18);blip(659,.15,"triangle",.18,.12);blip(784,.3,"triangle",.2,.24);}
  setTimeout(function(){try{(row.querySelector(".primary")||bA).focus();}catch(e){}},60);
}
function toast(msg,t,set){var d=el("div","ck-toast");if(t!=null){var c=document.createElement("canvas");c.width=c.height=28;A.paintInto(c,t,{set:set,shiny:true});d.appendChild(c);}
  d.appendChild(el("span",null,msg));document.body.appendChild(d);setTimeout(function(){d.classList.add("on");},20);setTimeout(function(){d.classList.remove("on");setTimeout(function(){d.remove();},400);},2600);}
function backUrl(){var u="viaggio.html";if(stage&&mode==="tappa")u+="#"+stage.id;else if(mode==="sfida")u+="#sfida";return u;}
/* il nastro in alto nei giochi: torna al viaggio e dice che cosa stai giocando */
function banner(){
  if(document.querySelector(".ck-banner"))return;
  var b=el("div","ck-banner"),a=el("a","ck-back","‹ "+S().back);a.href=backUrl();b.appendChild(a);
  var txt=mode==="tappa"?S().stage+" "+(stage.chapter+1)+"·"+(stage.index+1)+(stage.boss?" · "+stage.boss:"")+" — "+goalText(stage.goal,0):mode==="sfida"?S().daily+" — "+goalText(stage.goal,0):"";
  if(txt)b.appendChild(el("span","ck-goal",txt));
  var gs=el("span","ck-gusci");gs.appendChild(coin());gs.appendChild(el("b",null,String(P.gusci)));b.appendChild(gs);
  document.body.insertBefore(b,document.body.firstChild);
}

/* ---------- audio comune ---------- */
var ac=null;
function audioOn(){if(P.muted)return null;try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();}catch(e){ac=null;}return ac;}
function blip(f,d,type,vol,delay){var a=audioOn();if(!a)return;try{var t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.15,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02);}catch(e){}}
function buzz(p){if(P.muted)return;try{if(navigator.vibrate)navigator.vibrate(p);}catch(e){}}
function setMuted(m){P.muted=!!m;save();}
window.addEventListener("pointerdown",function(){audioOn();},{once:true,capture:true});

/* ---------- il doppio tocco su iPhone ----------
   Safari prende due tocchi vicini per uno zoom o per una selezione, e il secondo si perde. Sulle aree di gioco si ferma
   il gesto di Safari (i pointer event arrivano lo stesso); sul resto il secondo tocco diventa un clic normale. */
var IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function doubleTap(){
  var x0=0,y0=0,one=false,last=0,lx=0,ly=0;
  function gameArea(n){
    if(!n||n.tagName!=="CANVAS"||n.closest("button,a,.ovl,.ov,.ck-ovl"))return false;
    for(;n&&n!==document.body;n=n.parentElement)if(getComputedStyle(n).touchAction==="none")return true;
    return false;
  }
  document.addEventListener("touchstart",function(e){
    var t=e.changedTouches[0];one=e.touches.length===1;x0=t.clientX;y0=t.clientY;
    if(e.cancelable&&gameArea(e.target))e.preventDefault();
  },{passive:false});
  document.addEventListener("touchend",function(e){
    var t=e.changedTouches[0],x=t.clientX,y=t.clientY,now=Date.now(),n=e.target;
    if(!one||e.touches.length||Math.hypot(x-x0,y-y0)>12){last=0;return;}
    var second=now-last<400&&Math.hypot(x-lx,y-ly)<40;last=now;lx=x;ly=y;
    if(!second||!e.cancelable||e.defaultPrevented||!n.closest||n.closest("input,select,textarea"))return;
    e.preventDefault();
    if(!n.closest(":disabled"))n.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window,clientX:x,clientY:y}));
  },{passive:false});
}
if(IOS)doubleTap();

/* ---------- l'avviso di chi gioca da troppo ----------
   Dopo 15 e dopo 30 minuti di fila, contati anche passando da un gioco all'altro. Cinque minuti senza toccare niente
   (o con il gioco chiuso) valgono come pausa e il conto riparte. Finche' C.resting e' vero i giochi stanno fermi. */
var REST_AT=[15,30],REST_GAP=3e5,RKEY="cocchia-pausa";
var REST_T={
 it:{t:"Stai giocando troppo!",p:"Giochi da {0} minuti di fila. Fai una pausa?",ok:"OK",no:"Annulla",pt:"In pausa",pp:"La partita ti aspetta qui, ferma.",go:"Riprendi"},
 en:{t:"You're playing too much!",p:"You've been playing for {0} minutes straight. Take a break?",ok:"OK",no:"Cancel",pt:"Paused",pp:"Your game is waiting right here.",go:"Resume"},
 fr:{t:"Tu joues trop !",p:"Tu joues depuis {0} minutes d'affilée. Une pause ?",ok:"OK",no:"Annuler",pt:"En pause",pp:"Ta partie t'attend ici.",go:"Reprendre"},
 de:{t:"Du spielst zu viel!",p:"Du spielst seit {0} Minuten am Stück. Machst du eine Pause?",ok:"OK",no:"Abbrechen",pt:"Pause",pp:"Dein Spiel wartet hier auf dich.",go:"Weiter"},
 es:{t:"¡Estás jugando demasiado!",p:"Llevas {0} minutos seguidos jugando. ¿Haces una pausa?",ok:"OK",no:"Cancelar",pt:"En pausa",pp:"Tu partida te espera aquí.",go:"Seguir"},
 ru:{t:"Ты слишком много играешь!",p:"Ты играешь уже {0} минут подряд. Сделаешь перерыв?",ok:"ОК",no:"Отмена",pt:"Пауза",pp:"Игра ждёт тебя здесь.",go:"Продолжить"}
};
/* play: millisecondi di gioco; seen: l'ultimo tocco; said: quanti avvisi ha gia' dato */
var rest={play:0,seen:0,said:0};
try{var rs0=JSON.parse(sessionStorage.getItem(RKEY)||"null");if(rs0)rest={play:+rs0.play||0,seen:+rs0.seen||0,said:rs0.said|0};}catch(e){}
function restSave(){try{sessionStorage.setItem(RKEY,JSON.stringify(rest));}catch(e){}}
function restCard(min){
  var t=REST_T[lang]||REST_T.en,ov=el("div","ck-ovl ck-rest on"),card=el("div","ck-card"),before=document.activeElement,at=Date.now();
  ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.appendChild(card);
  function fill(title,text,btns){
    card.textContent="";var cv=document.createElement("canvas");cv.width=cv.height=144;A.paintInto(cv,6);card.appendChild(cv);
    var h=el("h2","ck-title",title);h.id="ckRestT";ov.setAttribute("aria-labelledby",h.id);card.appendChild(h);card.appendChild(el("p","ck-say",text));
    var row=el("div","ck-row");card.appendChild(row);
    btns.forEach(function(b,i){var bt=el("button","ck-btn"+(i===btns.length-1?" primary":""),b[0]);bt.type="button";
      bt.onclick=function(){if(Date.now()-at>500)b[1]();};row.appendChild(bt);}); /* chi stava toccando a raffica non lo chiude per sbaglio */
    try{row.lastChild.focus({preventScroll:true});}catch(e){}
  }
  function close(){window.removeEventListener("keydown",keys,true);ov.remove();C.resting=false;try{if(before&&before!==document.body)before.focus({preventScroll:true});}catch(e){}}
  /* i tasti non devono arrivare al gioco sotto */
  function keys(e){e.stopPropagation();if(e.key==="Escape"){e.preventDefault();if(Date.now()-at>500)close();}
    else if(e.key==="Tab"){var bs=card.querySelectorAll("button"),i=[].indexOf.call(bs,document.activeElement);e.preventDefault();bs[(i+(e.shiftKey?bs.length-1:1))%bs.length].focus();}}
  C.resting=true;window.addEventListener("keydown",keys,true);document.body.appendChild(ov);
  fill(t.t,t.p.replace("{0}",min),[[t.no,close],[t.ok,function(){at=0;fill(t.pt,t.pp,[[t.go,close]]);}]]);
}
(function(){
  var prev=Date.now(),down=false,wait=0;
  function touch(){var n=Date.now();if(n-rest.seen>REST_GAP){rest.play=0;rest.said=0;}rest.seen=n;}
  ["pointerdown","pointermove","keydown"].forEach(function(ev){window.addEventListener(ev,touch,true);});
  window.addEventListener("pointerdown",function(){down=true;},true);
  ["pointerup","pointercancel"].forEach(function(ev){window.addEventListener(ev,function(){down=false;},true);});
  window.addEventListener("pagehide",restSave);
  setInterval(function(){
    var n=Date.now(),d=Math.min(n-prev,2000);prev=n;
    if(document.hidden||C.resting||n-rest.seen>REST_GAP)return;
    rest.play+=d;restSave();
    if(rest.said>=REST_AT.length||rest.play<REST_AT[rest.said]*6e4){wait=0;return;}
    if(down&&++wait<30)return; /* non a meta' di un tiro, ma nemmeno mai per chi tiene sempre il dito giu' */
    wait=0;restCard(REST_AT[rest.said++]);restSave();
  },1000);
})();

/* ---------- negozio: comprare, scegliere, potenziamenti ---------- */
function buy(id){var it=item(id)||boostDef(id);if(!it)return false;if(P.gusci<it.price)return false;
  P.gusci-=it.price;P.spent+=it.price;
  if(boostDef(id)){P.boosts[id]=(P.boosts[id]||0)+1;if(P.armed[id]==null)P.armed[id]=true;}else P.owned[id]=1;
  checkTrophies(null);save();return true;}
function equipSet(id){var it=item(id);if(!it||!owns(id))return false;P.equip[it.slot]=id;save();return true;}
function equip(slot){var id=P.equip[slot],it=item(id);if(!it||!owns(id)){for(var i=0;i<SHOP.length;i++)if(SHOP[i].slot===slot&&SHOP[i].price===0)return SHOP[i].v;return null;}return it.v;}
function boost(id){if((P.boosts[id]|0)>0&&P.armed[id]!==false){P.boosts[id]--;save();setTimeout(function(){toast(S().boostOn+": "+tr(boostDef(id).n));},300);return true;}return false;}

/* ---------- salvataggi per gioco, esportare e importare ---------- */
function gload(g){try{return JSON.parse(localStorage.getItem("cocchia-g-"+g)||"null");}catch(e){return null;}}
function gsave(g,o){try{localStorage.setItem("cocchia-g-"+g,JSON.stringify(o));}catch(e){}}
function mine(k){return /^(cocchia|open-cocchia)/.test(k);}
function exportData(){var d={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(mine(k))d[k]=localStorage.getItem(k);}}catch(e){}
  return{app:"open-cocchia",v:1,date:new Date().toISOString(),data:d};}
function importData(o){
  if(!o||o.app!=="open-cocchia"||typeof o.data!=="object"||!o.data)throw new Error("formato");
  var ks=Object.keys(o.data).filter(mine);if(!ks.length)throw new Error("vuoto");
  if(o.data[PKEY]){JSON.parse(o.data[PKEY]);}
  try{var old=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(mine(k)&&k!==LKEY)old.push(k);}old.forEach(function(k){localStorage.removeItem(k);});
    ks.forEach(function(k){localStorage.setItem(k,String(o.data[k]));});}catch(e){throw new Error("spazio");}
  P=load();C.profile=P;return ks.length;
}

/* ---------- statistiche (GoatCounter, come nel gioco principale) ---------- */
var GC="https://unionefalacocchia.goatcounter.com/count";
function track(p){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:p,title:p,event:true});}catch(e){}}
if(/^https?:$/.test(location.protocol)&&!/^(localhost|127\.)/.test(location.hostname)&&!document.querySelector("script[data-goatcounter]")){
  var gcs=document.createElement("script");gcs.async=true;gcs.src="https://gc.zgo.at/count.js";gcs.setAttribute("data-goatcounter",GC);document.head.appendChild(gcs);}
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});

/* il gioco di questa pagina: dal nome del file, o da data-game sul body */
function pageGame(){var b=document.body&&document.body.getAttribute("data-game");if(b)return b;
  var f=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");if(f===""||f==="index")return /[?&]ascoli/.test(q)?"ascoli":"unione";return GAMES[f]?f:null;}

var C=window.Cocchia={
  lang:lang,tr:tr,setLang:setLang,LANGS:LANGS,names:names,art:A,
  GAMES:GAMES,GAME_IDS:GAME_IDS,CHAPTERS:CHAPTERS,STAGES:STAGES,STAGE_LIST:STAGE_LIST,MAX_STARS:MAX_STARS,
  SHOP:SHOP,BOOSTS:BOOSTS,TROPHIES:TROPHIES,item:item,boostDef:boostDef,
  mode:mode,stage:stage,daily:daily,today:today,dailyFor:dailyFor,
  get game(){return stage?stage.game:pageGame();},
  get profile(){return P;},set profile(v){P=v;},
  rand:rand,seen:seen,rollShiny:rollShiny,finish:finish,
  starsFor:starsFor,goalText:goalText,totalStars:totalStars,chapterOpen:chapterOpen,stageOpen:stageOpen,stageUrl:stageUrl,gameUrl:gameUrl,gameUnlocked:gameUnlocked,
  rankOf:rankOf,rankAt:rankAt,trophyName:trophyName,trophyDesc:trophyDesc,checkTrophies:checkTrophies,
  equip:equip,equipSet:equipSet,owns:owns,buy:buy,boost:boost,
  load:gload,save:gsave,saveProfile:save,exportData:exportData,importData:importData,
  blip:blip,buzz:buzz,setMuted:setMuted,audioOn:audioOn,
  resting:false,
  banner:banner,backUrl:backUrl,toast:toast,track:track,text:S,donate:DONATE,payLinks:payLinks
};
})();
