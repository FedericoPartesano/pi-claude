Aggiornato: 2026-12-09 · fase 2

# R1 · herdr-app / herdr / herdr-core

Metodo: `gh api` (nessun clone). Commit studiati: herdr-app `68723d07ab` (2026-12-09), herdr-core `8519dde1a5` (2026-12-09), herdr `fc0f99a5c5` (2026-12-05). Le righe citate sono del file al commit; per i file letti per intero via API (`defaults/AGENTS.md`, `src/SKILL.md`) il numero è la riga del testo scaricato, non verificato su un checkout.

## Verdetto
herdr-app NON ha e NON può avere un pannello browser senza modifiche al nucleo: niente web view, niente HTML/CSS. La richiesta è aperta da settimane (#1082, #853), il maintainer la ha chiusa come "not planned" una volta (#218). Un fork costa scrivere da zero il pannello browser e l'integrazione con GPUI. Rischio alto, vantaggio (terminali persistenti, stato agenti) già ottenibile senza fork con herdr-core/`hc`.

## 1. Stack
- Rust 2024, un'app nativa, non Electron né Tauri. Linguaggio: Rust (`gh api languages` → Rust prevalente). `Cargo.toml:1-5` (workspace: `crates/ghostty-sys`, `crates/herdr-shell`), `Cargo.toml:15-18`.
- UI: GPUI (il framework di Zed) in versione "pre" vendorizzata: `gpui = { package = "gpui-pre", version = "=0.3.14", features = ["render-to-image"] }`, `gpui_platform` con `x11`, `wayland`, `font-kit` (`Cargo.toml`). Cartelle `vendor/gpui-pre*`, `vendor/gpui-kit`, patch in `vendor/PATCHES.md` (ogni patch con marker `HERDR:`, riapplicate a ogni aggiornamento).
- Terminale: libghostty (`vendor/ghostty`, submodule `.gitmodules`, binding in `crates/ghostty-sys`). Zig, simdutf, highway tra le licenze di terzi.
- Mod: JavaScript in QuickJS (`crates/herdr-shell`, `vendor/quickjs-jit-runtime`) che descrive elementi GPUI via "gpui-kit".
- Rendering GPU: README richiede un driver Vulkan funzionante su Linux. Su WSLg va provato: unknown.
- Build: `just build`, `just check` (`cargo test --locked`), `bun` per script (`bun.lock`, `scripts/*.ts`), `scripts/sandbox up|shot|down` per provare la UI Linux in un display isolato (`CONTRIBUTING.md`). Il distribuito è un binario con installer `releases.herdr.dev/app/install.sh`.
- Tre repo, tre ruoli: `herdr-core` (`hc`, demone che possiede i terminali, "Core draws nothing", README:3-6), `herdr-app` (finestra GPUI che si collega al core), `herdr` (runtime originale, TUI a terminale con server/client, `src/server`, `src/ui`, `src/detect`, `src/integration`; è il progetto da 54.9k stelle, lo stesso concetto prima della app).

## 2. Finestre e pannelli; pannello browser con Chromium+CDP?
- Modello: spazio → tab → pannelli; un pannello è un terminale oppure un pannello di una mod (README "A **space** holds work…"). Layout = JSON in `defaults/layouts/*.json` (container con gap, radius, background…). Mod = `mods/<nome>/main.js` o `link.js` + `mod.json` (`defaults/AGENTS.md:199-203`).
- Limiti dichiarati: "You can't: use HTML, CSS, a web view, Node APIs or `setTimeout`; draw outside your block except through overlays" (`defaults/AGENTS.md:36-41`).
- Una mod può: mostrare un terminale vivo in un blocco, eseguire programmi (`exec`), fare fetch di URL, immagini e SVG da file, canvas (`AGENTS.md:36-38,1159-1160`). Quindi un surrogato esiste: la mod che mostra uno screenshot PNG. È lo stesso approccio a frame PNG che il brief scarta come non fedele.
- Un pannello con Chromium vero: serve incorporare una superficie nativa dentro GPUI. #218 e #425 "Mods can't show a web page in a pane (no way to host a native view)": chiuse not_planned. Risposta: "browser is in the roadmap, … probably will be an official mod". #1082 (aperta 2026-11-15, 13 commenti) e #853 (IDE via code-server) chiedono web view con profilo persistente e Wayland; nessuna risposta del maintainer letta. Hint: anche "embed wayland surface" (#1082), #790 "embed existing native terminals".
- Per un Chromium vero in un fork: non c'è un host per superfici native; andrebbe scritto (finestra figlia X11/Wayland sovrapposta o CEF/off-screen render in texture GPUI). Con CDP puoi leggere lo screencast (`Page.startScreencast`) e disegnarlo come immagine in un elemento GPUI (`render-to-image` è abilitato), ma nessun input nativo/IME/focus: lo scrivi tu. Non ho verificato la fattibilità in GPUI: unknown.
- Link handler: root `"link_handlers": ["my-browser", …]` sceglie quali mod aprono i link (`AGENTS.md:340`). Utile per aprire URL nel browser esterno (Chrome in finestra app), non per incorporarlo.
- Regola di progetto: il nucleo resta piccolo, tutto il resto sono mod; chi vuole aggiungere al nucleo deve discuterne col maintainer ("Before you grow the app's core: ask Can", `AGENTS.md` del repo). API mod bloccata (`api/`, `api/released/`, `just api-bless`). Un fork con web view deriva dal nucleo, non è upstreamabile facilmente.

## 3. Terminali persistenti e stato agenti
- `hc` (herdr-core): "runs programs and coding agents in terminals that stay alive after you leave… attach to any terminal and take over" (README:3-4). `hc run --bg --name web bun dev`, `hc ls`, `hc attach web` (Ctrl+\ stacca), `hc read web --lines 100`, `hc run --keep` (ricrea una shell se il programma si perde; non rilancia il task). Chiudere la finestra non uccide i terminali; riavvio del core mantiene l'ambiente (`hc server restart`). Crate `crates/ghostty-vt`, `crates/herdr-core`, `crates/via`.
- Stati agente nell'app: working, blocked (= "waiting for you"), done (finito mentre non guardavi; torna idle quando guardi), idle (README herdr-app; `defaults/AGENTS.md:159-163`). Spazio e tab prendono lo stato più urgente: blocked > done > working > idle. Suoni `done`/`blocked` (`AGENTS.md:950-953`). Sidebar Agenti con "peek" per worker senza pannello.
- Come lo stato viene dedotto (parsing dell'output dello schermo, hook degli agenti, integrazioni per agente): c'è `src/detect/` e `src/integration/` in herdr, non letti: unknown.
- Altro: macchine remote (`--machine`), worktree, `herdr-app do space.new --argv '["claude"]' --task …`, comandi `agent.focus|select|next`, tutto scriptabile.

## 4. Licenza, salute, dolori
Licenza: `LICENSE` = Apache-2.0 testo standard in tutti e tre i repo; `Cargo.toml` `license = "Apache-2.0"`, GitHub SPDX Apache-2.0. Terzi in `THIRD-PARTY-NOTICES` e `licenses/` (QuickJS, Taffy, Wuffs MIT/Apache, Zig, highway BSD-3, simdutf, musl, Unicode, CC0, CC-BY-SA-3.0 per qualche asset). Compatibile col vincolo (Apache/MIT/BSD); CC-BY-SA-3.0 e il suo oggetto (asset?) da verificare prima di ridistribuire: unknown. GPUI è Apache-2.0 (Zed), non ho letto la licenza del crate `gpui-pre`: unknown.

Salute (dati API al 2026-12-09):
| | herdr-app | herdr | herdr-core |
|---|---|---|---|
| creato | 2026-10-16 | 2026-03-27 | 2026-10-16 |
| ultimo push | 2026-12-09 | 2026-12-05 | 2026-12-09 |
| stelle | 4037 | 54912 | 1158 |
| issue+PR aperte | 1077 | 574 | 375 |
- herdr-app: 100 commit in 14 giorni (dal 2026-11-25), ~7/giorno. Versione 0.1.21, 30 contributor, uno (`ogulcancelik`, il "Can") ha 521 commit. Issue aperte 703, chiuse 351, PR aperte 373, bug con label 77.
- 1073/1077 NON è un segnale di abbandono: il repo è attivissimo. È un segnale di domanda alta e di triage che non regge (molti +1, richieste di feature, PR da terzi non unite: "layouts and mods Herdr ships take fixes only", `CONTRIBUTING.md`). Un singolo maintainer: bus factor 1. Il progetto invita a fare mod e layout, non PR di feature.
- Dolori: web view/HTML/3D (#1082), IDE in pannello (#853), immagini Kitty a 1–2 fps (#498), port forward remoti (#1307), vista remota da browser (#1707), embed terminali (#790), iOS Tailscale (#1760). Linux: richiede Vulkan; stato su WSLg: unknown.
- Nota su `hc`: mentre l'app è giovane (0.1.x, API mod "locked" ma app in sviluppo rapido), il rischio di divergenza da un fork è alto: ~7 commit/giorno da rifondere.

## 5. Costo di un fork per un'app per Pi
Riusare (gratis, Apache-2.0): `hc` come demone terminali (senza fork, binario installato), modello spazi/tab/pannelli, sidebar agenti con stato blocked/done, comandi scriptabili, libghostty per il terminale, tema, installer.
Riscrivere o aggiungere:
- Pannello browser: host nativo di Chromium (o CEF) in GPUI con input, focus, IME, resize, profilo utente, CDP. È la parte difficile e nessuno la ha ancora fatta in questo repo.
- Chat di Pi: nessuna chat strutturata (messaggi, passi, immagini); il pannello è un terminale. Si può lanciare `pi` in un terminale hc (zero codice) o scrivere un pannello mod che parli `pi --mode rpc`.
- Evidenziazione azioni, stop, presa di controllo: logica nostra, sopra CDP (già in `extensions/browser*`).
- Stato agente per Pi: serve un segnale blocked/done: da capire come lo ricava l'app: unknown.
- Mantenere il fork contro ~7 commit/giorno e 100 patch GPUI: costo continuo alto; GPUI "pre" con vendor patch non ha una API stabile fuori da Zed.
- Stima qualitativa (non misurata): host browser GPUI 4–8 settimane con forte incertezza sulla resa Wayland/WSLg; chat+barre 2–3 settimane. Da non prendere come dato.
Alternative più economiche, da valutare in R2/R3: (a) herdr-app senza fork + mod che mostra screenshot CDP (limite: frame, non fedele, ma già "entro 1 s"); (b) herdr-app e Chrome in finestra app affiancati dalle regole di layout del compositore (nessun codice); (c) estendere `pi-desk` (Electron: Chromium vero e CDP già presenti).

## 6. "Shape by asking"
Sì, ed è il cuore del progetto, ma non come finestre generate: l'agente MODIFICA file di layout e mod, l'app li ricarica.
- `CONTRIBUTING.md`: "Herdr is built to be changed by your agent… build it". Le issue che chiedono una mod o ciò che una mod fa già vengono chiuse.
- `defaults/AGENTS.md` (1518 righe) è riscritto in `~/.config/herdr-app` a ogni avvio, così l'agente dell'utente sa cosa può fare (`AGENTS.md` del repo, "The guide users' agents read"). `herdr-app --skill` stampa il manuale della finestra (`src/SKILL.md`). `cargo test` controlla che `AGENTS.md` nomini ogni comando e chiave di `settings.json`.
- Flusso: l'utente chiede, l'agente duplica un layout/mod (`mod.clone`, `layout.clone`), edita `mods/<nome>/main.js` o `layouts/*.json`, salva = ricarica; poi `herdr-app check <mod>` (carica e renderizza una volta) e `herdr-app status` (errori di mod/file). I file di fabbrica si sostituiscono a ogni avvio; le copie personali no (`src/SKILL.md:208-209`).
- Quindi la "forma" della finestra è dichiarativa (JSON + JS GPUI), generata/edita dall'agente, non UI generata a ogni richiesta.
- Mod = codice fidato, nessun sandbox: eseguono programmi, leggono file, usano la rete (`docs/mods.md`, `docs/security.md`).

## Unknown
- Come lo stato blocked/done viene rilevato (`herdr/src/detect`, `src/integration`, hook per Claude Code), e se `claude -p`/Pi lo emettono.
- Se l'app parte su WSL2/WSLg (Vulkan via dzn/llvmpipe?) e a che frame rate; non provata.
- Fattibilità e costo reali di un host Chromium/CEF in GPUI; nessuna prova di terzi trovata in questo repo (ricerca codice API non utile).
- Licenza di `gpui-pre`/vendor e degli asset CC-BY-SA-3.0.
- Roadmap ufficiale "browser come mod ufficiale" (#218): nessuna data; risposta del maintainer a #1082 non letta (13 commenti, letti i primi).
- Numeri esatti di righe Rust e dimensione del binario.
- Rilascio `herdr` (runtime TUI) e suo uso come libreria: non studiato a fondo.
