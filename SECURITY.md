# Sicurezza

## Modello di sicurezza

Semantica in Gioco è un'applicazione **locale**: non ha account, non invia dati a
server propri e non raccoglie telemetria. I dati dei bambini (pseudonimo,
tentativi, annotazioni, registrazioni) restano in IndexedDB sul dispositivo e
sono esportabili e cancellabili dall'adulto.

Superfici di rischio reali:

1. **Dati locali** — chi usa il computer può leggere i dati del profilo. La
   protezione disponibile è il PIN dell'area adulti (dissuasivo, non cifratura)
   e la cifratura del disco del sistema operativo.
2. **Contenuti importati** — un backup JSON può contenere HTML nei campi di
   testo. I campi sono renderizzati come testo da React, non come HTML.
3. **Modelli vocali scaricati** — solo su richiesta esplicita dell'adulto, con
   verifica di integrità del runtime e nessun invio di dati.
4. **Dipendenze transitive** — vedi sotto.

## Vulnerabilità note al 1 dicembre 2026

`npm audit --omit=dev` segnala **3 vulnerabilità high** nelle dipendenze
transitive di `@huggingface/transformers` (via `sharp`) e `piper-tts-web`:

| Avviso | Pacchetto | Riguarda | Rischio effettivo qui |
|---|---|---|---|
| GHSA-f88m-g3jw-g9cj | `sharp` | elaborazione di immagini non fidate | Le immagini elaborate sono quelle scelte dall'adulto sul dispositivo, non file di terzi |
| CVE-2026-33327 / 33328 | `sharp` (libvips) | parsing di formati immagine | Stesso perimetro: input locale scelto dall'adulto |
| CVE-2026-35590 / 35591 | `sharp` / transitiva | overflow in decodifica | Stesso perimetro |

Al momento della verifica **non esiste una versione corretta** delle
dipendenze interessate. Mitigazioni adottate:

- nessun caricamento di immagini da rete o da fonti non fidate;
- redimensionamento locale con limiti di dimensione e tipo (`image/*`);
- nessun servizio remoto che riceva i file;
- audit eseguito in CI in modalità informativa a ogni push (non bloccante
  finché non esiste un aggiornamento).

**Revisione pianificata: 1 marzo 2027**, o alla prima release upstream che
corregge gli avvisi. Chi distribuisce il software in un contesto con requisiti
formali deve valutare l'accettazione del rischio con il proprio responsabile
della protezione dei dati.

## Segnalazioni

Aprire una issue privata al maintainer del repository, senza allegare dati di
minori, registrazioni o backup. Non pubblicare dettagli sfruttabili prima di una
correzione.

## Cosa questo documento non è

Non è una certificazione né un'analisi di penetration test. Non copre il sistema
operativo, il browser o il dispositivo su cui l'app gira.
