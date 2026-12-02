# Analisi dell'uso del contesto (pagina /blocks): validazione e limiti

Data: 2026-12-02. Codice: `extensions/blocks.ts` (`blockRecalls`, `blockStats`, `contextReport`), test in `extensions/blocks.test.ts`.

## Cosa è cambiato rispetto alla prima bozza
- Ogni richiamo riporta ora token rimessi nel contesto (`tokens`, 4 car./token) e tempo dalla compressione (`sinceFold`), oltre a quando, perché, spinta o iniziativa del modello, esito.
- Per blocco (`blockStats`): risparmio (originali − riassunto), costo dei richiami, netto, stato (`mai richiamato`, `ripagato`, `richiamato per niente`, `in perdita`, `riassunto con perdite`).
- Cinque parti con una propria misura, pesi 25/15/25/20/15: pressione, resa, richiami, **token netti** (nuova), igiene. Resa alta e richiami con dati nuovi non si sommano: il blocco è segnalato come «riassunto con perdite».
- Sotto 5 richiami la parte «richiami» resta neutra (70) e il report lo dice; campo `reliability` (bassa/media/alta) e sezione «Limiti» nel report.
- Richiami partiti dal modello vs dopo la spinta: se meno della metà è per iniziativa del modello (con ≥5 richiami) c'è un consiglio.

## Fonti usate per le scelte
- Misurare ogni anello separatamente (recupero, uso, ancoraggio, ablazione): context.sammuthu.com/measuring. Un punteggio unico nasconde i difetti; l'ablazione a un elemento per volta non vede le ridondanze.
- Costo ammortizzato `T_stage2 + T_stage1/N` e utilità con penalità logaritmica sui token: arXiv 2605.23071 (Efficiency Frontier). Qui: risparmio della compressione contro costo dei richiami.
- Errori sicuri di sé dopo la compattazione e recupero in un passo: arXiv 2610.20116 (transparent-compact per Pi). Misura non ancora implementata (vedi sotto).

## Misure su sessioni reali (17 sessioni con `.acp.json`, 62 richiami)
- Euristica «utile» prima: 43 utili, 17 senza dati nuovi, 2 non letti. Controllo a mano di 12 richiami: i falsi positivi venivano da parole di contorno dei tool (`command`, `decompress`, `blockid`, `message`, `python3`) e da `\n` del JSON (`nprint`, `nconst`).
- Dopo i filtri (lista di parole di contorno, esclusione delle parole scritte dal modello nella chiamata o nel suo ragionamento, `\n` tolti, soglia da 2 a 3 dettagli nuovi): 33 utili, 27 senza dati nuovi, 2 non letti. Cioè 10 su 43 (23%) erano falsi positivi per quel controllo.
- Costo dei richiami contro risparmio, sessioni con ≥5 richiami (6): 4%, 9%, 18%, 4%, 4%, 21% del risparmio. Netto sempre positivo. Costo stimato a 4 car./token; il costo in cache delle compressioni non è incluso.

## Limiti chiusi o misurati (2026-12-02)
Script in `eval/blocks-analisi/`: `synthetic.mjs`, `sample.mjs`, `cache.mjs`, `reread.mjs`.
- **Accuratezza di «utile», fatti piantati** (`synthetic.mjs`, 180 richiami sintetici con verità nota, 9 classi): con soglia 3 dettagli precisione 1,00, richiamo 0,50, accuratezza 0,78. Persi tutti i richiami con 2 dettagli nuovi riusati. Con soglia 2: richiamo 0,75, accuratezza 0,89, precisione 1,00. Con soglia 1: 1,00 su tutto, ma sul reale sale a 52 utili su 65 (troppi). Limite: le classi le ho scritte io, quindi misura la coerenza della regola, non la realtà.
- **Campione cieco su richiami reali** (`sample.mjs`, 28 richiami, verdetto nascosto, etichettati da me; 2 esclusi perché della sessione in corso): con soglia 3 precisione 0,85, richiamo 0,65, accuratezza 0,69 (11 TP, 2 FP, 6 FN, 7 TN). I 6 mancati avevano 1-2 dettagli riusati; 3 su 6 si recuperano con soglia 2 (precisione 0,88, richiamo 0,82, accuratezza 0,81). I 2 FP restano (parole comuni del testo richiamato, o citazione dello stesso testo da un'altra fonte). Limite: un solo etichettatore, io; n=26 è un campione piccolo, intervallo largo.
- **Decisione:** `MIN_NEW` da 3 a 2 in `extensions/blocks.ts`. Sul reale gli utili salgono da 38 a 45 su 65 candidati.
- **Costo in cache** (`cache.mjs`, `foldCosts`, 65 compressioni, 48 ripagate): pareggio mediano 11 turni, p90 81; mediana 37 turni fino alla compressione successiva. Le compressioni piccole (risparmio sotto 5k token) di contesti già grossi non si ripagano: b26 risparmia 1,7k contro 97k riscritti (pareggio dopo ~670 turni). Il consiglio «accorpa» ora si valuta con questi numeri.
- **Riletture** (`reread.mjs`, 826 chiamate, 8 sessioni): solo 2 riletture di un file già nel contesto compresso. La perdita di fatti che costringe a rileggere è rara.

## Conferma umana (da fare)
`etichette.md` ha i 26 richiami del campione senza verdetto né mie etichette: una persona compila `utile: sì|no`, poi `node eval/blocks-analisi/score.mjs eval/blocks-analisi/etichette.md` stampa precisione, richiamo, accordo e kappa dell'euristica e delle mie etichette contro le sue. Chiave in `etichette-chiave.json` (soglia 3 al momento del campione).

### Seconda passata mia, a freddo (`etichette-ia.md`)
Rietichettati i 26 dal foglio senza vedere né il verdetto né le prime etichette (stesso modello, stessa sessione: non è un secondo giudice indipendente).
- Mie due passate tra loro: accordo 0,77, kappa 0,56. Su 26 casi cambio idea su 6. Il giudizio «utile» è quindi instabile anche per me: il campione non fissa una verità.
- Euristica (soglia 3) contro la seconda passata: precisione 0,69, richiamo 0,82, accordo 0,77, kappa 0,54.
- La stima di precisione/richiamo dipende dall'etichettatore (0,85/0,65 con la prima passata, 0,69/0,82 con la seconda). Dato onesto: accordo euristica-etichettatore 0,69-0,77, kappa circa 0,5 («moderato»).
- Resta da fare: etichette di una persona in `etichette.md` (vuoto) e `score.mjs`.

## Limiti ancora aperti (onesti)
- «Utile» resta un'euristica su parole riusate: etichettatore unico, campione di 26.
- Pesi e soglie (60% pressione, 8 blocchi, 1,5k token, resa 1×-8×, minimo 5 richiami) scelti a mano.
- Fatti persi che nessuno ha chiesto: non misurabili da log; serve una prova con fatti piantati su un modello vivo (non fatta).
- La pressione ignora prompt di sistema e ragionamento.
- Nessun andamento nel tempo oltre al tempo dal fold al primo richiamo.

## Terza passata sui 6 casi divergenti (2026-12-02)

Nessuna persona ha etichettato (richiesto due volte, risposta «valuta tu»). Ho riverificato i 6 casi su cui le mie due passate divergevano con un criterio oggettivo: i fatti usati dal modello dopo il richiamo (percorsi, id, nomi) stavano nei riassunti **attivi** al momento della ricerca, o no? File: `etichette-studio.md`.

| Caso | Esito | Prova |
|---|---|---|
| R1 equipmentId | no | endpoint e equipmentId SAP già nel riassunto b3; il modello ha solo riverificato |
| R6 FiltersPopover | no | `guidedFilters.ts`, `__match`, `/tmp/q/run.sh` già nel riassunto b21 |
| R8 impallinatura | sì | `/tmp/q/v-smldashboardview.json` in nessun riassunto; il modello l'ha aperto subito dopo |
| R15 Meridium | sì | `Meridium-TML-API.md` solo in blocchi non più attivi (b4, b6); il modello l'ha letto dopo |
| R43 mongosh prod | no | schema `/tmp/q/*.cjs` + collezione già nel riassunto b1 |
| R51 visibleIf | sì | `c17detail.json`, `act_d_`, `rf13-pulsante` solo in b3/b4, non attivi; usati dopo |

Punteggio su 26 con la terza passata come riferimento (`node score.mjs etichette-studio.md`):
- euristica: precisione 0,85, richiamo 0,79, accordo 0,81, kappa 0,62 (TP 11, FP 2, FN 3, TN 10);
- mie etichette (prima passata): accordo 0,88, kappa 0,76; la seconda passata (`etichette-ia.md`): accordo 0,77, kappa 0,56.

Limiti:
- Resta un solo giudice, il modello stesso: non è la conferma umana, che resta aperta (`etichette.md` vuoto).
- Il criterio «fatto assente dai riassunti attivi» è lo stesso che usa l'euristica: l'accordo risulta più alto per costruzione. Il kappa 0,62 è un limite superiore.
- Il verdetto dell'euristica è cambiato con lo stato dei blocchi: R8 oggi risulta «utile», nella chiave era «no». I verdetti dipendono da quali blocchi sono attivi quando si rilancia.
- `inspect.mjs` abbinava il risultato alla prima chiamata del messaggio: corretto (ora sceglie la chiamata con lo stesso tool e target).
- Stima onesta: accordo 0,77-0,81 con kappa 0,56-0,62 (moderato-buono). Soglia `MIN_NEW` invariata.
