# Ignoto: chat-browser-live
Aggiornato: 2026-12-09 · dopo profilo kb, qbrow, Nyala

| # | Ignoto | Origine | Stato |
|---|---|---|---|
| 1 | Stack herdr-app | intervista | risolto: Rust + GPUI + libghostty, mod QuickJS, niente web view (r1-herdr.md) |
| 2 | herdr-app parte su WSLg? (richiede Vulkan) | ricerca | aperto |
| 3 | Perché pi-desk non è usato oggi | intervista | aperto: domanda all'utente |
| 4 | Overlay/stop di Claude in Chrome, Atlas, Comet | ricerca | aperto (non verificato, r2) |
| 5 | Login propri: Chrome ≥136 blocca CDP sul profilo di default; Google rifiuta login in browser embedded | ricerca | differito: profilo dedicato o estensione; da provare |
| 6 | Latenza/CPU/fps di screencast vs WebContentsView vs colonna terminale | ricerca | aperto: da misurare |
| 7 | Stato "Pi agisce/fermo" e stop non c'è; il tool ignora `_signal` (browser.ts:152) | audit | da verificare in implementazione (comune a tutte le candidate) |
| 8 | pi-tui supporta sixel (Windows Terminal)? | audit | aperto |
| 9 | RAM reale di Electron vs Chrome pilotato | audit | risolto: PSS, 1 pagina example.com: Electron 325 MB (9 processi), Chrome headless 411 MB (17 processi). Qualunque browser reale costa ~330-410 MB |
| 10 | GPUI/Vulkan su WSLg | ricerca | differito: /dev/dxg presente, vulkaninfo parte (istanza 1.4.341); non provato un device; C non scelta |
| 11 | fps, nitidezza e CPU della colonna su kitty/Ghostty | audit | da verificare in implementazione: misura in `prototype/rpc-chat/perf.test.mjs`, soglie nel falsificatore |
| 12 | Termine di confronto fps: Nyala dichiara ~100 fps a 1280x720 su Ghostty 1.3.1 (Kitty), 79 a 2560x1440; hardware e carico diversi dai nostri | scouting | non riprodotto: `NYALA_FPS_TIMING=1`, `kb bench` |
| 13 | Testo nitido: PNG ≤900 px può bastare, o serve livello testo (Nyala, DOM) o modalità lettura (qbrow)? | scouting | aperto: outcome da aggiungere all'intent della vista, non al nucleo |
| 14 | Login con profilo proprio persistente (kb, qbrow, Nyala): il vincolo Chrome 136 non li tocca | scouting | da verificare in esecuzione |
