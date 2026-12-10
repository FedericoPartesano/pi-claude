Aggiornato: 2026-12-09 · fase 2

# R3 · Stato locale: browser di Pi, colonna terminale, pi-desk

Audit in sola lettura + test leggeri. Nessun codice toccato. Ambiente: WSL2, WSLg attivo (`DISPLAY=:0`, `WAYLAND_DISPLAY=wayland-0`), Node 24.15, `google-chrome` e `terminal-browser` in PATH, `wezterm` 20240203 in `~/.local/bin`.

## 1. Cosa c'è già
| Funzione | Stato | Dove |
|---|---|---|
| Tool unico, nascosto fino a richiesta | Fatto. `wantsBrowser()` (regex URL/localhost/"browser"…) attiva il tool in `before_agent_start`; `/browser` lo attiva a mano; `PI_BROWSER=0` lo spegne. Costo fisso zero. | `extensions/browser.ts:15`, `:44-52` |
| Conferma sito | Fatto. Per origine, una volta per sessione; `PI_BROWSER_ALLOW`; in auto mode solo localhost; senza UI rifiuta. | `browser.ts:53-64` |
| Viewport live (terminale) | Fatto ma opt-in (`/browser view`, `PI_BROWSER_VIEW=1`). `Page.startScreencast` PNG ≤900 px, `everyNthFrame:2`, ack per frame, più uno screenshot iniziale. | `session.ts:106-127`, `browser.ts:70-125` |
| Colonna reale nel layout | Fatto. `BrowserColumn` in `pi-ui`: ≥150 colonne, larghezza ~40% (40–90), immagine con id fisso (sostituzione sul posto), clic/rotella/tasti verso la pagina, Esc rende la tastiera a Pi. Fallback: overlay non catturante al 45%. | `pi-ui/src/browser-column.ts:11,34-124`, `liveview.ts` |
| Overlay/etichetta sull'elemento | Fatto. `Overlay.highlightNode` ciano 450 ms (`PI_BROWSER_SHOW_MS`) + etichetta "◆ click «…»" in shadow root (nel DOM, quindi finisce nei frame; non nell'albero AX). Salta con `PI_BROWSER_HEADLESS=1` o `PI_BROWSER_SHOW=0`. | `session.ts:262-285`, `:359-369` |
| Stop / presa di controllo | Parziale. Utente: clic/rotella/tasti nella colonna (`clickAt/wheelAt/typeRaw`, `session.ts:292+`); in pi-desk la pagina è nativa, quindi l'utente la guida direttamente. Stop: ■/Esc fermano Pi in chat (`Composer.tsx:191`, `main.mjs:182` `pi.abort()`). Manca: pulsante stop sulla colonna, indicatore "Pi sta agendo / fermo", pausa di Pi mentre l'utente guida. Il tool ignora `_signal` (`browser.ts:152`): l'abort non interrompe un'azione in corso. | |
| Riuso login | Tre vie, nessuna a un comando: (a) `PI_BROWSER_CDP` = Chrome dell'utente avviato a mano con porta di debug (`chrome.ts:77-84`); (b) profilo Pi persistente `~/.cache/pi-browser/profile`, porta 0 letta da `DevToolsActivePort` (`chrome.ts:37-46,101-110`): i login vanno rifatti una volta nel profilo Pi; (c) `terminal-browser` aperto dall'utente (`terminal-browser.ts`). | |
| Backend WSL2 | `isWsl()` → Electron 40.10.6 headless di terminal-browser (`terminal-browser.ts:60-79`, `electron-headless.ts`), profilo `~/.cache/pi-browser/electron/profile`. | |
| pi-desk | Chat + sessioni + pannello destro `WebContentsView` su CDP 9339 (`main.mjs:24,60-96,120`); l'app imposta `PI_BROWSER_CDP`, `PI_BROWSER_SKIP` (salta la pagina chat), `PI_BROWSER_WAIT=4000`; vista creata solo al bisogno (`ensureView`, `:61`), conteggi console/rete, download in `.pi/downloads`, nuove finestre aperte nello stesso pannello (`:88-91`). | `pi-desk/main.mjs`, `README.md` |
| Spec | `docs/specs/2026-10-09-pi-browser-design.md`. Non esiste una spec di pi-desk (`docs/specs/*desk*` vuoto). | |

## 2. Difetti probabili (tedio/fragilità)
1. **Login non riusati di fatto.** Il profilo Pi è separato dal Chrome vero; con Chrome ≥136 `--remote-debugging-port` è ignorato sulla directory di default, quindi `PI_BROWSER_CDP` sul profilo reale non funziona senza `--user-data-dir` diverso (comportamento noto di Chrome, non provato qui). Il login vero richiede copia/relogin: `chrome.ts:41,101`.
2. **Avvio con più strade silenziose.** Ordine: PI_BROWSER_CDP → terminal-browser aperto → (WSL) Electron headless → Chrome. Su WSL2 si cade quasi sempre su Electron headless, che richiede `/browser install` (`chrome.ts:90-99`); se manca, ripiega su Chrome che, secondo la nota in `terminal-browser.ts:60`, non completa le navigazioni su WSL2. Errore finale poco guidato.
3. **La vista è opt-in e dipende dal terminale.** Senza `/browser view` l'utente non vede nulla (headless di default in `browser.ts:79,198`); `canShowImages()` fallisce su terminali senza kitty/iTerm2 (`browser.ts:77`). Il "con un comando" del brief non c'è.
4. **Etichetta/highlight nel frame non garantiti.** `show()` esce con `PI_BROWSER_HEADLESS=1` (`session.ts:263`) ma la vista usa `headless:true` come opzione, non come env: `Overlay.highlightNode` non è disegnato dallo screencast; resta solo l'etichetta DOM, di 450+700 ms: più corta di una latenza di frame a ~1 fps (vedi §4) → si può perdere. Non misurato.
5. **Nessun segnale "Pi è fermo/si sta muovendo".** Titolo della colonna statico (`browser-column.ts:render`), nessun contatore passi, nessun timeout visibile. Modo di fallimento del brief: scoperto.
6. **Stop incompleto.** `execute(_id, raw, _signal…)` (`browser.ts:152`) non onora l'abort; Esc nella colonna rende solo il focus (`browser-column.ts:handleInput`).
7. **SPA.** Dopo clic attesa `Page.frameNavigated` 1200 ms poi 300 ms fissi (`session.ts:200,244-245`): su SPA senza navigazione vera lo stato può non essere ancora aggiornato; nessun attesa di rete/DOM idle. Fragilità plausibile, non misurata (criterio ≥4/5 non verificato).
8. **iframe/OOPIF.** Nessun `Target.setAutoAttach` né gestione di sessioni figlie in `browser.ts`/`browser/*.ts` (grep): il contenuto di iframe cross-origin non è nello snapshot AX né cliccabile. Confermato per assenza di codice.
9. **Tab multiple.** `pageTarget` prende la prima `page` non filtrata (`cdp.ts:78-84`), `targetId` solo da terminal-browser; nessun elenco/cambio tab nel tool. Un popup resta fuori vista (pi-desk lo forza nello stesso pannello, `main.mjs:88`; Chrome no).
10. **Riconnessione.** Socket caduto dopo navigazione → attesa fissa 1500 ms e riconnessione (`session.ts:239-241`); socket chiuso → errore "connessione a Chrome chiusa" (`cdp.ts:41`); non c'è riconnessione dello screencast dopo il crash di Chrome (`framed` WeakSet per pagina, `session.ts:114`).
11. **Porta 9339 fissa in pi-desk** (`main.mjs:24`): una seconda istanza o un altro processo la occupa → collisione. Override con `PI_DESK_CDP_PORT`. Chrome del backend usa porta 0 (ok).
12. **Conferma sito** chiede in chat per ogni origine: ok per sicurezza, ma in pi-desk non è verificato che il dialogo sia mostrato (UI RPC: `ctx.hasUI`).
13. **pi-desk: profilo = sessione Electron di default**, niente login dell'utente; non può riusare Chrome. Versione Electron `44.4.5` in `package.json:15`, mentre il backend headless fissa 40.10.6 per un bug di navigazione su WSL2 (nota di memoria #r78). **Qui 44.4.5 ha navigato** (vedi §3): la nota va riverificata, non è più valida come regola.

## 3. pi-desk in questo ambiente
- `timeout 20 npx electron --version` → `v44.4.5` (binario già installato in `pi-desk/node_modules`, nessuna installazione).
- Prova di navigazione (script in `/tmp/ev/m.cjs`, `--no-sandbox`, finestra nascosta, `loadURL("https://example.com")`): **NAV OK in 390 ms**, titolo "Example Domain". Quindi Electron 44 naviga ora su questa WSL2; la nota #r78 era valida allora o per altra rete/stato.
- Non provato: finestra visibile su WSLg con `npm start`, rendering dell'interfaccia, `WebContentsView` sovrapposta (richiede un'esecuzione interattiva).
- Test `browser*` della repo: 18/18 passati (`node scripts/t.mjs browser browser-chrome browser-session browser-snapshot browser-terminal`).
- `pi-desk` ha test propri (`npm test`, build + Chrome headless): non lanciati (build lunga).

## 4. Opzione terminale
- Disponibile qui: **WezTerm** 20240203 (Linux/WSLg; supporta protocollo iTerm2 e parte di kitty, sixel) ma l'utente lavora in un terminale; quale lo usa davvero è da chiedere.
- Windows Terminal: sixel dalla 1.22; **non** kitty graphics né iTerm2 inline images. Pi (`canShowImages`) accetta solo kitty/iTerm2 (`browser.ts:77`, `PI_IMAGE_PROTOCOL`): sotto Windows Terminal oggi la colonna non parte. Sixel non è in `pi-tui` (da verificare).
- Fedeltà: frame PNG ≤900 px scalati a ~40–90 colonne (≈ 400–800 px reali): testo piccolo poco leggibile, niente retina; adatto a "vedere cosa succede", non a leggere. Cella ≈ 8×16 px → 90 col ≈ 720 px.
- Latenza: nessuna misura nella repo (`prototype/rpc-chat/perf.test.mjs` non copre la colonna). Stima da codice, da misurare: screencast a `everyNthFrame:2`, PNG base64 (~100–500 KB/frame) ricodificato dal terminale: plausibili 2–5 fps su WezTerm/kitty, meno su sixel (conversione). Costo CPU del terminale non misurato. Un frame per ogni cambio pagina → per il mantra "niente lavoro per frame" serve un tetto (≈5 fps) e pausa a colonna chiusa (già: `watch(undefined)`).
- Interazione: mouse (clic/rotella) già mappato in frazioni 0..1; tasti raw; niente selezione testo/incolla/IME.

## 5. Stime
**(A) Estendere pi-desk** (~900–1300 righe, 6–9 giorni):
- profilo/login: `session.fromPartition` persistente, oppure CDP verso Chrome utente + pannello che lo mostra via screencast (~200, il nodo difficile);
- "avvia con un comando" + porta libera automatica (~80);
- stato "Pi agisce/fermo" + stop sulla vista + pausa/presa controllo (~250 tra main, renderer, protocollo con l'estensione);
- elenco tab, iframe/OOPIF (~250, anche nell'estensione);
- test + prova WSLg/pty (~200); spec mancante.
Rischio: un'app Electron in più da mantenere; pi-desk non è usato oggi (ignoto #2). Base herdr-app: non letta (ignoto #1).

**(B) Rifinire la colonna nel terminale** (~500–800 righe, 4–6 giorni):
- avvio automatico a `/browser` e rilevamento terminale (~100), sixel in `pi-tui`/fallback (~150–250, se pi-tui non lo ha: da verificare);
- barra di stato della colonna: passo corrente, tempo dall'ultima azione, "FERMO" (~120), stop a un tasto + abort nel tool (`_signal`) (~80);
- tetto frame, misura latenza in `perf.test.mjs` (~100); etichetta persistente fino all'azione successiva (~40);
- tab/iframe come in A (~250, comuni).
Limite strutturale: fedeltà e latenza del PNG; Windows Terminal oggi senza immagini.

Comune a entrambe: login (§2.1), iframe/tab, stop nel tool, SPA wait: ~400 righe, 3–4 giorni.

## unknown
1. Quale terminale usa Federico su Windows (Windows Terminal, WezTerm in WSLg, altro)? Decide B.
2. Latenza e fps reali della colonna PNG (non misurati); stesso per CPU.
3. Se `pi-tui` ha sixel; se `PI_IMAGE_PROTOCOL` accetta altro.
4. Chrome ≥136 sul profilo di default: comportamento citato, non provato qui; versione di Chrome installata non letta.
5. `npm start` di pi-desk su WSLg con finestra visibile; `npm test` di pi-desk.
6. Perché pi-desk non è usato (difetti reali dell'MVP) e se herdr-app è Electron/Tauri e embeddabile con CDP (ignoti #1, #2 del brief).
7. Come Claude in Chrome mostra e ferma le azioni (ignoto #3).
8. Se l'attesa SPA e l'etichetta di 1.15 s reggono su compiti reali (criterio ≥4/5).
9. Se la conferma sito appare in pi-desk.
