# Changelog

## [0.46.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.45.0...pi-claude-v0.46.0) (2026-12-16)


### Features

* /now sposta in background anche subagent, team e parallel ([57b0b81](https://github.com/FedericoPartesano/pi-claude/commit/57b0b810ed78f92b1b72476773cda8c5a99968ca))

## [0.45.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.44.0...pi-claude-v0.45.0) (2026-12-16)


### Features

* **chat:** riga animata e secondi mentre opus riscrive il goal ([b1d6a80](https://github.com/FedericoPartesano/pi-claude/commit/b1d6a805f302fc5d17c0c0d458e06afd76e3d235))
* togli terminal-browser dal prompt nei terminali rc senza herdr né tmux ([3095260](https://github.com/FedericoPartesano/pi-claude/commit/3095260ff64d4f8494272b44ab9b90e1f51067c2))

## [0.44.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.43.1...pi-claude-v0.44.0) (2026-12-11)


### Features

* **browser:** selettori per ruolo e nome, act a più passi, errore se il bersaglio è coperto ([fb657f2](https://github.com/FedericoPartesano/pi-claude/commit/fb657f289c4d8f8f5b624a70afae7488f9b023d8))

## [0.43.1](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.43.0...pi-claude-v0.43.1) (2026-12-11)


### Bug Fixes

* **secrets:** in modalità senza permessi niente conferma sui comandi con segreti ([28484fb](https://github.com/FedericoPartesano/pi-claude/commit/28484fb397e1c90a82fdacbe5c4a13b5a4aa807a))

## [0.43.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.42.0...pi-claude-v0.43.0) (2026-12-11)


### Features

* **browser:** stato, stop e take-over anche sulla colonna di terminal-browser nella chat ([de1dd2d](https://github.com/FedericoPartesano/pi-claude/commit/de1dd2d530d008db9303da4e43a71c54ccc37356))

## [0.42.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.41.0...pi-claude-v0.42.0) (2026-12-10)


### Features

* **browser:** l'agente apre terminal-browser da solo nella colonna della chat nuova ([340b52f](https://github.com/FedericoPartesano/pi-claude/commit/340b52fbf6da2bdb8ad44469ddc20380cd53eaca))

## [0.41.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.40.1...pi-claude-v0.41.0) (2026-12-10)


### Features

* **blocks:** richiami dei blocchi con perché, esito e bilancio in token ([512669f](https://github.com/FedericoPartesano/pi-claude/commit/512669f4332ca239b3f27800aa69ef5a0ea8e429))
* **browser:** vista live con stato, stop e take-over, e /tb (terminal-browser) nella chat nuova ([e67ceb4](https://github.com/FedericoPartesano/pi-claude/commit/e67ceb4b758a1334c421beb3ceed374878aa7e26))


### Bug Fixes

* **browser:** il test della vista live passa nel job pi-ui, dove pi-tui esiste ([0c24155](https://github.com/FedericoPartesano/pi-claude/commit/0c241557b51f6e2c768e905e8dc0f8971ad75c39))
* **ci:** il job extensions installa pi-tui per i test della vista live ([e43ac2e](https://github.com/FedericoPartesano/pi-claude/commit/e43ac2e66fc6ab8657127fa367c7be5b20572af1))

## [0.40.1](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.40.0...pi-claude-v0.40.1) (2026-11-30)


### Code Refactoring

* extensions/blocchi.ts diventa extensions/blocks.ts ([8e63413](https://github.com/FedericoPartesano/pi-claude/commit/8e6341396180b0b6961dca5e8898a72a70a4d483))

## [0.40.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.39.0...pi-claude-v0.40.0) (2026-11-30)


### Features

* **goal:** opus riscrive goal e prompt con la conversazione (/goal, alt+i, --now) ([6f8d248](https://github.com/FedericoPartesano/pi-claude/commit/6f8d248fb71696e06d10245e8ad5da9a4f337d24))


### Bug Fixes

* comandi, sottocomandi e flag solo in inglese (/blocks, /auto pause|continue|note, /vault rules, /browser close) ([757431f](https://github.com/FedericoPartesano/pi-claude/commit/757431fd66d8ec531b1df0f68345957c01baff33))
* **recall-nudge:** conta anche le ricerche dentro codemode e non accetta fatti di altri elementi ([1f8e1c9](https://github.com/FedericoPartesano/pi-claude/commit/1f8e1c99b5dd9bb838d06477114a9f1cf41aedec))

## [0.39.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.38.0...pi-claude-v0.39.0) (2026-11-24)


### Features

* **blocchi:** grafo su canvas con force-graph, vicini accesi al passaggio del mouse ([cc2871c](https://github.com/FedericoPartesano/pi-claude/commit/cc2871cf3645d76279f79bdeb04a320c13d02072))
* **blocchi:** vista a grafo dei blocchi con collegamenti e ricerca ([23df930](https://github.com/FedericoPartesano/pi-claude/commit/23df9308483c239399525ccce0e2be4b1c2a15e0))
* **doctor:** comando pi doctor che controlla l'installazione e ripara ciò che manca ([3c2062b](https://github.com/FedericoPartesano/pi-claude/commit/3c2062b12b50c5d49faae8e41e112556ff9ad78e))
* **pannello:** barra bc col contesto contato da billion-context ([aaf1701](https://github.com/FedericoPartesano/pi-claude/commit/aaf1701a9dbdd4e5636fac206a9eed9cfdfcf61e))
* **pannello:** indicatore esplicito di billion-context attivo o spento ([1122b6f](https://github.com/FedericoPartesano/pi-claude/commit/1122b6fcd2c4869396b16e87fc3e5f7d73b97da3))


### Bug Fixes

* blocchi apre il browser su Windows ([f0c95f8](https://github.com/FedericoPartesano/pi-claude/commit/f0c95f8164de29d7a7568f7d58d9244171de0d6f))
* **doctor:** confronto delle impostazioni senza badare all'ordine delle chiavi ([43103a0](https://github.com/FedericoPartesano/pi-claude/commit/43103a047a63b6d735fe606299c451080ccdac0c))
* **setup:** gli array di acp.json restano array ([f6d22cb](https://github.com/FedericoPartesano/pi-claude/commit/f6d22cbea91fe7445d2dbdd0b92f5e088f21fe6d))

## [0.38.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.37.2...pi-claude-v0.38.0) (2026-11-24)


### Features

* **archivio:** search_context aggiunge costanti dei file e brani esatti dei messaggi compressi ([35b6c82](https://github.com/FedericoPartesano/pi-claude/commit/35b6c82ce506ad51944e7d9eaa0d9a590eb3d42b))
* **blocchi:** pagina web locale con i blocchi della memoria in tempo reale e decompressione al clic ([2d7dbb8](https://github.com/FedericoPartesano/pi-claude/commit/2d7dbb85065f6b59cdb66f7bd6494a1cf002d421))
* compressione del contesto guidata dal modello (billion-context) attiva di serie ([392a7a2](https://github.com/FedericoPartesano/pi-claude/commit/392a7a21e840a126453f7324b6771196d7def6de))
* l'archivio recupera anche i messaggi compressi da billion-context ([43fe0a7](https://github.com/FedericoPartesano/pi-claude/commit/43fe0a7af7ce2a030d10bf8bdab5b41fc18d1fba))
* se il modello risponde «non lo so» su contesto compresso senza aver cercato, Pi lo fa cercare una volta ([e5ec912](https://github.com/FedericoPartesano/pi-claude/commit/e5ec91257adc32a57757bdc747378574c88e8aca))


### Bug Fixes

* **eval:** scorer del pagliaio più fedele (valori aggiornati, astensioni, proposte lette dalla sessione) ([41c447c](https://github.com/FedericoPartesano/pi-claude/commit/41c447c8200d31245d3a51aa2aec59a9cc4c21ca))
* il bridge non perde processi claude dopo una compressione e conserva i risultati dei tool alla ripresa ([ed4f21d](https://github.com/FedericoPartesano/pi-claude/commit/ed4f21d8b622d66cd5f2f103df460830b7b117d9))
* il pannello dei processi trova il pid anche su macOS ([8cd3fbc](https://github.com/FedericoPartesano/pi-claude/commit/8cd3fbc665225fa0c55c1320d7fb32ba3bc852a3))
* il worker degli embedding non tiene più vivo Pi quando è inattivo ([bb5d60b](https://github.com/FedericoPartesano/pi-claude/commit/bb5d60b38f2d5edc0a6790fd3278b8db092aa7fd))
* l'archivio riporta anche l'aggiornamento di un fatto, non solo il valore vecchio ([2ee5b0b](https://github.com/FedericoPartesano/pi-claude/commit/2ee5b0b8d2f8902c58eca98ce4b845bc76ed7d7b))
* **recall-nudge:** decompress di un blocco sempre su file e più astensioni riconosciute ([b88fbe2](https://github.com/FedericoPartesano/pi-claude/commit/b88fbe254ab89a5b11dec11036ad95625b1637f8))

## [0.37.2](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.37.1...pi-claude-v0.37.2) (2026-11-18)


### Bug Fixes

* il segnaposto .url dei segreti passa il controllo dell'host ([467f8cf](https://github.com/FedericoPartesano/pi-claude/commit/467f8cf2b6e5cd454786cc7f1fe5c89884dde449))

## [0.37.1](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.37.0...pi-claude-v0.37.1) (2026-11-18)


### Bug Fixes

* i dialog del prototipo non vengono più sostituiti dagli avvisi e ctrl+c li annulla ([094d878](https://github.com/FedericoPartesano/pi-claude/commit/094d8789b7e51b7749868decd2c0b34299e30b18))

## [0.37.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.36.0...pi-claude-v0.37.0) (2026-11-18)


### Features

* il tool secret salva credenziali dalla chat con campi mascherati ([b093ecf](https://github.com/FedericoPartesano/pi-claude/commit/b093ecf4b0b461774534a88be791c0eba23a0d1c))
* segreti nella chat con segnaposto, tool secret e askpass per sudo ([c842a76](https://github.com/FedericoPartesano/pi-claude/commit/c842a7662cc19597e959c25ad265a29806cfc642))


### Bug Fixes

* perf-harness carica da solo gli import di chat.mjs ([b3458d3](https://github.com/FedericoPartesano/pi-claude/commit/b3458d3a517b9364a51ed08e4dc58139e222ca43))

## [0.36.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.35.0...pi-claude-v0.36.0) (2026-11-17)


### Features

* **chat:** fasi del turno nella barra di stato e note del bridge su api_retry e limite d'uso ([7dea8dd](https://github.com/FedericoPartesano/pi-claude/commit/7dea8ddae951f956f5b31f8457d3ad0e9338205f))

## [0.35.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.34.0...pi-claude-v0.35.0) (2026-11-17)


### Features

* **chat:** cornice sottile per questionari e dialog ([102013b](https://github.com/FedericoPartesano/pi-claude/commit/102013b1b1e9bdb611f6d4617b8d10ecb91f852f))

## [0.34.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.33.0...pi-claude-v0.34.0) (2026-11-17)


### Features

* **bug:** passo n/6 nei dialog di /bugreport e gravità con descrizione ([32c24d6](https://github.com/FedericoPartesano/pi-claude/commit/32c24d62a782ba2a8a134c9c711962926446103e))

## [0.33.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.32.1...pi-claude-v0.33.0) (2026-11-17)


### Features

* **chat:** grafica rifatta per domande e wizard ([7017456](https://github.com/FedericoPartesano/pi-claude/commit/7017456d63254b46b11879d2a528feaa3041fadb))

## [0.32.1](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.32.0...pi-claude-v0.32.1) (2026-11-17)


### Bug Fixes

* **bridge:** niente «No response requested» dopo la ripresa di una sessione ([dd3bab0](https://github.com/FedericoPartesano/pi-claude/commit/dd3bab06a7088669de2e817489ead2ddd099ceb7))

## [0.32.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.31.0...pi-claude-v0.32.0) (2026-11-17)


### Features

* **chat:** sezioni sub-agenti e processi nel pannello, cockpit di /auto rifatto, sub-agenti nel pi predefinito ([b22b352](https://github.com/FedericoPartesano/pi-claude/commit/b22b35202c05d47b2605a1712215056570fca798))
* skill integrate in pi con router, auto con paperclip e pi-team, pannello e footer ([6c6afbb](https://github.com/FedericoPartesano/pi-claude/commit/6c6afbbf9cf519fa50c571a3afdbb7e28bdb380b))


### Bug Fixes

* test di pi-full col percorso corretto di subagent/index.ts ([f65de11](https://github.com/FedericoPartesano/pi-claude/commit/f65de115cb097c4969e774ba9ed4cd909cd2fd47))

## [0.31.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.30.0...pi-claude-v0.31.0) (2026-11-12)


### Features

* **chat:** copia dei blocchi di codice, dell'ultima risposta e selezione di righe con il mouse ([2c47e76](https://github.com/FedericoPartesano/pi-claude/commit/2c47e7695c1bd0113464582c0a35a94580e40fe4))

## [0.30.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.29.0...pi-claude-v0.30.0) (2026-11-12)


### Features

* **auto:** cockpit a quattro schede, chat a scomparsa, studio con critici ([cba2655](https://github.com/FedericoPartesano/pi-claude/commit/cba26555edc15bed1b31258f8250ccec3b3b241e))
* **auto:** cockpit a schermo intero per seguire e guidare /auto ([446858c](https://github.com/FedericoPartesano/pi-claude/commit/446858c2d7ab3b8bd51c0685bd4cae5db539127a))
* **auto:** cockpit con fasi, pensiero live, studio e prassi; chat sempre aperta ([75907a5](https://github.com/FedericoPartesano/pi-claude/commit/75907a5ea4830138deff39bdb375c69f3802fde3))
* **auto:** contatori locali del cockpit per il falsificatore della forma ([aa4f7a0](https://github.com/FedericoPartesano/pi-claude/commit/aa4f7a0d7e98ac6e60a794decd0fe253cc20d050))
* **auto:** tool auto per il modello e chat nel cockpit ([a6b3c8f](https://github.com/FedericoPartesano/pi-claude/commit/a6b3c8f258ff6403edcc970a28f79d040e03e6c2))
* il timer del cockpit ridisegna solo la testata (cockpitHead) ([1eddff0](https://github.com/FedericoPartesano/pi-claude/commit/1eddff0228903d5086704e05aa14556c0604c641))
* layout del cockpit adattivo a 40 colonne, testata e tasti mai oltre il terminale ([34de7f2](https://github.com/FedericoPartesano/pi-claude/commit/34de7f24e340b017bd4aba97bfe2a9f49289eda4))
* passo in diretta del cockpit con ultimi 5 tool e conteggio dei precedenti ([358bf30](https://github.com/FedericoPartesano/pi-claude/commit/358bf30d0dfa554ad5a0e1f8309cb9bceac8278a))
* requisiti con ultimo check fallito in rosso nell'elenco del cockpit ([9a8825c](https://github.com/FedericoPartesano/pi-claude/commit/9a8825c4c5f2919ebd26139af5e325135546ebd3))
* riga dei tasti contestuale con «in attesa» (keyHints) ([febf92f](https://github.com/FedericoPartesano/pi-claude/commit/febf92fd4f6b1409ae28eef5c8622a2afe21fea0))
* RIVEDI con «passo k di n», esito e navigate condivisa con la chat ([ddfbad5](https://github.com/FedericoPartesano/pi-claude/commit/ddfbad52ee3a33259ceb0bfca322eace503c3d48))
* stati vuoti e anomali del cockpit (assente, illeggibile) con messaggio e tasto utile ([2a7b45e](https://github.com/FedericoPartesano/pi-claude/commit/2a7b45e1d1514e32711770b8074efc0fd65e90a5))
* testata del cockpit di auto a una riga con fase dal diario, salute e fermo da ([17f59b2](https://github.com/FedericoPartesano/pi-claude/commit/17f59b23c6b58c30d96147d71b66b9a88ceb6e4f))


### Bug Fixes

* la riga di avanzamento del cockpit non spezza le sequenze ANSI ([c59a08f](https://github.com/FedericoPartesano/pi-claude/commit/c59a08fa4221311d3d5b1d81e78565d5a865c4b3))

## [0.29.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.28.0...pi-claude-v0.29.0) (2026-11-11)


### Features

* **pi-ui:** attività in background sotto la chat, reset e previsione d'uso nel pannello; invio immediato senza interruzioni ([1a8be45](https://github.com/FedericoPartesano/pi-claude/commit/1a8be45536c9b3e952d217a7e957bcd8501a9349))

## [0.28.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.27.0...pi-claude-v0.28.0) (2026-11-11)


### Features

* **prototype:** invio immediato su alt+d (PI_NOW_KEY), tolti alt+i e alt+n in conflitto con whkd ([95de2f3](https://github.com/FedericoPartesano/pi-claude/commit/95de2f36ab722a1825b09ab49517197343086588))

## [0.27.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.26.0...pi-claude-v0.27.0) (2026-11-11)


### Features

* **auto:** documenti di progetto, skill e strumenti di Pi nei passi, pannello AUTO ([bc9596a](https://github.com/FedericoPartesano/pi-claude/commit/bc9596ad2b7212eae9c964d37eda089ae6553c52))

## [0.26.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.25.0...pi-claude-v0.26.0) (2026-11-11)


### Features

* invia subito come Claude Code, coda in fondo alla chat, comandi in inglese ([df3bd0d](https://github.com/FedericoPartesano/pi-claude/commit/df3bd0da23c0f9bb620e99ee622469af20266869))

## [0.25.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.24.0...pi-claude-v0.25.0) (2026-11-09)


### Features

* /auto, auto mode con un processo figlio per passo su branch auto/&lt;slug&gt; in una worktree ([d66e0bf](https://github.com/FedericoPartesano/pi-claude/commit/d66e0bf9a8236ee5ff935d6e4593c67b0c0b2d63))


### Bug Fixes

* suggerimenti RPC sempre presenti anche con estensioni che riscrivono il system prompt ([f93feda](https://github.com/FedericoPartesano/pi-claude/commit/f93feda4235fe43e604dd1db325b465537fcef9c))

## [0.24.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.23.0...pi-claude-v0.24.0) (2026-11-09)


### Features

* modello fable nel provider claude-code ([0293305](https://github.com/FedericoPartesano/pi-claude/commit/0293305a522345b4dbe62985b3f9d4ae3de59495))
* prototipo con /model, suggerimenti via rpc-suggest, sblocco working e toast che si chiudono ([28ebd40](https://github.com/FedericoPartesano/pi-claude/commit/28ebd40041ddcc8e0164c83ffb5ce4642f2a351f))
* skill agent-skills ed ecc integrate nel pacchetto (nascoste, richiamabili con /skill:nome) ([8edb67c](https://github.com/FedericoPartesano/pi-claude/commit/8edb67c2df8b20070f816a9170ee702544fbd0fb))


### Bug Fixes

* embedder unico per processo, niente SIGABRT di onnxruntime nell'analisi del vault ([f48d976](https://github.com/FedericoPartesano/pi-claude/commit/f48d9761fae787651475dc215134397613db381a))

## [0.23.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.22.0...pi-claude-v0.23.0) (2026-11-09)


### Features

* questionari del prototipo in una card unica con schede, scelta multipla, anteprima e revisione; fix riga working dopo /custom-reload ([2ec96df](https://github.com/FedericoPartesano/pi-claude/commit/2ec96df8aee21dddce096067905def0795c320dc))

## [0.22.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.21.0...pi-claude-v0.22.0) (2026-11-09)


### Features

* prototipo con pagina di caricamento e barra di avanzamento, picker /resume con ricerca, badge versione e cartella, ATTIVITÀ sopra ESTENSIONI ([b801d5c](https://github.com/FedericoPartesano/pi-claude/commit/b801d5c36f10aad140119f9fc30425de9e5f24a3))

## [0.21.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.20.0...pi-claude-v0.21.0) (2026-11-09)


### Features

* prototipo con barra ▍ sui messaggi, schede tool, monitor test compatto e archivio/memoria in CONTEXT; fix toast e duplicati nel pannello ([7f75b01](https://github.com/FedericoPartesano/pi-claude/commit/7f75b01d20a7eb1ef7fa3108c8a32c011fdca6a7))

## [0.20.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.19.0...pi-claude-v0.20.0) (2026-11-09)


### Features

* estensione ste (stile ASD-STE100, spenta di default) con misura in eval/ste ([a1877d3](https://github.com/FedericoPartesano/pi-claude/commit/a1877d30f0004deb728633e3109bed66700e7de0))
* il prototipo RPC diventa la UI predefinita ufficiale (pi lancia il prototipo, --classic per la vecchia) ([79fcd4a](https://github.com/FedericoPartesano/pi-claude/commit/79fcd4a52d1be4a0ddc414309e642c2c1ba738ab))


### Bug Fixes

* diff del prototipo RPC, tetto di 7 righe per tipo (prima le aggiunte sparivano nei diff lunghi) ([88dc26a](https://github.com/FedericoPartesano/pi-claude/commit/88dc26a0418ec41ce7a7b27868d0778335498561))
* la memoria aspetta le richieste in corso prima di chiudere il worker (abort nativo di onnxruntime) ([504d8b4](https://github.com/FedericoPartesano/pi-claude/commit/504d8b4b4b1f22e950b78ce68e421bb6f5cb3a8b))
* meno CPU e eco più rapida con la UI accesa (auto-dream all'avvio, clamp del pensiero solo sui messaggi con pensiero) ([8acc5fa](https://github.com/FedericoPartesano/pi-claude/commit/8acc5fa9a5ab41c3e9bafe814d13f6d403365926))

## [0.19.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.18.0...pi-claude-v0.19.0) (2026-11-05)


### Features

* tool lancia per job in background con avviso di fine, spento di default (/jobs, PI_JOBS=1); banco degli sleep ([4bd462b](https://github.com/FedericoPartesano/pi-claude/commit/4bd462b88a7d208b0245d29a236ace28e77c9e6f))

## [0.18.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.17.0...pi-claude-v0.18.0) (2026-11-05)


### Features

* il tool richiama dell'archivio è spento di default (PI_ARCHIVE_TOOL=1 lo accende); misura del braccio F ([c3dbea0](https://github.com/FedericoPartesano/pi-claude/commit/c3dbea046c7cc0eae39c21743269d0a4566171f1))

## [0.17.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.16.0...pi-claude-v0.17.0) (2026-11-05)


### Features

* la barra sleep mostra i processi vivi del comando (pid, durata, CPU) ([e8f2c3a](https://github.com/FedericoPartesano/pi-claude/commit/e8f2c3ad43182f9a5db6ec686c39e9ffe9213e7c))

## [0.16.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.15.0...pi-claude-v0.16.0) (2026-11-04)


### Features

* /btw per domande laterali e invio immediato della coda (ctrl+enter, alt+n, /now) ([8c2d909](https://github.com/FedericoPartesano/pi-claude/commit/8c2d909168fe47f642ea1b39c1d10e1e731972b3))
* /bugreport propone i crash non segnalati all'avvio e riconosce i bug di Pi nella chat ([2130716](https://github.com/FedericoPartesano/pi-claude/commit/2130716da4d2ef8ed899fbde743401121dd21cb3))
* /bugreport, modal per segnalare un bug con pacchetto locale e invio al server dei bug ([4fbf2b7](https://github.com/FedericoPartesano/pi-claude/commit/4fbf2b78fc88a47d73917a8df46477853b3c88b7))
* /bugs apre una pagina nel browser per leggere, risolvere ed eliminare i bug ([3d2aeaf](https://github.com/FedericoPartesano/pi-claude/commit/3d2aeaf3bdef3a2cdf73fe8be5c526e86fa368ef))
* /bugs, solo l'admin legge i bug ricevuti (login con password sul server dei bug) ([db98c49](https://github.com/FedericoPartesano/pi-claude/commit/db98c499d829046c4886f1c0fa54fc29caa6f125))
* /goal works autonomously until an objective is verified ([9aaef99](https://github.com/FedericoPartesano/pi-claude/commit/9aaef99b8ce6235cbf99e018135df961cd8c06b2))
* /loop repeats a prompt on an interval or at the model's pace ([e01cf7f](https://github.com/FedericoPartesano/pi-claude/commit/e01cf7ff9f0987987a2817c05fa54132467e592b))
* /title dà un nome alla chat per tab e sessione, con titolo automatico ([ff05c0c](https://github.com/FedericoPartesano/pi-claude/commit/ff05c0c5c4395d1550a7000c6f17b807594f1426))
* add install script and repo-relative pi-full ([410b91d](https://github.com/FedericoPartesano/pi-claude/commit/410b91dab347f3eda4e86c79283dd50accdf922d))
* **advisor:** /advisor on|off with ADVISOR footer badge, native Claude Code advisor for Haiku ([58a60af](https://github.com/FedericoPartesano/pi-claude/commit/58a60afe480d6c9c319169c505b72eb370704e4d))
* archivio della storia compattata con tool richiama e recupero automatico ([864de71](https://github.com/FedericoPartesano/pi-claude/commit/864de713f0d8a68df4fb07b6a4cbb30ae0b266e3))
* barra di avanzamento per i timeout di bash, di timeout N e degli agenti del team ([4d87200](https://github.com/FedericoPartesano/pi-claude/commit/4d87200ffdb4c2eda5637e13d14cbadb1f4ce540))
* **bridge:** salva in locale la richiesta rifiutata dal modello (refusal) ([647e307](https://github.com/FedericoPartesano/pi-claude/commit/647e307df7323e07eafed5504feb6180cc449140))
* **browser, pi-desk:** see what Pi acts on, point at an element for Pi, downloads Pi can list, DevTools ([a04af3d](https://github.com/FedericoPartesano/pi-claude/commit/a04af3d2f7303ecbdb397e898c56ab6b2a0ff2d2))
* **browser:** pi-browser phase 1 — a Chrome Pi drives and you see, read as a compact accessibility snapshot ([7181f39](https://github.com/FedericoPartesano/pi-claude/commit/7181f39c59bd85d67b4d59760d51a5658e86121a))
* **bug:** upload indicator in the footer and a toast when the report is sent ([9d443eb](https://github.com/FedericoPartesano/pi-claude/commit/9d443eb38294661803124f6da0bf66cc0cee8ef9))
* colonna con il log dal vivo dei membri del team; fix: i test di pi-team senza pi.events ([7e2650b](https://github.com/FedericoPartesano/pi-claude/commit/7e2650b2069dc53a27f9c06a47004adf4e08f859))
* deep recall memory (local embeddings, hybrid recall, bounded injection) ([3140b37](https://github.com/FedericoPartesano/pi-claude/commit/3140b3706d2471f7dbdaf751ac716f13a5acfa4b))
* **desk-link:** a terminal Pi's status line in Pi Desk, and its permission questions answered from the app ([9efd6a8](https://github.com/FedericoPartesano/pi-claude/commit/9efd6a81e8524ce34f205ee1120c181af1f17126))
* **desk-link:** write into a Pi running in a terminal from Pi Desk ([c023ab5](https://github.com/FedericoPartesano/pi-claude/commit/c023ab5bcfdd79528babbd9f6e2530dfb31ee8e5))
* **eval:** 20 round-2 tasks (12 yaml, 8 marked), tasks sharing an issue dropped ([7f14f5a](https://github.com/FedericoPartesano/pi-claude/commit/7f14f5ac9555e6212eb5c696d4836b87c4e94823))
* **eval:** mine round-2 tasks from real fixes with hidden tests ([84e3538](https://github.com/FedericoPartesano/pi-claude/commit/84e3538ea644316090cb0acca11e095bc5f4d1d2))
* **eval:** overage guard, pi-full extensions and Claude Code effort for round 2 ([902e261](https://github.com/FedericoPartesano/pi-claude/commit/902e261c2e3d75bfd0a02ae4e7b4e16cf9919aa5))
* **eval:** round 2 — Pi vs Claude Code on 20 real bug fixes and taught memory ([f441f87](https://github.com/FedericoPartesano/pi-claude/commit/f441f87a58a5724c9108852d44b4d0c9f481124e))
* **eval:** round-2 memory arm, Claude Code auto-memory vs Pi /dream ([2127dae](https://github.com/FedericoPartesano/pi-claude/commit/2127daec671a994d7815b38e1c56578ec60d994e))
* **eval:** round-2 report, and its tests in CI ([e65b7e6](https://github.com/FedericoPartesano/pi-claude/commit/e65b7e6a91b414ad2a0330ebccc44bd94b1643bc))
* **eval:** round-2 runner for Claude Code and pi-full ([8fee5b5](https://github.com/FedericoPartesano/pi-claude/commit/8fee5b55b34f35c7db0ec11fe7c56af2d6f9698b))
* **eval:** round-2 task verdict from target tests and baseline ([4c3b952](https://github.com/FedericoPartesano/pi-claude/commit/4c3b952628f98ea51c9d39edfaedc84497e331a3))
* **goal:** --metric runs the goal as experiments: better rounds are committed on the goal's branch, the rest stashed ([0ce09b1](https://github.com/FedericoPartesano/pi-claude/commit/0ce09b14ac90d6619bb77658515cdcdc06051d1b))
* **goal:** see whether a goal runs, what it does and how far it is; fix(pi-ui): typing lag ([c73ba72](https://github.com/FedericoPartesano/pi-claude/commit/c73ba724bf789f8159183b726f896172d493b62b))
* **goal:** visible state and progress; fix(pi-ui): typing lag ([69da00b](https://github.com/FedericoPartesano/pi-claude/commit/69da00bbaa3f62146ab6437bd72ead810f9985d3))
* **graph:** /graph opens one tabbed window (Stato, Interroga, Nodi, Report, Lavoro) ([e59e1d3](https://github.com/FedericoPartesano/pi-claude/commit/e59e1d3f604b1b8ca7f1ccb278cbac26e1de8c5b))
* **graph:** /graph project graph with tools, prompt summary, workspaces and tsconfig aliases ([f5880bf](https://github.com/FedericoPartesano/pi-claude/commit/f5880bf894a9d69ab755ca80cc7b29bd311c26ee))
* **graph:** fixed modal with progress, live log and cache counter for build and semantic jobs ([96eddae](https://github.com/FedericoPartesano/pi-claude/commit/96eddae407463dde21ef072835fa50de04fa9ba3))
* **graph:** GRAFO section in the side panel; graph in prompt and tools only when fresh, checked at startup and after build ([6d09099](https://github.com/FedericoPartesano/pi-claude/commit/6d09099f5c5b8519f84bb61e51a0ea53a57b6cdc))
* **graph:** Graphify engine with menu, progress panel, noise filter and Claude Code semantic pass; custom engine kept (PI_GRAPH_ENGINE=custom) ([89cc609](https://github.com/FedericoPartesano/pi-claude/commit/89cc609756d551353b4bb6ed7f3a2e128d9841f8))
* **graph:** html command in the Stato tab, creates and opens the interactive graph ([aeaf501](https://github.com/FedericoPartesano/pi-claude/commit/aeaf5016349af6b447d0e548dcecf8956d2d7780))
* **graph:** single update command, modal with Lavoro and Interroga tabs ([e0670a1](https://github.com/FedericoPartesano/pi-claude/commit/e0670a10143329c282e0380de95eead6a25f370f))
* **graph:** themed modal with colored progress, formatted answers and graph info in the title ([619ba14](https://github.com/FedericoPartesano/pi-claude/commit/619ba1447abf47bed325da2163bb3cf2a5590988))
* guardia dei todo, avvisa il modello quando la lista è rimasta indietro ([f5a0e37](https://github.com/FedericoPartesano/pi-claude/commit/f5a0e377f884af51b40ae478b0b57d989d3c7a5c))
* guards (hidden Unicode, concurrent sessions, supply chain, destructive commands), /goal --metric, /land ([5c27941](https://github.com/FedericoPartesano/pi-claude/commit/5c2794199f50a1966f978c3d14aba5cc6d51de81))
* **guards:** a file another session (or the user) just changed is re-read before Pi writes it ([212cc73](https://github.com/FedericoPartesano/pi-claude/commit/212cc73b9a79104cf9000ef983e3e8d0edec46f4))
* **guards:** hidden Unicode removed from tool results and flagged in instruction files ([c554cc5](https://github.com/FedericoPartesano/pi-claude/commit/c554cc51e83cf79a397edf6918efc80bf5894d9e))
* **guards:** installs of missing, brand-new or look-alike packages stop once with the reason ([1c6fbaf](https://github.com/FedericoPartesano/pi-claude/commit/1c6fbaf449c1bebcebb02eb11a9eb82b0375ded9))
* human-like memory with /dream and /ricorda ([7d6f1c4](https://github.com/FedericoPartesano/pi-claude/commit/7d6f1c456bec37e29124c76afb48a9c1c58c9111))
* il goal sopravvive a ripresa e riavvio, /goal todos mostra i todo ([7e3d369](https://github.com/FedericoPartesano/pi-claude/commit/7e3d369e1f41c0cc1699fa461d58cde42e7f5d1f))
* il monitor dei test segue anche Playwright e Cypress (e2e) ([a19807d](https://github.com/FedericoPartesano/pi-claude/commit/a19807d99ebba0033957e9cc21a4a3b37061a87c))
* il pannello sopra l'editor segue tsc, lint, build, install, git e docker ([78dda6a](https://github.com/FedericoPartesano/pi-claude/commit/78dda6a12988166ca6add4db231a55a7f586dadb))
* il titolo della tab mostra se Pi lavora o aspetta ([caa91f0](https://github.com/FedericoPartesano/pi-claude/commit/caa91f03d9650bf1c2512e39d9d649708e232860))
* intent.md and an "ask first" advisor for vague requests ([c24ef45](https://github.com/FedericoPartesano/pi-claude/commit/c24ef451cd6dbcf864d178763657d316dccd1f91))
* **intent:** footer con titolo e progresso, riga in chat, promemoria compatto, /intent mostra l'attivo ([682966a](https://github.com/FedericoPartesano/pi-claude/commit/682966a7076686ba7e8ccf8e49aa7a7331472c94))
* l'intent in corso ricorda e si tiene aggiornato ([2997084](https://github.com/FedericoPartesano/pi-claude/commit/29970840a96fd0875d65a273e2c6fd5e523e4b07))
* **land:** /land integrates the current branch into main when its checks pass, queued across sessions ([0952f4c](https://github.com/FedericoPartesano/pi-claude/commit/0952f4ca6fb556afacbf6ec84ed8ac5baee9fefd))
* lean tools — fewer tokens on big outputs, reliability unchanged ([098c87f](https://github.com/FedericoPartesano/pi-claude/commit/098c87f3dddac0c8d492e4b16bedb4e2bc2b6b58))
* lean tools (token saving with unchanged reliability) and a /goal chat fix ([c211864](https://github.com/FedericoPartesano/pi-claude/commit/c211864d70261285149288c8cbcc1c8b555e4571))
* load pi-full tool groups on demand ([3c94244](https://github.com/FedericoPartesano/pi-claude/commit/3c94244885c025976039ca2b243ad8da6609980d))
* local Italian voice dictation (ctrl+alt+v or /voice) with a live preview ([ee6df14](https://github.com/FedericoPartesano/pi-claude/commit/ee6df147c3c648bab2595c7a91c0038e2b46e888))
* **memory:** /dream applies usage and the forgetting lifecycle ([fd0f27d](https://github.com/FedericoPartesano/pi-claude/commit/fd0f27d065d19501996777d26870f2311cb84d95))
* **memory:** /dream builds the graph and decides what is worth keeping ([ab4b220](https://github.com/FedericoPartesano/pi-claude/commit/ab4b2207d7d775b3ae4d8d003c8f745700be9085))
* **memory:** /dream runs by itself once a day; project memory ignored by git locally ([c861077](https://github.com/FedericoPartesano/pi-claude/commit/c861077faac48d414c0bb848f4c8653b2ca3294a))
* **memory:** /memoria dashboard, lasting /dream summary, memory status ([95aa76c](https://github.com/FedericoPartesano/pi-claude/commit/95aa76c2256f7866a39033ccec14c8a89abe28b9))
* **memory:** a more structured, professional /memory dashboard ([eec7c9d](https://github.com/FedericoPartesano/pi-claude/commit/eec7c9def5926c4efe3355f392b469e0ac8bb752))
* **memory:** a walk from each chosen hit in turn — the right chain is followed even when a linkless decoy ranks first ([70e67cc](https://github.com/FedericoPartesano/pi-claude/commit/70e67ccb12acecc03579e725b167b73c2e65de44))
* **memory:** automatic /dream once a day ([ee6fd26](https://github.com/FedericoPartesano/pi-claude/commit/ee6fd26d417ddba4decc5b68129f4e836bfca17d))
* **memory:** binary vector store and fields for gist, links, dormancy, level, usage ([f49ac2f](https://github.com/FedericoPartesano/pi-claude/commit/f49ac2f120a6d7f30e2dcb0e68fa668244d0fbd1))
* **memory:** cues with an adaptive budget (up to 12 memories within the old ceiling) ([4466a4f](https://github.com/FedericoPartesano/pi-claude/commit/4466a4f16a7ee9a612a774dc958fed6eb70ecbd8))
* **memory:** deep cues follow the best hit's own walk first — two-hop recall 75% → 100% at 1M memories ([3b599f4](https://github.com/FedericoPartesano/pi-claude/commit/3b599f4c4e5fb4eb4b991521f09d65e6307650f1))
* **memory:** deep recall over the memory graph that scales to 100k memories ([ddcec59](https://github.com/FedericoPartesano/pi-claude/commit/ddcec59676f3e985ce9cdc4a08ab8ed70d90f4f1))
* **memory:** depth and speed at 1M memories, decoy-proof deep cues, /dream merges field by field ([0097ef5](https://github.com/FedericoPartesano/pi-claude/commit/0097ef5290969198555824be8d52ded700a052c3))
* **memory:** forgetting lifecycle; /dream keeps links and state; e5 by default ([4a814f4](https://github.com/FedericoPartesano/pi-claude/commit/4a814f4cd77639b9f0f3f5c423513918c8394756))
* **memory:** forgotten memories stay reachable by a deep search; well-confirmed ones are never forgotten ([eb4caec](https://github.com/FedericoPartesano/pi-claude/commit/eb4caec978d1fe706917e1e196b64ff084531275))
* **memory:** full-screen /memoria dashboard with history, recalls and questions ([a858b88](https://github.com/FedericoPartesano/pi-claude/commit/a858b882a377ad2b3fcbf0aa89e911f4b537dce5))
* **memory:** memory graph; recall follows explicit links from strong hits ([ec77c48](https://github.com/FedericoPartesano/pi-claude/commit/ec77c48285d8c628334049d777d1c5e49a60ba21))
* **memory:** new memories of one /dream can link each other ([aab52ca](https://github.com/FedericoPartesano/pi-claude/commit/aab52ca765d0c15cf8c6cc7c5a87eaffec6e0f73))
* **memory:** project overview in the system prompt; docs of the deep memory ([b1fb3a5](https://github.com/FedericoPartesano/pi-claude/commit/b1fb3a5f63f84b3dd1f0471e00a0d21d5db5fd08))
* **memory:** reading or editing a file brings what the memory knows about it ([772d803](https://github.com/FedericoPartesano/pi-claude/commit/772d8038d19fbf06186ab705a2b250ad3690bc2d))
* **memory:** recall, index and model in a worker thread ([9e4c9e4](https://github.com/FedericoPartesano/pi-claude/commit/9e4c9e4de6b3f42f5415e5880b1d77750f94ffb1))
* **memory:** recency among equally relevant memories; a simulated year as a test ([4f6e92c](https://github.com/FedericoPartesano/pi-claude/commit/4f6e92cba58520492127116c9c4277a27c9aebdd))
* **memory:** the panel and footer say what the memory is doing; status lines never load a store on the UI thread ([924a0ee](https://github.com/FedericoPartesano/pi-claude/commit/924a0ee509865a8d46e0e8ebdc5cc7b739b77863))
* **memory:** the ricorda tool opens a memory with its neighbours or searches deep ([2d24fa7](https://github.com/FedericoPartesano/pi-claude/commit/2d24fa7da2457edadae60f531f5a32a0a6e16d00))
* **memory:** topic per memory (/dream labels them), recall favours the topic named by the request; /dream told about near-duplicates ([e0e8841](https://github.com/FedericoPartesano/pi-claude/commit/e0e8841133258d15225a0786ed014e9d15db1f87))
* **micelio:** pannello dei ricordi Micelio con Alt+K, card espandibili e ricerca con /micelio ([2ee194c](https://github.com/FedericoPartesano/pi-claude/commit/2ee194c934611d7fdd7c370f1057f16eb3ce115a))
* monitor dei test in estensione a parte con supporto a jest e vitest ([ffd3dcc](https://github.com/FedericoPartesano/pi-claude/commit/ffd3dccf90b908593feb600d803e161f57af546b))
* pi-browser, Pi Desk (Electron + Solid), desk-link ([8421823](https://github.com/FedericoPartesano/pi-claude/commit/84218237a146f9a81c321f10bed88bf871166a56))
* **pi-claude-code:** footer with subscription window bars and reset time ([2430eb9](https://github.com/FedericoPartesano/pi-claude/commit/2430eb9878c7d73d73d99cae3a04107ef6d8dddb))
* **pi-desk:** advanced chat formatting — syntax colours, callouts, KPI cards, pie/donut/area/stacked charts, Mermaid, KaTeX, task lists, sortable tables ([c4c0654](https://github.com/FedericoPartesano/pi-claude/commit/c4c06546fe35a1898a29c0aa90e179a43715a259))
* **pi-desk:** closer to the design: [@file](https://github.com/file) chips, browser console and network counts, Pi's current action ([b190665](https://github.com/FedericoPartesano/pi-claude/commit/b190665df45052d79f3af6050014da951e264ee2))
* **pi-desk:** document panel — PDF in Chromium's viewer, Markdown, sortable CSV/TSV, JSON, code, images ([cce622e](https://github.com/FedericoPartesano/pi-claude/commit/cce622e7653838c1a2121d522a692265aacad691))
* **pi-desk:** Electron MVP — chat with Pi in RPC mode and a browser panel Pi drives with pi-browser ([5c631d5](https://github.com/FedericoPartesano/pi-claude/commit/5c631d51d077f489c5b71b307086ed2b03fc6f57))
* **pi-desk:** images in Pi's answers — markdown images inline, image paths and URLs in the text as thumbnails ([5a603b2](https://github.com/FedericoPartesano/pi-claude/commit/5a603b225c3c547d9836ca3a0b9cd6e9b1659c0c))
* **pi-desk:** paste images copied in Windows (WSL) — read from the Windows clipboard with PowerShell ([b10ce96](https://github.com/FedericoPartesano/pi-claude/commit/b10ce96702512927a6300c60d9127c2ec5487023))
* **pi-desk:** PhotoSwipe for images — zoom (wheel, click, pinch), pan, gallery per message, zoom-in from the thumbnail ([6337ccc](https://github.com/FedericoPartesano/pi-claude/commit/6337ccc9fb38d9c7e8801e3b131a5162e59a8685))
* **pi-desk:** pi-team board under the team step ([4605adb](https://github.com/FedericoPartesano/pi-claude/commit/4605adb2cacb8e79a98d283fae6f4aa0bd6b1929))
* **pi-desk:** sessions — every Pi session on this PC, running ones followed read-only, closed ones resumed here ([e5454b7](https://github.com/FedericoPartesano/pi-claude/commit/e5454b7bdd268adaa121f27410f8e4a6e7ca49b4))
* **pi-desk:** the browser panel opens only when wanted — the ◎ button, Pi using the browser, or a link ([ce40fcf](https://github.com/FedericoPartesano/pi-claude/commit/ce40fcfe8e799eb123cd7789b4e4ace187c6a1b5))
* **pi-desk:** the chat redone in pi-ui's Neon Night style — markdown, thinking, tool steps, charts, suggestions ([d104dc8](https://github.com/FedericoPartesano/pi-claude/commit/d104dc8ce5382df6321e7c683c860e4f3670369a))
* **pi-desk:** the desktop design of the Pi TUI Redesign handoff ([f875442](https://github.com/FedericoPartesano/pi-claude/commit/f875442e74efeb418c8119c015e2ee37aaa9f252))
* **pi-desk:** the terminal's neon style on the desktop layout; pi-browser labels the element it acts on ([b2aa741](https://github.com/FedericoPartesano/pi-claude/commit/b2aa74182f1238771088553e736190636492da7a))
* **pi-desk:** the terminal's status line in the app — AL LAVORO / COMPATTO / FATTO, retries and queue ([4804185](https://github.com/FedericoPartesano/pi-claude/commit/4804185d19dd568dc2e491958d46963e60111d10))
* **pi-desk:** the UI in Solid — Kobalte, Lucide icons, virtualised sessions, images in and out ([b45af50](https://github.com/FedericoPartesano/pi-claude/commit/b45af50b635eb9052e946f86addabeee079579e1))
* **pi-desk:** typewriter reveal with a neon caret, and a smooth eased follow-scroll ([cabf828](https://github.com/FedericoPartesano/pi-claude/commit/cabf828521d07064db5591c91128ddae049edbb5))
* **pi-full:** parallel is a lazy tool group like team; no parallel guidance in every request ([8310b5b](https://github.com/FedericoPartesano/pi-claude/commit/8310b5b5952211e5064fb5d34774f519f8a18676))
* **pi-memory:** correzione dei ricordi con Alt+R e dubbi di /dream ([3935b47](https://github.com/FedericoPartesano/pi-claude/commit/3935b47ab5a22e7895cb73802a22179929b5e7f3))
* **pi-memory:** stricter recall for read-only questions ([1241f12](https://github.com/FedericoPartesano/pi-claude/commit/1241f124cfb936907a9fc5a2aca37596204ede6b))
* **pi-picker:** global modal picker for files, folders, projects and lists ([3293ca3](https://github.com/FedericoPartesano/pi-claude/commit/3293ca35c572e693fa51bb6589731a345efab781))
* **pi-team:** cut team overhead and keep the reviewer in scope ([b0572e4](https://github.com/FedericoPartesano/pi-claude/commit/b0572e432dfd30a23fd71e0117004c78f7ef9af4))
* **pi-team:** protocollo CRM tra manager e agenti (callout STATO, riassunti brevi, diff al revisore) ([0d311a6](https://github.com/FedericoPartesano/pi-claude/commit/0d311a6252e3fa5223cc2f54ed22f70917d25435))
* **pi-team:** run writers with disjoint declared files in parallel ([81b3970](https://github.com/FedericoPartesano/pi-claude/commit/81b397089336fe06f57f02f5ddd3cab20e12be08))
* **pi-team:** specialists by stack, parallel tool, live agent view, board, lessons and notes ([10d1c5b](https://github.com/FedericoPartesano/pi-claude/commit/10d1c5bf5462b3909cb551b07843be99dbdd26ca))
* **pi-ui:** «ultimo segnale da N s» nella barra di stato dopo 10 s di silenzio ([0696c36](https://github.com/FedericoPartesano/pi-claude/commit/0696c36f265647beab5f93e9c70d43fbc9d9420c))
* **pi-ui:** /riavvia full restart on the same conversation, memory in the footer ([9dfe5cb](https://github.com/FedericoPartesano/pi-claude/commit/9dfe5cba146bdad7f52f6a8cb885eddc1a765809))
* **pi-ui:** always-visible side panel; fix(goal): no more closing unfinished goals ([c3fe9b0](https://github.com/FedericoPartesano/pi-claude/commit/c3fe9b0f0c3254ecfbeded6842a91771e3059271))
* **pi-ui:** an idle command says what it waits for (network, keyboard, another process, a timer) ([40a351b](https://github.com/FedericoPartesano/pi-claude/commit/40a351b019a00042f49da7de043b838ac5acd44a))
* **pi-ui:** animated intro when pi-full starts ([a0ba3d3](https://github.com/FedericoPartesano/pi-claude/commit/a0ba3d3e83754513d2059641a15bf0da42ac448d))
* **pi-ui:** animated PI//CLAUDE intro when pi-full starts ([cb848df](https://github.com/FedericoPartesano/pi-claude/commit/cb848df398e0b40c23a46b2ea7925efb3fae3925))
* **pi-ui:** charts drawn in the terminal ([5ef7151](https://github.com/FedericoPartesano/pi-claude/commit/5ef7151c1742ccd0700b18ffd6eb6229eaab1059))
* **pi-ui:** colonna laterale generica per le estensioni, al posto del pannello della sessione e senza prendere la tastiera ([043ed30](https://github.com/FedericoPartesano/pi-claude/commit/043ed3099a8b80a43a5709571a16b2834227b1e8))
* **pi-ui:** compact step list with phrases, diffs and test results ([aa4bbc8](https://github.com/FedericoPartesano/pi-claude/commit/aa4bbc83af4f54603b18ffc6ccbb685e8ab19cc9))
* **pi-ui:** confirm destructive database, git, container and secret-printing commands ([db6c854](https://github.com/FedericoPartesano/pi-claude/commit/db6c854022404f64686dbda8a7232f0d914d4add))
* **pi-ui:** image thumbnails, /img gallery and VS Code links in answers ([c3293f3](https://github.com/FedericoPartesano/pi-claude/commit/c3293f3d073cf2578220e0ba07e882e463db2a83))
* **pi-ui:** lilla theme from the user's WezTerm pastels ([0fbe867](https://github.com/FedericoPartesano/pi-claude/commit/0fbe867172380fa2a29ed54219c04f1a37665d5e))
* **pi-ui:** live thinking box, animated status bar, step durations ([d140661](https://github.com/FedericoPartesano/pi-claude/commit/d1406617961ac81108586732172efdf0a9a619ac))
* **pi-ui:** long commands say what they are doing (working, waiting, maybe stuck) ([0cbd247](https://github.com/FedericoPartesano/pi-claude/commit/0cbd24744156be310a34c9b959bb0c2960a5a459))
* **pi-ui:** model in use as the first, colored block of the footer (MODELLO OPUS/SONNET/HAIKU) ([6cd7238](https://github.com/FedericoPartesano/pi-claude/commit/6cd7238aaa4018f870af60ab0e9e031a4fc2d4c2))
* **pi-ui:** Neon Night status bar, prompt frame and footer ([975eca9](https://github.com/FedericoPartesano/pi-claude/commit/975eca9138cc29e61c2a68a12d84537e0c4538bf))
* **pi-ui:** Night City cyberpunk theme with HUD style, and an icon set ([f4d6f27](https://github.com/FedericoPartesano/pi-claude/commit/f4d6f2753b07f3dd974482b10e9c68f51aedb6ac))
* **pi-ui:** Night City theme and icons; docs: eval round 2 spec and plan ([fe2dd42](https://github.com/FedericoPartesano/pi-claude/commit/fe2dd42508479c176aba352c9dca0523f6ed4127))
* **pi-ui:** pensiero animato (onda, cursore, barra che respira, sparkline) al ritmo dei token ([3afa140](https://github.com/FedericoPartesano/pi-claude/commit/3afa1401158b8b60008190a67ac91ed9492b7cca))
* **pi-ui:** pensiero più ricco (box live con tempo, riga chiusa informativa) e frasi dei comandi con il bersaglio (ricerca, test, git) ([317f269](https://github.com/FedericoPartesano/pi-claude/commit/317f26925b39cebd01daf7dcfa30b5040b860abb))
* **pi-ui:** PI_UI_TRACE records the terminal byte stream to replay rendering glitches ([9986da3](https://github.com/FedericoPartesano/pi-claude/commit/9986da32deae3c3c3617813cfde642029450c470))
* **pi-ui:** preview of pasted images above the prompt; Windows image paths recognised ([a2378d1](https://github.com/FedericoPartesano/pi-claude/commit/a2378d1411052469eccfdc074258115274b1dab9))
* **pi-ui:** richer session panel ([7e7ca1b](https://github.com/FedericoPartesano/pi-claude/commit/7e7ca1b70577a3122acfcab511448bc3cbddc878))
* **pi-ui:** session panel on Alt+I and startup banner ([47be3d2](https://github.com/FedericoPartesano/pi-claude/commit/47be3d27e2edb67ffff72ec987759181e426c281))
* **pi-ui:** stima di esaurimento anche per il limite settimanale (7g) ([c0d6ebb](https://github.com/FedericoPartesano/pi-claude/commit/c0d6ebb60908be95a9264f2a87090a74d54de02f))
* **pi-ui:** stima di esaurimento e orari di reset nella sezione USO ([804efa9](https://github.com/FedericoPartesano/pi-claude/commit/804efa976f38c6f5727b822d902cdb805fbc2725))
* **pi-ui:** sub-agents in the session panel ([76ca971](https://github.com/FedericoPartesano/pi-claude/commit/76ca971f00d6b29fd254156941199f27da287ac0))
* **pi-ui:** suggestions, dangerous-command question in the status bar, notifications ([b50dd62](https://github.com/FedericoPartesano/pi-claude/commit/b50dd624631e1b5c3d3578f084be7d1b44e70f55))
* **pi-ui:** the session panel as an always-visible side column, with plan, intent and savings ([f0e7435](https://github.com/FedericoPartesano/pi-claude/commit/f0e7435e0aed5acf0a2362a243d82b43ac198dc2))
* **pi-ui:** versione di Pi e di pi-claude nel footer ([b394b42](https://github.com/FedericoPartesano/pi-claude/commit/b394b42f46687c77339f675c42ef30eb2810eaef))
* **vault:** regole sempre presenti dal vault e sezione VAULT nel pannello della sessione ([21de277](https://github.com/FedericoPartesano/pi-claude/commit/21de277e5fe64d507c4996dac3f8689d8833fabf))


### Bug Fixes

* abort non è "model error", e ctx stale nel timer di session_start ([f99a4c7](https://github.com/FedericoPartesano/pi-claude/commit/f99a4c742e8add86c409f9d2d219af6b30d27697))
* bound memory growth (file cap, batched backlog, near-duplicates) ([f3cbceb](https://github.com/FedericoPartesano/pi-claude/commit/f3cbceb6c259eb88053cdf645e0115bbea6f7009))
* **bug-server:** limite per pacchetto da 50 a 250 MB ([d2c77ef](https://github.com/FedericoPartesano/pi-claude/commit/d2c77efdcc68f031a49aebe69cfa746bb6934b6f))
* **bug:** pacchetto sotto il limite del server e motivo del 413 nel messaggio ([bed8dbb](https://github.com/FedericoPartesano/pi-claude/commit/bed8dbb8a241e58d07346e4bcce5f890736e89c4))
* **ci:** claude-session senza parameter property, il test EPIPE gira con node --test ([5b4319a](https://github.com/FedericoPartesano/pi-claude/commit/5b4319ae73f5418b717a2c3210bf928c6bb364f6))
* **ci:** pi-memory trova i tipi di pi-coding-agent da extensions/memory.ts ([ecaa74e](https://github.com/FedericoPartesano/pi-claude/commit/ecaa74ee96a00e773b83c29e55fff2c6c6c60e33))
* **claude-code:** the user messages of one turn go to Claude Code as one message ([83e3d7b](https://github.com/FedericoPartesano/pi-claude/commit/83e3d7b70942072e35664a2b9d78f6354d1e9dbc))
* duplicated lines behind ConPTY, queued messages after compaction, recall framing ([0446700](https://github.com/FedericoPartesano/pi-claude/commit/044670020ff4c7b9ec9015bd371bbfc27abdf74c))
* **eval:** round-2 fairness and safety from the final review ([ee62693](https://github.com/FedericoPartesano/pi-claude/commit/ee62693a7e4d0e17c48a7b90f7e3b0838a8aa363))
* **goal:** close only when every expected outcome is done and proven ([4444c06](https://github.com/FedericoPartesano/pi-claude/commit/4444c062e1387a915ba7d75fba86eda7439246ad))
* **goal:** ignore stale ctx after session replacement instead of crashing ([58a60af](https://github.com/FedericoPartesano/pi-claude/commit/58a60afe480d6c9c319169c505b72eb370704e4d))
* **goal:** show only the goal in the chat, send the working instructions hidden ([2941efe](https://github.com/FedericoPartesano/pi-claude/commit/2941efeaab839ba1bcac16dcd2870f9610b7e6e2))
* **graph:** unbuffer graphify output so the progress panel updates live ([cca8ec0](https://github.com/FedericoPartesano/pi-claude/commit/cca8ec077f7d20dff7c114b442423784375a336a))
* **guards,goal,land:** review findings — fewer false alarms, no unreported failures ([7c84757](https://github.com/FedericoPartesano/pi-claude/commit/7c84757b60ab36afbc631313954c58c0981a82af))
* **guards:** measured on real data — heredoc bodies, env | grep, redirections and zero-width are not alarms ([9b202ec](https://github.com/FedericoPartesano/pi-claude/commit/9b202ecfbb1c607e46a9a3c4ad285cfd628d07fb))
* il pacchetto del bug copia solo i crash dell'ultima settimana ([927157b](https://github.com/FedericoPartesano/pi-claude/commit/927157b829c3c81f7f1e91c0a11424e0e69a3849))
* **install:** Ctrl+V pastes images too, not only Alt+V (WSL and Windows) ([a625230](https://github.com/FedericoPartesano/pi-claude/commit/a625230820e194f37bb75fbe37856fa85ddba30a))
* **install:** delimitatore del sed che rompeva l'aggiornamento di ~/.bashrc ([f4a7d9a](https://github.com/FedericoPartesano/pi-claude/commit/f4a7d9aa75178f5a9e5fff90adb3f70d86d4417d))
* **intent:** active intent is the in-progress one modified last, not the latest by file name ([27625c9](https://github.com/FedericoPartesano/pi-claude/commit/27625c90af993d26223d27e15d59c9e830646676))
* **intent:** ask-first hint as a hidden message, not appended to the user's text ([2914222](https://github.com/FedericoPartesano/pi-claude/commit/291422206f042658b11b457a9b44cbc7e8a16989))
* keep credentials out of memory and skip only invalid proposal items ([3d56bec](https://github.com/FedericoPartesano/pi-claude/commit/3d56becd1ff20de22825e66d29012e276f23beed))
* la compattazione di Caveman ha un limite di 120 s e poi lascia fare a Pi ([da2d00b](https://github.com/FedericoPartesano/pi-claude/commit/da2d00b152472c700c0b9b2f8d978e84c72ccd72))
* **memory:** /dream merges field by field with changes saved meanwhile; a pin on a superseded memory moves to its replacement ([5c0c320](https://github.com/FedericoPartesano/pi-claude/commit/5c0c320073a8223233e3706441f9af5b2e352496))
* **memory:** fewer, more relevant recalls (max 3 cues, linked memories only after a strong hit, repeat penalty) ([ecd2325](https://github.com/FedericoPartesano/pi-claude/commit/ecd2325ba659d9a6c5a168c9b438127bd45361ba))
* **memory:** global links keep their prefix; ids are never reused; no stack overflow at scale ([313a543](https://github.com/FedericoPartesano/pi-claude/commit/313a5435c32a84051520ecb428d022f55144f5c5))
* **memory:** keep /dream entries the model types with a synonym ([9b2fa44](https://github.com/FedericoPartesano/pi-claude/commit/9b2fa448afafc82542b73c366aa447f0575dd3fb))
* **memory:** n&lt;k&gt; links follow the model's numbering; merges and updates keep the graph ([eff6adf](https://github.com/FedericoPartesano/pi-claude/commit/eff6adfb43c7e142ebab1ffd1a554e3de750fd86))
* **memory:** no lost writes between /dream, /memory and vector filling; Obsidian export ([147d5a0](https://github.com/FedericoPartesano/pi-claude/commit/147d5a05c961bd821ce402a72781a9865e7f24d1))
* **memory:** no recall on small talk; the recall message ends with the user's request ([22110e0](https://github.com/FedericoPartesano/pi-claude/commit/22110e09286ebaa64cc84b8a6398ee7d5654ba5c))
* **memory:** one common word in common is not evidence; tests run one file at a time ([d9c60e8](https://github.com/FedericoPartesano/pi-claude/commit/d9c60e8ce1e8a6972ad8102bd82a1cb3ef82e553))
* **memory:** one merged index; the auto-dream never repeats a failed call; worker and core fixes ([c577238](https://github.com/FedericoPartesano/pi-claude/commit/c577238f9ee78c4c41ddc4bc3177bb658156b5b9))
* **memory:** personal usage seen across projects; usage counted once; lighter recall log ([0499bb1](https://github.com/FedericoPartesano/pi-claude/commit/0499bb11a5309c18a58e5c28f00c929ee84c00b1))
* **memory:** review findings — supersededBy is recorded, merged records' links follow renamed ids, no duplicate cue ([5b90d61](https://github.com/FedericoPartesano/pi-claude/commit/5b90d61e50f7c455fc0cf9773e1e826b56a9462d))
* **memory:** the UI never waits on a lock; the recall log is not read back per message; episodic search ([f2dffa7](https://github.com/FedericoPartesano/pi-claude/commit/f2dffa79c0a3258aca072e50a90904de82d7a2a3))
* **micelio:** pannello in colonna con tasti F6 e Alt+W, card a capo senza troncamenti e legenda dei tasti ([6b58b39](https://github.com/FedericoPartesano/pi-claude/commit/6b58b39091a642a2b1c098e9cb4b22bdce417251))
* never lose a consolidation to an invalid model reply ([50a4ee4](https://github.com/FedericoPartesano/pi-claude/commit/50a4ee436224b0457ca5e879eed9a23cba2859a4))
* **pi-claude-code:** defer the TUI pre-warm until other extensions settle ([1d97445](https://github.com/FedericoPartesano/pi-claude/commit/1d9744509639f786fbd0b5b249b353542090ea27))
* **pi-claude-code:** EPIPE su stdin non fa più chiudere Pi ([48f32a0](https://github.com/FedericoPartesano/pi-claude/commit/48f32a01da18ac89be94eca872d00b9398e970b7))
* **pi-desk:** hidden overlays took every click — #dialog's display:grid beat [hidden] ([141c28f](https://github.com/FedericoPartesano/pi-claude/commit/141c28f65be115c699ccd702cd7ef050d5bea788))
* **pi-desk:** images a tool returned show in sessions opened from the sidebar too ([5127df3](https://github.com/FedericoPartesano/pi-claude/commit/5127df3c1138e75603f32b49fae8c5254e55c180))
* **pi-desk:** never load pi-browser twice ([a34cea3](https://github.com/FedericoPartesano/pi-claude/commit/a34cea3dd6ed73219ad284a17b67c30364170c35))
* **pi-desk:** never load pi-browser twice when an installed package already has it ([e05293f](https://github.com/FedericoPartesano/pi-claude/commit/e05293fbe07dec5454479bc27b75d610fc607d6c))
* **pi-desk:** permission dialogs answer with the terminal's keys (S/N/A, Enter, Esc) and show the command apart ([f13b5df](https://github.com/FedericoPartesano/pi-claude/commit/f13b5dfdc425fe66ba9d98384bb8dd74d3c68422))
* **pi-desk:** review findings on questions, open outside and dirama ([30765c4](https://github.com/FedericoPartesano/pi-claude/commit/30765c4b8a428d48c792dc87317197ed27212254))
* **pi-desk:** WSL detected from /proc/version or /mnt/wslg too; software rendering there (no GPU) ([b890369](https://github.com/FedericoPartesano/pi-claude/commit/b890369f0d19f93810792d09e1dbaaf3ee493269))
* **pi-desk:** X11 under WSLg, where Wayland windows draw no mouse pointer ([b0a5cbe](https://github.com/FedericoPartesano/pi-claude/commit/b0a5cbe4ea9e97bd8d18a8ac234b7c6668255277))
* **pi-full:** --resume e --pick prendono i pacchetti di Pi da quello installato ([1ce8ec6](https://github.com/FedericoPartesano/pi-claude/commit/1ce8ec6c4f539c0e5ce128a59eb4d5a61f74282b))
* **pi-picker:** declare pi-tui as a peer dependency ([38813fa](https://github.com/FedericoPartesano/pi-claude/commit/38813fa8187ca7c830bd1294ccb3f98e2bc66af4))
* **pi-team:** report baseline failures fixed by the team as fixed ([2d17623](https://github.com/FedericoPartesano/pi-claude/commit/2d176231244c3b133a7e61714025e13fcce2be09))
* **pi-ui,pi-picker:** keys that komorebi/whkd do not take ([5e4c4d4](https://github.com/FedericoPartesano/pi-claude/commit/5e4c4d4b511f776fc8c69d59ff24ad0d77c66c1a))
* **pi-ui:** charts asked for explicitly always use the grafico block ([588fd35](https://github.com/FedericoPartesano/pi-claude/commit/588fd35afdf4c67a1558620e19d596afc6675cd5))
* **pi-ui:** fullscreen by default everywhere; behind ConPTY images open with /img ([146dd2a](https://github.com/FedericoPartesano/pi-claude/commit/146dd2a29aa8f1ce3215cdf71e437b0515ab5393))
* **pi-ui:** issues found in the live run, docs ([cb2c245](https://github.com/FedericoPartesano/pi-claude/commit/cb2c24519b709e6500a914be5ec59b70d176c8f3))
* **pi-ui:** keep the autocomplete list visible under the prompt frame ([fad92a4](https://github.com/FedericoPartesano/pi-claude/commit/fad92a48bb3d3528ccac1703648c059c70e99989))
* **pi-ui:** la barra non dice più 'eseguo cd' e mostra due orologi, del passo e di tutto il turno ([495c350](https://github.com/FedericoPartesano/pi-claude/commit/495c350845c00ac5d9ed90a09b3d8056dcf1ea24))
* **pi-ui:** plain icons behind ConPTY, where Nerd glyphs drift the cursor ([d5fa2a7](https://github.com/FedericoPartesano/pi-claude/commit/d5fa2a77d8d604e3004616c4a35a122967e9b2e7))
* **pi-ui:** real images next to the side panel, and bigger ([fbafe54](https://github.com/FedericoPartesano/pi-claude/commit/fbafe54705b56c3eccea5dd538c7ceeb10f2bae0))
* **pi-ui:** real images next to the side panel, and bigger ([48dea79](https://github.com/FedericoPartesano/pi-claude/commit/48dea792831ca014fe4b8db8d49c923baf8aaca8))
* **pi-ui:** real images on terminals that support them, sharper thumbnails elsewhere ([369d93c](https://github.com/FedericoPartesano/pi-claude/commit/369d93c7e51e71bd22a42b2b73e6a3852a7c425c))
* **pi-ui:** resumed sessions, overlay color bleed, one-step turns ([1996e25](https://github.com/FedericoPartesano/pi-claude/commit/1996e254af0d6dbc25e10fab3258e8a5b516e3fa))
* **pi-ui:** sharp images in WezTerm on Windows and WSL (iTerm2 protocol, regular mode) ([0593287](https://github.com/FedericoPartesano/pi-claude/commit/05932876a4fb28799f16ea3ef77dc01505affa78))
* **pi-ui:** sharp images in WezTerm on Windows/WSL ([be39bf2](https://github.com/FedericoPartesano/pi-claude/commit/be39bf2d9a6b4ad0b3af25dcc65233095fe564cd))
* **pi-ui:** stop one column short behind ConPTY so redraws don't leave stale copies ([6fb402e](https://github.com/FedericoPartesano/pi-claude/commit/6fb402e251b9316bea9eee48955410fe5384eb8c))
* **pi-ui:** testo più chiaro quando la previsione di consumo non è ancora pronta ([d12f998](https://github.com/FedericoPartesano/pi-claude/commit/d12f998f32512f33f43b7917dca1b3da182e70f6))
* queued messages no longer fail after compaction; recalled memories are not a request ([d4a1d50](https://github.com/FedericoPartesano/pi-claude/commit/d4a1d50a8f4677418a239d09663453d02d1a1659))
* **setup:** keep the ref of a pinned git install ([a989943](https://github.com/FedericoPartesano/pi-claude/commit/a989943e5f2d5780438c4797e7b573103520ca1d))
* **setup:** recognise the package installed by https URL (no second entry) ([65364be](https://github.com/FedericoPartesano/pi-claude/commit/65364be0a97800aa8f0e198c0f181deb69fcf7b1))
* stop_reason refusal/context-window non è più un "error" muto ([509597a](https://github.com/FedericoPartesano/pi-claude/commit/509597a4e0fd513877466b988eb4fdd49de70522))


### Performance Improvements

* compact at ~60% of the context, intro once a day ([92db233](https://github.com/FedericoPartesano/pi-claude/commit/92db233e81fcefb4c33f186dc8ed4de1a91802cc))
* earlier compaction, intro once a day ([4876405](https://github.com/FedericoPartesano/pi-claude/commit/4876405f8556d1fcc1b118bacec037eaa78681d6))
* **memory:** BM25 on reused typed arrays and a linear top-300 selection — recall at 1M 79/137 → 47/84 ms (p50/p95) ([eb4204f](https://github.com/FedericoPartesano/pi-claude/commit/eb4204f679da08c2f795f972a77eafd8a15fb07d))
* **memory:** build the merged index and its vectors once, not per request ([d2361ee](https://github.com/FedericoPartesano/pi-claude/commit/d2361ee7cc2d49140418cb992b11e9182858a272))
* **memory:** compact index (CSR lists, typed arrays, links by position) ([95fcd2f](https://github.com/FedericoPartesano/pi-claude/commit/95fcd2fda55b1aebd649d5d1562b03f71a3fa339))
* **memory:** embedder in a worker, unloaded when idle ([3881047](https://github.com/FedericoPartesano/pi-claude/commit/3881047bac7081238cbf21e84326659753630ac7))
* **memory:** embedding model in a worker thread, unloaded when idle ([7066552](https://github.com/FedericoPartesano/pi-claude/commit/7066552363408a1de16aec0d60b1501b1961850c))
* modello di embedding in un processo figlio chiuso a riposo, caricato al primo richiamo; reaper delle sessioni claude -p inattive ([2bcdc99](https://github.com/FedericoPartesano/pi-claude/commit/2bcdc991a152f178f4e60742925d49470a69feaf))
* **pi-desk:** memoised block rendering, DOM touched only where a block changed, lazy browser view, cached session list ([18e22ea](https://github.com/FedericoPartesano/pi-claude/commit/18e22eab6c83cc5996dabb1778627f8a1f108fb8))
* **pi-ui:** cap streaming redraws at 30 fps ([f53b7fa](https://github.com/FedericoPartesano/pi-claude/commit/f53b7faca4cae196606a2e7365e1a6a2d772694e))
* **pi-ui:** cap throttled redraws at 30 fps ([da3a9a8](https://github.com/FedericoPartesano/pi-claude/commit/da3a9a81e88c55fc27094f3222049152f46248c8))
* **pi-ui:** decode thumbnails in a worker thread, with an animated loading line ([8612709](https://github.com/FedericoPartesano/pi-claude/commit/86127094c0da353ce991806818784cb1e3bce032))
* **pi-ui:** panel on data change, fewer frames ([ef3b3cb](https://github.com/FedericoPartesano/pi-claude/commit/ef3b3cb226557a4e1237d8241949d2d6e361dea8))
* **pi-ui:** panel rebuilt only when its data changes, fewer frames while working ([b425720](https://github.com/FedericoPartesano/pi-claude/commit/b425720e14df228b47e68551efb7768e971697d0))
* **pi-ui:** thumbnails decoded in a worker, animated loading ([5e52cfb](https://github.com/FedericoPartesano/pi-claude/commit/5e52cfba20d363dbe1e6b7add78571b8a7cc8997))

## [0.15.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.14.0...pi-claude-v0.15.0) (2026-11-04)


### Features

* barra di avanzamento per i timeout di bash, di timeout N e degli agenti del team ([4d87200](https://github.com/FedericoPartesano/pi-claude/commit/4d87200ffdb4c2eda5637e13d14cbadb1f4ce540))
* colonna con il log dal vivo dei membri del team; fix: i test di pi-team senza pi.events ([7e2650b](https://github.com/FedericoPartesano/pi-claude/commit/7e2650b2069dc53a27f9c06a47004adf4e08f859))

## [0.14.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.13.0...pi-claude-v0.14.0) (2026-11-04)


### Features

* archivio della storia compattata con tool richiama e recupero automatico ([864de71](https://github.com/FedericoPartesano/pi-claude/commit/864de713f0d8a68df4fb07b6a4cbb30ae0b266e3))
* il monitor dei test segue anche Playwright e Cypress (e2e) ([a19807d](https://github.com/FedericoPartesano/pi-claude/commit/a19807d99ebba0033957e9cc21a4a3b37061a87c))

## [0.13.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.12.0...pi-claude-v0.13.0) (2026-11-03)


### Features

* il pannello sopra l'editor segue tsc, lint, build, install, git e docker ([78dda6a](https://github.com/FedericoPartesano/pi-claude/commit/78dda6a12988166ca6add4db231a55a7f586dadb))

## [0.12.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.11.0...pi-claude-v0.12.0) (2026-11-03)


### Features

* **pi-ui:** pensiero animato (onda, cursore, barra che respira, sparkline) al ritmo dei token ([3afa140](https://github.com/FedericoPartesano/pi-claude/commit/3afa1401158b8b60008190a67ac91ed9492b7cca))

## [0.11.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.10.0...pi-claude-v0.11.0) (2026-11-03)


### Features

* /btw per domande laterali e invio immediato della coda (ctrl+enter, alt+n, /now) ([8c2d909](https://github.com/FedericoPartesano/pi-claude/commit/8c2d909168fe47f642ea1b39c1d10e1e731972b3))
* **intent:** footer con titolo e progresso, riga in chat, promemoria compatto, /intent mostra l'attivo ([682966a](https://github.com/FedericoPartesano/pi-claude/commit/682966a7076686ba7e8ccf8e49aa7a7331472c94))
* monitor dei test in estensione a parte con supporto a jest e vitest ([ffd3dcc](https://github.com/FedericoPartesano/pi-claude/commit/ffd3dccf90b908593feb600d803e161f57af546b))
* **pi-team:** protocollo CRM tra manager e agenti (callout STATO, riassunti brevi, diff al revisore) ([0d311a6](https://github.com/FedericoPartesano/pi-claude/commit/0d311a6252e3fa5223cc2f54ed22f70917d25435))
* **pi-ui:** «ultimo segnale da N s» nella barra di stato dopo 10 s di silenzio ([0696c36](https://github.com/FedericoPartesano/pi-claude/commit/0696c36f265647beab5f93e9c70d43fbc9d9420c))
* **pi-ui:** pensiero più ricco (box live con tempo, riga chiusa informativa) e frasi dei comandi con il bersaglio (ricerca, test, git) ([317f269](https://github.com/FedericoPartesano/pi-claude/commit/317f26925b39cebd01daf7dcfa30b5040b860abb))


### Bug Fixes

* **install:** delimitatore del sed che rompeva l'aggiornamento di ~/.bashrc ([f4a7d9a](https://github.com/FedericoPartesano/pi-claude/commit/f4a7d9aa75178f5a9e5fff90adb3f70d86d4417d))

## [0.10.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.9.0...pi-claude-v0.10.0) (2026-10-30)


### Features

* **micelio:** pannello dei ricordi Micelio con Alt+K, card espandibili e ricerca con /micelio ([2ee194c](https://github.com/FedericoPartesano/pi-claude/commit/2ee194c934611d7fdd7c370f1057f16eb3ce115a))
* **pi-ui:** colonna laterale generica per le estensioni, al posto del pannello della sessione e senza prendere la tastiera ([043ed30](https://github.com/FedericoPartesano/pi-claude/commit/043ed3099a8b80a43a5709571a16b2834227b1e8))
* **pi-ui:** stima di esaurimento anche per il limite settimanale (7g) ([c0d6ebb](https://github.com/FedericoPartesano/pi-claude/commit/c0d6ebb60908be95a9264f2a87090a74d54de02f))
* **pi-ui:** stima di esaurimento e orari di reset nella sezione USO ([804efa9](https://github.com/FedericoPartesano/pi-claude/commit/804efa976f38c6f5727b822d902cdb805fbc2725))
* **vault:** regole sempre presenti dal vault e sezione VAULT nel pannello della sessione ([21de277](https://github.com/FedericoPartesano/pi-claude/commit/21de277e5fe64d507c4996dac3f8689d8833fabf))


### Bug Fixes

* **micelio:** pannello in colonna con tasti F6 e Alt+W, card a capo senza troncamenti e legenda dei tasti ([6b58b39](https://github.com/FedericoPartesano/pi-claude/commit/6b58b39091a642a2b1c098e9cb4b22bdce417251))
* **pi-ui:** testo più chiaro quando la previsione di consumo non è ancora pronta ([d12f998](https://github.com/FedericoPartesano/pi-claude/commit/d12f998f32512f33f43b7917dca1b3da182e70f6))

## [0.9.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.8.1...pi-claude-v0.9.0) (2026-10-26)


### Features

* **bridge:** salva in locale la richiesta rifiutata dal modello (refusal) ([647e307](https://github.com/FedericoPartesano/pi-claude/commit/647e307df7323e07eafed5504feb6180cc449140))

## [0.8.1](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.8.0...pi-claude-v0.8.1) (2026-10-26)


### Bug Fixes

* **bug-server:** limite per pacchetto da 50 a 250 MB ([d2c77ef](https://github.com/FedericoPartesano/pi-claude/commit/d2c77efdcc68f031a49aebe69cfa746bb6934b6f))
* **bug:** pacchetto sotto il limite del server e motivo del 413 nel messaggio ([bed8dbb](https://github.com/FedericoPartesano/pi-claude/commit/bed8dbb8a241e58d07346e4bcce5f890736e89c4))

## [0.8.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.7.0...pi-claude-v0.8.0) (2026-10-20)


### Features

* **advisor:** /advisor on|off with ADVISOR footer badge, native Claude Code advisor for Haiku ([58a60af](https://github.com/FedericoPartesano/pi-claude/commit/58a60afe480d6c9c319169c505b72eb370704e4d))
* **graph:** /graph opens one tabbed window (Stato, Interroga, Nodi, Report, Lavoro) ([e59e1d3](https://github.com/FedericoPartesano/pi-claude/commit/e59e1d3f604b1b8ca7f1ccb278cbac26e1de8c5b))
* **graph:** /graph project graph with tools, prompt summary, workspaces and tsconfig aliases ([f5880bf](https://github.com/FedericoPartesano/pi-claude/commit/f5880bf894a9d69ab755ca80cc7b29bd311c26ee))
* **graph:** fixed modal with progress, live log and cache counter for build and semantic jobs ([96eddae](https://github.com/FedericoPartesano/pi-claude/commit/96eddae407463dde21ef072835fa50de04fa9ba3))
* **graph:** GRAFO section in the side panel; graph in prompt and tools only when fresh, checked at startup and after build ([6d09099](https://github.com/FedericoPartesano/pi-claude/commit/6d09099f5c5b8519f84bb61e51a0ea53a57b6cdc))
* **graph:** Graphify engine with menu, progress panel, noise filter and Claude Code semantic pass; custom engine kept (PI_GRAPH_ENGINE=custom) ([89cc609](https://github.com/FedericoPartesano/pi-claude/commit/89cc609756d551353b4bb6ed7f3a2e128d9841f8))
* **graph:** html command in the Stato tab, creates and opens the interactive graph ([aeaf501](https://github.com/FedericoPartesano/pi-claude/commit/aeaf5016349af6b447d0e548dcecf8956d2d7780))
* **graph:** single update command, modal with Lavoro and Interroga tabs ([e0670a1](https://github.com/FedericoPartesano/pi-claude/commit/e0670a10143329c282e0380de95eead6a25f370f))
* **graph:** themed modal with colored progress, formatted answers and graph info in the title ([619ba14](https://github.com/FedericoPartesano/pi-claude/commit/619ba1447abf47bed325da2163bb3cf2a5590988))


### Bug Fixes

* abort non è "model error", e ctx stale nel timer di session_start ([f99a4c7](https://github.com/FedericoPartesano/pi-claude/commit/f99a4c742e8add86c409f9d2d219af6b30d27697))
* **goal:** ignore stale ctx after session replacement instead of crashing ([58a60af](https://github.com/FedericoPartesano/pi-claude/commit/58a60afe480d6c9c319169c505b72eb370704e4d))
* **graph:** unbuffer graphify output so the progress panel updates live ([cca8ec0](https://github.com/FedericoPartesano/pi-claude/commit/cca8ec077f7d20dff7c114b442423784375a336a))
* **intent:** active intent is the in-progress one modified last, not the latest by file name ([27625c9](https://github.com/FedericoPartesano/pi-claude/commit/27625c90af993d26223d27e15d59c9e830646676))
* **pi-full:** --resume e --pick prendono i pacchetti di Pi da quello installato ([1ce8ec6](https://github.com/FedericoPartesano/pi-claude/commit/1ce8ec6c4f539c0e5ce128a59eb4d5a61f74282b))
* stop_reason refusal/context-window non è più un "error" muto ([509597a](https://github.com/FedericoPartesano/pi-claude/commit/509597a4e0fd513877466b988eb4fdd49de70522))


### Performance Improvements

* modello di embedding in un processo figlio chiuso a riposo, caricato al primo richiamo; reaper delle sessioni claude -p inattive ([2bcdc99](https://github.com/FedericoPartesano/pi-claude/commit/2bcdc991a152f178f4e60742925d49470a69feaf))

## [0.7.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.6.0...pi-claude-v0.7.0) (2026-10-13)


### Features

* **pi-ui:** model in use as the first, colored block of the footer (MODELLO OPUS/SONNET/HAIKU) ([6cd7238](https://github.com/FedericoPartesano/pi-claude/commit/6cd7238aaa4018f870af60ab0e9e031a4fc2d4c2))

## [0.6.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.5.0...pi-claude-v0.6.0) (2026-10-13)


### Features

* **memory:** topic per memory (/dream labels them), recall favours the topic named by the request; /dream told about near-duplicates ([e0e8841](https://github.com/FedericoPartesano/pi-claude/commit/e0e8841133258d15225a0786ed014e9d15db1f87))

## [0.5.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.4.1...pi-claude-v0.5.0) (2026-10-13)


### Features

* **bug:** upload indicator in the footer and a toast when the report is sent ([9d443eb](https://github.com/FedericoPartesano/pi-claude/commit/9d443eb38294661803124f6da0bf66cc0cee8ef9))
* **pi-ui:** preview of pasted images above the prompt; Windows image paths recognised ([a2378d1](https://github.com/FedericoPartesano/pi-claude/commit/a2378d1411052469eccfdc074258115274b1dab9))


### Bug Fixes

* **memory:** fewer, more relevant recalls (max 3 cues, linked memories only after a strong hit, repeat penalty) ([ecd2325](https://github.com/FedericoPartesano/pi-claude/commit/ecd2325ba659d9a6c5a168c9b438127bd45361ba))

## [0.4.1](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.4.0...pi-claude-v0.4.1) (2026-10-13)


### Bug Fixes

* **pi-ui:** keep the autocomplete list visible under the prompt frame ([fad92a4](https://github.com/FedericoPartesano/pi-claude/commit/fad92a48bb3d3528ccac1703648c059c70e99989))

## [0.4.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.3.0...pi-claude-v0.4.0) (2026-10-13)


### Features

* /bugs apre una pagina nel browser per leggere, risolvere ed eliminare i bug ([3d2aeaf](https://github.com/FedericoPartesano/pi-claude/commit/3d2aeaf3bdef3a2cdf73fe8be5c526e86fa368ef))
* /bugs, solo l'admin legge i bug ricevuti (login con password sul server dei bug) ([db98c49](https://github.com/FedericoPartesano/pi-claude/commit/db98c499d829046c4886f1c0fa54fc29caa6f125))
* /title dà un nome alla chat per tab e sessione, con titolo automatico ([ff05c0c](https://github.com/FedericoPartesano/pi-claude/commit/ff05c0c5c4395d1550a7000c6f17b807594f1426))
* guardia dei todo, avvisa il modello quando la lista è rimasta indietro ([f5a0e37](https://github.com/FedericoPartesano/pi-claude/commit/f5a0e377f884af51b40ae478b0b57d989d3c7a5c))
* il goal sopravvive a ripresa e riavvio, /goal todos mostra i todo ([7e3d369](https://github.com/FedericoPartesano/pi-claude/commit/7e3d369e1f41c0cc1699fa461d58cde42e7f5d1f))
* il titolo della tab mostra se Pi lavora o aspetta ([caa91f0](https://github.com/FedericoPartesano/pi-claude/commit/caa91f03d9650bf1c2512e39d9d649708e232860))
* l'intent in corso ricorda e si tiene aggiornato ([2997084](https://github.com/FedericoPartesano/pi-claude/commit/29970840a96fd0875d65a273e2c6fd5e523e4b07))
* **pi-memory:** correzione dei ricordi con Alt+R e dubbi di /dream ([3935b47](https://github.com/FedericoPartesano/pi-claude/commit/3935b47ab5a22e7895cb73802a22179929b5e7f3))


### Bug Fixes

* **ci:** claude-session senza parameter property, il test EPIPE gira con node --test ([5b4319a](https://github.com/FedericoPartesano/pi-claude/commit/5b4319ae73f5418b717a2c3210bf928c6bb364f6))
* **ci:** pi-memory trova i tipi di pi-coding-agent da extensions/memory.ts ([ecaa74e](https://github.com/FedericoPartesano/pi-claude/commit/ecaa74ee96a00e773b83c29e55fff2c6c6c60e33))
* il pacchetto del bug copia solo i crash dell'ultima settimana ([927157b](https://github.com/FedericoPartesano/pi-claude/commit/927157b829c3c81f7f1e91c0a11424e0e69a3849))
* la compattazione di Caveman ha un limite di 120 s e poi lascia fare a Pi ([da2d00b](https://github.com/FedericoPartesano/pi-claude/commit/da2d00b152472c700c0b9b2f8d978e84c72ccd72))

## [0.3.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.2.0...pi-claude-v0.3.0) (2026-10-13)


### Features

* /bugreport propone i crash non segnalati all'avvio e riconosce i bug di Pi nella chat ([2130716](https://github.com/FedericoPartesano/pi-claude/commit/2130716da4d2ef8ed899fbde743401121dd21cb3))
* /bugreport, modal per segnalare un bug con pacchetto locale e invio al server dei bug ([4fbf2b7](https://github.com/FedericoPartesano/pi-claude/commit/4fbf2b78fc88a47d73917a8df46477853b3c88b7))
* /goal works autonomously until an objective is verified ([9aaef99](https://github.com/FedericoPartesano/pi-claude/commit/9aaef99b8ce6235cbf99e018135df961cd8c06b2))
* /loop repeats a prompt on an interval or at the model's pace ([e01cf7f](https://github.com/FedericoPartesano/pi-claude/commit/e01cf7ff9f0987987a2817c05fa54132467e592b))
* add install script and repo-relative pi-full ([410b91d](https://github.com/FedericoPartesano/pi-claude/commit/410b91dab347f3eda4e86c79283dd50accdf922d))
* **browser, pi-desk:** see what Pi acts on, point at an element for Pi, downloads Pi can list, DevTools ([a04af3d](https://github.com/FedericoPartesano/pi-claude/commit/a04af3d2f7303ecbdb397e898c56ab6b2a0ff2d2))
* **browser:** pi-browser phase 1 — a Chrome Pi drives and you see, read as a compact accessibility snapshot ([7181f39](https://github.com/FedericoPartesano/pi-claude/commit/7181f39c59bd85d67b4d59760d51a5658e86121a))
* deep recall memory (local embeddings, hybrid recall, bounded injection) ([3140b37](https://github.com/FedericoPartesano/pi-claude/commit/3140b3706d2471f7dbdaf751ac716f13a5acfa4b))
* **desk-link:** a terminal Pi's status line in Pi Desk, and its permission questions answered from the app ([9efd6a8](https://github.com/FedericoPartesano/pi-claude/commit/9efd6a81e8524ce34f205ee1120c181af1f17126))
* **desk-link:** write into a Pi running in a terminal from Pi Desk ([c023ab5](https://github.com/FedericoPartesano/pi-claude/commit/c023ab5bcfdd79528babbd9f6e2530dfb31ee8e5))
* **eval:** 20 round-2 tasks (12 yaml, 8 marked), tasks sharing an issue dropped ([7f14f5a](https://github.com/FedericoPartesano/pi-claude/commit/7f14f5ac9555e6212eb5c696d4836b87c4e94823))
* **eval:** mine round-2 tasks from real fixes with hidden tests ([84e3538](https://github.com/FedericoPartesano/pi-claude/commit/84e3538ea644316090cb0acca11e095bc5f4d1d2))
* **eval:** overage guard, pi-full extensions and Claude Code effort for round 2 ([902e261](https://github.com/FedericoPartesano/pi-claude/commit/902e261c2e3d75bfd0a02ae4e7b4e16cf9919aa5))
* **eval:** round 2 — Pi vs Claude Code on 20 real bug fixes and taught memory ([f441f87](https://github.com/FedericoPartesano/pi-claude/commit/f441f87a58a5724c9108852d44b4d0c9f481124e))
* **eval:** round-2 memory arm, Claude Code auto-memory vs Pi /dream ([2127dae](https://github.com/FedericoPartesano/pi-claude/commit/2127daec671a994d7815b38e1c56578ec60d994e))
* **eval:** round-2 report, and its tests in CI ([e65b7e6](https://github.com/FedericoPartesano/pi-claude/commit/e65b7e6a91b414ad2a0330ebccc44bd94b1643bc))
* **eval:** round-2 runner for Claude Code and pi-full ([8fee5b5](https://github.com/FedericoPartesano/pi-claude/commit/8fee5b55b34f35c7db0ec11fe7c56af2d6f9698b))
* **eval:** round-2 task verdict from target tests and baseline ([4c3b952](https://github.com/FedericoPartesano/pi-claude/commit/4c3b952628f98ea51c9d39edfaedc84497e331a3))
* **goal:** --metric runs the goal as experiments: better rounds are committed on the goal's branch, the rest stashed ([0ce09b1](https://github.com/FedericoPartesano/pi-claude/commit/0ce09b14ac90d6619bb77658515cdcdc06051d1b))
* **goal:** see whether a goal runs, what it does and how far it is; fix(pi-ui): typing lag ([c73ba72](https://github.com/FedericoPartesano/pi-claude/commit/c73ba724bf789f8159183b726f896172d493b62b))
* **goal:** visible state and progress; fix(pi-ui): typing lag ([69da00b](https://github.com/FedericoPartesano/pi-claude/commit/69da00bbaa3f62146ab6437bd72ead810f9985d3))
* guards (hidden Unicode, concurrent sessions, supply chain, destructive commands), /goal --metric, /land ([5c27941](https://github.com/FedericoPartesano/pi-claude/commit/5c2794199f50a1966f978c3d14aba5cc6d51de81))
* **guards:** a file another session (or the user) just changed is re-read before Pi writes it ([212cc73](https://github.com/FedericoPartesano/pi-claude/commit/212cc73b9a79104cf9000ef983e3e8d0edec46f4))
* **guards:** hidden Unicode removed from tool results and flagged in instruction files ([c554cc5](https://github.com/FedericoPartesano/pi-claude/commit/c554cc51e83cf79a397edf6918efc80bf5894d9e))
* **guards:** installs of missing, brand-new or look-alike packages stop once with the reason ([1c6fbaf](https://github.com/FedericoPartesano/pi-claude/commit/1c6fbaf449c1bebcebb02eb11a9eb82b0375ded9))
* human-like memory with /dream and /ricorda ([7d6f1c4](https://github.com/FedericoPartesano/pi-claude/commit/7d6f1c456bec37e29124c76afb48a9c1c58c9111))
* intent.md and an "ask first" advisor for vague requests ([c24ef45](https://github.com/FedericoPartesano/pi-claude/commit/c24ef451cd6dbcf864d178763657d316dccd1f91))
* **land:** /land integrates the current branch into main when its checks pass, queued across sessions ([0952f4c](https://github.com/FedericoPartesano/pi-claude/commit/0952f4ca6fb556afacbf6ec84ed8ac5baee9fefd))
* lean tools — fewer tokens on big outputs, reliability unchanged ([098c87f](https://github.com/FedericoPartesano/pi-claude/commit/098c87f3dddac0c8d492e4b16bedb4e2bc2b6b58))
* lean tools (token saving with unchanged reliability) and a /goal chat fix ([c211864](https://github.com/FedericoPartesano/pi-claude/commit/c211864d70261285149288c8cbcc1c8b555e4571))
* load pi-full tool groups on demand ([3c94244](https://github.com/FedericoPartesano/pi-claude/commit/3c94244885c025976039ca2b243ad8da6609980d))
* local Italian voice dictation (ctrl+alt+v or /voice) with a live preview ([ee6df14](https://github.com/FedericoPartesano/pi-claude/commit/ee6df147c3c648bab2595c7a91c0038e2b46e888))
* **memory:** /dream applies usage and the forgetting lifecycle ([fd0f27d](https://github.com/FedericoPartesano/pi-claude/commit/fd0f27d065d19501996777d26870f2311cb84d95))
* **memory:** /dream builds the graph and decides what is worth keeping ([ab4b220](https://github.com/FedericoPartesano/pi-claude/commit/ab4b2207d7d775b3ae4d8d003c8f745700be9085))
* **memory:** /dream runs by itself once a day; project memory ignored by git locally ([c861077](https://github.com/FedericoPartesano/pi-claude/commit/c861077faac48d414c0bb848f4c8653b2ca3294a))
* **memory:** /memoria dashboard, lasting /dream summary, memory status ([95aa76c](https://github.com/FedericoPartesano/pi-claude/commit/95aa76c2256f7866a39033ccec14c8a89abe28b9))
* **memory:** a more structured, professional /memory dashboard ([eec7c9d](https://github.com/FedericoPartesano/pi-claude/commit/eec7c9def5926c4efe3355f392b469e0ac8bb752))
* **memory:** a walk from each chosen hit in turn — the right chain is followed even when a linkless decoy ranks first ([70e67cc](https://github.com/FedericoPartesano/pi-claude/commit/70e67ccb12acecc03579e725b167b73c2e65de44))
* **memory:** automatic /dream once a day ([ee6fd26](https://github.com/FedericoPartesano/pi-claude/commit/ee6fd26d417ddba4decc5b68129f4e836bfca17d))
* **memory:** binary vector store and fields for gist, links, dormancy, level, usage ([f49ac2f](https://github.com/FedericoPartesano/pi-claude/commit/f49ac2f120a6d7f30e2dcb0e68fa668244d0fbd1))
* **memory:** cues with an adaptive budget (up to 12 memories within the old ceiling) ([4466a4f](https://github.com/FedericoPartesano/pi-claude/commit/4466a4f16a7ee9a612a774dc958fed6eb70ecbd8))
* **memory:** deep cues follow the best hit's own walk first — two-hop recall 75% → 100% at 1M memories ([3b599f4](https://github.com/FedericoPartesano/pi-claude/commit/3b599f4c4e5fb4eb4b991521f09d65e6307650f1))
* **memory:** deep recall over the memory graph that scales to 100k memories ([ddcec59](https://github.com/FedericoPartesano/pi-claude/commit/ddcec59676f3e985ce9cdc4a08ab8ed70d90f4f1))
* **memory:** depth and speed at 1M memories, decoy-proof deep cues, /dream merges field by field ([0097ef5](https://github.com/FedericoPartesano/pi-claude/commit/0097ef5290969198555824be8d52ded700a052c3))
* **memory:** forgetting lifecycle; /dream keeps links and state; e5 by default ([4a814f4](https://github.com/FedericoPartesano/pi-claude/commit/4a814f4cd77639b9f0f3f5c423513918c8394756))
* **memory:** forgotten memories stay reachable by a deep search; well-confirmed ones are never forgotten ([eb4caec](https://github.com/FedericoPartesano/pi-claude/commit/eb4caec978d1fe706917e1e196b64ff084531275))
* **memory:** full-screen /memoria dashboard with history, recalls and questions ([a858b88](https://github.com/FedericoPartesano/pi-claude/commit/a858b882a377ad2b3fcbf0aa89e911f4b537dce5))
* **memory:** memory graph; recall follows explicit links from strong hits ([ec77c48](https://github.com/FedericoPartesano/pi-claude/commit/ec77c48285d8c628334049d777d1c5e49a60ba21))
* **memory:** new memories of one /dream can link each other ([aab52ca](https://github.com/FedericoPartesano/pi-claude/commit/aab52ca765d0c15cf8c6cc7c5a87eaffec6e0f73))
* **memory:** project overview in the system prompt; docs of the deep memory ([b1fb3a5](https://github.com/FedericoPartesano/pi-claude/commit/b1fb3a5f63f84b3dd1f0471e00a0d21d5db5fd08))
* **memory:** reading or editing a file brings what the memory knows about it ([772d803](https://github.com/FedericoPartesano/pi-claude/commit/772d8038d19fbf06186ab705a2b250ad3690bc2d))
* **memory:** recall, index and model in a worker thread ([9e4c9e4](https://github.com/FedericoPartesano/pi-claude/commit/9e4c9e4de6b3f42f5415e5880b1d77750f94ffb1))
* **memory:** recency among equally relevant memories; a simulated year as a test ([4f6e92c](https://github.com/FedericoPartesano/pi-claude/commit/4f6e92cba58520492127116c9c4277a27c9aebdd))
* **memory:** the panel and footer say what the memory is doing; status lines never load a store on the UI thread ([924a0ee](https://github.com/FedericoPartesano/pi-claude/commit/924a0ee509865a8d46e0e8ebdc5cc7b739b77863))
* **memory:** the ricorda tool opens a memory with its neighbours or searches deep ([2d24fa7](https://github.com/FedericoPartesano/pi-claude/commit/2d24fa7da2457edadae60f531f5a32a0a6e16d00))
* pi-browser, Pi Desk (Electron + Solid), desk-link ([8421823](https://github.com/FedericoPartesano/pi-claude/commit/84218237a146f9a81c321f10bed88bf871166a56))
* **pi-claude-code:** footer with subscription window bars and reset time ([2430eb9](https://github.com/FedericoPartesano/pi-claude/commit/2430eb9878c7d73d73d99cae3a04107ef6d8dddb))
* **pi-desk:** advanced chat formatting — syntax colours, callouts, KPI cards, pie/donut/area/stacked charts, Mermaid, KaTeX, task lists, sortable tables ([c4c0654](https://github.com/FedericoPartesano/pi-claude/commit/c4c06546fe35a1898a29c0aa90e179a43715a259))
* **pi-desk:** closer to the design: [@file](https://github.com/file) chips, browser console and network counts, Pi's current action ([b190665](https://github.com/FedericoPartesano/pi-claude/commit/b190665df45052d79f3af6050014da951e264ee2))
* **pi-desk:** document panel — PDF in Chromium's viewer, Markdown, sortable CSV/TSV, JSON, code, images ([cce622e](https://github.com/FedericoPartesano/pi-claude/commit/cce622e7653838c1a2121d522a692265aacad691))
* **pi-desk:** Electron MVP — chat with Pi in RPC mode and a browser panel Pi drives with pi-browser ([5c631d5](https://github.com/FedericoPartesano/pi-claude/commit/5c631d51d077f489c5b71b307086ed2b03fc6f57))
* **pi-desk:** images in Pi's answers — markdown images inline, image paths and URLs in the text as thumbnails ([5a603b2](https://github.com/FedericoPartesano/pi-claude/commit/5a603b225c3c547d9836ca3a0b9cd6e9b1659c0c))
* **pi-desk:** paste images copied in Windows (WSL) — read from the Windows clipboard with PowerShell ([b10ce96](https://github.com/FedericoPartesano/pi-claude/commit/b10ce96702512927a6300c60d9127c2ec5487023))
* **pi-desk:** PhotoSwipe for images — zoom (wheel, click, pinch), pan, gallery per message, zoom-in from the thumbnail ([6337ccc](https://github.com/FedericoPartesano/pi-claude/commit/6337ccc9fb38d9c7e8801e3b131a5162e59a8685))
* **pi-desk:** pi-team board under the team step ([4605adb](https://github.com/FedericoPartesano/pi-claude/commit/4605adb2cacb8e79a98d283fae6f4aa0bd6b1929))
* **pi-desk:** sessions — every Pi session on this PC, running ones followed read-only, closed ones resumed here ([e5454b7](https://github.com/FedericoPartesano/pi-claude/commit/e5454b7bdd268adaa121f27410f8e4a6e7ca49b4))
* **pi-desk:** the browser panel opens only when wanted — the ◎ button, Pi using the browser, or a link ([ce40fcf](https://github.com/FedericoPartesano/pi-claude/commit/ce40fcfe8e799eb123cd7789b4e4ace187c6a1b5))
* **pi-desk:** the chat redone in pi-ui's Neon Night style — markdown, thinking, tool steps, charts, suggestions ([d104dc8](https://github.com/FedericoPartesano/pi-claude/commit/d104dc8ce5382df6321e7c683c860e4f3670369a))
* **pi-desk:** the desktop design of the Pi TUI Redesign handoff ([f875442](https://github.com/FedericoPartesano/pi-claude/commit/f875442e74efeb418c8119c015e2ee37aaa9f252))
* **pi-desk:** the terminal's neon style on the desktop layout; pi-browser labels the element it acts on ([b2aa741](https://github.com/FedericoPartesano/pi-claude/commit/b2aa74182f1238771088553e736190636492da7a))
* **pi-desk:** the terminal's status line in the app — AL LAVORO / COMPATTO / FATTO, retries and queue ([4804185](https://github.com/FedericoPartesano/pi-claude/commit/4804185d19dd568dc2e491958d46963e60111d10))
* **pi-desk:** the UI in Solid — Kobalte, Lucide icons, virtualised sessions, images in and out ([b45af50](https://github.com/FedericoPartesano/pi-claude/commit/b45af50b635eb9052e946f86addabeee079579e1))
* **pi-desk:** typewriter reveal with a neon caret, and a smooth eased follow-scroll ([cabf828](https://github.com/FedericoPartesano/pi-claude/commit/cabf828521d07064db5591c91128ddae049edbb5))
* **pi-full:** parallel is a lazy tool group like team; no parallel guidance in every request ([8310b5b](https://github.com/FedericoPartesano/pi-claude/commit/8310b5b5952211e5064fb5d34774f519f8a18676))
* **pi-memory:** stricter recall for read-only questions ([1241f12](https://github.com/FedericoPartesano/pi-claude/commit/1241f124cfb936907a9fc5a2aca37596204ede6b))
* **pi-picker:** global modal picker for files, folders, projects and lists ([3293ca3](https://github.com/FedericoPartesano/pi-claude/commit/3293ca35c572e693fa51bb6589731a345efab781))
* **pi-team:** cut team overhead and keep the reviewer in scope ([b0572e4](https://github.com/FedericoPartesano/pi-claude/commit/b0572e432dfd30a23fd71e0117004c78f7ef9af4))
* **pi-team:** run writers with disjoint declared files in parallel ([81b3970](https://github.com/FedericoPartesano/pi-claude/commit/81b397089336fe06f57f02f5ddd3cab20e12be08))
* **pi-team:** specialists by stack, parallel tool, live agent view, board, lessons and notes ([10d1c5b](https://github.com/FedericoPartesano/pi-claude/commit/10d1c5bf5462b3909cb551b07843be99dbdd26ca))
* **pi-ui:** /riavvia full restart on the same conversation, memory in the footer ([9dfe5cb](https://github.com/FedericoPartesano/pi-claude/commit/9dfe5cba146bdad7f52f6a8cb885eddc1a765809))
* **pi-ui:** always-visible side panel; fix(goal): no more closing unfinished goals ([c3fe9b0](https://github.com/FedericoPartesano/pi-claude/commit/c3fe9b0f0c3254ecfbeded6842a91771e3059271))
* **pi-ui:** an idle command says what it waits for (network, keyboard, another process, a timer) ([40a351b](https://github.com/FedericoPartesano/pi-claude/commit/40a351b019a00042f49da7de043b838ac5acd44a))
* **pi-ui:** animated intro when pi-full starts ([a0ba3d3](https://github.com/FedericoPartesano/pi-claude/commit/a0ba3d3e83754513d2059641a15bf0da42ac448d))
* **pi-ui:** animated PI//CLAUDE intro when pi-full starts ([cb848df](https://github.com/FedericoPartesano/pi-claude/commit/cb848df398e0b40c23a46b2ea7925efb3fae3925))
* **pi-ui:** charts drawn in the terminal ([5ef7151](https://github.com/FedericoPartesano/pi-claude/commit/5ef7151c1742ccd0700b18ffd6eb6229eaab1059))
* **pi-ui:** compact step list with phrases, diffs and test results ([aa4bbc8](https://github.com/FedericoPartesano/pi-claude/commit/aa4bbc83af4f54603b18ffc6ccbb685e8ab19cc9))
* **pi-ui:** confirm destructive database, git, container and secret-printing commands ([db6c854](https://github.com/FedericoPartesano/pi-claude/commit/db6c854022404f64686dbda8a7232f0d914d4add))
* **pi-ui:** image thumbnails, /img gallery and VS Code links in answers ([c3293f3](https://github.com/FedericoPartesano/pi-claude/commit/c3293f3d073cf2578220e0ba07e882e463db2a83))
* **pi-ui:** lilla theme from the user's WezTerm pastels ([0fbe867](https://github.com/FedericoPartesano/pi-claude/commit/0fbe867172380fa2a29ed54219c04f1a37665d5e))
* **pi-ui:** live thinking box, animated status bar, step durations ([d140661](https://github.com/FedericoPartesano/pi-claude/commit/d1406617961ac81108586732172efdf0a9a619ac))
* **pi-ui:** long commands say what they are doing (working, waiting, maybe stuck) ([0cbd247](https://github.com/FedericoPartesano/pi-claude/commit/0cbd24744156be310a34c9b959bb0c2960a5a459))
* **pi-ui:** Neon Night status bar, prompt frame and footer ([975eca9](https://github.com/FedericoPartesano/pi-claude/commit/975eca9138cc29e61c2a68a12d84537e0c4538bf))
* **pi-ui:** Night City cyberpunk theme with HUD style, and an icon set ([f4d6f27](https://github.com/FedericoPartesano/pi-claude/commit/f4d6f2753b07f3dd974482b10e9c68f51aedb6ac))
* **pi-ui:** Night City theme and icons; docs: eval round 2 spec and plan ([fe2dd42](https://github.com/FedericoPartesano/pi-claude/commit/fe2dd42508479c176aba352c9dca0523f6ed4127))
* **pi-ui:** PI_UI_TRACE records the terminal byte stream to replay rendering glitches ([9986da3](https://github.com/FedericoPartesano/pi-claude/commit/9986da32deae3c3c3617813cfde642029450c470))
* **pi-ui:** richer session panel ([7e7ca1b](https://github.com/FedericoPartesano/pi-claude/commit/7e7ca1b70577a3122acfcab511448bc3cbddc878))
* **pi-ui:** session panel on Alt+I and startup banner ([47be3d2](https://github.com/FedericoPartesano/pi-claude/commit/47be3d27e2edb67ffff72ec987759181e426c281))
* **pi-ui:** sub-agents in the session panel ([76ca971](https://github.com/FedericoPartesano/pi-claude/commit/76ca971f00d6b29fd254156941199f27da287ac0))
* **pi-ui:** suggestions, dangerous-command question in the status bar, notifications ([b50dd62](https://github.com/FedericoPartesano/pi-claude/commit/b50dd624631e1b5c3d3578f084be7d1b44e70f55))
* **pi-ui:** the session panel as an always-visible side column, with plan, intent and savings ([f0e7435](https://github.com/FedericoPartesano/pi-claude/commit/f0e7435e0aed5acf0a2362a243d82b43ac198dc2))
* **pi-ui:** versione di Pi e di pi-claude nel footer ([b394b42](https://github.com/FedericoPartesano/pi-claude/commit/b394b42f46687c77339f675c42ef30eb2810eaef))


### Bug Fixes

* bound memory growth (file cap, batched backlog, near-duplicates) ([f3cbceb](https://github.com/FedericoPartesano/pi-claude/commit/f3cbceb6c259eb88053cdf645e0115bbea6f7009))
* **claude-code:** the user messages of one turn go to Claude Code as one message ([83e3d7b](https://github.com/FedericoPartesano/pi-claude/commit/83e3d7b70942072e35664a2b9d78f6354d1e9dbc))
* duplicated lines behind ConPTY, queued messages after compaction, recall framing ([0446700](https://github.com/FedericoPartesano/pi-claude/commit/044670020ff4c7b9ec9015bd371bbfc27abdf74c))
* **eval:** round-2 fairness and safety from the final review ([ee62693](https://github.com/FedericoPartesano/pi-claude/commit/ee62693a7e4d0e17c48a7b90f7e3b0838a8aa363))
* **goal:** close only when every expected outcome is done and proven ([4444c06](https://github.com/FedericoPartesano/pi-claude/commit/4444c062e1387a915ba7d75fba86eda7439246ad))
* **goal:** show only the goal in the chat, send the working instructions hidden ([2941efe](https://github.com/FedericoPartesano/pi-claude/commit/2941efeaab839ba1bcac16dcd2870f9610b7e6e2))
* **guards,goal,land:** review findings — fewer false alarms, no unreported failures ([7c84757](https://github.com/FedericoPartesano/pi-claude/commit/7c84757b60ab36afbc631313954c58c0981a82af))
* **guards:** measured on real data — heredoc bodies, env | grep, redirections and zero-width are not alarms ([9b202ec](https://github.com/FedericoPartesano/pi-claude/commit/9b202ecfbb1c607e46a9a3c4ad285cfd628d07fb))
* **install:** Ctrl+V pastes images too, not only Alt+V (WSL and Windows) ([a625230](https://github.com/FedericoPartesano/pi-claude/commit/a625230820e194f37bb75fbe37856fa85ddba30a))
* **intent:** ask-first hint as a hidden message, not appended to the user's text ([2914222](https://github.com/FedericoPartesano/pi-claude/commit/291422206f042658b11b457a9b44cbc7e8a16989))
* keep credentials out of memory and skip only invalid proposal items ([3d56bec](https://github.com/FedericoPartesano/pi-claude/commit/3d56becd1ff20de22825e66d29012e276f23beed))
* **memory:** /dream merges field by field with changes saved meanwhile; a pin on a superseded memory moves to its replacement ([5c0c320](https://github.com/FedericoPartesano/pi-claude/commit/5c0c320073a8223233e3706441f9af5b2e352496))
* **memory:** global links keep their prefix; ids are never reused; no stack overflow at scale ([313a543](https://github.com/FedericoPartesano/pi-claude/commit/313a5435c32a84051520ecb428d022f55144f5c5))
* **memory:** keep /dream entries the model types with a synonym ([9b2fa44](https://github.com/FedericoPartesano/pi-claude/commit/9b2fa448afafc82542b73c366aa447f0575dd3fb))
* **memory:** n&lt;k&gt; links follow the model's numbering; merges and updates keep the graph ([eff6adf](https://github.com/FedericoPartesano/pi-claude/commit/eff6adfb43c7e142ebab1ffd1a554e3de750fd86))
* **memory:** no lost writes between /dream, /memory and vector filling; Obsidian export ([147d5a0](https://github.com/FedericoPartesano/pi-claude/commit/147d5a05c961bd821ce402a72781a9865e7f24d1))
* **memory:** no recall on small talk; the recall message ends with the user's request ([22110e0](https://github.com/FedericoPartesano/pi-claude/commit/22110e09286ebaa64cc84b8a6398ee7d5654ba5c))
* **memory:** one common word in common is not evidence; tests run one file at a time ([d9c60e8](https://github.com/FedericoPartesano/pi-claude/commit/d9c60e8ce1e8a6972ad8102bd82a1cb3ef82e553))
* **memory:** one merged index; the auto-dream never repeats a failed call; worker and core fixes ([c577238](https://github.com/FedericoPartesano/pi-claude/commit/c577238f9ee78c4c41ddc4bc3177bb658156b5b9))
* **memory:** personal usage seen across projects; usage counted once; lighter recall log ([0499bb1](https://github.com/FedericoPartesano/pi-claude/commit/0499bb11a5309c18a58e5c28f00c929ee84c00b1))
* **memory:** review findings — supersededBy is recorded, merged records' links follow renamed ids, no duplicate cue ([5b90d61](https://github.com/FedericoPartesano/pi-claude/commit/5b90d61e50f7c455fc0cf9773e1e826b56a9462d))
* **memory:** the UI never waits on a lock; the recall log is not read back per message; episodic search ([f2dffa7](https://github.com/FedericoPartesano/pi-claude/commit/f2dffa79c0a3258aca072e50a90904de82d7a2a3))
* never lose a consolidation to an invalid model reply ([50a4ee4](https://github.com/FedericoPartesano/pi-claude/commit/50a4ee436224b0457ca5e879eed9a23cba2859a4))
* **pi-claude-code:** defer the TUI pre-warm until other extensions settle ([1d97445](https://github.com/FedericoPartesano/pi-claude/commit/1d9744509639f786fbd0b5b249b353542090ea27))
* **pi-claude-code:** EPIPE su stdin non fa più chiudere Pi ([48f32a0](https://github.com/FedericoPartesano/pi-claude/commit/48f32a01da18ac89be94eca872d00b9398e970b7))
* **pi-desk:** hidden overlays took every click — #dialog's display:grid beat [hidden] ([141c28f](https://github.com/FedericoPartesano/pi-claude/commit/141c28f65be115c699ccd702cd7ef050d5bea788))
* **pi-desk:** images a tool returned show in sessions opened from the sidebar too ([5127df3](https://github.com/FedericoPartesano/pi-claude/commit/5127df3c1138e75603f32b49fae8c5254e55c180))
* **pi-desk:** never load pi-browser twice ([a34cea3](https://github.com/FedericoPartesano/pi-claude/commit/a34cea3dd6ed73219ad284a17b67c30364170c35))
* **pi-desk:** never load pi-browser twice when an installed package already has it ([e05293f](https://github.com/FedericoPartesano/pi-claude/commit/e05293fbe07dec5454479bc27b75d610fc607d6c))
* **pi-desk:** permission dialogs answer with the terminal's keys (S/N/A, Enter, Esc) and show the command apart ([f13b5df](https://github.com/FedericoPartesano/pi-claude/commit/f13b5dfdc425fe66ba9d98384bb8dd74d3c68422))
* **pi-desk:** review findings on questions, open outside and dirama ([30765c4](https://github.com/FedericoPartesano/pi-claude/commit/30765c4b8a428d48c792dc87317197ed27212254))
* **pi-desk:** WSL detected from /proc/version or /mnt/wslg too; software rendering there (no GPU) ([b890369](https://github.com/FedericoPartesano/pi-claude/commit/b890369f0d19f93810792d09e1dbaaf3ee493269))
* **pi-desk:** X11 under WSLg, where Wayland windows draw no mouse pointer ([b0a5cbe](https://github.com/FedericoPartesano/pi-claude/commit/b0a5cbe4ea9e97bd8d18a8ac234b7c6668255277))
* **pi-picker:** declare pi-tui as a peer dependency ([38813fa](https://github.com/FedericoPartesano/pi-claude/commit/38813fa8187ca7c830bd1294ccb3f98e2bc66af4))
* **pi-team:** report baseline failures fixed by the team as fixed ([2d17623](https://github.com/FedericoPartesano/pi-claude/commit/2d176231244c3b133a7e61714025e13fcce2be09))
* **pi-ui,pi-picker:** keys that komorebi/whkd do not take ([5e4c4d4](https://github.com/FedericoPartesano/pi-claude/commit/5e4c4d4b511f776fc8c69d59ff24ad0d77c66c1a))
* **pi-ui:** charts asked for explicitly always use the grafico block ([588fd35](https://github.com/FedericoPartesano/pi-claude/commit/588fd35afdf4c67a1558620e19d596afc6675cd5))
* **pi-ui:** fullscreen by default everywhere; behind ConPTY images open with /img ([146dd2a](https://github.com/FedericoPartesano/pi-claude/commit/146dd2a29aa8f1ce3215cdf71e437b0515ab5393))
* **pi-ui:** issues found in the live run, docs ([cb2c245](https://github.com/FedericoPartesano/pi-claude/commit/cb2c24519b709e6500a914be5ec59b70d176c8f3))
* **pi-ui:** plain icons behind ConPTY, where Nerd glyphs drift the cursor ([d5fa2a7](https://github.com/FedericoPartesano/pi-claude/commit/d5fa2a77d8d604e3004616c4a35a122967e9b2e7))
* **pi-ui:** real images next to the side panel, and bigger ([fbafe54](https://github.com/FedericoPartesano/pi-claude/commit/fbafe54705b56c3eccea5dd538c7ceeb10f2bae0))
* **pi-ui:** real images next to the side panel, and bigger ([48dea79](https://github.com/FedericoPartesano/pi-claude/commit/48dea792831ca014fe4b8db8d49c923baf8aaca8))
* **pi-ui:** real images on terminals that support them, sharper thumbnails elsewhere ([369d93c](https://github.com/FedericoPartesano/pi-claude/commit/369d93c7e51e71bd22a42b2b73e6a3852a7c425c))
* **pi-ui:** resumed sessions, overlay color bleed, one-step turns ([1996e25](https://github.com/FedericoPartesano/pi-claude/commit/1996e254af0d6dbc25e10fab3258e8a5b516e3fa))
* **pi-ui:** sharp images in WezTerm on Windows and WSL (iTerm2 protocol, regular mode) ([0593287](https://github.com/FedericoPartesano/pi-claude/commit/05932876a4fb28799f16ea3ef77dc01505affa78))
* **pi-ui:** sharp images in WezTerm on Windows/WSL ([be39bf2](https://github.com/FedericoPartesano/pi-claude/commit/be39bf2d9a6b4ad0b3af25dcc65233095fe564cd))
* **pi-ui:** stop one column short behind ConPTY so redraws don't leave stale copies ([6fb402e](https://github.com/FedericoPartesano/pi-claude/commit/6fb402e251b9316bea9eee48955410fe5384eb8c))
* queued messages no longer fail after compaction; recalled memories are not a request ([d4a1d50](https://github.com/FedericoPartesano/pi-claude/commit/d4a1d50a8f4677418a239d09663453d02d1a1659))
* **setup:** keep the ref of a pinned git install ([a989943](https://github.com/FedericoPartesano/pi-claude/commit/a989943e5f2d5780438c4797e7b573103520ca1d))
* **setup:** recognise the package installed by https URL (no second entry) ([65364be](https://github.com/FedericoPartesano/pi-claude/commit/65364be0a97800aa8f0e198c0f181deb69fcf7b1))


### Performance Improvements

* compact at ~60% of the context, intro once a day ([92db233](https://github.com/FedericoPartesano/pi-claude/commit/92db233e81fcefb4c33f186dc8ed4de1a91802cc))
* earlier compaction, intro once a day ([4876405](https://github.com/FedericoPartesano/pi-claude/commit/4876405f8556d1fcc1b118bacec037eaa78681d6))
* **memory:** BM25 on reused typed arrays and a linear top-300 selection — recall at 1M 79/137 → 47/84 ms (p50/p95) ([eb4204f](https://github.com/FedericoPartesano/pi-claude/commit/eb4204f679da08c2f795f972a77eafd8a15fb07d))
* **memory:** build the merged index and its vectors once, not per request ([d2361ee](https://github.com/FedericoPartesano/pi-claude/commit/d2361ee7cc2d49140418cb992b11e9182858a272))
* **memory:** compact index (CSR lists, typed arrays, links by position) ([95fcd2f](https://github.com/FedericoPartesano/pi-claude/commit/95fcd2fda55b1aebd649d5d1562b03f71a3fa339))
* **memory:** embedder in a worker, unloaded when idle ([3881047](https://github.com/FedericoPartesano/pi-claude/commit/3881047bac7081238cbf21e84326659753630ac7))
* **memory:** embedding model in a worker thread, unloaded when idle ([7066552](https://github.com/FedericoPartesano/pi-claude/commit/7066552363408a1de16aec0d60b1501b1961850c))
* **pi-desk:** memoised block rendering, DOM touched only where a block changed, lazy browser view, cached session list ([18e22ea](https://github.com/FedericoPartesano/pi-claude/commit/18e22eab6c83cc5996dabb1778627f8a1f108fb8))
* **pi-ui:** cap streaming redraws at 30 fps ([f53b7fa](https://github.com/FedericoPartesano/pi-claude/commit/f53b7faca4cae196606a2e7365e1a6a2d772694e))
* **pi-ui:** cap throttled redraws at 30 fps ([da3a9a8](https://github.com/FedericoPartesano/pi-claude/commit/da3a9a81e88c55fc27094f3222049152f46248c8))
* **pi-ui:** decode thumbnails in a worker thread, with an animated loading line ([8612709](https://github.com/FedericoPartesano/pi-claude/commit/86127094c0da353ce991806818784cb1e3bce032))
* **pi-ui:** panel on data change, fewer frames ([ef3b3cb](https://github.com/FedericoPartesano/pi-claude/commit/ef3b3cb226557a4e1237d8241949d2d6e361dea8))
* **pi-ui:** panel rebuilt only when its data changes, fewer frames while working ([b425720](https://github.com/FedericoPartesano/pi-claude/commit/b425720e14df228b47e68551efb7768e971697d0))
* **pi-ui:** thumbnails decoded in a worker, animated loading ([5e52cfb](https://github.com/FedericoPartesano/pi-claude/commit/5e52cfba20d363dbe1e6b7add78571b8a7cc8997))

## [0.2.0](https://github.com/FedericoPartesano/pi-claude/compare/pi-claude-v0.1.0...pi-claude-v0.2.0) (2026-10-09)


### Features

* /goal works autonomously until an objective is verified ([9aaef99](https://github.com/FedericoPartesano/pi-claude/commit/9aaef99b8ce6235cbf99e018135df961cd8c06b2))
* /loop repeats a prompt on an interval or at the model's pace ([e01cf7f](https://github.com/FedericoPartesano/pi-claude/commit/e01cf7ff9f0987987a2817c05fa54132467e592b))
* add install script and repo-relative pi-full ([410b91d](https://github.com/FedericoPartesano/pi-claude/commit/410b91dab347f3eda4e86c79283dd50accdf922d))
* deep recall memory (local embeddings, hybrid recall, bounded injection) ([3140b37](https://github.com/FedericoPartesano/pi-claude/commit/3140b3706d2471f7dbdaf751ac716f13a5acfa4b))
* **eval:** 20 round-2 tasks (12 yaml, 8 marked), tasks sharing an issue dropped ([7f14f5a](https://github.com/FedericoPartesano/pi-claude/commit/7f14f5ac9555e6212eb5c696d4836b87c4e94823))
* **eval:** mine round-2 tasks from real fixes with hidden tests ([84e3538](https://github.com/FedericoPartesano/pi-claude/commit/84e3538ea644316090cb0acca11e095bc5f4d1d2))
* **eval:** overage guard, pi-full extensions and Claude Code effort for round 2 ([902e261](https://github.com/FedericoPartesano/pi-claude/commit/902e261c2e3d75bfd0a02ae4e7b4e16cf9919aa5))
* **eval:** round 2 — Pi vs Claude Code on 20 real bug fixes and taught memory ([f441f87](https://github.com/FedericoPartesano/pi-claude/commit/f441f87a58a5724c9108852d44b4d0c9f481124e))
* **eval:** round-2 memory arm, Claude Code auto-memory vs Pi /dream ([2127dae](https://github.com/FedericoPartesano/pi-claude/commit/2127daec671a994d7815b38e1c56578ec60d994e))
* **eval:** round-2 report, and its tests in CI ([e65b7e6](https://github.com/FedericoPartesano/pi-claude/commit/e65b7e6a91b414ad2a0330ebccc44bd94b1643bc))
* **eval:** round-2 runner for Claude Code and pi-full ([8fee5b5](https://github.com/FedericoPartesano/pi-claude/commit/8fee5b55b34f35c7db0ec11fe7c56af2d6f9698b))
* **eval:** round-2 task verdict from target tests and baseline ([4c3b952](https://github.com/FedericoPartesano/pi-claude/commit/4c3b952628f98ea51c9d39edfaedc84497e331a3))
* **goal:** see whether a goal runs, what it does and how far it is; fix(pi-ui): typing lag ([c73ba72](https://github.com/FedericoPartesano/pi-claude/commit/c73ba724bf789f8159183b726f896172d493b62b))
* **goal:** visible state and progress; fix(pi-ui): typing lag ([69da00b](https://github.com/FedericoPartesano/pi-claude/commit/69da00bbaa3f62146ab6437bd72ead810f9985d3))
* human-like memory with /dream and /ricorda ([7d6f1c4](https://github.com/FedericoPartesano/pi-claude/commit/7d6f1c456bec37e29124c76afb48a9c1c58c9111))
* intent.md and an "ask first" advisor for vague requests ([c24ef45](https://github.com/FedericoPartesano/pi-claude/commit/c24ef451cd6dbcf864d178763657d316dccd1f91))
* lean tools — fewer tokens on big outputs, reliability unchanged ([098c87f](https://github.com/FedericoPartesano/pi-claude/commit/098c87f3dddac0c8d492e4b16bedb4e2bc2b6b58))
* lean tools (token saving with unchanged reliability) and a /goal chat fix ([c211864](https://github.com/FedericoPartesano/pi-claude/commit/c211864d70261285149288c8cbcc1c8b555e4571))
* load pi-full tool groups on demand ([3c94244](https://github.com/FedericoPartesano/pi-claude/commit/3c94244885c025976039ca2b243ad8da6609980d))
* **memory:** /dream applies usage and the forgetting lifecycle ([fd0f27d](https://github.com/FedericoPartesano/pi-claude/commit/fd0f27d065d19501996777d26870f2311cb84d95))
* **memory:** /dream builds the graph and decides what is worth keeping ([ab4b220](https://github.com/FedericoPartesano/pi-claude/commit/ab4b2207d7d775b3ae4d8d003c8f745700be9085))
* **memory:** /dream runs by itself once a day; project memory ignored by git locally ([c861077](https://github.com/FedericoPartesano/pi-claude/commit/c861077faac48d414c0bb848f4c8653b2ca3294a))
* **memory:** /memoria dashboard, lasting /dream summary, memory status ([95aa76c](https://github.com/FedericoPartesano/pi-claude/commit/95aa76c2256f7866a39033ccec14c8a89abe28b9))
* **memory:** a more structured, professional /memory dashboard ([eec7c9d](https://github.com/FedericoPartesano/pi-claude/commit/eec7c9def5926c4efe3355f392b469e0ac8bb752))
* **memory:** automatic /dream once a day ([ee6fd26](https://github.com/FedericoPartesano/pi-claude/commit/ee6fd26d417ddba4decc5b68129f4e836bfca17d))
* **memory:** binary vector store and fields for gist, links, dormancy, level, usage ([f49ac2f](https://github.com/FedericoPartesano/pi-claude/commit/f49ac2f120a6d7f30e2dcb0e68fa668244d0fbd1))
* **memory:** cues with an adaptive budget (up to 12 memories within the old ceiling) ([4466a4f](https://github.com/FedericoPartesano/pi-claude/commit/4466a4f16a7ee9a612a774dc958fed6eb70ecbd8))
* **memory:** deep recall over the memory graph that scales to 100k memories ([ddcec59](https://github.com/FedericoPartesano/pi-claude/commit/ddcec59676f3e985ce9cdc4a08ab8ed70d90f4f1))
* **memory:** forgetting lifecycle; /dream keeps links and state; e5 by default ([4a814f4](https://github.com/FedericoPartesano/pi-claude/commit/4a814f4cd77639b9f0f3f5c423513918c8394756))
* **memory:** forgotten memories stay reachable by a deep search; well-confirmed ones are never forgotten ([eb4caec](https://github.com/FedericoPartesano/pi-claude/commit/eb4caec978d1fe706917e1e196b64ff084531275))
* **memory:** full-screen /memoria dashboard with history, recalls and questions ([a858b88](https://github.com/FedericoPartesano/pi-claude/commit/a858b882a377ad2b3fcbf0aa89e911f4b537dce5))
* **memory:** memory graph; recall follows explicit links from strong hits ([ec77c48](https://github.com/FedericoPartesano/pi-claude/commit/ec77c48285d8c628334049d777d1c5e49a60ba21))
* **memory:** new memories of one /dream can link each other ([aab52ca](https://github.com/FedericoPartesano/pi-claude/commit/aab52ca765d0c15cf8c6cc7c5a87eaffec6e0f73))
* **memory:** project overview in the system prompt; docs of the deep memory ([b1fb3a5](https://github.com/FedericoPartesano/pi-claude/commit/b1fb3a5f63f84b3dd1f0471e00a0d21d5db5fd08))
* **memory:** reading or editing a file brings what the memory knows about it ([772d803](https://github.com/FedericoPartesano/pi-claude/commit/772d8038d19fbf06186ab705a2b250ad3690bc2d))
* **memory:** recall, index and model in a worker thread ([9e4c9e4](https://github.com/FedericoPartesano/pi-claude/commit/9e4c9e4de6b3f42f5415e5880b1d77750f94ffb1))
* **memory:** recency among equally relevant memories; a simulated year as a test ([4f6e92c](https://github.com/FedericoPartesano/pi-claude/commit/4f6e92cba58520492127116c9c4277a27c9aebdd))
* **memory:** the panel and footer say what the memory is doing; status lines never load a store on the UI thread ([924a0ee](https://github.com/FedericoPartesano/pi-claude/commit/924a0ee509865a8d46e0e8ebdc5cc7b739b77863))
* **memory:** the ricorda tool opens a memory with its neighbours or searches deep ([2d24fa7](https://github.com/FedericoPartesano/pi-claude/commit/2d24fa7da2457edadae60f531f5a32a0a6e16d00))
* **pi-claude-code:** footer with subscription window bars and reset time ([2430eb9](https://github.com/FedericoPartesano/pi-claude/commit/2430eb9878c7d73d73d99cae3a04107ef6d8dddb))
* **pi-memory:** stricter recall for read-only questions ([1241f12](https://github.com/FedericoPartesano/pi-claude/commit/1241f124cfb936907a9fc5a2aca37596204ede6b))
* **pi-picker:** global modal picker for files, folders, projects and lists ([3293ca3](https://github.com/FedericoPartesano/pi-claude/commit/3293ca35c572e693fa51bb6589731a345efab781))
* **pi-team:** cut team overhead and keep the reviewer in scope ([b0572e4](https://github.com/FedericoPartesano/pi-claude/commit/b0572e432dfd30a23fd71e0117004c78f7ef9af4))
* **pi-team:** run writers with disjoint declared files in parallel ([81b3970](https://github.com/FedericoPartesano/pi-claude/commit/81b397089336fe06f57f02f5ddd3cab20e12be08))
* **pi-ui:** /riavvia full restart on the same conversation, memory in the footer ([9dfe5cb](https://github.com/FedericoPartesano/pi-claude/commit/9dfe5cba146bdad7f52f6a8cb885eddc1a765809))
* **pi-ui:** always-visible side panel; fix(goal): no more closing unfinished goals ([c3fe9b0](https://github.com/FedericoPartesano/pi-claude/commit/c3fe9b0f0c3254ecfbeded6842a91771e3059271))
* **pi-ui:** an idle command says what it waits for (network, keyboard, another process, a timer) ([40a351b](https://github.com/FedericoPartesano/pi-claude/commit/40a351b019a00042f49da7de043b838ac5acd44a))
* **pi-ui:** animated intro when pi-full starts ([a0ba3d3](https://github.com/FedericoPartesano/pi-claude/commit/a0ba3d3e83754513d2059641a15bf0da42ac448d))
* **pi-ui:** animated PI//CLAUDE intro when pi-full starts ([cb848df](https://github.com/FedericoPartesano/pi-claude/commit/cb848df398e0b40c23a46b2ea7925efb3fae3925))
* **pi-ui:** charts drawn in the terminal ([5ef7151](https://github.com/FedericoPartesano/pi-claude/commit/5ef7151c1742ccd0700b18ffd6eb6229eaab1059))
* **pi-ui:** compact step list with phrases, diffs and test results ([aa4bbc8](https://github.com/FedericoPartesano/pi-claude/commit/aa4bbc83af4f54603b18ffc6ccbb685e8ab19cc9))
* **pi-ui:** image thumbnails, /img gallery and VS Code links in answers ([c3293f3](https://github.com/FedericoPartesano/pi-claude/commit/c3293f3d073cf2578220e0ba07e882e463db2a83))
* **pi-ui:** lilla theme from the user's WezTerm pastels ([0fbe867](https://github.com/FedericoPartesano/pi-claude/commit/0fbe867172380fa2a29ed54219c04f1a37665d5e))
* **pi-ui:** live thinking box, animated status bar, step durations ([d140661](https://github.com/FedericoPartesano/pi-claude/commit/d1406617961ac81108586732172efdf0a9a619ac))
* **pi-ui:** long commands say what they are doing (working, waiting, maybe stuck) ([0cbd247](https://github.com/FedericoPartesano/pi-claude/commit/0cbd24744156be310a34c9b959bb0c2960a5a459))
* **pi-ui:** Neon Night status bar, prompt frame and footer ([975eca9](https://github.com/FedericoPartesano/pi-claude/commit/975eca9138cc29e61c2a68a12d84537e0c4538bf))
* **pi-ui:** Night City cyberpunk theme with HUD style, and an icon set ([f4d6f27](https://github.com/FedericoPartesano/pi-claude/commit/f4d6f2753b07f3dd974482b10e9c68f51aedb6ac))
* **pi-ui:** Night City theme and icons; docs: eval round 2 spec and plan ([fe2dd42](https://github.com/FedericoPartesano/pi-claude/commit/fe2dd42508479c176aba352c9dca0523f6ed4127))
* **pi-ui:** PI_UI_TRACE records the terminal byte stream to replay rendering glitches ([9986da3](https://github.com/FedericoPartesano/pi-claude/commit/9986da32deae3c3c3617813cfde642029450c470))
* **pi-ui:** richer session panel ([7e7ca1b](https://github.com/FedericoPartesano/pi-claude/commit/7e7ca1b70577a3122acfcab511448bc3cbddc878))
* **pi-ui:** session panel on Alt+I and startup banner ([47be3d2](https://github.com/FedericoPartesano/pi-claude/commit/47be3d27e2edb67ffff72ec987759181e426c281))
* **pi-ui:** sub-agents in the session panel ([76ca971](https://github.com/FedericoPartesano/pi-claude/commit/76ca971f00d6b29fd254156941199f27da287ac0))
* **pi-ui:** suggestions, dangerous-command question in the status bar, notifications ([b50dd62](https://github.com/FedericoPartesano/pi-claude/commit/b50dd624631e1b5c3d3578f084be7d1b44e70f55))
* **pi-ui:** the session panel as an always-visible side column, with plan, intent and savings ([f0e7435](https://github.com/FedericoPartesano/pi-claude/commit/f0e7435e0aed5acf0a2362a243d82b43ac198dc2))


### Bug Fixes

* bound memory growth (file cap, batched backlog, near-duplicates) ([f3cbceb](https://github.com/FedericoPartesano/pi-claude/commit/f3cbceb6c259eb88053cdf645e0115bbea6f7009))
* **claude-code:** the user messages of one turn go to Claude Code as one message ([83e3d7b](https://github.com/FedericoPartesano/pi-claude/commit/83e3d7b70942072e35664a2b9d78f6354d1e9dbc))
* duplicated lines behind ConPTY, queued messages after compaction, recall framing ([0446700](https://github.com/FedericoPartesano/pi-claude/commit/044670020ff4c7b9ec9015bd371bbfc27abdf74c))
* **eval:** round-2 fairness and safety from the final review ([ee62693](https://github.com/FedericoPartesano/pi-claude/commit/ee62693a7e4d0e17c48a7b90f7e3b0838a8aa363))
* **goal:** close only when every expected outcome is done and proven ([4444c06](https://github.com/FedericoPartesano/pi-claude/commit/4444c062e1387a915ba7d75fba86eda7439246ad))
* **goal:** show only the goal in the chat, send the working instructions hidden ([2941efe](https://github.com/FedericoPartesano/pi-claude/commit/2941efeaab839ba1bcac16dcd2870f9610b7e6e2))
* **install:** Ctrl+V pastes images too, not only Alt+V (WSL and Windows) ([a625230](https://github.com/FedericoPartesano/pi-claude/commit/a625230820e194f37bb75fbe37856fa85ddba30a))
* **intent:** ask-first hint as a hidden message, not appended to the user's text ([2914222](https://github.com/FedericoPartesano/pi-claude/commit/291422206f042658b11b457a9b44cbc7e8a16989))
* keep credentials out of memory and skip only invalid proposal items ([3d56bec](https://github.com/FedericoPartesano/pi-claude/commit/3d56becd1ff20de22825e66d29012e276f23beed))
* **memory:** global links keep their prefix; ids are never reused; no stack overflow at scale ([313a543](https://github.com/FedericoPartesano/pi-claude/commit/313a5435c32a84051520ecb428d022f55144f5c5))
* **memory:** keep /dream entries the model types with a synonym ([9b2fa44](https://github.com/FedericoPartesano/pi-claude/commit/9b2fa448afafc82542b73c366aa447f0575dd3fb))
* **memory:** n&lt;k&gt; links follow the model's numbering; merges and updates keep the graph ([eff6adf](https://github.com/FedericoPartesano/pi-claude/commit/eff6adfb43c7e142ebab1ffd1a554e3de750fd86))
* **memory:** no lost writes between /dream, /memory and vector filling; Obsidian export ([147d5a0](https://github.com/FedericoPartesano/pi-claude/commit/147d5a05c961bd821ce402a72781a9865e7f24d1))
* **memory:** no recall on small talk; the recall message ends with the user's request ([22110e0](https://github.com/FedericoPartesano/pi-claude/commit/22110e09286ebaa64cc84b8a6398ee7d5654ba5c))
* **memory:** one common word in common is not evidence; tests run one file at a time ([d9c60e8](https://github.com/FedericoPartesano/pi-claude/commit/d9c60e8ce1e8a6972ad8102bd82a1cb3ef82e553))
* **memory:** one merged index; the auto-dream never repeats a failed call; worker and core fixes ([c577238](https://github.com/FedericoPartesano/pi-claude/commit/c577238f9ee78c4c41ddc4bc3177bb658156b5b9))
* **memory:** personal usage seen across projects; usage counted once; lighter recall log ([0499bb1](https://github.com/FedericoPartesano/pi-claude/commit/0499bb11a5309c18a58e5c28f00c929ee84c00b1))
* **memory:** the UI never waits on a lock; the recall log is not read back per message; episodic search ([f2dffa7](https://github.com/FedericoPartesano/pi-claude/commit/f2dffa79c0a3258aca072e50a90904de82d7a2a3))
* never lose a consolidation to an invalid model reply ([50a4ee4](https://github.com/FedericoPartesano/pi-claude/commit/50a4ee436224b0457ca5e879eed9a23cba2859a4))
* **pi-claude-code:** defer the TUI pre-warm until other extensions settle ([1d97445](https://github.com/FedericoPartesano/pi-claude/commit/1d9744509639f786fbd0b5b249b353542090ea27))
* **pi-picker:** declare pi-tui as a peer dependency ([38813fa](https://github.com/FedericoPartesano/pi-claude/commit/38813fa8187ca7c830bd1294ccb3f98e2bc66af4))
* **pi-team:** report baseline failures fixed by the team as fixed ([2d17623](https://github.com/FedericoPartesano/pi-claude/commit/2d176231244c3b133a7e61714025e13fcce2be09))
* **pi-ui,pi-picker:** keys that komorebi/whkd do not take ([5e4c4d4](https://github.com/FedericoPartesano/pi-claude/commit/5e4c4d4b511f776fc8c69d59ff24ad0d77c66c1a))
* **pi-ui:** charts asked for explicitly always use the grafico block ([588fd35](https://github.com/FedericoPartesano/pi-claude/commit/588fd35afdf4c67a1558620e19d596afc6675cd5))
* **pi-ui:** fullscreen by default everywhere; behind ConPTY images open with /img ([146dd2a](https://github.com/FedericoPartesano/pi-claude/commit/146dd2a29aa8f1ce3215cdf71e437b0515ab5393))
* **pi-ui:** issues found in the live run, docs ([cb2c245](https://github.com/FedericoPartesano/pi-claude/commit/cb2c24519b709e6500a914be5ec59b70d176c8f3))
* **pi-ui:** plain icons behind ConPTY, where Nerd glyphs drift the cursor ([d5fa2a7](https://github.com/FedericoPartesano/pi-claude/commit/d5fa2a77d8d604e3004616c4a35a122967e9b2e7))
* **pi-ui:** real images next to the side panel, and bigger ([fbafe54](https://github.com/FedericoPartesano/pi-claude/commit/fbafe54705b56c3eccea5dd538c7ceeb10f2bae0))
* **pi-ui:** real images next to the side panel, and bigger ([48dea79](https://github.com/FedericoPartesano/pi-claude/commit/48dea792831ca014fe4b8db8d49c923baf8aaca8))
* **pi-ui:** real images on terminals that support them, sharper thumbnails elsewhere ([369d93c](https://github.com/FedericoPartesano/pi-claude/commit/369d93c7e51e71bd22a42b2b73e6a3852a7c425c))
* **pi-ui:** resumed sessions, overlay color bleed, one-step turns ([1996e25](https://github.com/FedericoPartesano/pi-claude/commit/1996e254af0d6dbc25e10fab3258e8a5b516e3fa))
* **pi-ui:** sharp images in WezTerm on Windows and WSL (iTerm2 protocol, regular mode) ([0593287](https://github.com/FedericoPartesano/pi-claude/commit/05932876a4fb28799f16ea3ef77dc01505affa78))
* **pi-ui:** sharp images in WezTerm on Windows/WSL ([be39bf2](https://github.com/FedericoPartesano/pi-claude/commit/be39bf2d9a6b4ad0b3af25dcc65233095fe564cd))
* **pi-ui:** stop one column short behind ConPTY so redraws don't leave stale copies ([6fb402e](https://github.com/FedericoPartesano/pi-claude/commit/6fb402e251b9316bea9eee48955410fe5384eb8c))
* queued messages no longer fail after compaction; recalled memories are not a request ([d4a1d50](https://github.com/FedericoPartesano/pi-claude/commit/d4a1d50a8f4677418a239d09663453d02d1a1659))
* **setup:** keep the ref of a pinned git install ([a989943](https://github.com/FedericoPartesano/pi-claude/commit/a989943e5f2d5780438c4797e7b573103520ca1d))
* **setup:** recognise the package installed by https URL (no second entry) ([65364be](https://github.com/FedericoPartesano/pi-claude/commit/65364be0a97800aa8f0e198c0f181deb69fcf7b1))


### Performance Improvements

* compact at ~60% of the context, intro once a day ([92db233](https://github.com/FedericoPartesano/pi-claude/commit/92db233e81fcefb4c33f186dc8ed4de1a91802cc))
* earlier compaction, intro once a day ([4876405](https://github.com/FedericoPartesano/pi-claude/commit/4876405f8556d1fcc1b118bacec037eaa78681d6))
* **memory:** build the merged index and its vectors once, not per request ([d2361ee](https://github.com/FedericoPartesano/pi-claude/commit/d2361ee7cc2d49140418cb992b11e9182858a272))
* **memory:** compact index (CSR lists, typed arrays, links by position) ([95fcd2f](https://github.com/FedericoPartesano/pi-claude/commit/95fcd2fda55b1aebd649d5d1562b03f71a3fa339))
* **memory:** embedder in a worker, unloaded when idle ([3881047](https://github.com/FedericoPartesano/pi-claude/commit/3881047bac7081238cbf21e84326659753630ac7))
* **memory:** embedding model in a worker thread, unloaded when idle ([7066552](https://github.com/FedericoPartesano/pi-claude/commit/7066552363408a1de16aec0d60b1501b1961850c))
* **pi-ui:** cap streaming redraws at 30 fps ([f53b7fa](https://github.com/FedericoPartesano/pi-claude/commit/f53b7faca4cae196606a2e7365e1a6a2d772694e))
* **pi-ui:** cap throttled redraws at 30 fps ([da3a9a8](https://github.com/FedericoPartesano/pi-claude/commit/da3a9a81e88c55fc27094f3222049152f46248c8))
* **pi-ui:** decode thumbnails in a worker thread, with an animated loading line ([8612709](https://github.com/FedericoPartesano/pi-claude/commit/86127094c0da353ce991806818784cb1e3bce032))
* **pi-ui:** panel on data change, fewer frames ([ef3b3cb](https://github.com/FedericoPartesano/pi-claude/commit/ef3b3cb226557a4e1237d8241949d2d6e361dea8))
* **pi-ui:** panel rebuilt only when its data changes, fewer frames while working ([b425720](https://github.com/FedericoPartesano/pi-claude/commit/b425720e14df228b47e68551efb7768e971697d0))
* **pi-ui:** thumbnails decoded in a worker, animated loading ([5e52cfb](https://github.com/FedericoPartesano/pi-claude/commit/5e52cfba20d363dbe1e6b7add78571b8a7cc8997))
