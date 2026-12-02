import { writeFileSync } from 'node:fs'
import { CONCEPT_BY_ID } from '../src/data/lexicon'
import { validateExerciseSchema } from '../src/data/schema'
import type { Exercise } from '../src/engine/exercise'

/**
 * Laboratorio locale per bozze di esercizi (AI-002). Non fa parte del percorso
 * del bambino e non modifica la banca: produce solo un file di bozze da
 * revisionare. Funziona con un modello locale compatibile con l'API di Ollama.
 *
 * Uso:
 *   npx vite-node scripts/llm-lab.ts --concepts cane,gatto --out /tmp/bozze.json
 *
 * Variabili: SEMANTICA_LLM_URL (default http://127.0.0.1:11434/api/generate),
 * SEMANTICA_LLM_MODEL (default llama3.2:3b).
 */

const args = process.argv.slice(2)
function arg(name: string): string | undefined {
  const index = args.indexOf(`--${name}`)
  return index >= 0 ? args[index + 1] : undefined
}

const conceptIds = (arg('concepts') ?? 'cane,gatto,mela')
  .split(',')
  .map((id) => id.trim())
  .filter(Boolean)
const out = arg('out') ?? 'llm-drafts.json'
const endpoint = process.env.SEMANTICA_LLM_URL ?? 'http://127.0.0.1:11434/api/generate'
const model = process.env.SEMANTICA_LLM_MODEL ?? 'llama3.2:3b'

// Il prompt contiene solo dati del lessico pubblico: nessun profilo, nessun
// pseudonimo, nessun tentativo e nessun dato del minore.
const concepts = conceptIds.map((id) => CONCEPT_BY_ID.get(id)).filter((concept) => Boolean(concept))
if (!concepts.length) {
  console.error('Nessun concetto valido. Esempio: --concepts cane,gatto')
  process.exit(1)
}

const prompt = [
  'Sei un assistente per materiali didattici italiani per bambini.',
  'Genera una bozza di esercizio a scelta multipla per ciascun concetto.',
  'Usa solo i dati forniti. Non inventare relazioni non presenti.',
  'Rispondi con un array JSON e nient’altro. Ogni elemento:',
  '{"id":"bozza-<id>","moduleId":"m1","kind":"choose-image","level":2,"prompt":"...","conceptIds":["<id>"],"targetConceptId":"<id>","options":[{"id":"<id>","label":"...","conceptId":"<id>"}],"correct":["<id>"],"explanation":"...","scoring":"objective","origin":"generated"}',
  'Le alternative devono essere concetti distinti e plausibili; una sola risposta corretta.',
  '',
  'Concetti:',
  ...concepts.map(
    (concept) =>
      `- ${concept!.id}: ${concept!.lemma}; definizione: ${concept!.definition}; caratteristiche: ${concept!.features.join(', ')}`,
  ),
].join('\n')

async function main() {
  let text: string
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false, format: 'json' }),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const payload = (await response.json()) as { response?: string }
    text = payload.response ?? ''
  } catch (error) {
    console.error(
      `Nessun modello locale raggiungibile su ${endpoint}: ${error instanceof Error ? error.message : String(error)}`,
    )
    console.error('Avvia un modello locale (per esempio Ollama) e riprova. Nessuna bozza è stata creata.')
    process.exit(1)
  }

  let drafts: unknown
  try {
    drafts = JSON.parse(text)
  } catch {
    console.error('Il modello non ha restituito JSON valido: nessuna bozza salvata.')
    process.exit(1)
  }

  const list = Array.isArray(drafts) ? drafts : []
  const accepted: Exercise[] = []
  const rejected: { draft: unknown; issues: string[] }[] = []
  for (const draft of list) {
    const candidate = draft as Exercise
    const issues = validateExerciseSchema(candidate).map((issue) => issue.message)
    if (issues.length) rejected.push({ draft, issues })
    else accepted.push({ ...candidate, review: undefined })
  }

  writeFileSync(
    out,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        model,
        experimental: true,
        note: 'Bozze generate da un modello locale: richiedono revisione umana e non entrano nella banca automaticamente.',
        accepted,
        rejected,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  )

  console.log(`Bozze accettate dallo schema: ${accepted.length}; rifiutate: ${rejected.length}.`)
  console.log(`Scritte in ${out}. Stato: da revisionare (nessun campo review).`)
}

void main()
