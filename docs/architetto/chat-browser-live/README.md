# Schermata chat + browser live per Pi
Aggiornato: 2026-12-09 · decisione presa da Pi su delega di Federico

## In dieci righe
- Bisogno: vedere in tempo reale cosa fa Pi sul browser, fermarlo e prendere il controllo, con login propri, a costo fisso zero e manutenzione minima.
- herdr-app (Rust/GPUI) non ha web view: browser da scrivere da zero, un maintainer, ~7 commit al giorno da seguire (`r1-herdr.md`). Candidata C esclusa.
- Electron (pi-desk): PSS misurata con una pagina: 325 MB (9 processi); Chrome headless: 411 MB (17 processi). Qualunque browser reale costa 330-410 MB: l'argomento RAM non separa le opzioni; il costo di Electron è la seconda app da mantenere (pi-desk ferma da 2026-10-12, ~9.6k righe) e il guscio sempre residente.
- Il difetto vero è nel nucleo, non nell'host: manca lo stato "Pi agisce/fermo", lo stop non interrompe il tool (`browser.ts:152` ignora `_signal`), nessun comando per i login, niente iframe/tab (`r3-stato-locale.md` §2).
- Terminale di Federico: kitty/Ghostty: la colonna in `pi-ui` funziona già.

## Decisione
Nucleo `BrowserLive` nelle estensioni (stato, elemento evidenziato, stop/presa di controllo, `_signal` onorato, un comando per aprire con profilo dedicato) e come host primario la colonna nel terminale (B): stesso processo di Pi, niente app in più, costo fisso zero, si aggiorna con `git pull`. Un host Electron o nativo resta possibile in seguito sullo stesso contratto, solo se il falsificatore sotto cade. Non si forka herdr-app.

Falsificatore: su kitty/Ghostty, in 5 compiti reali su SPA, la colonna ha meno di 8 fps o il testo della pagina non è leggibile, o più di 1 compito su 5 fallisce per mancata visibilità; misurato nella prima settimana d'uso. Se cade, si riapre l'host Electron/nativo sul nucleo già costruito (lavoro non perso).

Cosa si cede: fedeltà e interattività di una finestra vera (PNG ≤900 px, niente selezione testo/IME); Windows Terminal resta senza colonna finché `pi-tui` non ha sixel.

## Spesa
subagenti: 3 · fonti lette: 23 URL (r2) + repo herdr via gh api · repo studiati: 3 (herdr-app, herdr, herdr-core) · profilo: profondo (tradeoff diretto senza critici, su richiesta)

## Ignoto
Vedi `90-ignoto.md` (#12-14 dallo scouting): #3 (overlay di Claude in Chrome), #5 (login con Chrome ≥136) e #11 (fps/nitidezza) restano da verificare in implementazione; #1, #9 risolti.

## Scouting kb, qbrow, Nyala
Profili in `20-repo/`, confronto in `20-confronto.md`. Nessuno dei tre ha stato agente/take-over né stop in corso d'azione: la decisione (colonna + nucleo `BrowserLive`) non cambia. Da copiare: tabella comandi con `Effect` e id istanza (kb), coda latest-wins e livello testo (Nyala), modalità lettura (qbrow). Non eseguito nulla: fps dichiarati dall'autore di Nyala, non riprodotti.
