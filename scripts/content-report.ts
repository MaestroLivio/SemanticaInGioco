import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildCoverageReport, coverageSummary, renderCoverageMarkdown } from '../src/data/coverage'

/**
 * Genera il report di copertura della banca (vedi `docs/improvement-plan/CONTENT_COVERAGE.md`).
 * Uso: `npm run content:report`.
 */
const report = buildCoverageReport()
const output = resolve(process.cwd(), 'docs/improvement-plan/CONTENT_COVERAGE.md')
writeFileSync(output, renderCoverageMarkdown(report) + '\n', 'utf8')

console.log(coverageSummary(report))
console.log(`\nreport scritto in ${output}`)
if (report.gaps.length) {
  console.log(`${report.gaps.length} celle sotto la soglia di ${report.threshold} item.`)
}
