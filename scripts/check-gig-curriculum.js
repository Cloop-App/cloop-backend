#!/usr/bin/env node
/**
 * Check data/gig_english_curriculum.json after editing it.
 *   npm run check:curriculum
 * Prints every problem with its place in the file, or a short summary if all is well.
 */
const path = require('path')
const { loadCurriculum } = require('../services/gig_english_prompt')

const file = process.argv[2] ? path.resolve(process.argv[2]) : undefined

try {
  const c = loadCurriculum(file)
  const roles = Object.values(c.roles)
  const coreWords = c.coreUnits.reduce((n, u) => n + u.words.length, 0)
  const moments = roles.reduce((n, r) => n + r.situations.length, 0)
  const sentences = roles.reduce((n, r) => n + r.situations.reduce((m, s) => m + s.say.length, 0), 0)
  console.log('Curriculum OK')
  console.log(`- ${c.coreUnits.length} core units, ${coreWords} core words`)
  console.log(`- ${roles.length} jobs, ${moments} work moments, ${sentences} job sentences`)
  console.log(`- ${c.firstWords.say.length} first words, ${c.everydayReplies.say.length} everyday replies`)
  console.log('Restart the server for the changes to reach lessons.')
} catch (e) {
  console.error(e.message)
  process.exit(1)
}
