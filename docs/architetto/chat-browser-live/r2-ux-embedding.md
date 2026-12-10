Aggiornato: 2026-12-09 · fase 2
# R2 · Pattern UX dell'agente nel browser e opzioni di embedding

Metodo: pagine scaricate con curl (nessun tool web nell'ambiente) e lette in testo. Ciò che non è nelle pagine è `unknown`.

## 1. Come i prodotti mostrano le azioni, lo stop e il take-over

| Prodotto | Cosa mostra / controllo | Fonte |
|---|---|---|
| Claude in Chrome | Pannello laterale di Chrome accanto alla pagina; Claude legge, clicca, digita, naviga. Tre modalità: Manual (chiede prima di ogni azione), Auto (default nel pannello Cowork, rivede ogni azione e chiede se serve), Skip. Classic: piano da approvare con siti e azioni, poi conferma per azioni sensibili. | https://support.claude.com/en/articles/12012173-getting-started-with-claude-in-chrome · https://support.claude.com/en/articles/12902446-claude-in-chrome-permissions-guide |
| Claude Code + Chrome | Azioni "in una finestra Chrome visibile in tempo reale"; tab aperte da Claude raccolte in un tab group; riusa il login del browser; su login o CAPTCHA si ferma e chiede all'utente di agire a mano (= take-over implicito). Registra GIF dell'interazione. | https://code.claude.com/docs/en/chrome |
| ChatGPT Atlas (agent mode) | Agisce nel browser dell'utente; si mette in pausa "per assicurarsi che tu stia guardando" sui siti sensibili (banche); modalità logged-out per limitare l'accesso. Non esegue codice, non scarica file. | https://openai.com/index/introducing-chatgpt-atlas/ |
| Manus Browser Operator | Estensione nel browser locale accanto al cloud browser; vantaggio dichiarato: sessioni, credenziali e IP già fidati, niente CAPTCHA. | https://manus.im/blog/manus-browser-operator |
| Browserbase Live View | Finestra interattiva incorporabile (desktop e mobile): "watch, click, type, scroll in real time"; usi: debug, human-in-the-loop ("take control"), delega credenziali, upload. | https://docs.browserbase.com/features/session-live-view |
| Playwright MCP | Due strade: `--cdp-endpoint` (browser già in esecuzione) e `--extension` (si connette a Chrome/Edge reale con estensione); le tab controllate vanno in un tab group con nome sessione (`--session-name`), `--background` non porta in primo piano. | https://raw.githubusercontent.com/microsoft/playwright-mcp/main/README.md |
| browser-use | Agente open source: REPL + CDP grezzo su Chrome locale o cloud; nessuna UI propria di take-over nel README. | https://raw.githubusercontent.com/browser-use/browser-use/main/README.md |
| Chrome DevTools MCP | Server MCP su Chrome; flag `--headless`, `--isolated`, `--slim`; non parte dentro sandbox che impediscono a Chrome di creare le sue. | https://raw.githubusercontent.com/ChromeDevTools/chrome-devtools-mcp/main/README.md · https://raw.githubusercontent.com/ChromeDevTools/chrome-devtools-mcp/main/docs/troubleshooting.md |

Pattern ricorrenti (dedotti dalle fonti sopra):
- Chat laterale + pagina reale visibile (Claude in Chrome, Atlas, Claude Code).
- Raggruppare le tab dell'agente (tab group) per distinguerle da quelle dell'utente.
- Livelli di approvazione (Manual/Auto/Skip) invece di un solo interruttore; pausa obbligatoria su siti sensibili.
- Take-over come pausa su login/CAPTCHA, o come vista interattiva (Browserbase) dove l'utente agisce sulla stessa sessione.

`unknown`: overlay del cursore, bordo colorato, barra "Stop" o scorciatoia di Claude in Chrome, Atlas, Comet: nelle pagine recuperate non c'è descrizione di questi elementi UI (pagina Comet: https://www.perplexity.ai/hub/blog/introducing-comet, solo marketing). Servono screenshot/prova diretta. Pagina Atlas help (agent mode) e articolo Willison: 404.

## 2. Opzioni tecniche di embedding (Linux/WSLg, CDP, login utente)

### Vincolo profilo (vale per tutte)
Da Chrome 136 `--remote-debugging-port/pipe` non sono più rispettati sul data dir di default; vanno accompagnati da `--user-data-dir` non standard, che usa una chiave di cifratura diversa: i dati del profilo vero non sono riusabili (https://developer.chrome.com/blog/remote-debugging-port). Conseguenza: "profilo Chrome vero" via CDP è escluso; i login si riusano solo (a) in un profilo dedicato in cui l'utente accede una volta (il caso `~/.cache/pi-browser/profile` del brief), o (b) via estensione che si attacca al Chrome reale (Playwright MCP `--extension`, Claude in Chrome, Manus). Copiare i cookie del profilo vero: `unknown` (non verificato; la cifratura per-directory lo rende fragile).

### Opzioni
1. Finestra Chrome in modalità app affiancata (stato attuale) + estensione/CDP: fedeltà massima, zero costo di rendering nostro, login del profilo dedicato; nessuna integrazione visiva con la chat. Costo: nessun controllo sul layout.
2. Electron `WebContentsView` (successore di `BrowserView`): vista Chromium dentro `BaseWindow`, `webContents` pilotabile da CDP/`debugger`; migrazione documentata da BrowserView (https://www.electronjs.org/docs/latest/api/web-contents-view · https://www.electronjs.org/blog/migrate-to-webcontentsview). Pro: browser reale dentro l'app, bounds sotto controllo, già in `pi-desk`. Contro: è Chromium di Electron, non Chrome: profilo/sessione separati (`session` Electron); Google blocca l'accesso se il browser è "embedded in a different application" o controllato da automazione (https://support.google.com/accounts/answer/7675428). Latenza/CPU misurate: `unknown`.
3. Tauri + CEF/WebView: ARCHITECTURE.md di Tauri descrive WebView di sistema (WebKitGTK su Linux), non Chromium (https://raw.githubusercontent.com/tauri-apps/tauri/dev/ARCHITECTURE.md; dettaglio CDP su WebKitGTK: `unknown`). CEF è il framework Chromium embeddable (https://raw.githubusercontent.com/chromiumembedded/cef/master/README.md; supporto Wayland/windowless su Linux: `unknown`). Per Google l'accesso da CEF va migrato a OAuth nel browser di sistema (stessa pagina support.google.com). Tauri+CEF come integrazione: `unknown`.
4. Reparenting finestra (X11/XEmbed) di Chrome dentro l'app: in WSLg i client X11 passano da Weston+XWayland e sono remotati via RDP, finestra per finestra (https://raw.githubusercontent.com/microsoft/wslg/main/README.md). Fedeltà alta ma doppio hop RDP; reparent/XEmbed su Chrome moderno e sotto WSLg: `unknown` (non trovata fonte che lo confermi). Non portabile su Wayland puro.
5. Screencast CDP su canvas/immagine: `Page.startScreencast` (sperimentale) con `format` jpeg/png, `quality`, `maxWidth/maxHeight`, `everyNthFrame`, `maxFramesInFlight`, `sendLastFrame`; evento `screencastFrame` con dato base64 + metadati, da confermare con `screencastFrameAck` (https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/json/browser_protocol.json). Pro: funziona con qualsiasi Chrome (anche profilo dedicato, anche in app terminale), l'host può disegnare sopra overlay cursore/bordo/Stop, input rimandato via `Input.dispatch*`. Contro: sono immagini compresse, non il compositor: fedeltà di input/IME/selezione/video/menu nativi `unknown`; latenza e CPU `unknown` (da misurare con `perf.test.mjs`). API marcata experimental.
6. noVNC/KasmVNC: noVNC è un client VNC in browser (https://raw.githubusercontent.com/novnc/noVNC/master/README.md); KasmVNC aggiunge WebSocket e codifica JPEG/WebP con qualità regolabile (https://raw.githubusercontent.com/kasmtech/KasmVNC/master/README.md). Pro: Chrome vero a schermo intero in finestra isolata, input completo. Contro: un X server in più, niente accesso semantico agli elementi per gli overlay (servono coordinate da CDP), CPU di encoding. Cifre: `unknown`.
7. Servizio cloud (Browserbase Live View): iframe interattivo già pronto, ma il browser è remoto: login e IP dell'utente non coincidono, fuori dal vincolo "login propri" locale (fonte in tabella).

### Sintesi (raccomandazione provvisoria, decide l'utente)
- Per "login propri": profilo dedicato (`--user-data-dir`) o estensione sul Chrome reale; non il profilo di default.
- Per "vedere ogni azione entro 1 s + Stop": overlay disegnato dall'host sopra screencast CDP (opz. 5) o sopra WebContentsView (opz. 2); sono le uniche due che danno all'host un punto di aggancio. Servono prove di latenza/CPU prima di scegliere.
- Opzioni 3 e 4: scartare finché non c'è una prova; `unknown` pesa contro.

## 3. Controevidenza: perché l'embedding è andato male
- Login: Google rifiuta il sign-in in browser "controlled through software automation" o "embedded in a different application", e chiede ai dev CEF di migrare a OAuth in browser di sistema / PWA (https://support.google.com/accounts/answer/7675428). Rischio diretto per Electron/CEF con profilo separato.
- Profilo reale non agganciabile: blocco di Chrome 136 (https://developer.chrome.com/blog/remote-debugging-port). Il blocco viene presentato come misura anti-furto di cookie: `unknown` se esista un'eccezione futura (`autoConnect` di DevTools MCP citato nel README ma non verificato nei dettagli).
- Gli stessi prodotti non incorporano: Claude in Chrome, Atlas, Comet, Manus si fanno browser o estensione e usano la finestra reale (fonti in tabella); non ho trovato un prodotto che incorpori un browser dentro la chat dell'agente. Assenza di prova, non prova di fallimento.
- Rischio sicurezza di un agente con login attivi: Anthropic misura 23,6% di successo degli attacchi di prompt injection senza mitigazioni (123 casi, 29 scenari) (https://www.anthropic.com/news/claude-for-chrome) e circa 1% con le difese (https://www.anthropic.com/research/prompt-injection-defenses); OpenAI limita Atlas (no codice, no file, pausa su siti sensibili) (https://openai.com/index/introducing-chatgpt-atlas/). Vale per qualsiasi opzione con login reali: serve conferma per sito (già nella spec) e Stop sempre raggiungibile.
- Sandbox: Chrome DevTools MCP non parte se il client lo chiude in una sandbox che impedisce a Chrome le sue (troubleshooting.md, sopra).
- Post-mortem di embedding falliti in app agentiche (es. progetti chiusi, issue su screencast/CEF): non trovati; `unknown`.

## Gate
URL recuperati (HTTP 200 e letti):
- https://support.claude.com/en/articles/12012173-getting-started-with-claude-in-chrome
- https://support.claude.com/en/articles/12902446-claude-in-chrome-permissions-guide
- https://code.claude.com/docs/en/chrome
- https://www.anthropic.com/news/claude-for-chrome
- https://www.anthropic.com/research/prompt-injection-defenses
- https://openai.com/index/introducing-chatgpt-atlas/
- https://www.perplexity.ai/hub/blog/introducing-comet
- https://manus.im/blog/manus-browser-operator
- https://docs.browserbase.com/features/session-live-view
- https://raw.githubusercontent.com/microsoft/playwright-mcp/main/README.md
- https://raw.githubusercontent.com/browser-use/browser-use/main/README.md
- https://raw.githubusercontent.com/ChromeDevTools/chrome-devtools-mcp/main/README.md
- https://raw.githubusercontent.com/ChromeDevTools/chrome-devtools-mcp/main/docs/troubleshooting.md
- https://developer.chrome.com/blog/remote-debugging-port
- https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/json/browser_protocol.json
- https://www.electronjs.org/docs/latest/api/web-contents-view
- https://www.electronjs.org/blog/migrate-to-webcontentsview
- https://raw.githubusercontent.com/tauri-apps/tauri/dev/ARCHITECTURE.md
- https://raw.githubusercontent.com/chromiumembedded/cef/master/README.md
- https://raw.githubusercontent.com/novnc/noVNC/master/README.md
- https://raw.githubusercontent.com/kasmtech/KasmVNC/master/README.md
- https://raw.githubusercontent.com/microsoft/wslg/main/README.md
- https://support.google.com/accounts/answer/7675428

Non recuperati (404): help.openai.com agent mode Atlas, simonwillison.net dia-and-atlas, playwright-mcp extension/README.md.

Controevidenza cercata: blocco login Google su browser embedded/CEF, blocco profilo di default Chrome 136, limiti sicurezza e sandbox. Post-mortem di prodotti con browser embedded: non trovati.

Famiglie di fonti: documentazione ufficiale di prodotto (Anthropic, OpenAI, Perplexity, Manus, Browserbase), repo/README (Playwright MCP, browser-use, DevTools MCP, noVNC, KasmVNC, CEF, Tauri, WSLg), specifiche (CDP, Chrome blog, Electron), supporto Google. Nessuna fonte indipendente (benchmark, issue tracker, post di terzi).

Unknown: UI esatta (cursore/bordo/Stop) di Claude in Chrome, Atlas, Comet; latenza/CPU/fedeltà di screencast, WebContentsView, noVNC; XEmbed/reparent di Chrome in WSLg; Tauri+CEF e Wayland in CEF; esistenza di un'eccezione al blocco Chrome 136 (`autoConnect`); riuso cookie dal profilo reale; post-mortem di embedding.
