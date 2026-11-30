---
status: done
created: 2026-11-30
source: user
---

# Goal riscritto da opus prima di partire

## Problema
Un goal scritto male («procedi in autonomia», «indaga sul login») costa giri e token: il modello indovina cosa si vuole e quando ha finito. Sui 19 goal reali delle sessioni, 17 avevano voto 1/5 e 2 voto 2/5 (`eval/prompt-score/REPORT.md`).

## Decisioni (2026-11-30)
- Prima versione: voto locale a 0 token (regex) su prompt e goal. Provata nel TUI e misurata (`eval/prompt-score/REPORT.md`), poi tolta su richiesta: l'utente preferisce un modello più intelligente con il contesto completo, che scriva un goal mirato invece di dare un voto.
- Solo per `/goal`, per ora. I prompt normali non vengono più controllati.
- Modello: opus (`PI_GOAL_REWRITE_MODEL` per cambiarlo), chiamata separata `claude -p` senza tool, con la conversazione intera della sessione (tagliata in coda a ~120k caratteri) e il `CLAUDE.md` del progetto.
- Il goal riscritto torna nell'editor come `/goal [--check '…'] …`: l'utente lo rilegge, lo modifica se vuole e lo invia. Quell'invio parte senza una seconda revisione. `/goal --now …` salta la revisione. Senza TUI (print/json/rpc) non c'è revisione.
- Non riscritti: `/goal @intents/...` (l'intent è già strutturato) e `/goal --metric` (il numero è la misura del fatto).
- Se opus fallisce, il goal parte com'è, con un avviso.

## Outcome atteso
- [x] `extensions/prompt-score.ts`, il suo test e la voce in `package.json` rimossi; nessun riferimento rimasto in `extensions/goal.ts`. — prova: `grep -rn "prompt-score\|scoreGoal" extensions package.json` vuoto
- [ ] Modulo `extensions/goal-rewrite.ts` con prompt per opus, lettura della risposta e costruzione del comando, coperto da `extensions/goal-rewrite.test.ts`. — prova: `node --test extensions/goal-rewrite.test.ts extensions/goal.test.ts extensions/btw.test.ts` 29/29 verdi
- [x] `/goal <testo>` in TUI: opus riscrive, il goal mirato appare nell'editor, l'invio successivo parte; `--now` e i casi esclusi partono subito. — prova: TUI reale, goal riscritto nell'editor, invio → «▶ Goal avviato»; `/goal --now …` parte subito (eval/prompt-score/REPORT.md)
- [x] Prova nel TUI reale dopo `./install.sh`, con tempo di attesa e token della chiamata a opus riportati in `eval/prompt-score/REPORT.md`. — prova: sezione 2026-11-30 del report (5,4–5,8 s, ~2,9k input + ~400 output)

## Vincoli
- 0 token aggiunti al prompt di sistema e ai messaggi della sessione: la chiamata a opus è a parte e non entra nella conversazione.
- La chiamata parte solo con `/goal` a testo libero in TUI.

## Verifica
- `node --test extensions/goal-rewrite.test.ts`
- `node --test extensions/goal.test.ts`

## Estensione (2026-11-30): prompt normali con un tasto
- [x] `alt+i` (`PI_REWRITE_KEY`) riscrive con opus il testo nell'editor; un `/goal` torna con `--now`; altri comandi e testo vuoto restano com'erano; se il testo cambia durante l'attesa non viene sovrascritto. — prova: `node --test extensions/goal-rewrite.test.ts` 14/14
- [x] Prova nel TUI reale con tempi e token. — prova: eval/prompt-score/REPORT.md, sezione «riscrittura dei prompt normali con alt+i» (4,5–5,8 s, ~2,7k input + 217–366 output; ctrl+- annulla)

## Comandi e flag solo in inglese (2026-11-30)
Su richiesta dell'utente comandi, sottocomandi e flag sono sempre in inglese; i testi mostrati restano in italiano.
- [x] `--subito` → `--now`; `/blocchi` → `/blocks`; `/vault regole` → `rules`; `/auto pausa|riprendi|nota` → `pause|continue|note` (anche nel tool `auto` e nella chat RPC); tolti gli alias `/browser chiudi|vista|vai|installa` e `/goal stato|riprendi`. Il diario di `/auto` conserva i valori salvati (`pausa`, `nota`) per leggere le corse vecchie. — prova: `node --test` su blocchi, vault, goal, goal-rewrite, auto*, browser* 133/133
