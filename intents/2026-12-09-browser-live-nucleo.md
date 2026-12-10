---
status: in-progress
created: 2026-12-09
source: user
---

# Nucleo BrowserLive: stato, stop e `_signal` del browser di Pi

## Problema
Pi pilota un Chrome (`extensions/browser.ts`, `extensions/browser/*`) ma l'utente non vede se Pi sta agendo o è fermo, non può fermarlo: il tool ignora `_signal` (`browser.ts:152`), quindi uno stop non interrompe un'azione in corso. Modo di fallimento da evitare: Pi sbaglia o si blocca sulla pagina e l'utente non se ne accorge. Decisione e ricerca: `docs/architetto/chat-browser-live/` (README, 00-brief, 30-alternative, 90-ignoto).

## Decisioni
- Un solo contratto `BrowserLive` in `extensions/browser/live.ts`, senza logica negli host: gli host (colonna `pi-ui`, in futuro altri) disegnano gli eventi e rimandano i comandi.
- La UI classica con `pi-ui` è dismessa (`pi-ui/src/browser-column.ts` solo riferimento). La vista a destra (browser vero, immagini, Markdown, PDF) è l'intent `2026-12-09-vista-destra-chat-e-browser.md`. In questo intent la chat nuova (rpc) mostra solo stato e stop. Niente Electron né fork di herdr-app.
- Costo fisso zero: nessun codice né token in più finché il tool `browser` non è attivo.
- Solo Linux/WSL2 per ora.

## Outcome atteso
- [x] `extensions/browser/live.ts`: stato `idle|acting|waiting|stopped`, passo corrente (azione, ref, etichetta, riquadro), url/titolo; comandi `stop`, `take-over`, `resume`; pubblicato sul simbolo globale già usato dalla colonna — prova: browser-live.test.ts 10/10 verdi
- [x] Il tool `browser` onora `_signal` (`browser.ts:152`): uno stop interrompe attese e azioni in corso e risponde "fermato dall'utente" — prova: browser-live.test.ts con Chrome vero: `_signal`, stop e take-over a metà passo
- [x] Durante `take-over` le azioni di Pi aspettano o sono rifiutate con un messaggio breve, finché `resume` — prova: browser-live.test.ts: rifiuto con messaggio breve finché resume
- [x] La colonna nella chat nuova (rpc) mostra lo stato (AGISCE / FERMO / PRESA DI CONTROLLO) e il passo corrente; un tasto fa `stop`; clic e tasti vanno alla pagina; l'estensione e la chat si parlano per eventi (`frame`, `stato`, `titolo` / `click`, `stop`, `resume`) — prova: `node --test prototype/rpc-chat/browser-column.test.mjs` 1/1 (pty: riga 'Pi agisce: click #3', immagine kitty i=9001, alt+x invia `/browser-live stop`); `node --test extensions/browser-rpc-column.test.ts` 6/6 (eventi di stato, frame su file, input solo con handler)
- [x] Costo fisso invariato senza browser: prima richiesta identica e avvio non più lento — prova: A/B tokens.mjs: 12040/12040 prima richiesta, 24172/24172 totale (eval/browser-live/REPORT.md)
- [x] Le attese fisse dopo un clic (1200 ms e 300 ms) diventano attese su condizione o tetto breve, così lo stop è reattivo — prova: `extensions/browser-live.test.ts` con Chrome vero (pagina che cambia attesa, pagina ferma no, clic verso pagina lenta aspetta); `node scripts/t.mjs browser` 18/18; `eval/browser-live/REPORT.md` §2. I 5 compiti reali stanno nell'outcome della misura (falsificatore)
- [ ] Misura in `eval/browser-live/REPORT.md`: fps, nitidezza del testo e CPU della colonna su Ghostty/kitty, contro il falsificatore (≥8 fps, testo leggibile, ≤1 compito su 5 fallito per mancata visibilità)
- [ ] Prova manuale dell'utente nel TUI reale con un compito su una SPA.

## Fuori perimetro (intent separati)
- Comando unico per aprire con profilo dedicato e riuso dei login (ignoto #5, Chrome ≥136).
- Iframe cross-origin e tab multiple.
- Sixel in `pi-tui` per Windows Terminal.
- Host Electron o nativo (solo se il falsificatore cade).

## Vincoli
- Token al primo posto; niente lavoro per frame né timer inutili.
- Nessun commit o push senza richiesta esplicita.
- Test mirati con `node scripts/t.mjs`; suite completa a fine lotto.
