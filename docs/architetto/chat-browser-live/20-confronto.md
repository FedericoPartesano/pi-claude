# Confronto kb, qbrow, Nyala (2026-12-09)

Assunzioni: il problema è "browser vero nel terminale, accanto a un agente di codice"; licenze accettabili: permissive; stack Pi: TypeScript.

| | kb (KittyBrowser) | qbrow | Nyala |
|---|---|---|---|
| Linguaggio / licenza | Rust, MIT | Rust, MIT | Go, Blue Oak 1.0.0 |
| Salute | 63 stelle, push 2026-12-08, 42 commit autore | 1 stella, fermo dal 2026-10-16 | 9 stelle, push 2026-12-08, 486 commit autore |
| Come arriva il frame | `Page.startScreencast`, PNG, thread unico, scarta i vecchi | `Page.startScreencast`, JPEG/PNG | `Page.startScreencast`, pool di decode, latest-wins |
| Terminali | kitty graphics (layer), sixel, ASCII | kitty, sixel, 2 pixel/cella | Kitty (shm o PNG), iTerm2, Sixel, Block |
| Testo nitido | no (immagine) | modalità lettura (testo del terminale) | sì, livello DOM sopra il bitmap |
| Superficie per agenti | `kb ctl` + MCP via socket, `Effect` read/undoable/destructive, `--read-only`, id d'istanza | nessuna | nessuna |
| Login | profilo proprio persistente | profilo proprio persistente | profili persistenti per famiglia browser, `--private` |
| Dolori noti | WezTerm (#37), open questions su fps e flicker non misurate | nessun segnale esterno, abbandono | sixel debole, un solo mantenitore |
| Misure | `kb bench` non eseguito | nessuna | fps pubblicati dall'autore: Ghostty 1.3.1 Kitty 100,1 / 99,2 / 79,3 fps a 1280x720 / 1920x1200 / 2560x1440 |

## Cosa copiare (in ordine di valore per Pi)
1. kb: tabella comandi unica con `Effect`; id istanza; chiusura dell'istanza dimenticata; MCP spento finché non si abilita.
2. Nyala: coda latest-wins con gate di sequenza; strumento di misura `In/Out`; interfaccia `Engine` posseduta dal consumatore.
3. Nyala e qbrow: testo reso in caratteri sopra o al posto del bitmap (soluzione al testo illeggibile a 900 px).
4. qbrow: download non richiesti trattenuti, profilo temporaneo dichiarato.

## Impatto sulla decisione
- Il falsificatore (meno di 8 fps o testo illeggibile) ha ora un termine di confronto: Nyala dichiara ~100 fps a 1280x720 su kitty e Ghostty, ma con hardware, carico e versioni diversi dai nostri e senza che io li abbia riprodotti. Non basta a chiudere l'ignoto #9.
- Il testo nitido è il punto debole delle immagini PNG a ≤900 px: Nyala e qbrow lo risolvono in modo diverso. Va aggiunto come outcome (modalità lettura o livello testo) nell'intent della vista, non nel nucleo.
- Nessuno dei tre ha stato "agente agisce / fermo / take-over" né stop in corso d'azione: quel pezzo resta di Pi (`extensions/browser/live.ts`). La scelta "colonna nel terminale più nucleo BrowserLive" non cade: la conferma che il modello "Chrome via CDP + frame come immagine" è quello che usano tutti e tre.

## Query eseguite
`gh search repos` per "kb terminal browser", "qbrow", "Nyala browser"; `search_context` su sessioni precedenti (trovati i tre nomi); `gh api` per repo, albero, contributori, issue, PR, release; lettura di README, `docs/ARCHITECTURE.md`, `CHANGELOG.md`, wiki Benchmarks.

## Canali muti
- `gh search repos "kb terminal browser"` non ha restituito nulla utile (il nome `kb` è ambiguo): il repo l'ho trovato via ricerca web.
- Nessun'issue o PR rifiutata su qbrow e Nyala: non ci sono dolori pubblici.

## Segnalazioni per l'ignoto (`90-ignoto.md`)
- fps e nitidezza reali nel tuo Ghostty/kitty: non eseguiti (`kb doctor`/`kb bench`, `NYALA_FPS_TIMING=1`).
- Se il testo nitido sia raggiungibile con la sola colonna kitty di Pi, o richieda il livello testo di Nyala.
- Come i tre gestiscono login con Chrome 136+: tutti e tre usano un profilo proprio, quindi il vincolo non li tocca; da verificare in esecuzione.
