import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  buildCoverageReport,
  coverageSummary,
  renderCoverageMarkdown,
  renderSuggestionsMarkdown,
  suggestContentCandidates,
} from '../src/data/coverage'
import { renderReviewMarkdown, validateContentSchemas } from '../src/data/schema'

/**
 * Genera il report di copertura della banca (vedi `docs/improvement-plan/CONTENT_COVERAGE.md`).
 * Uso: `npm run content:report`.
 */
const report = buildCoverageReport()
const schema = validateContentSchemas()
const output = resolve(process.cwd(), 'docs/improvement-plan/CONTENT_COVERAGE.md')
writeFileSync(output, `${renderCoverageMarkdown(report)}\n${renderReviewMarkdown(schema.review)}`, 'utf8')

// AI-001: suggerimenti deterministici, versionati come il report. Nessun
// contenuto viene creato: solo proposte con i metadati che le motivano.
const suggestions = suggestContentCandidates(report, 10)
const suggestionsOutput = resolve(process.cwd(), 'docs/improvement-plan/CONTENT_SUGGESTIONS.md')
writeFileSync(suggestionsOutput, `${renderSuggestionsMarkdown(suggestions)}\n`, 'utf8')

console.log(coverageSummary(report))
console.log(`schema: ${schema.issues.length} problemi · revisioni dichiarate: ${schema.review.reviewed}/${schema.review.total}`)
console.log(`report scritto in ${output}`)
console.log(`proposte scritte in ${suggestionsOutput} (${suggestions.length}, nessun contenuto creato)`)
if (schema.issues.length) {
  for (const issue of schema.issues.slice(0, 20)) console.log(`- ${issue.collection}/${issue.id}: ${issue.message}`)
  process.exitCode = 1
}
if (report.gaps.length) {
  console.log(`${report.gaps.length} celle sotto la soglia di ${report.threshold} item.`)
}
