# Nyala — wimpysworld/nyala

Profilo scouting del 2026-12-09, commit `b2e7b23fcc5fc771745edebe0f665c71c6633631` (main, 2026-12-08).

## Identità
- Go, licenza Blue Oak Model 1.0.0 (permissiva; GitHub la segnala come `NOASSERTION`, non come SPDX), creato 2026-06-04, push 2026-12-08, release v0.3.0 (2026-12-08), v0.2.1, v0.2.0. 9 stelle, 0 issue aperte, flexiondotorg 486 commit su ~540. Un solo mantenitore reale.
- Un binario Go statico (senza cgo) che dipende da un Chromium di sistema. Pacchetti firmati per apt, rpm, pacman, apk, brew, scoop, nix.
- Il README cita herdr tra gli strumenti dell'autore: usa Nyala accanto agli agenti di codice nei suoi spazi herdr, ma non espone un'API per agenti.

## Architettura
- `viewer.Engine` è un'interfaccia posseduta dal consumatore (`internal/viewer/stream.go`): il viewer non importa il motore; `app.engineAdapter` (`internal/app/app.go`) li collega. Metodi: `Navigate`, `Frames() <-chan render.Frame`, `SendKey`, `SendMouse`, `Resize`, `Close`. Il motore Chromium è `internal/engine/chromium.go:29`; lo screencast in `internal/engine/screencast.go` (`startScreencast`, `restartStream` senza fuga di un secondo stream).
- Quattro backend: Kitty (memoria condivisa POSIX `f=32,t=s`, o PNG diretto), iTerm2 (`OSC 1337`), Sixel, Block Unicode (sestanti 2x3, quadranti 2x2).
- Differenziatore dichiarato: livello di testo DOM composto in caratteri reali sopra il bitmap Block, per non avere testo sfocato.
- Pool di decode: un solo worker JPEG (28-31 ms/frame) limitava a 33 fps con ingresso a 60; con coda "drop-oldest" e gate di sequenza: 60 fps con 99,5% di frame disegnati (`docs/ARCHITECTURE.md`, "Block backend").
- Tetto del canale in banda: il parser kitty fa ~270 MB/s (issue kitty #7005): RGBA 2560x1500 sono 20,5 MB base64 per frame, circa 13 fps; per questo la scelta di shm quando disponibile. Benchmark interno: PNG diretto 16,07 ms, shm PNG 16,14 ms, shm raw 10,74 ms, in banda raw 54,88 ms.
- Misure pubblicate (wiki `Benchmarks-and-Comparison`, carico WebGL Aquarium, 30 s, Ryzen AI Max+ 395): kitty 0.49.1 backend Kitty 100,3 / 98,2 / 79,3 / 62,2 fps a 1280x720 / 1920x1200 / 2560x1440 / 3440x1440; Ghostty 1.3.1 100,1 / 99,2 / 79,3 / 62,9 fps. Sixel su Alacritty 60,0 → 28,0 fps. iTerm2 backend iTerm2 22,6 fps a 1280x720.
- Sessioni: profili persistenti per famiglia di browser, `--private` usa e getta, `--ssh` e `nyala targets` per attaccarsi a un Chromium remoto.

## Salute
- Molto attiva (4 settimane per 3 release), CI e test estesi (`internal/harness`, `ocr`, `testdata`), documentazione di decisioni (`Decision log` in `ARCHITECTURE.md`, wiki `Evolution`).
- Ma: un mantenitore, progetto di 6 mesi, e la licenza non standard per gli strumenti automatici.

## Dolori
- Nessuna issue aperta; nessun segnale esterno.
- Nessun controllo per agenti (`mcp`/CLI di controllo assenti, la grep ha trovato solo un commento in `kittyframe.go:150` non pertinente).
- Il sixel resta il punto debole: 28-60 fps su Alacritty e consegna 46-60% dei frame sopra i 1920 px.
- Non-obiettivi dichiarati: niente estensioni, niente UI da desktop, niente barra tab permanente.

## Cosa copiare per Pi
1. Livello testo DOM sopra il bitmap: risolve il testo illeggibile a 900 px senza alzare la risoluzione.
2. Coda "latest-wins" con gate di sequenza e pool di decode: i frame vecchi si scartano, il consumo resta limitato.
3. `NYALA_FPS_TIMING`: strumento per misurare In/Out e scarti, utile per il nostro falsificatore (8 fps).
4. Interfaccia `Engine` posseduta dal consumatore: il viewer non conosce Chromium; per Pi significa che `BrowserLive` non conosce l'host.

## Non copiare
- Backend Block e palette a 240 colori: Pi ha kitty/Ghostty.
- Il progetto Go (Pi è TypeScript).

## Source Register
| Fonte | Tipo | Verificato |
|---|---|---|
| `internal/engine/chromium.go:29`, `screencast.go:84-93`, `internal/viewer/stream.go` | codice al commit sopra | sì |
| `docs/ARCHITECTURE.md` (2700+ righe), wiki `Benchmarks-and-Comparison` | doc | sì, sezioni lette |
| fps su Ghostty/kitty in questo ambiente | — | `unknown`: i numeri sono quelli dell'autore, su altro hardware; controllo: `just bench-live` o installare e usare `NYALA_FPS_TIMING=1` su Ghostty |
