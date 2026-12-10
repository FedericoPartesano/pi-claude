# qbrow — quvyta/browser

Profilo scouting del 2026-12-09, commit `94253fcfd3b88b6a21064b9e4ab7611a08c2dbb8` (main, 2026-10-16).

## Identità
- Rust (edition 2024, rust-version 1.95), MIT, creato 2026-09-24, ultimo push 2026-10-16 (circa 7 settimane fermo), 1 stella, 0 issue, un solo contributore (hakangoksu, 5 commit). ~14,9k righe in `src/` (di cui molte di test).
- Pacchetto `quvyta-browser` 0.3.0, binario `qbrow`. Dipende da `quvyta-framework` 0.1.34 (framework TUI proprio, non pubblico quanto il resto).
- Copiabile: sì (MIT), ma lo sviluppo sembra fermo.

## Architettura
- Chromium non modificato, headless, `--remote-debugging-pipe` e `--user-data-dir=<profilo>`: `src/engine/process.rs:104,113`. Barra indirizzi, tab, segnalibri, cronologia e download sono del terminale, non di Chromium.
- Frame da `Page.startScreencast`: `src/engine/tabs.rs:323`. Input con `Input.dispatchMouseEvent`: `src/engine/mod.rs:417`.
- Dove il terminale parla kitty graphics o sixel: pixel veri; altrove (anche via SSH e dentro tmux) ogni cella mostra due pixel. Modalità lettura (F9): il testo della pagina in caratteri del terminale (README, "Pictures").
- Profilo in `~/.local/state/quvyta/browser/profile`, separato da quello dell'utente; un secondo qbrow concorrente usa un profilo temporaneo e lo dice nella barra (README, "Profile").
- Hardening: i download avviati da soli non arrivano nella cartella Download finché l'utente non li tiene; nomi file ripuliti dai caratteri invisibili (CHANGELOG 0.3.0, "Security"). La crate vieta `unsafe`.

## Salute
- Test ampi (`src/app/tests/*`, `src/engine/tests/*`, `tests/wheel_in_a_terminal.rs`), ma un solo autore e nessuna attività da ottobre.

## Dolori
- Nessuna issue pubblica (0): nessun segnale dall'esterno. Il rischio è l'abbandono e la dipendenza da `quvyta-framework`.
- Nessuna superficie per agenti: nessun MCP, socket o CLI di controllo (grep di `agent`, `mcp`, `control` nel README senza risultati). È un browser per umani.

## Cosa copiare per Pi
1. Modalità lettura: il testo della pagina reso in caratteri nitidi invece che nel bitmap (risolve il punto debole delle immagini a 900 px).
2. Download non richiesti trattenuti finché l'utente non conferma; nomi file normalizzati.
3. Segnalazione esplicita quando il profilo è temporaneo perché un'altra istanza tiene quello fisso.

## Non copiare
- Tutta la UI (tab, segnalibri, cronologia): Pi la vuole minima.
- Il framework proprio.

## Source Register
| Fonte | Tipo | Verificato |
|---|---|---|
| `src/engine/process.rs:104,113`, `tabs.rs:323`, `mod.rs:417` | codice al commit sopra | sì |
| README, CHANGELOG 0.3.0 | doc | sì |
| frame rate, latenza, modalità lettura in uso | — | `unknown`: non eseguito; controllo: `cargo install quvyta-browser` e prova su Ghostty |
