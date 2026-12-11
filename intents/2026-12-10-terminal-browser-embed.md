---
status: in-progress
created: 2026-12-10
source: user
---

# terminal-browser integrato nella chat di Pi (modalità embed)

## Problema
La colonna browser attuale è un PNG ≤900 px a scatti. L'utente vuole la grafica curata di terminal-browser (zenbu-labs, MIT, PixelGUI) dentro la chat di Pi, colonna destra, non in una finestra a parte.

## Outcome atteso
- [x] Prova di fattibilità su noctty: l'host di riferimento (`/tmp/tbprobe/src/host.ts`) mostra la pagina, nitida e fluida (prova dell'utente). — prova: l'utente ha provato `/tb` in noctty nella chat nuova: «funziona bello» (nitidezza e fluidità non misurate).
- [x] `prototype/rpc-chat/chat.mjs` fa da host embed (`/tb [url]`, `/tb close`, modulo `tb-embed.mjs`) — prova: `node --test prototype/rpc-chat/tb-embed.test.mjs` 4/4; smoke col binario vero: primo frame 916 ms, 32 frame in 12 s, titolo Example Domain.
- [ ] La pagina compare nella colonna destra (segnaposto unicode kitty) senza lavoro per frame quando è ferma — test in pty + misura CPU.
- [x] Pi guida il browser di `/tb` (snapshot, click) e `live.ts` resta sopra con stato, stop e take-over — prova: via CDP (già integrato), non via CLI `action`, che richiede `--browser <chiave>`; `parseBrowsers` ora sceglie PI_BROWSER_KEY o il più nuovo invece del primo (test in `extensions/browser-terminal.test.ts`, 6/6); `node eval/browser-live/tb-drive.mjs`: snapshot dell'embed, clic su link, navigazione a iana.org.
- [x] Senza il binario `terminal-browser` la chat funziona come oggi e `/tb` dice cosa manca — prova: test «missing binary reports exit -1».
- [x] Costo fisso zero finché non si apre il browser (A/B token e memoria in `eval/`). — prova: A/B `eval/guards/tokens.mjs` 4004e9a vs working tree: 12204/24500 token identici, eval/browser-live/REPORT.md §4.
- [x] RAM misurata con la pagina aperta e riportata in `eval/browser-live/REPORT.md`, anche se alta. — prova: `eval/browser-live/tb-resources.mjs`: 9 processi, RSS 967-983 MB, PSS 767 MB (HN), eval/browser-live/REPORT.md §4.
- [ ] Decisione sul CDP nostro: tenuto come ripiego o tolto, con motivo.

- [x] L'agente apre `/tb` da solo: se nessun terminal-browser è aperto, il tool `browser` chiede alla chat (status `browser-open`) di aprirlo nella colonna e si aggancia — prova: `node --test extensions/browser*.test.ts prototype/rpc-chat/browser-column.test.mjs prototype/rpc-chat/tb-embed.test.mjs` 56/56 (startChrome con binario finto, chat che avvia `terminal-browser open`); prova reale nel tuo `pi-full` ancora da fare.

## Utenti e sistemi impattati
Chat nuova (`prototype/rpc-chat/`), `extensions/browser/`, `extensions/browser/live.ts`.

## Vincoli
- Il binario si installa con uno script remoto: l'utente decide, Pi non lo lancia da solo.
- Dipendenza esterna da zenbu-labs (179 issue aperte, v0.19.0): serve versione fissata.
- Niente lavoro per frame, costo fisso zero, mantra token e leggerezza.
- Login, iframe e sixel restano fuori.

## Domande aperte
- noctty disegna i segnaposto unicode in modalità embed?
- Quanta RAM prende il Chromium dentro, rispetto ai 330-410 MB misurati?
- Il protocollo embed è stabile tra versioni?

## Verifica
```bash
node scripts/t.mjs browser
python3 -I prototype/rpc-chat/pty.py --cols 120 -- --help
```
