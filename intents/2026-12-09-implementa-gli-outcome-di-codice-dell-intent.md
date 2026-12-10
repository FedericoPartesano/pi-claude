---
status: in-progress
created: 2026-12-09
source: user
---

# Implementa gli outcome di codice di browser-live-nucleo

## Problema
Il tool `browser` ignora `_signal` e l'utente non vede se Pi agisce o è fermo. Vedi `intents/2026-12-09-browser-live-nucleo.md` e `docs/architetto/chat-browser-live/`.

## Outcome atteso
- [x] `intents/2026-12-09-browser-live-nucleo.md` ha `status: in-progress` — prova: intents/2026-12-09-browser-live-nucleo.md riga 2 `status: in-progress`
- [x] `extensions/browser/live.ts`: stati `idle|acting|waiting|stopped`, comandi `stop`, `take-over`, `resume`, pubblicato sul simbolo globale — test verdi — prova: `node --test extensions/browser-live.test.ts` 10/10 verdi (stati, stop/takeOver/resume, simbolo globale)
- [x] Il tool `browser` onora `_signal` (stop interrompe attese e azioni in corso) — test — prova: test con Chrome vero in browser-live.test.ts: `_signal`, stop e take-over interrompono un passo in corso e Pi riprende dopo resume
- [x] Durante `take-over` le azioni di Pi sono rifiutate o attendono, fino a `resume` — test — prova: browser-live.test.ts: 'the tool refuses to act while the user has the page or after a stop' + take-over con Chrome vero
- [x] La colonna mostra lo stato e un tasto fa `stop` — prova: `node --test prototype/rpc-chat/browser-column.test.mjs` 1/1 (chat rpc in pty), `extensions/browser-rpc-column.test.ts` 6/6, `pi-ui/test/browser-column.test.ts` 4/4
- [x] Le attese dopo un clic sono a condizione, non fisse (1200/300 ms) — test — prova: browser-live.test.ts: 'waits after an action are on a condition' e 'a click that navigates to a slow page waits for it'; `grep 1200` in session.ts senza risultati
- [x] `node scripts/t.mjs browser` passa, senza test indeboliti o saltati — prova: `node scripts/t.mjs browser` → tests 18, pass 18, fail 0 (browser.test.ts importa browser-live.test.ts e browser-column.test.ts); nessun test modificato o saltato
- [x] A/B del costo fisso senza browser riportato in `eval/browser-live/REPORT.md` — prova: `node eval/guards/tokens.mjs /tmp/pic-A $PWD 2`: prima richiesta 12040 vs 12040, totale 24172 vs 24172; report in eval/browser-live/REPORT.md
- [ ] Misura fps su Ghostty/kitty (manuale: chiedere all'utente)
- [ ] Prova manuale dell'utente nel TUI reale (chiedere all'utente)

## Utenti e sistemi impattati
Utente di Pi con colonna browser; `extensions/browser*`, `pi-ui/src/browser-column.ts`, `pi-ui/index.ts`.

## Vincoli
Costo fisso zero senza browser; niente lavoro per frame; login, iframe, sixel fuori; niente commit; non indebolire test.

## Domande aperte
Fps su Ghostty/kitty e prova manuale: solo l'utente.

## Verifica
```bash
node scripts/t.mjs browser
node eval/guards/tokens.mjs
```
