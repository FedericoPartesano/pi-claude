# kb — graiz/KittyBrowser

Profilo scouting del 2026-12-09, commit `0332d5423fd5e5f13de39b7e5ea1bc3bec120d66` (main).

## Identità
- Rust, MIT, creato 2026-11-13, ultimo push 2026-12-08. 63 stelle, 2 issue aperte (#37, #19), contributori: graiz 42 commit, dependabot 4, altri 2 occasionali. ~25k righe in `src/`.
- Scopo dichiarato: "browser vero in un riquadro del terminale", pensato per stare accanto a un agente di codice (README, riga "you and your coding agent").
- Copiabile: sì (MIT). Dipendenze: Chrome di sistema; niente runtime async.

## Architettura (letta, non eseguita)
- Chrome headless con `--remote-debugging-pipe` e `--user-data-dir=<profilo proprio>`: `src/engine/chrome.rs:574-575`. Il profilo è separato da quello dell'utente, i login restano tra una sessione e l'altra.
- Frame da `Page.startScreencast` come PNG base64: `src/engine/chrome.rs:835`, ricevuti in `:855`, ack con `Page.screencastFrameAck` `:879`.
- Tre thread (input terminale, messaggi Chrome, main che possiede tutto lo stato e scrive su terminale e Chrome) su un solo canale; disegna solo se qualcosa è cambiato; se arrivano più frame disegna solo l'ultimo (`docs/ARCHITECTURE.md`, "Data flow"). Scrivere un frame blocca finché il terminale non l'ha preso: così un terminale lento non resta indietro.
- Grafica: kitty graphics con layer; sixel dove manca (WezTerm, #37); ASCII come fallback (`src/term/graphics.rs`, `sixel.rs`, `layers.rs` 1460 righe).
- Agente e umano nella stessa sessione: `kb ctl` e `kb mcp serve` parlano via socket unix (modo 0600, `~/.kittybrowser/kb.sock`, `kb-2.sock`…) con un thread di controllo che passa i comandi al ciclo principale. Una sola tabella di comandi (`src/commands.rs`, es. `click` a `:288`, `screenshot` a `:148`) genera parser CLI, help e lista tool MCP. Ogni comando ha un `Effect` (legge / reversibile / distruttivo) che diventa `readOnlyHint` e `destructiveHint`. `kb mcp serve --read-only` espone solo i tool che leggono. L'MCP resta spento finché non esiste `~/.kittybrowser/mcp-enabled` (`kb mcp on`).
- Id univoco per istanza (`3-a7f2`): un agente con un id vecchio riceve errore invece di pilotare un altro kb.
- Istanza headless dimenticata: si chiude dopo 10 minuti senza comandi (`KB_HEADLESS_IDLE`, `src/headless.rs:30-33`).
- `term::lend` (`src/term/mod.rs:79`) presta il terminale a `$EDITOR` mentre il ciclo principale continua a rispondere a Chrome e agli agenti.

## Salute
- Giovane (4 settimane) ma molto attivo: PR #32-#46 chiuse e unite in pochi giorni, release 0.4.0. Un solo autore reale: bus factor 1.
- Test in `tests/`, CI con build Mac da Linux (PR #45).

## Dolori (issue, PR, open questions)
- #37: su WezTerm i layer kitty non vanno; usa sixel finché WezTerm non gestisce immagini sovrapposte.
- #19: aprire un link in un nuovo riquadro o tab: RFC con "propensione a non farlo".
- `docs/ARCHITECTURE.md`, "Open questions": quali trasmissioni grafiche veloci accettano kitty, Ghostty e WezTerm è misurato solo su Rex; se le immagini sostituite per id sfarfallano in qualche terminale è non misurato; se kitty tiene le immagini dopo l'ultimo placement cancellato (necessario per i layer, via ssh) non è verificato; "super fast" non ha ancora numeri (proposto: <300 ms al primo paint a caldo, <30 ms da tasto di scroll a nuovo frame).
- PR #41 ha tolto JPEG: tutto PNG, quindi il costo di decode/trasmissione cresce con la risoluzione.

## Cosa copiare per Pi
1. Tabella unica dei comandi con `Effect` → hint di sicurezza MCP e CLI dalla stessa fonte (rimuove la deriva tra i due).
2. Id d'istanza che rifiuta comandi stantii.
3. Thread unico che possiede lo stato; i frame vecchi si scartano.
4. Chiusura automatica dell'istanza dimenticata.
5. Profilo proprio con login persistenti: risolve il vincolo Chrome 136 (porta di debug ignorata sul profilo predefinito).

## Non copiare
- Il codice Rust (Pi è TypeScript); si copiano le invarianti.
- Nessun concetto di "Pi agisce / fermo / take-over": l'umano e l'agente condividono la pagina ma non c'è uno stato esplicito né un stop in corso d'azione. È il pezzo che Pi ha già in `extensions/browser/live.ts`.

## Source Register
| Fonte | Tipo | Verificato |
|---|---|---|
| `src/engine/chrome.rs:574,835,855` | codice al commit sopra | sì, letto |
| `docs/ARCHITECTURE.md` (810 righe) | doc del repo | sì, letto per intero a campione |
| `src/commands.rs`, `src/headless.rs`, `src/term/mod.rs` | codice | sì |
| issue #37, #19, PR #32-#46 | `gh api` | sì |
| frame rate / latenza | — | `unknown`: non eseguito; controllo: `kb doctor` e `kb bench` su Ghostty |
