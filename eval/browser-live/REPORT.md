# BrowserLive: misure

Intent: `intents/2026-12-09-browser-live-nucleo.md`. Data: 2026-12-09.

## 1. Costo fisso senza browser (A/B)

A = `git archive HEAD` (prima), B = working tree (dopo). Comando: `node eval/guards/tokens.mjs /tmp/pic-A "$PWD" 2` (stesso prompt, ordine alternato, `pi --no-session -ne` con tutte le estensioni del pacchetto).

| | prima richiesta (token) | totale (token) |
|---|---|---|
| A | 12040 | 24172 |
| B | 12040 | 24172 |

Identici: il tool `browser` resta spento finché la richiesta non parla del web, `BrowserLive` è una macchina a stati senza timer né I/O e non aggiunge testo al prompt.

Avvio: `import('extensions/browser.ts')` 10 volte, A 154 ms, B 127 ms (rumore di cache a freddo; nessun peggioramento).

## 2. Attese dopo un'azione

Prima: 1200 ms (navigazione) o 300 ms (resto) fissi. Ora: attesa su condizione (pagina che smette di cambiare) con tetto, interrompibile da `_signal`. Prove con Chrome vero in `extensions/browser-live.test.ts`: una pagina che continua a cambiare viene attesa, una ferma no; un clic che naviga verso una pagina lenta aspetta il caricamento.

## 3. Colonna su Ghostty/kitty: fps, nitidezza, 5 compiti reali

### 3a. Misurato qui (2026-12-10): lo screencast che la colonna riceve
Comando: `node eval/browser-live/fps.mjs` (Chrome headless, WSL2, `BrowserSession.watch`, config reale: PNG, ≤900 px, `everyNthFrame: 2`). Pagine in `eval/browser-live/pages/`.

| pagina | frame in 5 s | fps | KB/frame (PNG) | intervallo p50 / p95 | CPU per frame (base64+chunk) |
|---|---|---|---|---|---|
| animata (rAF 60/s) + testo | 182 | 36,4 | 26,3 | 33 / 39 ms | 0,024 ms |
| testo fermo | 2 (cattura + 1 frame) | n/a | 231 | n/a | 0,2 ms |

- Lo screencast regge ≥30 fps su una pagina che cambia di continuo (soglia del falsificatore: 8). Banda verso il terminale: circa 1 MB/s (26 KB × 36).
- Una pagina ferma non emette frame; la sola cattura iniziale pesa 231 KB (testo denso, PNG).
- Con `everyNthFrame: 1` e JPEG q80 la stessa pagina dà circa 50-60 fps a 9 KB/frame (prova a parte con Chrome headless e con finestra WSLg): il tetto di 36 fps è la scelta `everyNthFrame: 2`, non Chrome.
- Nitidezza del frame: testo a 14 px letto a 900 px di larghezza (`/tmp/frame.png`, visto): leggibile. Resta da vedere quanto lo riduce il terminale: dipende da celle della colonna × pixel per cella.
- Lezione di misura: una pagina `data:` con `%` nell'URL non si carica e produce 1 frame; per questo le pagine di prova sono file.

### 3b. NON misurato: il rendering nel terminale
Decodifica e disegno kitty in Ghostty/kitty, fps visibili, nitidezza dopo il ridimensionamento in celle, 5 compiti reali: solo l'utente nel TUI reale (falsificatore: ≥8 fps, testo leggibile, ≤1 compito su 5 fallito per mancata visibilità).

## 4. terminal-browser (`/tb`): costo fisso, RAM, CPU (2026-12-11)

**Costo fisso senza browser.** A = `4004e9a` (v0.40.1, prima di tutto il lavoro browser), B = working tree. `node eval/guards/tokens.mjs /tmp/pic-A "$PWD" 2`: prima richiesta 12204 token in entrambi, totale mediano 24500 in entrambi. Il binario non si avvia finché non si usa `/tb` o il tool `browser` non apre una pagina, e nessun testo si aggiunge al prompt.

**RAM e CPU con la pagina aperta** (`node eval/browser-live/tb-resources.mjs [url]`, 100×30 celle, 1000×600 px, 20 s dopo 8 s di caricamento):

| pagina | processi | RSS somma | PSS somma | fps a pagina ferma | CPU a pagina ferma |
|---|---|---|---|---|---|
| example.com | 9 | 967 MB | n/d | 0 | 0,1 % |
| news.ycombinator.com | 9 | 983 MB | 767 MB | 0 | 0,1 % |

La RSS conta più volte le pagine condivise tra i processi: la PSS (767 MB) è più vicina al reale. Il costo è alto rispetto ai 330-410 MB del Chrome del tool `browser`, ma si paga solo mentre `/tb` è aperto. Decisione dell'utente: la RAM non è un problema. A pagina ferma non arrivano frame e la CPU è nel rumore, quindi non c'è lavoro per frame.

**Non misurato:** fps e nitidezza nel terminale reale (l'utente: «decentemente fluido», senza numero).

## 5. Pilotaggio più solido e veloce (2026-12-11)
Cambiamenti in `extensions/browser/{session,snapshot}.ts` e `extensions/browser.ts`:
- Selettori `role=link name="Salva"` al posto dei ref `eN` (un solo elemento, o errore con i candidati).
- `act {steps:[…]}`: sequenza nota in una sola chiamata; si ferma al primo passo fallito e dice quale (`Passo 2 di 3 … dopo 1 riusciti`).
- Clic su elemento coperto (banner, modale): errore `è coperto da «Cookie»` invece di un clic finto.
- Highlight senza pausa: tolti ~450 ms per azione (il bagliore si spegne da solo).

Misure (`eval/browser-live/drive-timing.mjs`, Hacker News in `/tb`): connessione 327 ms, open 760 ms, snapshot 91-98 ms, clic su link con navigazione 898 ms. Test: `node scripts/t.mjs browser` 19/19, incluso un caso con Chrome vero (banner che copre, 3 passi in una chiamata, fallimento al passo 2, meno di 6 s).
Costo fisso: la descrizione del tool cresce di ~200 caratteri (≈50 token), pagati solo quando il tool è attivo (`defaultActive: false`).
Non misurato: i giri modello risparmiati su un compito vero (pagina workflows di isabnet), che richiede l'agente in `pi-full`. Falsificatore: giri e secondi non calano su quel compito.
