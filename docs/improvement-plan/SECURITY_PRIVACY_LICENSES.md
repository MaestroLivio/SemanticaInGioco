# Sicurezza, privacy e licenze

## 1. Superficie di rischio

| Superficie | Esposizione | Valutazione |
|---|---|---|
| Dati del bambino | IndexedDB locale, backup JSON in chiaro | Rischio basso di fuga remota, medio di esposizione su dispositivo condiviso |
| Rete (web/PWA) | nessuna chiamata applicativa; solo asset same-origin | Molto bassa |
| Rete (desktop) | `api.github.com/repos/.../releases/latest` + download asset | Bassa; verificata con SHA-256 quando presente |
| Elettronica desktop | `contextIsolation`, no `nodeIntegration`, preload minimale | Buona |
| Dipendenze | 3 runtime, 1 con vulnerabilità transitive high | **Da presidiare** |
| Import JSON | file scelto dall'utente, validazione dello schema | Buona; l'import non cancella il DB se il file è invalido |
| PIN area adulti | filtro locale, dichiarato non crittografico | Corretto averlo dichiarato |

## 2. Vulnerabilità rilevate [V]

`npm audit --omit=dev` (1 dicembre 2026) riporta **3 vulnerabilità high, nessun fix disponibile**:

| Pacchetto | Severità | ADVISORY | Catena |
|---|---|---|---|
| `sharp` | high | GHSA-f88m-g3jw-g9cj — CVE-2026-33327, CVE-2026-33328, CVE-2026-35590, CVE-2026-35591 (libvips) | diretta di `@huggingface/transformers` |
| `@huggingface/transformers` | high | transitiva | dipendenza di `piper-tts-web` |
| `piper-tts-web` | high | transitiva | dipendenza runtime dell'app |

**Contesto che riduce (ma non elimina) il rischio**: `sharp` è un binding nativo usato da transformers.js in ambiente Node per il preprocessamento di immagini. L'app esegue Piper **nel browser/Electron renderer** via WebAssembly e non passa immagini a transformers. Non risulta quindi un percorso di esecuzione raggiungibile dall'utente. Resta un problema di filiera: un pacchetto vulnerabile nel `node_modules` di build e nel pacchetto desktop.

Azioni proposte (`SEC-001`):
1. Documentare la vulnerabilità e la motivazione in `LICENZE.md`/`SECURITY.md` (trasparenza).
2. Verificare se `piper-tts-web` può essere aggiornato o se `sharp` può essere escluso dal bundle (override/`optionalDependencies`).
3. Aggiungere `npm audit --omit=dev --audit-level=high` alla CI in modalità **informativa** finché non esiste fix, con fallimento solo su vulnerabilità raggiungibili.
4. Aprire una issue di monitoraggio con revisione trimestrale.

## 3. Privacy e GDPR

**Punti di forza.** Minimizzazione reale (pseudonimo, fascia d'età, impostazioni); nessun account; nessun tracker; nessuna analytics; nessun invio automatico; esportazione e cancellazione effettive; cache audio separata dai dati del bambino; registrazioni su consenso esplicito; dichiarazione dei limiti del PIN.

**Rischi residui.**
- Il **backup JSON in chiaro** contiene tentativi, note e registrazioni: se condiviso per errore (email, cartella cloud della scuola) espone dati pseudonimi ma riconducibili in contesto scolastico.
- Le **annotazioni dell'adulto** possono contenere dati sensibili (salute, comportamento) digitati liberamente; non c'è un avviso nel campo.
- **Nessuna informativa privacy in-app**: c'è la sezione «Dati e privacy» in Informazioni, ma non indica titolare del trattamento, base giuridica, tempi di conservazione. Per un uso scolastico in Italia serve un documento del titolare (la scuola), non dell'app: l'app può però fornire un modello.
- **Registrazioni vocali**: sono dati biometrici solo se usati per identificare; qui no, ma vanno trattate come dati personali.

Proposte: `PRIV-001` (informativa sintetica + avviso nel campo note + conferma prima dell'export con registrazioni). La cifratura del backup è stata valutata e **non** inserita nel backlog: è utile ma aggiunge la gestione di una passphrase, con il rischio concreto di backup inaccessibili; va valutata dopo `PRIV-001`.

## 4. Licenze

| Opera | Stato | Rischio |
|---|---|---|
| Codice applicativo | **nessun file LICENSE**, LICENZE.md dice «da scegliere dal titolare» | **Alto**: senza licenza esplicita il codice è «tutti i diritti riservati» per default, il che contraddice la distribuzione pubblica e la presenza di fork |
| Contenuti didattici originali | CC BY-SA 4.0 «a scelta del titolare» | Medio: la scelta non è formalizzata |
| Pittogrammi ARASAAC | CC BY-NC-SA 4.0, attribuzione visibile | Basso, corretto; **vincolo di non commercialità** da rispettare in futuro |
| Pesi Piper `it_IT-paola-medium` | MIT | Basso |
| Dataset voce Paola | CC0 (dichiarato) | Da confermare sul repository del dataset prima di una distribuzione commerciale |
| `piper-tts-web`, React, Vite, Electron | MIT / Apache-2.0 | Basso |

**Punto critico**: l'app include pittogrammi **non commerciali**. Qualsiasi futura monetizzazione, bundle con un ente commerciale o distribuzione su store a pagamento richiederebbe la rimozione dei pittogrammi o un accordo con ARASAAC. Va scritto in modo esplicito in `LICENZE.md` e nel README (oggi è implicito).

Proposta `DOC-001`: scegliere e aggiungere `LICENSE` per il codice (MIT o Apache-2.0 sono compatibili con le dipendenze; **non** con i pittogrammi, che restano separati), aggiungere `NOTICE` con attribuzione ARASAAC e la nota sul vincolo non commerciale.

## 5. Sicurezza dei minori

- Nessuna chat, nessun contenuto generato in tempo reale mostrato al bambino, nessun profilo pubblico: superficie minima.
- `AI-002` (LLM locale) è l'unica proposta che potrebbe introdurre testo generato: deve restare fuori dal percorso del bambino e passare dalla validazione e dalla revisione dell'adulto.
- Le immagini caricate dall'adulto restano locali; va ricordato che una foto può contenere volti di minori (avviso in `PRIV-001`).

## 6. Giudizio

**Sicurezza 62/100** (penalizzata da vulnerabilità note e assenza di LICENSE), **privacy 84/100** (impianto eccellente, documentazione migliorabile). Nessun problema critico di riservatezza rilevato; due questioni formali da chiudere prima di una release «pubblica»: licenza del codice e informativa per la scuola.
