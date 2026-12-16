# pi-claude

Pacchetti:

- [`pi-claude-code`](pi-claude-code/) — provider Pi che usa la CLI ufficiale Claude Code (abbonamento) al posto dell'API Anthropic.
- [`pi-team`](pi-team/) — team di sub-agenti specializzati guidati da un orchestratore.
- [`pi-picker`](pi-picker/) — picker modale globale (file, cartelle, progetti recenti, liste) per Pi e per gli script.
- [`pi-ui`](pi-ui/) — chat ridisegnata "Neon Night": barra di stato, passi compatti, immagini, suggerimenti, pannello.

## Installazione

Requisiti: Node ≥ 22.19, git, [Claude Code](https://docs.claude.com/claude-code) loggato con l'abbonamento (`claude` → `/login`).

```bash
git clone git@github.com:FedericoPartesano/pi-claude.git ~/pi-claude
cd ~/pi-claude
git checkout pi-claude-code-v0.1.0   # facoltativo: fissa una release
./install.sh                         # --no-extras: senza pi-full · --no-hooks: senza hook di sicurezza
```

Lo script installa Pi 1.0.4 se manca, il bridge `pi-claude-code`, gli hook `permission-gate` e
`protected-paths`, le estensioni di `pi-full` e il comando `~/.local/bin/pi-full`. Imposta
`claude-code/sonnet` come default solo se non hai già scelto un altro modello. Si può rilanciare:
dopo `git pull` o `git checkout <tag>` basta `./install.sh` di nuovo.

- `pi` — Pi minimale (4 tool base + hook di sicurezza); in più `subagent`, `team` e `parallel`, spenti: il modello li accende con `load_tools` (costo fisso: la sola voce `load_tools`). `PI_SUBAGENTS=off pi` li toglie
- `pi-full` — in più web, todo, domande, subagent e `pi-team` (`team` e `parallel` spenti finché non servono: si caricano con `load_tools` o `/tools`)

`pi doctor` controlla l'installazione e ripara quello che manca: Node ≥ 22.19, npm, Pi, `claude`, `settings.json` e
`~/.pi/acp.json` come li scrive `scripts/setup.mjs`, ogni pacchetto di `settings.json` davvero scaricato (con
`PI_OFFLINE=1`, il default di `pi`, Pi salta in silenzio i pacchetti mancanti: per esempio billion-context) e le
dipendenze delle cartelle della repo. Ripara con `setup.mjs`, `pi install`, `npm install` e `npm install -g`, poi
ricontrolla. Se resta qualcosa di rotto chiede una diagnosi a Claude haiku (senza tool, una sola risposta).
`pi doctor --check` controlla soltanto, `--no-ai` non chiama Claude. Senza la funzione di shell:
`node bin/pi-doctor.mjs`.

In `pi-full` i tool extra partono spenti: il modello li accende da solo con `load_tools` quando un compito li richiede
(gruppi `web`, `todo`, `subagent`, `team`), tu con `/tools web team`. Così una richiesta costa ~3,8k token invece di ~11,7k.
`PI_FULL_TOOLS=web,team pi-full` li precarica, `PI_FULL_TOOLS=all pi-full` li tiene tutti accesi.

## Intent

`/intent <idea>` (in `pi` e `pi-full`): il modello ti intervista come un analista (problema, utenti, risultato atteso,
vincoli, fuori scope) e scrive `intents/<data>-<slug>.md` nella root del progetto, con `status: draft`.
`/intent` da solo elenca gli intent con il loro stato. Formato e motivazioni:
[docs/research/2026-10-06-intent-md-best-practices.md](docs/research/2026-10-06-intent-md-best-practices.md).

Uso automatico (zero token: punteggio locale, nessuna chiamata al modello):
- richiesta vaga ("vorrei gli sconti nel carrello", "la paginazione va migliorata") → **chiedi prima**: senza
  dialoghi né file, Pi riceve l'istruzione di fare al massimo 3 domande mirate su ciò che non è specificato prima di
  scrivere codice. Misurato su 6 richieste vaghe: requisiti soddisfatti dal 38% al 75% (`eval/intent-run.mjs`, braccio D);
  richieste piccole, precise o domande passano senza modifiche;
- lavoro grande senza team → "Fissiamo prima l'intent?" (sì = intervista e file, no = Pi procede);
- lavoro grande in `pi-full` → scelta tra intent e poi team, solo team, Pi da solo (sostituisce il dialogo di pi-team);
- all'avvio, se c'è un intent `in-progress`, una notifica lo ricorda; dopo una compaction viene reinserito nel contesto.

`PI_INTENT_ADVISOR=off|ask|auto`: `off` spegne il consigliere; `ask` (default) chiede conferma prima dell'intervista;
`auto` la avvia senza chiedere. Il "chiedi prima" non chiede mai conferma.

## Picker

Un picker modale unico (`pi-picker`), installato sempre, a costo zero finché non lo apri (nessun tool, nessun testo nel
prompt, nessuna scansione all'avvio):
- **Alt+A** (o `/pick`) nel prompt: sfogli il progetto e inserisci uno o più `@file` / `@cartella/`. Ctrl+O è già di Pi,
  Alt+O è di komorebi/whkd; `PI_PICKER_KEY=f3` (per esempio) cambia il tasto.
- **`pi-full --pick`**: prima di avviare Pi scegli il progetto tra i recenti (dalle sessioni di Pi) o navigando dal tuo home.

Tasti: scrivi per filtrare (fuzzy) · ↑↓ PgUp/PgDn · Invio conferma · Spazio segna più voci · Tab/→ entra nella cartella ·
←/Backspace a filtro vuoto sale · Alt+H file nascosti · Esc annulla. Mouse: clic e rotella. Anteprima a destra da 100 colonne.

Per altre estensioni: `pick(ctx, { title, source, multi, preview })` da `pi-picker/src/pick.ts`, con le sorgenti di
`pi-picker/src/sources.ts` (`filesSource`, `dirsSource`, `projectsSource`, `listSource`). L'estensione che la importa va
caricata dal percorso reale (Pi non segue i symlink per gli import relativi).

## Goal

`/goal` (in `pi` e `pi-full`, anche con `-p`) fa lavorare Pi in autonomia finché l'obiettivo non è raggiunto:

```
/goal --check "npm test" sistema i test che falliscono   # chiuso solo quando npm test passa
/goal @intents/2026-10-06-sconti.md                     # obiettivo, vincoli e controlli (sezione Verifica) dall'intent
/goal · /goal stop · /goal resume                        # stato, chiusura, ripresa (anche dell'intent in-progress dopo un riavvio)
/goal --metric "npm run bench | tail -1" --target 50 rendi più veloce il parser   # esperimenti giudicati da un numero
```

Se il modello si ferma senza aver chiuso il goal, un promemoria lo fa ripartire (`goal 3/20` nel footer). Lo chiude il tool
`goal_done`, che esegue i controlli: se falliscono, l'output torna al modello e il goal resta aperto. Con un intent lo stato
passa a `in-progress` all'avvio e a `done` a controlli superati; un goal grande o vago scritto a mano genera da sé
l'intent (`intents/<data>-<slug>.md`). Pausa automatica dopo `--max` continuazioni (default 20), due giri di fila senza
tool, Esc, errori, o abbonamento al 90% della finestra di 5 ore / in extra usage. Costo fisso zero: `goal_done` esiste solo
mentre un goal è attivo.

Con `--metric` ogni giro è un esperimento: il comando stampa un numero (l'ultimo dell'output; meglio più basso, `--higher`
per il contrario), il goal lavora su un branch suo (`goal/metric-…`, working tree pulito richiesto) e a fine giro misura:
se migliora fa commit, altrimenti mette da parte la modifica con `git stash` (recuperabile). Il promemoria porta lo storico dei
giri al modello; con `--target` il goal si chiude quando il numero ci arriva.

## Auto mode (`/auto`)

`/auto <goal>` porta un goal fino in fondo senza intervento: scrive l'intent, pianifica requisiti con un check ciascuno,
implementa, verifica, fa la review e consegna un branch `auto/<slug>` in una worktree accanto al repo (`<repo>-auto/<slug>`).
Non fa mai push né merge: il branch lo integri tu con `/land`.
Prima del piano controlla ogni volta i sei documenti di progetto nel vault (`<vault>/progetto/`, altrimenti
`vault/progetto/`): PRD, TRD, flusso, design system, schema dati, piano di implementazione. Quelli mancanti li
scrive (`stato: bozza`, scelte da confermare in `auto/da-approvare.md`) e prosegue senza fermarsi: a fine corsa li
rivedi e togli `stato: bozza`. Durante build i documenti sono di sola lettura. Ogni passo è un processo `pi` figlio leggero
(`--no-extensions`). Le skill di agent-skills le sceglie il codice per ogni passo (`skills/phases.json`): al massimo due
intere nel prompt, per esempio debugging quando un check è rosso e sicurezza se il requisito parla di login o password;
le altre come percorso con il «quando usarla». In chat le skill le attiva `extensions/skills.ts` (acceso di default, `PI_SKILLS=0` lo spegne): inietta solo con confidenza alta, la fascia media è un chip «suggerita» a costo zero (`/skills` mostra storico e on/off). Allo stesso modo il codice accende gli strumenti
di Pi solo nei passi che li usano: `browser` (Chrome visibile; su WSL2 l'Electron di terminal-browser senza finestra,
perché lì Chrome non completa le navigazioni) e `lancia` quando il requisito tocca UI o pagine web, con solo `localhost`
apribile e la rete locale lasciata aperta a bash in quel passo; `lancia` da solo per server e job lunghi; `search`,
`outline` e `graph_*` nei repo con almeno 150 file di codice (`PI_AUTO_BIG_REPO`), con il grafo costruito prima a 0 token.
I comandi di `lancia` passano per la stessa lista nera e sandbox di bash. L'esito dell'intent riporta quali skill sono
state date e quali lette, e quali strumenti dati e usati. A decidere quando è finito sono i check, congelati dopo il
piano, non il modello. Su Linux i comandi girano in `bwrap` (sola lettura fuori dalla worktree, rete spenta da build in
poi), altrove resta la lista nera. Si ferma su stallo (3 passi senza progresso), stesso errore 5 volte, 50% della finestra
di 5 ore, 3 ore (`PI_AUTO_HOURS`) o 60 passi; le azioni irreversibili finiscono in `auto/da-approvare.md`.
Nella chat predefinita la corsa compare in cima al pannello di destra (sezione AUTO: fase, passi, requisiti, requisito
in lavorazione, ora limite e quota 5h spesa, stallo o errore ripetuto, ultimo evento) e l'esito resta lì fino al prossimo
`/auto`; nella UI classica c'è la riga di stato.
Il cockpit (solo nella chat predefinita) è la vista a schermo intero della corsa: `alt+a` o `/auto` senza argomenti. Mostra
salute (PROCEDE, A RISCHIO, FERMA, SERVE TE) con il motivo, requisiti, passo in diretta e, con ←/→, i passi passati; legge
stato e diario (`<repo>-auto/<slug>.eventi.jsonl`) dai file, senza token. Tasti: `p` pausa/riprendi, `:` nota al prossimo
passo, `s` stop, `c` chat, `q` chiude. La chat nel cockpit parla con il modello della sessione, che mentre c'è una corsa ha il tool `auto` (status, nota, pausa, riprendi, stop): chiedi «a che punto è?» o «fermala» e lo fa. Il tool è nell'elenco solo a corsa attiva (0 token altrimenti); le stesse richieste funzionano anche dalla chat normale. In RIVEDI la testata mostra «passo k di n»; Esc torna alla diretta (in diretta chiude).

```
/auto aggiungi l'export CSV alla pagina ordini
/auto status · /auto stop · /auto resume [slug]
/auto pause · /auto continue · /auto note <testo>
```

### Auto con pi-team e con Paperclip

**pi-team.** Un passo build che fallisce due volte di fila sullo stesso requisito passa al team invece del solo figlio: un implementatore più il revisore, con il check congelato del requisito come verifica (eseguito dal supervisore, nella sandbox). Decide il codice, senza prompt. Gli agenti del team partono con le stesse protezioni di un figlio di auto (lista nera, sandbox, file congelati). `PI_AUTO_TEAM=off` lo spegne, `PI_AUTO_TEAM=always` lo usa a ogni passo build.

**Paperclip.** `bin/pi-auto-paperclip.mjs` è il comando di un agente Paperclip con adattatore `process`: a ogni heartbeat legge l'inbox, prende il task con il checkout atomico (409 = si ferma, mai un secondo tentativo), lavora con lo stesso ciclo di `/auto` su `auto/pc-<task>`, e aggiorna il task con un commento. Check verdi → `in_review` (il merge resta tuo); fermo per tempo, budget o passi → resta `in_progress` e alla heartbeat dopo riprende; stallo o errore → `blocked` con il motivo. Mai `done`.

```json
{ "adapterType": "process", "adapterConfig": { "command": "node", "args": ["/percorso/pi-claude/bin/pi-auto-paperclip.mjs"], "cwd": "/percorso/repo", "timeoutSec": 0 } }
```

Variabili lette: `PAPERCLIP_API_URL`, `PAPERCLIP_API_KEY`, `PAPERCLIP_AGENT_ID` (obbligatorie), `PAPERCLIP_COMPANY_ID`, `PAPERCLIP_RUN_ID`, `PAPERCLIP_TASK_ID`. Provato con un Paperclip finto, non con quello vero.

Scelta e limiti: [ADR 0001](docs/adr/0001-auto-mode-processo-figlio-per-passo.md).

## Integrazione (`/land`)

Per più sessioni in parallelo, ognuna nella sua worktree: `/land` integra il branch corrente in `main` solo se i controlli
passano. Fa il rebase su `main`, esegue i controlli (`--check "cmd"`, altrimenti `npm test` se c'è) e poi il fast-forward di
`main`, aggiornando anche il checkout dove `main` è aperto. Le sessioni che integrano insieme si mettono in coda (lock
nella cartella git condivisa). Con un conflitto o un controllo rosso non viene integrato nulla e il branch torna com'era.
Un checkout di `main` con modifiche non committate non viene mai toccato.

## Browser (`pi-browser`)

Pi pilota un Chrome vero che vedi: una finestra in modalità app accanto al terminale, con un profilo suo che ricorda i
login (`~/.cache/pi-browser/profile`). Il modello legge la pagina come lista compatta con riferimenti
(`[e3] button "Salva"`) invece di HTML o screenshot, agisce sui riferimenti e dopo ogni azione riceve solo cosa è cambiato.
Screenshot (`shot`) ed errori di console e rete (`logs`) solo su richiesta.

- Costo fisso zero: il tool si accende solo quando la richiesta parla di web (un URL, `localhost:porta`, "browser",
  "pagina web"…) oppure con `/browser`. Misurato: prima richiesta 5304 token con e senza l'estensione, 5636 a tool acceso.
- Un sito nuovo chiede conferma, una volta per sessione (`PI_BROWSER_ALLOW=https://a.it,http://localhost:3000` per
  saltarla; `*` per tutti). Le pagine locali `file:` no.
- Il tuo Chrome al posto di quello di Pi: avvialo con `--remote-debugging-port=9222` e imposta
  `PI_BROWSER_CDP=http://127.0.0.1:9222`. Altre variabili: `PI_BROWSER_CHROME` (percorso), `PI_BROWSER_HEADLESS=1`,
  `PI_BROWSER=0` (spento). `/browser close` chiude la finestra.
- Pagina nel terminale con [terminal-browser](https://github.com/zenbu-labs/terminal-browser) (WSL, macOS, Linux; non
  Windows nativo): aprilo tu in un pannello (`terminal-browser open <url>`, serve un terminale con grafica kitty, per
  esempio noctty o Ghostty) e il tool `browser` pilota quello, sulla scheda attiva, invece di aprire Chrome.
  `/browser install` lo installa dopo conferma e, su WSL2, sostituisce Electron 44 con 40 (SHA256 controllato: la 44
  non completa le navigazioni). `PI_BROWSER_BACKEND=chrome` non lo usa mai, `=terminal` lo pretende.

## Guardie

Attive da sole, a costo zero finché non trovano qualcosa (`PI_GUARDS=0` le spegne, `PI_GUARD_UNICODE|PEERS|PACKAGES|TODO=0` una per
volta):
- **testo invisibile**: caratteri tag, bidi e a larghezza zero in AGENTS.md/CLAUDE.md/skill (avviso all'avvio) e nei risultati
  dei tool, che vengono ripuliti prima che il modello li legga (prompt injection che a schermo non si vede);
- **sessioni concorrenti**: un edit/write su un file modificato da poco da un'altra sessione o a mano, e non committato, si
  ferma una volta perché il modello lo rilegga prima;
- **pacchetti**: `npm/pnpm/yarn/bun add|i`, `pip/uv/poetry` di un nome che non esiste nel registry, pubblicato da meno di 30
  giorni o simile a un pacchetto famoso si fermano una volta con il motivo (ripetuto, passa);
- **todo dimenticati**: se la lista ha voci aperte e il modello fa 5 azioni (edit, write, bash) senza aggiornarla, un promemoria di
  una riga si aggiunge al risultato dell'ultimo tool; al messaggio dopo, un promemoria nascosto. Un `todo` dentro codemode si ferma
  (non verrebbe salvato);
- **comandi distruttivi** (nel permesso di pi-ui): `DROP TABLE`, `DELETE` senza `WHERE`, `git branch -D`, `docker volume
  prune`, `kubectl delete --all`, `cat .env`, `printenv`… chiedono conferma.

## Loop

`/loop` (in `pi` e `pi-full`, solo TUI) ripete un prompt finché non lo fermi con `/loop stop`:

```
/loop 5m controlla lo stato della CI                 # ogni 5 minuti (s/m/h, minimo 1m), primo giro subito
/loop controlla se la build è finita                 # ritmo deciso dal modello (tool loop_next, 1–60 min)
/loop 10m --when "npm test" controlla i test         # chiama il modello solo se il comando fallisce
```

Con `--when` il giro è un monitoraggio: il modello fa la diagnosi in sola lettura e scrive (o aggiorna) un intent
`intents/…` con `status: draft` e `source: loop`, senza toccare il codice: decidi tu se lanciarlo. Finché il comando
passa non si spende nessun token, e lo stesso errore viene passato al modello una volta sola. Il loop scade dopo 24 h (`--for 8h`) e si ferma se l'abbonamento arriva al 90%
della finestra di 5 ore o passa in extra usage. Se Pi è occupato, il giro aspetta che sia libero. `/loop` mostra lo stato.

## Memoria (`/dream`, `/recall`)

Come la memoria umana: le sessioni salvate sono la memoria a breve termine; `/dream` le consolida ("il sonno") in
`.pi/memory.md` (progetto) o, con `--global`, in `~/.pi/agent/memory.md` (preferenze personali). Una sola chiamata a
Haiku propone cosa aggiungere, rinforzare, unire, aggiornare (in caso di contraddizione vince la più recente) o
dimenticare; approvi tu. Le correzioni dell'utente hanno la priorità; i segreti non vengono mai copiati; i ricordi non
riconfermati da 60 giorni sbiadiscono nell'archivio (📌 = mai). La memoria entra nel prompt entro ~1k token; senza
file non costa nulla. `/recall <cosa>` cerca nell'archivio (BM25 locale) e, con `--use`, rimette i ricordi nel contesto.
All'avvio una notifica gratuita segnala quando ci sono ≥ 5 sessioni da consolidare.

Variabili: `PI_DREAM_SESSIONS_DIR`, `PI_DREAM_AUTO_APPROVE=1`, `PI_DREAM_MODEL` (default `haiku`),
`PI_MEMORY_GLOBAL_PATH` (vuota = niente memoria globale). Design: `docs/specs/2026-10-06-memory-dream-design.md`.

## Archivio della storia compattata (`extensions/archivio.ts`)
Dopo la prima compattazione Pi tiene piccolo il contesto vivo e l'estensione rende ricercabile ciò che è stato tolto: tool `richiama` (BM25, spento di default: `PI_ARCHIVE_TOOL=1` lo accende dopo la prima compattazione, costo fisso zero prima) e recupero automatico. Il recupero automatico è semantico (embedder locale e5, indice costruito in background; senza modello ripiega sul lessicale): inietta al massimo 1500 caratteri come dato citato, una volta sola per voce, solo se il pezzo spicca sul resto dell'archivio (z ≥ 4,2, `PI_ARCHIVE_SEM_Z`). Misure in `eval/ab/REPORT.md` §9–12: risposte corrette senza identificatori ≥90% (36/36 a z ≥ 4,2; A di Pi: 64%), iniezioni sbagliate 12,5% sui prompt ordinari (obiettivo ≤10% non raggiunto, §13). `PI_ARCHIVE=0` spegne tutto, `PI_ARCHIVE_SEM=0` solo la parte semantica, `PI_ARCHIVE_AUTO=0` il recupero automatico.

`/archive` apre a schermo intero l'archivio della sessione: schede Iniezioni (cosa è rientrato con ogni prompt, metodo e z-score), Voci (tutto ciò che la compattazione ha tolto, testo intero) e Prova (scrivi una domanda e vedi la classifica con la soglia z). Tab cambia scheda, ↑↓ scorre, PgSu/PgGiù il dettaglio, Esc chiude. Costo in token zero.

## Compressione del contesto (billion-context)
Il contesto lo gestisce il modello: comprime a blocchi le parti vecchie della conversazione con un riassunto e, se gli serve il dettaglio, le riapre (`decompress`). Il compact automatico di Pi resta spento. Lo fa il pacchetto [`billion-context-pi`](https://github.com/ranxianglei/billion-context), installato da `install.sh` a versione fissa (`scripts/setup.mjs`, niente aggiornamento automatico). Il profilo `scripts/acp-profile.json` finisce in `~/.pi/acp.json` solo nelle chiavi che non hai già scelto tu. Accorcia il prompt fisso: le regole dei livelli 2 e 3 entrano solo nei messaggi che le chiedono. Misure in `eval/fold/REPORT.md`.

`/blocks` apre nel browser una pagina locale che mostra in tempo reale i blocchi compressi (argomento, riassunto, dimensione, annidamento); un clic su «Decomprimi» mostra i messaggi originali di un blocco senza toccare la conversazione. La scheda «Grafo» mostra i blocchi come nodi, alla Obsidian (disegnati con [force-graph](https://github.com/vasturiano/force-graph), MIT, copia fissa in `extensions/vendor/` con la sua licenza), con tre tipi di collegamento: «assorbe» (un blocco ne ha compresso uno più vecchio), «cita messaggi di» (il riassunto nomina messaggi, `m00123`, finiti in un altro blocco) e «stesso tema» (termini rari in comune: percorsi, id, numeri). Passando sopra un blocco si accendono i suoi vicini. La ricerca accende i blocchi che contengono la parola; un clic su un blocco mostra a cosa è collegato e il suo riassunto, e permette di decomprimerlo. Funziona anche da sola: `node extensions/blocks.ts [sessione.jsonl]` (senza argomento segue la sessione più recente). Il server ascolta solo su 127.0.0.1 con un token casuale nell'URL.

Questo prodotto usa [billion-context](https://github.com/ranxianglei/billion-context) e [acp-kernel](https://github.com/ranxianglei/acp-kernel) di ranxianglei (licenza MIT con clausola di attribuzione).

## Chat predefinita (`prototype/rpc-chat`)
`pi` avvia la chat nuova, scritta sopra `pi --mode rpc` (zero dipendenze, CPU circa 4× più bassa di `pi-ui` sul carico di solo testo e 7× sul ricco, misure in `eval/ui/REPORT.md`). `pi --classic` o `PI_UI_CLASSIC=1` tornano alla UI classica descritta sotto; `-p`, `--mode`, sottocomandi e stream non TTY restano classici. Elenco di parità, voci scartate e comandi: `prototype/rpc-chat/README.md`. Su Windows lo `setup.mjs` aggiunge la funzione `pi` al profilo PowerShell.

## Chat Neon Night (`pi-ui`)

Attiva in `pi` e `pi-full`. Temi: `neon-night` (neon su nero), `lilla` (i pastelli di WezTerm) e `night-city` (cyberpunk: giallo acido, ciano e rosso, con stile HUD: etichette a blocco, angoli tagliati, sezioni numerate, verbi `SCAN`/`PATCH`/`EXEC`); si cambiano da `/settings` → Theme. Icone Nerd Font su WezTerm (le include già), Unicode semplice altrove; `PI_UI_ICONS=nerd|plain` le forza. `install.sh` imposta `neon-night` solo se non hai già scelto un tema.

- **Barra di stato** sopra il prompt: `PRONTO`, `AL LAVORO` (cosa sta facendo, passo, secondi), `TOCCA A TE`,
  `FERMO` (interrotto o errore del modello), `FATTO` (tempo, token, ⚠ se l'ultimo controllo è fallito).
- **Passi**: una riga per tool con frase in italiano ("Modifico cart.js e eseguo i test"), esito a destra; a fine turno
  si piegano in `✓ N passi · F file · T test ok`. Gli errori restano aperti con i test falliti (`file:riga`, ricevuto/atteso).
  `Ctrl+O` apre tutto, diff compresi.
- **Immagini**: percorsi e URL di immagini nelle risposte, e le immagini lette/scritte dai tool, diventano miniature a
  colori (funzionano anche in tmux/WSL). `/img` le elenca con anteprima; Invio le apre a piena qualità (`wslview`).
- **Suggerimenti**: fino a 4 prossimi passi sotto il turno, `1`–`4` a prompt vuoto li inserisce (`PI_UI_SUGGEST=0` li spegne,
  costano ~70 token di istruzione in cache).
- **Comandi pericolosi** (`rm -rf`, `sudo`, `777`, force push, `reset --hard`, `curl | sh`…): domanda nella barra,
  `s` sì · `n` no · `a` sempre per quel comando. Resta attiva anche con `PI_UI=off` (dialogo); senza interfaccia blocca.
- **Pannello** sempre visibile come colonna a destra (fullscreen, terminale ≥ 120 colonne: la chat si restringe, niente viene coperto); `Alt+S` (o `/panel`) lo nasconde e lo mostra, sotto le 120 colonne lo apre come overlay. `PI_UI_PANEL=float` = solo su richiesta; `PI_UI_PANEL_KEY` cambia il tasto. Sezioni: sessione, turno, **piano** (todo, passo in corso evidenziato), **intent** attivo, sub-agenti, test falliti, attività, file, suggerimenti, memoria, git, **token risparmiati** da lean-tools, immagini, uso 5h/7g/contesto; se l'altezza non basta si nascondono prima le meno utili.
- **Invia subito** come Claude Code: i messaggi scritti mentre Pi lavora restano in coda; `ctrl+enter`, `alt+d` (cambia con `PI_NOW_KEY`) o `/now`
  li consegnano subito. Un comando bash in corso passa in background e
  continua (il tool ritorna con l'output finora e il log, a fine comando arriva un messaggio al modello); lo stesso
  vale per `subagent`, `team` e `parallel`: i sub-agenti continuano, tu parli col modello e il loro risultato arriva
  come messaggio quando finiscono (`extensions/subagent-bg.ts`, `pi-ui/src/bg-tool.ts`); se non c'è
  un bash da spostare, il turno viene interrotto e la coda parte come prossimo prompt. `PI_BG_BASH=0` spegne il background
  (resta l'interruzione). Il tool `bash` è quello di Pi con lo stesso prompt: cache invariata.
- **Notifica** di Windows e campanella a fine turni lunghi (≥ 30 s; `PI_UI_NOTIFY=0`).
- **Lean tools** (`extensions/lean-tools.ts`, sempre attivo in `pi`): output di bash lunghi compattati (test: fallimenti e riepilogo; altro: inizio e fine, il resto in un file), output di `grep`/`rg` raggruppati per file senza perdere righe, riletture di file invariati sostituite da una nota. Costo fisso zero, affidabilità invariata nelle prove (`eval/LEAN-REPORT.md`). `PI_LEAN=0` lo spegne; `PI_LEAN_SEARCH=1`/`PI_LEAN_OUTLINE=1` aggiungono i tool `search` e `outline`.
- **Intro** col logo animato alla prima apertura di `pi-full` della giornata (un tasto la salta; `PI_UI_INTRO=always` sempre, `PI_UI_INTRO=0` mai).
- Link `file:riga` → VS Code nelle risposte, solo dove il terminale mostra i link. In tmux:
  `set -as terminal-features ',*:hyperlinks'` nel `~/.tmux.conf`.

`PI_UI_FPS` (default 30) limita i ridisegni dello streaming, senza toccare la digitazione. `PI_UI=off` torna alla chat originale; `PI_UI_STEPS=0`, `PI_UI_IMAGES=0`, `PI_UI_PERMISSION=0` spengono i singoli pezzi.

## Segnalare un bug (`/bugreport`)

`/bugreport` (o `Alt+B`) apre un modulo e salva in `~/.pi/bugs/<data>-<titolo>/` tutto quello che serve per capire il problema: sessione, chat,
memoria, goal, intent, todo, prompt di sistema, versione di Pi e di pi-claude (con il commit). Se un server è configurato, invia anche una copia con
chiavi e password oscurate (l'interruttore nel modulo; `PI_BUG_UPLOAD=0` spegne l'invio, `PI_BUG_URL`/`PI_BUG_TOKEN` o `~/.pi/agent/bug.json` cambiano server). Il server è in `bug-server/`.
Due aiuti, entrambi chiedono prima:

- **Crash**: all'avvio Pi guarda `~/.pi/agent/crashes.json`; se negli ultimi 7 giorni ci sono crash mai proposti, una finestra chiede se inviarli, salvarli solo sul tuo disco o ignorarli (`PI_BUG_CRASHES=0` lo spegne).
- **Chat**: se scrivi un messaggio che descrive un problema di Pi o di pi-claude (non del tuo codice), compare un consiglio di premere `Alt+B`, e il modulo parte già con il tuo messaggio.
  Decidono regole locali; solo nei casi dubbi una chiamata breve a haiku (`PI_BUG_WATCH=0` lo spegne).

`PI_BUG=0` toglie tutto.

**Leggere i bug ricevuti (solo l'admin).** `/bugs` fa il login sul server dei bug con la password admin (chiesta una volta, oppure letta da
`~/.pi/agent/bug-admin-password`, permessi 600), elenca gli ultimi 50 e scarica il pacchetto scelto in `~/.pi/bugs/received/`. Il token
di invio, pubblico, non apre la lettura; 5 password sbagliate bloccano i login per 15 minuti. `PI_BUG_ADMIN=0` toglie il comando.

## Titolo della tab

Il titolo della tab del terminale mostra se Pi lavora (spinner che gira) o aspetta te (🟢). Costa zero token. Si spegne con `PI_TAB_STATUS=0`.

`/title <testo>` dà un nome alla chat: appare nella tab e in `pi --resume`, ed è salvato nella sessione. `/title` mostra il nome, `/title auto` lo fa scrivere a haiku dalla chat. Dopo la prima risposta di una chat senza nome, Pi ne scrive uno da solo (una chiamata haiku, poche centinaia di token) e te lo dice. Spegni il titolo automatico con `PI_TITLE_AUTO=0`, il comando con `PI_TITLE=0`.

## Rilasci

Il pacchetto `pi-claude` ha una versione (SemVer), gestita da [release-please](https://github.com/googleapis/release-please):
a ogni push su `main` apre (o aggiorna) una PR di rilascio; il merge crea tag, GitHub Release e voce nel `CHANGELOG.md`, e porta la versione in `package.json`
(che il footer di Pi mostra, insieme al commit). Non si modifica la versione a mano.

I commit seguono [Conventional Commits](https://www.conventionalcommits.org/): senza `feat:` o `fix:` il commit non compare nel changelog e non alza la versione.

```
fix: corregge il parsing dei tool JSON
feat: aggiunge il ruolo documenter
feat!: cambia lo schema del piano      # breaking
```

Finché la versione è `0.x`: `feat` e breaking alzano il minor, `fix` il patch; `docs`, `test`, `chore`, `refactor` non rilasciano.
