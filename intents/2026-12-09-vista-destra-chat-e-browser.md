---
status: draft
created: 2026-12-09
source: user
---

# Vista destra accanto alla chat: browser vero, immagini, Markdown, PDF

## Problema
La colonna browser nel terminale è un'immagine a scatti (PNG ≤900 px): niente selezione, IME, drag, hover, video. L'utente vuole una vista a destra come l'app Claude con Claude Code: chat a sinistra, a destra un browser con controllo totale, più immagini, file Markdown, PDF e altro. Electron è scartato (RAM e manutenzione di una seconda app).

## Decisioni
- A sinistra il terminale vero con `pi-full` (chat nuova) in xterm.js via pty, non una seconda chat: un solo frontend da mantenere.
- Un server HTTP/WebSocket dentro il processo di Pi, solo su `127.0.0.1`, con token; parte solo quando si apre la vista (costo fisso zero).
- La vista è una finestra Chrome in modalità app (`--app=http://127.0.0.1:porta`), non una nuova app da mantenere.
- Il browser pilotato è un Chrome con `--user-data-dir` dedicato (da Chrome 136 la porta di debug è ignorata sul profilo predefinito) e CDP; stato, stop e `_signal` vengono dal nucleo `BrowserLive` (`extensions/browser/live.ts`).
- Immagini, Markdown e PDF sono resi dalla pagina, non convertiti in pixel.
- Non si forka Chromium né herdr-app.

## Outcome atteso
- [ ] Tradeoff breve tra: server nel processo di Pi + Chrome app, viewer nel terminale, Tauri/Electron; con falsificatore.
- [ ] Profilo di Vessel e Tandem Browser (`repo-scouting`): motore, quanto controllo danno, dolori dalle issue.
- [ ] Il server parte solo all'apertura della vista, ascolta solo su 127.0.0.1 con token, e non lascia processi né porte a vista chiusa (test).
- [ ] A sinistra `pi-full` gira in un terminale nella pagina (xterm.js + pty) con tasti, incolla e ridimensionamento funzionanti (prova in pty).
- [ ] La vista mostra il browser pilotato, con stato AGISCE/FERMO/PRESA di `BrowserLive` e tasto stop; clic e tasti dell'utente arrivano alla pagina.
- [ ] La colonna mostra immagini, Markdown e PDF aperti da Pi.
- [ ] Misura in `eval/` di RAM, latenza dei frame e costo fisso senza vista (A/B), anche se negativa.
- [ ] Prova manuale dell'utente da WSL2: la finestra si apre e si usa.

## Fuori perimetro
Login con riuso dei profili Chrome, iframe cross-origin e tab multiple, sixel, Windows nativo.

## Domande aperte
- Pty: `node-pty` (modulo nativo) o helper Python su WSL2? Tasti e incolla di immagini nel terminale in pagina da provare.
- Canale Pi → vista destra (stato, apri file, stop): da disegnare.
- Chrome da WSL2 apre la finestra app e raggiunge `127.0.0.1` di WSL? Da provare.
- Il frame del browser pilotato passa per CDP screencast o la vista riusa direttamente la finestra di Chrome pilotato?

## Vincoli
Token primi; niente lavoro per frame né timer inutili; nessun commit senza richiesta.
