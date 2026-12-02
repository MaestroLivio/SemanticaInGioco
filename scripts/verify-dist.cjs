'use strict'
// Prima di impacchettare verifica che la build web esista davvero.
//
// La release 1.5.0 è stata pubblicata senza `npm run build`: electron-builder
// ha incluso un `dist` con i soli asset della voce neurale, senza index.html
// né JS/CSS. L'app desktop apriva una pagina bianca con "Risorsa non trovata".
// Questo controllo fa fallire il pacchetto invece di distribuirlo rotto.
const fs = require('node:fs')
const path = require('node:path')

function verifyDist() {
  const root = path.join(__dirname, '..', 'dist')
  const indexPath = path.join(root, 'index.html')

  if (!fs.existsSync(indexPath)) {
    throw new Error('[build] dist/index.html non esiste. Esegui "npm run build" prima di creare il pacchetto.')
  }

  const html = fs.readFileSync(indexPath, 'utf8')
  const refs = [...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((match) => match[1])
  const missing = refs.filter((ref) => !fs.existsSync(path.join(root, ref)))

  if (missing.length > 0) {
    throw new Error(`[build] dist incompleta: mancano ${missing.join(', ')}. Esegui "npm run build".`)
  }

  if (refs.length === 0) {
    throw new Error('[build] dist/index.html non referenzia alcun asset: build web non valida.')
  }

  console.log(`[build] dist verificata: ${refs.length} risorse referenziate presenti.`)
}

// electron-builder chiama l'hook come funzione; da riga di comando si può
// eseguire lo stesso controllo con `node scripts/verify-dist.cjs`.
module.exports = verifyDist
module.exports.verifyDist = verifyDist

if (require.main === module) verifyDist()
