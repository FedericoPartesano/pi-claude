# Schermata chat + browser live per Pi
Aggiornato: 2026-12-09 · fase 1 · profilo: profondo · tema: chat-browser-live

## Problema e contesto
Oggi il browser pilotato da Pi (`extensions/browser*`, tool `browser`, CDP diretto) gira in una finestra Chrome separata accanto al terminale: tedioso e fragile (avvio/connessione, login, azioni su SPA, nessuna vista integrata di cosa fa Pi). Esistono già: colonna browser nel terminale (`pi-ui/src/browser-column.ts`, frame PNG, ≥150 colonne e terminale con immagini) e `pi-desk` (Electron: sessioni, chat, pannello destro con vista Chromium su porta CDP 9339). Federico non li usa: usa Chrome in finestra app. Vuole una bella schermata: chat a sinistra, browser live integrato a destra mentre Pi lo guida, come l'estensione Claude in Chrome. Preferenza: dentro il terminale se possibile, altrimenti app nativa nuova basata su herdr-app (Apache-2.0).

## Risultato atteso
Con un comando si apre una schermata con la chat di Pi a sinistra e, a destra, il browser (con i login dell'utente) in cui si vede, entro 1 s, ogni azione di Pi sulla pagina.

## Modo di fallimento
Pi sbaglia o si blocca sulla pagina e l'utente non se ne accorge (nessun indizio visibile di cosa sta facendo o che è fermo), oppure non può fermarlo/prendere il controllo subito. Visibile già nella prima settimana d'uso reale.

## Vincoli duri
- Piattaforme: solo Linux e WSL2 (WSLg) per ora.
- Pi resta quello del terminale (`pi --mode rpc`, stesse estensioni, memoria, guardie); il bridge Claude pilota il binario `claude`.
- Licenze del codice copiato: Apache-2.0/MIT/BSD.
- Mantra Pi: token primi, poi velocità e leggerezza; niente lavoro per frame.
- Electron scartato da Federico in passato per RAM e prestazioni; il 2026-12-09 ha delegato a Pi: si usa solo con un vantaggio concreto misurato. Terminale di Federico: kitty/Ghostty (kitty graphics).
- Nessun commit/push senza richiesta; lingua italiana nei documenti.

## Scenari di qualità
| Scenario | Misura | Peso | Portante |
|---|---|---|---|
| Visibilità | ogni azione di Pi (clic, digitazione, navigazione) evidenziata sulla pagina e passo corrente mostrato entro 1 s | alto | sì |
| Stop e presa di controllo | un clic/tasto ferma Pi; l'utente guida la stessa pagina senza perdere la sessione | alto | sì |
| Login propri | il browser integrato riusa sessioni già aperte con un comando, senza riconfigurare | alto | sì |
| Costo fisso zero | senza browser: prima richiesta identica (A/B `eval/guards/tokens.mjs`), avvio non più lento | alto | sì |
| Affidabilità azioni su SPA | ≥4/5 compiti reali riusciti senza screenshot | medio | no |
| Avvio e connessione | un comando, nessuna porta/conferma da configurare a mano, anche su WSLg | medio | no |
| Leggerezza | RAM (PSS) della schermata, escluso il Chrome pilotato, sotto una soglia da fissare (Electron scartato per questo); CPU/latenza frame misurate | alto | sì |
| Manutenzione minima | logica solo nelle estensioni di Pi; l'host si aggiorna con `git pull`; righe di host da mantenere | alto | sì |

## Ipotesi da smontare e candidata dichiarata
Candidata (Federico): fork/riuso di `herdrdev/herdr-app` come base di una app nuova per Pi, con pannello browser live. Ipotesi: il terminale non basta per un browser fedele (frame PNG) e `pi-desk` non è la base giusta. Da verificare: stack e estensibilità di herdr-app, se un browser integrato con CDP e profilo utente è fattibile, costo del fork contro estendere `pi-desk`.

## Riferimenti amati / odiati
- Amati: herdr (spazi, agenti che chiedono attenzione, terminali persistenti), Claude in Chrome (chat laterale + pagina guidata).
- Odiati: il setup attuale (Chrome separato, fragile).

## Fuori perimetro e anti-obiettivi
- Fuori: macOS e Windows nativi (solo Linux/WSLg).
- Anti-obiettivo: una app che costa token o avvio a chi non usa il browser; una schermata che nasconde cosa fa Pi.

## Decisioni già prese (ADR letti)
- `docs/adr/0001`, `0002`: non toccano il browser. Spec `docs/specs/2026-10-09-pi-browser-design.md`: CDP diretto, un solo tool `browser`, conferma per sito nuovo, profilo `~/.cache/pi-browser/profile`.
