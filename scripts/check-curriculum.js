#!/usr/bin/env node
/**
 * Check the curriculum files after editing them.
 *   npm run check:curriculum                 checks both files
 *   npm run check:curriculum -- <file.json>  checks one file (gig or graduate)
 * Prints every problem with its place in the file, or a short summary if all is well.
 */
const fs = require('fs')
const path = require('path')

function checkGig(file) {
  const { loadCurriculum, CURRICULUM_PATH } = require('../services/gig_english_prompt')
  const c = loadCurriculum(file)
  const roles = Object.values(c.roles)
  const coreWords = c.coreUnits.reduce((n, u) => n + u.words.length, 0)
  const moments = roles.reduce((n, r) => n + r.situations.length, 0)
  const sentences = roles.reduce((n, r) => n + r.situations.reduce((m, s) => m + s.say.length, 0), 0)
  console.log(`Gig worker curriculum OK (${path.basename(file || CURRICULUM_PATH)})`)
  console.log(`- ${c.coreUnits.length} core units, ${coreWords} core words`)
  console.log(`- ${roles.length} jobs, ${moments} work moments, ${sentences} job sentences`)
  console.log(`- ${c.firstWords.say.length} first words, ${c.everydayReplies.say.length} everyday replies`)
}

function checkGraduate(file) {
  const { loadGraduateCurriculum, GRADUATE_CURRICULUM_PATH } = require('../services/graduate_english_prompt')
  const c = loadGraduateCurriculum(file)
  const byLevel = (list) => ['basic', 'intermediate', 'advanced'].map((l) => (list[l] || []).length).join(' / ')
  const roles = Object.values(c.sectors).flatMap((s) => Object.values(s.roles))
  const q = (l) => c.interview.filter((x) => x.levels.includes(l)).length
  console.log(`Graduate curriculum OK (${path.basename(file || GRADUATE_CURRICULUM_PATH)})`)
  console.log(`- interview questions (basic / intermediate / advanced): ${q('basic')} / ${q('intermediate')} / ${q('advanced')}`)
  console.log(`- workplace units: ${byLevel(c.workplace)}; meeting units: ${byLevel(c.meetings)}`)
  console.log(`- presentation units (intermediate / advanced): ${c.presentations.intermediate.length} / ${c.presentations.advanced.length}`)
  console.log(`- ${Object.keys(c.sectors).length} sectors, ${roles.length} roles, ${roles.reduce((n, r) => n + r.situations.length, 0)} role situations`)
}

const arg = process.argv[2] ? path.resolve(process.argv[2]) : null
let failed = false
const run = (fn, file) => {
  try { fn(file) } catch (e) { console.error(e.message); failed = true }
}

if (arg) {
  let kind = /grad/i.test(path.basename(arg)) ? 'graduate' : 'gig'
  try {
    const data = JSON.parse(fs.readFileSync(arg, 'utf8'))
    if (data && data.interview) kind = 'graduate'
    else if (data && data.coreUnits) kind = 'gig'
  } catch (e) { /* the loader reports read and JSON errors */ }
  run(kind === 'graduate' ? checkGraduate : checkGig, arg)
} else {
  run(checkGig)
  run(checkGraduate)
}

if (failed) process.exit(1)
console.log('Restart the server for the changes to reach lessons.')
