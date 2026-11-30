# Valutazione del prompt e del goal (`extensions/prompt-score.ts`)

Data: 2026-11-30. Script: `node eval/prompt-score/run.mjs "$PWD/extensions/prompt-score.ts"` (legge i prompt utente da `~/.pi/agent/sessions/*.jsonl`).

## Corpus
- 60 sessioni, 2.826 prompt utente distinti (esclusi i messaggi iniettati: ricordi, intent, tag).
- 45 prompt sono il primo di una sessione (nessuna risposta del modello prima).
- 19 testi di `/goal`.

## Prompt normali: falsi allarmi
| Versione | Segnalati | Note |
|---|---|---|
| v1: tutte le regole su ogni prompt | 41 (1,5%) | quasi tutti seguiti di conversazione («dice ancora stesso errore», «non funziona ancora», «rifai»): il modello ha il contesto, trattenerli sarebbe un disturbo. Falsi anche «Pulisci Docker con docker system prune» e due prompt con lo stesso verbo in forme diverse. |
| v2: problema/vago solo sul primo prompt della sessione, vago solo fino a 3 parole, verbi contati per radice, «si crea» non conta | 3 (0,1%) | «ho dei crash proprio recenti guarda» (corretto), un prompt lungo con molte richieste in fila (corretto), il prompt di un worker con più passi (falso, ma arriva dall'estensione e non dalla tastiera, quindi non viene controllato). |

Esito: in pratica 2 prompt trattenuti su 2.826, entrambi davvero migliorabili. Il costo per l'utente quando la regola sbaglia è un secondo Invio.

## Goal: distribuzione dei voti
Voto 1: 17 · voto 2: 2 · voti 3–5: 0.

I goal reali sono quasi tutti del tipo «procedi in autonomia con il piano» o «chiudi tutti i punti aperti»: nessun esito verificabile, nessuna prova, nessun limite. Il voto basso è corretto rispetto ai criteri delle skill (trailofbits goal-prompt, openai define-goal), ma quei goal si appoggiano a un piano o a un intent già scritto. Il consiglio compare quindi su quasi ogni `/goal` a testo libero. È un avviso, il goal parte comunque. Se diventa un disturbo, si può non mostrarlo quando c'è un intent `in-progress`.

## Costo
- Token: 0. Niente nel prompt di sistema né nei messaggi. La riga del voto è una entry della chat, non va al modello.
- CPU: 53,6 µs per chiamata (`reviewPrompt` + `scoreGoal`) su un testo di 1.660 caratteri, media su 10.000 chiamate. Una sola chiamata per invio, niente timer.

## 2026-11-30 — goal riscritto da opus (sostituisce il voto locale)

Il voto a regex è stato tolto: ora `/goal <testo>` in TUI chiede a opus (`claude -p`, senza tool, thinking acceso) di riscrivere il goal con la conversazione intera e il `CLAUDE.md`; il risultato torna nell'editor come comando `/goal`.

Misura (sessione corta + `CLAUDE.md` di questo progetto, prompt di 5.406 caratteri, 3 chiamate):

| chiamata | tempo | input nuovo | cache letta | cache scritta | output |
|---|---|---|---|---|---|
| 1 | 5,4 s | 2 | 0 | 2.865 | 361 |
| 2 | 5,8 s | 2 | 2.865 | 0 | 379 |
| 3 | 5,8 s | 2 | 2.865 | 0 | 402 |

- Costo: ~2,9k token di input (in cache dal secondo goal se la conversazione non cambia molto) + ~400 di output per ogni `/goal` a testo libero. Con una conversazione lunga l'input cresce fino al tetto di ~120k caratteri (~30k token).
- 0 token aggiunti alla sessione: la chiamata è a parte e non entra nei messaggi.
- Prova nel TUI reale (`pi --model haiku`, 2026-11-30): `/goal indaga sul login` dopo un messaggio su `src/auth.ts` → in ~6 s nell'editor «/goal Indaga perché il login in src/auth.ts rifiuta i token scaduti invece di rinnovarli… Riporta file, righe e causa, con il codice citato come prova. È solo indagine: non modificare codice né test. Se il repo con src/auth.ts non si trova, fermati e chiedi…». Invio → «▶ Goal avviato» senza seconda revisione. `/goal --now chiudi i punti aperti` → parte subito.
- Limite: opus non ha scritto un `--check` perché nella cartella di prova non c'era un comando di verifica (come chiesto dal prompt: niente comandi inventati).

## 2026-11-30 — riscrittura dei prompt normali con alt+i

`alt+i` (`PI_REWRITE_KEY`) riscrive con opus il testo nell'editor, con la stessa conversazione e lo stesso `CLAUDE.md` del goal. Un `/goal` a testo libero torna come `/goal --now …`, così l'invio non lo riscrive una seconda volta; gli altri comandi non si toccano. `ctrl+-` (l'annulla dell'editor) riporta il testo di prima.

Misura (prompt «sistemalo» dopo un messaggio su `src/auth.ts`, 3 chiamate): 5,6 s, 4,5 s, 5,8 s; input 2.749 token (in cache dalla seconda), output 217–366.

Prova nel TUI reale (`pi --model haiku`): «sistemalo» + alt+i → in ~6 s «Sistema il bug in src/auth.ts: il login rifiuta i token scaduti invece di rinnovarli… Verifica con tests/auth.test.ts… Se non lo trovi, chiedimi il path invece di creare file nuovi.»; ctrl+- → di nuovo «sistemalo». «/goal sistema il login» + alt+i → «/goal --now Correggi il login in src/auth.ts…», invio → «▶ Goal avviato».
