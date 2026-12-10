# Alternative: chat + browser live
Aggiornato: 2026-12-09 · fase 4

Vincolo nuovo (dalla risposta di Federico): pi-desk non è stato mantenuto (ultimo commit 2026-10-12; 29 commit su 474 del repo dal 1° ottobre) e graficamente non piaceva; costo e tempo di mantenimento al minimo, logica centralizzata, sviluppando Pi la schermata deve aggiornarsi da sola. Tecnologia di herdr solo se serve all'app; altrimenti pi-desk come ispirazione (scelta delegata a Pi).

## Nucleo comune (vale per tutte)
Un solo contratto `BrowserLive` nelle estensioni (`extensions/browser/live.ts`): stato `idle|acting|waiting|stopped`, passo corrente, ref+etichetta+riquadro dell'elemento, url/titolo, frame; comando `stop`, `take-over`, `resume`; il tool `browser` onora `_signal`. Gli host (terminale, Electron, nativo) sono guasci che disegnano questi eventi e rimandano i comandi: nessuna logica di Pi dentro l'host. Test di contratto con fixture condivise: se lo schema cambia e un host non si adegua, il test cade.

## A. ~~Guscio Electron sottile (pi-desk)~~ — ESCLUSA da Federico: Electron troppo pesante in RAM e prestazioni
(resta qui per memoria; non entra nel tradeoff)

### Dettaglio originale
- Invarianti: Pi = `pi --mode rpc` (stesse estensioni); l'app non ha logica propria, solo rendering degli eventi RPC e del contratto `BrowserLive`; versione di Electron fissata dalla repo; installata da `install.sh`, aggiornata da `git pull`.
- Seme minimo: ridurre pi-desk (~9.6k righe) a chat + pannello browser; overlay disegnato dall'host sopra la vista; stop/presa di controllo; avvio con `pi desk` o `/desk`.
- Stato: in Pi (sessione e tool); l'host è senza stato salvo preferenze di finestra.
- Evoluzione: nuove funzioni di Pi compaiono come eventi; l'host le ignora finché non le disegna (degrado gentile).
- Prende da: Claude in Chrome (approvazioni, pausa su login), Browserbase Live View (r2), herdr (spazi, "ha bisogno di te", r1).

## B. Colonna nel terminale rifinita (pi-ui)
- Invarianti: nessuna app in più; frame PNG a destra della chat in `pi-ui` (≥150 colonne, terminale con immagini).
- Seme minimo: barra di stato della colonna, stop a un tasto, abort nel tool, avvio automatico, sixel se manca.
- Stato: in Pi; l'host è `pi-ui`. Evoluzione: segue Pi perché è lo stesso processo.
- Limite: fedeltà e latenza del PNG (≤900 px, 2–5 fps stimati, non misurati); Windows Terminal oggi non accettato (solo kitty/iTerm2).

## C. App nuova su herdr-app (Rust + GPUI)
- Invarianti: GPUI + libghostty, terminali persistenti `hc`, mod QuickJS; browser = pannello nativo da scrivere (herdr-app non ha web view, `defaults/AGENTS.md:36-41`).
- Seme minimo: fork, pannello CEF/Chromium nativo o screencast CDP su texture GPUI, chat di Pi, host del contratto `BrowserLive`.
- Stato: in `hc` e in Pi. Evoluzione: da seguire ~7 commit al giorno del fork (un maintainer); Vulkan richiesto su WSLg, non verificato.
- Prende da: herdr (modello spazi/tab, sidebar agenti, `hc`).

## D. Host leggero non-Electron + un solo Chrome (nuova, dopo l'esclusione di A)
- Invarianti: il solo Chromium in memoria è il Chrome pilotato (profilo dedicato, CDP); l'host (chat + vista) è nativo e leggero e non ne porta un secondo. Frame via `Page.startScreencast` (JPEG/WebP) disegnati dall'host; overlay disegnato dall'host sopra il frame; input rimandato via CDP.
- Seme minimo: host in Rust/GPUI (tecnologia di herdr) oppure nel terminale (B), stesso contratto `BrowserLive`.
- Differenza da C: non si forka herdr-app; si usa GPUI/libghostty come librerie solo se serve (Vulkan su WSLg non verificato).
