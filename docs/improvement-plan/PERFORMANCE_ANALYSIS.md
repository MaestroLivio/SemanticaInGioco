# Analisi delle prestazioni

**Stato: nessuna misura eseguita.** Questo documento non contiene numeri inventati: elenca ciò che è noto dalla struttura, i rischi e il piano di misura. La proposta `PERF-001` esiste proprio per colmare questa lacuna.

## 1. Dati certi (da build e repository)

| Elemento | Valore | Fonte |
|---|---|---|
| Build web (archivio PWA) | 3,5 MB, ~500 file | release 1.4.0 |
| Pittogrammi | 473 WebP, ~4 MB reali | `public/pictograms` |
| Build desktop | include Piper (~45 MB WebAssembly + asset) | ARCHITETTURA.md |
| Installer macOS arm64 | 297 MB (dmg) | release 1.4.0 |
| Installer Windows x64 | 240 MB (exe) | release 1.4.0 |
| Test unitari | 1,4 s | `npm test` |
| Dipendenze runtime | 3 | `package.json` |

## 2. Rischi individuati per analisi

1. **Avvio su dispositivi scolastici datati.** `StoreProvider` carica tutti gli store all'avvio. Con mesi di tentativi e più profili, il tempo di apertura cresce linearmente. Non misurato.
2. **Derivazione delle statistiche.** `stats` è ricalcolato dai tentativi del profilo attivo; ogni scrittura può innescare una derivazione completa.
3. **Pittogrammi.** Cache-first sui WebP, `loading="lazy"` sulle immagini: buono. Ma una griglia atlante con centinaia di carte può scaricare molti file in una volta; manca `content-visibility` o virtualizzazione.
4. **Code-splitting.** `React.lazy` per le rotte pesanti riduce il bundle iniziale; manca uno stato di attesa, quindi su rete lenta il passaggio può sembrare un blocco (`UX-008`).
5. **Piper.** Solo build desktop; il primo caricamento del modello è ~45 MB. Già dichiarato e con fallback.
6. **Service worker.** `stale-while-revalidate` con cache illimitata nella pratica: nessuna quota gestita, nessuna pulizia degli asset vecchi oltre al cambio `VERSION`. Rischio di crescita su dispositivi con poco spazio.
7. **Registrazioni audio.** Blob in IndexedDB e `createObjectURL` mai revocato nel render (`BUG-007`).
8. **Electron.** Bundle 240–300 MB: accettabile per desktop, pesante per laboratori con dischi lenti; il packaging `compression: normal` è un compromesso ragionevole.

## 3. Obiettivi misurabili proposti

Da validare su hardware reale, non assunti come raggiunti:

| Metrica | Obiettivo | Metodo |
|---|---|---|
| Avvio interattivo (web, 4G simulata) | < 3 s su portatile 2019 | Lighthouse, CPU 4× slowdown |
| Avvio interattivo (desktop) | < 4 s a freddo | `performance.mark` in `main.cjs` |
| RAM desktop a riposo | < 300 MB | Monitor attività / `process.memoryUsage` |
| RAM dopo 200 tentativi | crescita < 30 MB | script di stress + heap snapshot |
| Frame durante transizioni | ≥ 50 fps su integrata | DevTools Performance |
| Bundle iniziale JS | < 300 KB gzip | `vite build` report |
| Cache service worker | < 120 MB con pulizia LRU | `navigator.storage.estimate()` |

## 4. Piano di misura (proposta PERF-001)

1. Baseline su tre profili hardware: desktop 2019 (8 GB), notebook scolastico (4 GB), tablet Android medio.
2. Script di seeding: 3 profili × 500 tentativi × 60 sessioni, per misurare la crescita.
3. Metriche raccolte con `PerformanceObserver` e `navigator.storage.estimate()`, salvate come artefatto JSON nel repository.
4. Ripetizione dopo ogni intervento che tocca store, atlante o service worker.

## 5. Interventi coerenti con i risultati attesi

- Derivazione incrementale delle statistiche (`ARCH-001`/`PERF-001`).
- Virtualizzazione o `content-visibility` nella griglia atlante.
- Quota e pulizia della cache media.
- Revoca degli object URL.
- Stato di attesa per le rotte lazy.

## 6. Giudizio

**Prestazioni 66/100**, confidenza **bassa**: il punteggio riflette l'assenza di misure, non un cattivo comportamento osservato. È la dimensione con il divario maggiore tra ciò che si sa e ciò che si dichiara.
