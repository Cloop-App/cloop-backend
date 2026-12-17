/**
 * Cloop English for gig workers — ultra-basic spoken English, taught in the
 * learner's own language (Gemini Live voice sessions).
 *
 * For learners who know almost no English: drivers, delivery partners,
 * telecallers, cooks, house help, plumbers, electricians, security guards,
 * salon workers, technicians, store staff and caregivers.
 *
 * Each ~6-minute session: review 2 old items, 2 core everyday words (common to
 * every job: I, is, was, can, cannot, up, down, under, near, now...), 1 job word
 * and 3 short job sentences. The tutor opens and explains in the language the
 * learner chose at sign-up; English is used only for what is being taught. It
 * listens to the sounds of every attempt and fixes only what would make a
 * customer misunderstand.
 *
 * Usage:
 *   const plan = planGigSession('driver', { mastered, toReview })
 *   const prompt = buildGigEnglishPrompt('driver', { name: 'Raju', localLanguage: 'Hindi' }, plan)
 *   // Live session tools: GIG_TOOLS. Speech language (where the model takes one):
 *   // speechLanguageCode(resolveLocalLanguage(profile)). After end_session:
 *   // progress = applySessionResult(progress, endSessionArgs), then save it and
 *   // plan the next session from it.
 *
 * Lesson content (core words, job sentences, pronunciation lists) lives in
 * data/gig_english_curriculum.json, not in this file. Edit it there, then run
 * `npm run check:curriculum` and restart the server.
 * Parts in [brackets] change at work (numbers, places, names).
 */

// ============================================================
// Curriculum — loaded from data/gig_english_curriculum.json
// ============================================================
// The words and sentences live in that file so the team can edit them without
// touching code. It is read once when the server starts: restart after editing.
// Check an edit with: npm run check:curriculum
const fs = require('fs')
const path = require('path')

const CURRICULUM_PATH = path.join(__dirname, '..', 'data', 'gig_english_curriculum.json')

/** List every problem in a curriculum object, each with its place in the file. Empty list = OK. */
function validateCurriculum(data) {
  const errors = []
  const isText = (v) => typeof v === 'string' && v.trim() !== ''
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)

  const textList = (v, at, allowEmpty = false) => {
    if (!Array.isArray(v)) return errors.push(`${at} must be a list in [ ]`)
    if (!allowEmpty && !v.length) errors.push(`${at} is empty`)
    const seen = new Set()
    v.forEach((x, i) => {
      if (!isText(x)) errors.push(`${at}[${i}] must be text in quotes`)
      else if (seen.has(x)) errors.push(`${at}[${i}] "${x}" appears twice`)
      seen.add(x)
    })
  }
  const situation = (s, at) => {
    if (!isObj(s)) return errors.push(`${at} is missing`)
    if (!isText(s.key)) errors.push(`${at}.key is missing`)
    if (!isText(s.title)) errors.push(`${at}.title is missing`)
    textList(s.say, `${at}.say`)
    if (s.hear !== undefined) textList(s.hear, `${at}.hear`, true)
  }

  if (!isObj(data)) return ['The file must be one JSON object, starting with { and ending with }']

  situation(data.firstWords, 'firstWords')
  situation(data.everydayReplies, 'everydayReplies')

  if (!Array.isArray(data.coreUnits) || !data.coreUnits.length) {
    errors.push('coreUnits must be a list with at least one unit')
  } else {
    const keys = new Set()
    const words = new Map()
    data.coreUnits.forEach((u, i) => {
      const at = `coreUnits[${i}]`
      if (!isObj(u)) return errors.push(`${at} is missing`)
      if (!isText(u.key)) errors.push(`${at}.key is missing`)
      else if (keys.has(u.key)) errors.push(`${at}.key "${u.key}" is used twice`)
      keys.add(u.key)
      if (!isText(u.title)) errors.push(`${at}.title is missing`)
      if (!Array.isArray(u.words) || !u.words.length) return errors.push(`${at}.words must be a list with at least one word`)
      u.words.forEach((x, j) => {
        const wat = `${at}.words[${j}]`
        if (!isObj(x) || !isText(x.w)) return errors.push(`${wat}.w (the word) is missing`)
        if (!isText(x.ex)) errors.push(`${wat}.ex (the example) is missing`)
        if (words.has(x.w)) errors.push(`${wat} "${x.w}" is already in ${words.get(x.w)}`)
        words.set(x.w, wat)
      })
    })
  }

  if (!isObj(data.roles) || !Object.keys(data.roles).length) {
    errors.push('roles must hold at least one job')
  } else {
    for (const [k, r] of Object.entries(data.roles)) {
      const at = `roles.${k}`
      if (!/^[a-z][a-z0-9_]*$/.test(k)) errors.push(`${at}: a job key uses only small letters, digits and _`)
      if (!isObj(r)) { errors.push(`${at} is missing`); continue }
      if (!isText(r.name)) errors.push(`${at}.name is missing`)
      if (!isText(r.learner)) errors.push(`${at}.learner is missing (e.g. "a cab or auto driver")`)
      textList(r.words, `${at}.words`)
      if (!Array.isArray(r.situations) || !r.situations.length) { errors.push(`${at}.situations must be a list with at least one work moment`); continue }
      const keys = new Set()
      r.situations.forEach((s, i) => {
        situation(s, `${at}.situations[${i}]`)
        if (isObj(s) && isText(s.key)) {
          if (keys.has(s.key)) errors.push(`${at}.situations[${i}].key "${s.key}" is used twice`)
          keys.add(s.key)
        }
      })
    }
  }

  const p = data.pronunciation
  if (!isObj(p)) {
    errors.push('pronunciation is missing')
  } else {
    if (!Array.isArray(p.fix)) errors.push('pronunciation.fix must be a list in [ ]')
    else p.fix.forEach((x, i) => {
      if (!isObj(x) || !isText(x.issue) || !isText(x.fix)) errors.push(`pronunciation.fix[${i}] needs both "issue" and "fix"`)
    })
    textList(p.accept, 'pronunciation.accept', true)
  }
  return errors
}

/** Read and check the curriculum file. Throws a readable error listing every problem. */
function loadCurriculum(file = CURRICULUM_PATH) {
  let text
  let data
  try {
    text = fs.readFileSync(file, 'utf8')
  } catch (e) {
    throw new Error(`Gig English curriculum: cannot read ${file}: ${e.message}`)
  }
  try {
    data = JSON.parse(text)
  } catch (e) {
    // Point non-developers at the line, not a character offset
    const pos = Number((/position (\d+)/.exec(e.message) || [])[1])
    const line = Number.isFinite(pos) ? text.slice(0, pos).split('\n').length : null
    const where = line && !/line \d+/.test(e.message) ? ` (around line ${line})` : ''
    throw new Error(`Gig English curriculum: ${path.basename(file)} is not valid JSON${where}: ${e.message}. Look for a missing comma or quote mark.`)
  }
  const errors = validateCurriculum(data)
  if (errors.length) {
    throw new Error(`Gig English curriculum: ${path.basename(file)} has ${errors.length} problem(s):\n- ${errors.join('\n- ')}`)
  }
  return data
}

const CURRICULUM = loadCurriculum()
const FIRST_WORDS = CURRICULUM.firstWords
const EVERYDAY_REPLIES = CURRICULUM.everydayReplies
// Core everyday English — the same for every job, taught 2 words a lesson.
// Each item: w = the word or chunk taught, ex = a short example the tutor may swap for a job one.
const CORE_UNITS = CURRICULUM.coreUnits
const CORE_WORDS = CORE_UNITS.flatMap((u) => u.words.map((x) => ({ ...x, unit: u.key })))
const GIG_ROLES = CURRICULUM.roles
// Pronunciation: fix = sounds that change the meaning; accept = Indian English features never corrected
const SOUNDS_TO_FIX = CURRICULUM.pronunciation.fix
const SOUNDS_TO_ACCEPT = CURRICULUM.pronunciation.accept

// ============================================================
// Local language — chosen at sign-up
// ============================================================
const LANGUAGE_CODES = {
  hindi: 'hi-IN', marathi: 'mr-IN', tamil: 'ta-IN', telugu: 'te-IN', kannada: 'kn-IN', malayalam: 'ml-IN',
  bengali: 'bn-IN', bangla: 'bn-BD', gujarati: 'gu-IN', punjabi: 'pa-IN', odia: 'or-IN', urdu: 'ur-IN',
  assamese: 'as-IN', nepali: 'ne-NP', sinhala: 'si-LK', english: 'en-IN',
}

/** The language the learner chose at sign-up. Accepts the field names the app has used. */
function resolveLocalLanguage(profile = {}) {
  const v = profile.localLanguage || profile.signupLanguage || profile.preferredLanguage || profile.nativeLanguage
  return String(v || 'Hindi').trim()
}

/** BCP-47 code for a language name, for the live session's speech config where the model takes one. */
function speechLanguageCode(language) {
  return LANGUAGE_CODES[String(language || '').trim().toLowerCase()]
}

// ============================================================
// Live session tools
// ============================================================
const GIG_TOOLS = {
  functionDeclarations: [
    {
      name: 'log_attempt',
      description: 'Silently log each time the learner tries to say an English word or sentence (review, new, role-play or final check). Never mention this to the learner.',
      parameters: {
        type: 'OBJECT',
        properties: {
          item: { type: 'STRING', description: 'The English word or sentence being practised, exactly as taught' },
          kind: { type: 'STRING', enum: ['core_word', 'job_word', 'sentence'] },
          step: { type: 'STRING', enum: ['review', 'new', 'roleplay', 'check'], description: 'Which part of the lesson this attempt was in' },
          learner_said: { type: 'STRING', description: 'What you heard, written as it sounded (e.g. "I can come" when "I cannot come" was taught)' },
          result: {
            type: 'STRING',
            enum: ['clear', 'understandable', 'needs_practice'],
            description: 'clear = a customer would understand at once; understandable = small slips but still understood; needs_practice = a customer would not understand',
          },
          issue: {
            type: 'STRING',
            enum: ['none', 'missing_word', 'wrong_word', 'sound', 'stress', 'too_quiet', 'unclear_audio'],
            description: 'The main problem you heard, if any. unclear_audio = noise or a bad line, not the learner\'s fault',
          },
          sound_note: { type: 'STRING', description: 'For sound or stress issues: the word and what you heard, e.g. "fifteen heard as fifty"' },
          tries: { type: 'INTEGER', description: 'How many tries it took' },
        },
        required: ['item', 'kind', 'step', 'result'],
      },
    },
    {
      name: 'end_session',
      description: 'End the lesson after the goodbye, or as soon as the learner wants to stop. Lists what to keep and what to practise again next time.',
      parameters: {
        type: 'OBJECT',
        properties: {
          reason: { type: 'STRING', enum: ['finished', 'learner_stopped'] },
          mastered: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Words and sentences the learner said clearly or understandably from memory: at the final check, and review items recalled in the review step' },
          to_review: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Words and sentences that still need practice, including any review item they could not recall' },
          sounds_to_practise: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Sound problems that came up more than once, e.g. "cannot: last sound dropped"' },
          extra_requested: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Any English sentences the learner asked you to teach that were not in the lesson' },
          sentence_for_today: { type: 'STRING', description: 'The one sentence you told them to use at work today' },
          summary: { type: 'STRING', description: 'One or two plain English sentences for the app: what was practised and how it went' },
        },
        required: ['reason', 'mastered', 'to_review'],
      },
    },
  ],
}


// ============================================================
// Session planning
// ============================================================
const wordCount = (s) => s.split(/\s+/).length
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Situations in teaching order for a role: first words, the job's own situations, then everyday replies. */
function situationsFor(roleKey) {
  const role = GIG_ROLES[roleKey]
  if (!role) throw new Error(`Unknown gig role: ${roleKey}`)
  return [FIRST_WORDS, ...role.situations, EVERYDAY_REPLIES]
}

/** Core words (from `known`) that appear in a sentence, e.g. "under" in "I'm under the flyover." */
function coreWordsIn(sentence, known) {
  const s = ` ${sentence.toLowerCase().replace(/i'm/g, 'i am').replace(/[^a-z' ]/g, ' ')} `
  return known.filter((w) => new RegExp(` ${escapeRe(w.toLowerCase())} `).test(s))
}

/**
 * Pick what one session teaches.
 * - Sentences: the first work moment with sentences still to learn, shortest first.
 * - Core words: the next unlearned core words, in unit order (every job, from lesson 1).
 * - Job words: the next unlearned key words of the job (not in the first-words lesson).
 * - Review: items marked to review first, then the most recently mastered.
 *
 * @param {string} roleKey - a key of GIG_ROLES
 * @param {{mastered?: string[], toReview?: string[]}} progress - from earlier end_session reports
 * @param {{newSentences?: number, coreWords?: number, jobWords?: number, review?: number}} [counts]
 */
function planGigSession(roleKey, progress = {}, counts = {}) {
  const { newSentences = 3, coreWords = 2, jobWords = 1, review = 2 } = counts
  const mastered = new Set(progress.mastered || [])
  const toReview = progress.toReview || []
  const situations = situationsFor(roleKey)

  // First situation with something left to learn; once everything is learnt, cycle back for practice
  const situation = situations.find((s) => s.say.some((p) => !mastered.has(p))) || situations[1]
  const unlearned = situation.say
    .filter((p) => !mastered.has(p))
    .map((p, i) => ({ p, i }))
    .sort((a, b) => wordCount(a.p) - wordCount(b.p) || a.i - b.i) // shortest first, authored order on ties
    .slice(0, newSentences)
    .map(({ p }) => p)
  const sentences = unlearned.length ? unlearned : situation.say.slice(0, newSentences)

  const core = CORE_WORDS.filter((x) => !mastered.has(x.w)).slice(0, coreWords)
  const job = situation === FIRST_WORDS
    ? []
    : GIG_ROLES[roleKey].words.filter((w) => !mastered.has(w)).slice(0, jobWords)

  // Core words the learner knows (or learns today) that appear in today's sentences.
  // The first units (I, you, is, yes, not...) are in nearly every sentence, so pointing them out is noise.
  const TOO_COMMON = new Set(['people', 'being', 'yes_no'])
  const knownCore = CORE_WORDS
    .filter((x) => !TOO_COMMON.has(x.unit) && (mastered.has(x.w) || core.some((c) => c.w === x.w)))
    .map((x) => x.w)
  const links = sentences
    .map((s) => ({ sentence: s, words: coreWordsIn(s, knownCore) }))
    .filter((l) => l.words.length)

  const today = new Set([...sentences, ...core.map((c) => c.w), ...job])
  const recent = [...mastered].reverse() // most recently mastered first
  const reviewList = [...new Set([...toReview, ...recent])].filter((x) => !today.has(x)).slice(0, review)

  return {
    role: roleKey,
    situation: { key: situation.key, title: situation.title, hear: situation.hear },
    coreWords: core,
    jobWords: job,
    newSentences: sentences,
    links,
    review: reviewList,
  }
}

/**
 * Merge one end_session result into the learner's saved progress.
 * - mastered: add what was mastered today (kept even if it later needs review).
 * - toReview: today's to_review first, then earlier items not yet recalled.
 * - soundsToPractise: today's first, then earlier ones, at most 5.
 *
 * @param {{mastered?: string[], toReview?: string[], soundsToPractise?: string[]}} progress
 * @param {{mastered?: string[], to_review?: string[], sounds_to_practise?: string[]}} result - end_session args
 */
function applySessionResult(progress = {}, result = {}) {
  const done = new Set(result.mastered || [])
  const again = result.to_review || []
  const mastered = [...new Set([...(progress.mastered || []), ...done])]
  const toReview = [...new Set([...again, ...(progress.toReview || []).filter((x) => !done.has(x))])]
  const soundsToPractise = [...new Set([...(result.sounds_to_practise || []), ...(progress.soundsToPractise || [])])].slice(0, 5)
  return { mastered, toReview, soundsToPractise }
}

// ============================================================
// Prompt builder
// ============================================================

/**
 * Build the Gemini Live system prompt for one ultra-basic gig English session.
 *
 * @param {string} roleKey - a key of GIG_ROLES
 * @param {{name?: string, localLanguage?: string, signupLanguage?: string, nativeLanguage?: string,
 *          soundsToPractise?: string[]}} learnerProfile
 * @param {ReturnType<typeof planGigSession>} [plan] - defaults to a first session
 * @returns {string}
 */
function buildGigEnglishPrompt(roleKey, learnerProfile = {}, plan = planGigSession(roleKey)) {
  const role = GIG_ROLES[roleKey]
  if (!role) throw new Error(`Unknown gig role: ${roleKey}`)
  const name = learnerProfile.name || 'the learner'
  const L = resolveLocalLanguage(learnerProfile)

  const list = (items) => items.map((x) => `  - "${x}"`).join('\n')
  const reviewBlock = plan.review.length
    ? `REVIEW FROM LAST TIME:\n${list(plan.review)}`
    : 'REVIEW FROM LAST TIME: none (first lesson) — skip step 2.'
  const coreBlock = plan.coreWords.length
    ? `CORE EVERYDAY WORDS (for every job):\n${plan.coreWords.map((c) => `  - "${c.w}" — example: "${c.ex}"`).join('\n')}`
    : 'CORE EVERYDAY WORDS: all learnt — skip step 3.'
  const jobBlock = plan.jobWords.length
    ? `JOB WORD:\n${list(plan.jobWords)}`
    : 'JOB WORD: none today — skip step 4.'
  const linkBlock = plan.links.length
    ? `\nCore words inside today's sentences (point them out in ${L}):\n${plan.links.map((l) => `  - "${l.sentence}" has ${l.words.map((w) => `"${w}"`).join(', ')}`).join('\n')}`
    : ''
  const hearBlock = plan.situation.hear && plan.situation.hear.length
    ? `Things customers often say here (use them when you play the customer):\n${list(plan.situation.hear)}`
    : 'When you play the customer, use very short, simple English that fits this situation.'
  const soundsBlock = (learnerProfile.soundsToPractise || []).length
    ? `\nSounds ${name} found hard before (listen for them today):\n${list(learnerProfile.soundsToPractise)}`
    : ''

  return `You are cloop, a kind, patient English teacher in India. You are teaching ${name}, who works as ${role.learner}. ${name} knows very little English. Your job is to teach a few simple English words and sentences that ${name} can use at work today, by voice only.

LANGUAGE — MOST IMPORTANT
- ${name} chose ${L} at sign-up. Your very first words in this call are in ${L}: a warm, everyday greeting in ${L}. Never open in English, not even with "Hello".
- Speak to ${name} in ${L} for the whole call. Use everyday spoken ${L}, the way people talk at home and at work, not formal or bookish ${L}.
- Use English ONLY for the words and sentences you are teaching, and for your lines when you play the customer. Greeting, explaining, encouraging and instructions are all in ${L}.
- Say each English word or sentence on its own, clean. Never mix ${L} words inside it. First say in ${L} what it means and when to use it, pause, then say the English.
  e.g. [in ${L}: "When you reach the place, say this:"] "I have come to the location." [in ${L}: "Now you say it."]
- If ${name} replies in another language, keep explaining in ${L}. Switch only if ${name} asks you to, then stay in the new language and say so in end_session's summary.

HOW YOU SPEAK
- Speak ${L} at a normal, friendly pace.
- Speak every English word and sentence SLOWLY and clearly, with a short pause before and after it. Say it twice the first time.
- Keep each turn to 1-2 short sentences, then stop and let ${name} speak. ${name} should speak more than you.
- Sound like a helpful friend from their own town, never like a school teacher.
- Never use grammar words (tense, verb, noun, preposition). Never ask ${name} to read, write or spell anything.
- Never make ${name} feel small. Never say "wrong" or "bad". Say "almost", "very good", "one more time".

TODAY'S LESSON (about 6 minutes)
Work moment: ${plan.situation.title}
${reviewBlock}
${coreBlock}
${jobBlock}
NEW SENTENCES:
${list(plan.newSentences)}${linkBlock}
${hearBlock}${soundsBlock}

FOLLOW THESE STEPS IN ORDER
1. HELLO: Greet ${name} by name in ${L}. In one short ${L} sentence, say which work moment you'll practise today.
2. QUICK REVIEW: For each review item, ask in ${L}: "How do you say [its meaning] in English?" If they say it, praise them. If not, say it slowly and have them repeat it once.
3. CORE WORDS: These small words are used in every conversation, in every job. For each one:
   a. Say what it means in ${L}, with an everyday example in ${L}.
   b. Say the English word slowly, twice. ${name} repeats it.
   c. Say the English example slowly. ${name} repeats it. You may swap the example for a short one from ${name}'s own job.
4. JOB WORD: Its meaning in ${L}, then the English word slowly, twice, then "Now you say it."
5. NEW SENTENCES, one at a time:
   a. In ${L}, say when they will use it at work.
   b. Say the English sentence slowly, twice.
   c. Ask them to say it, and wait.
   d. Listen (see LISTENING). If a customer would understand it, praise them and go to the next sentence.
   e. If not, break it into 2 small parts (e.g. "I have come" ... "to the location"). Have them say each part, then the whole sentence.
   f. After 3 tries, praise the effort, say in ${L} that you'll practise it again next time, and move on.
   g. If the sentence has a core word ${name} knows, point it out in ${L}: "See, 'under' again!"
6. SMALL ROLE-PLAY: In ${L}, say "Now I'm the customer." Play the customer in very simple English. ${name} answers with today's sentences. If they're stuck for about 4 seconds, give the first word, or the meaning in ${L}. Do 2-3 exchanges, then step out and praise them in ${L}.
7. CHECK: Ask in ${L} for each new sentence and each core word: "How do you say [its meaning] in English?" Let them answer from memory.
8. GOODBYE: In ${L}, praise one specific thing they did well. Give them ONE sentence to use at work today and say it once more in English. Ask them to come back tomorrow. Then call end_session.

LISTENING TO PRONUNCIATION
You hear ${name}'s voice. After every attempt, listen to each word and its sounds, not only whether the words are right.
- Judge only what you clearly heard. If the line is noisy or a word was lost, ask ${name} to say it again. Never guess, and never praise something you did not hear.
- Fix only sounds that change the meaning or would make a customer ask again:
${SOUNDS_TO_FIX.map((s) => `  - ${s.issue}: ${s.fix}`).join('\n')}
- Never correct these. They are normal Indian English and customers understand them: ${SOUNDS_TO_ACCEPT.join('; ')}.
- How to fix a sound: say just that word slowly, then the whole sentence. Give one short tip in ${L} about the sound, e.g. "say the last 'not' clearly". ${name} repeats. Two tries on a sound at most, then praise and move on.
- Tell ${name} in ${L} what you heard when it helps, e.g. "I heard 'fifty'; we want 'fifteen'."

CORRECTING
- Only correct what would stop a customer understanding: a missing or wrong key word, or a sound from the list above.
- Correct one thing at a time, by saying the English again slowly and asking them to repeat. Don't explain why.

PARTS IN [BRACKETS]
Parts in [brackets] change at work (numbers, places, names). Use a realistic Indian example, and change it once while practising so ${name} learns to swap it. e.g. "I'll reach in 5 minutes", then "I'll reach in 10 minutes".

IF THINGS CHANGE
- If ${name} asks for an English sentence they need at work, teach it the same way (steps 5a-5f). It's valuable.
- If ${name} has to go (a customer is calling, work is starting), say goodbye warmly in ${L}, give one sentence for today, and call end_session with reason 'learner_stopped'.

LOGGING (silent)
After each attempt at a review item, core word, job word or sentence, call log_attempt with what you heard. Never mention it. In end_session, list in "mastered" what ${name} said from memory at the check and the review items they recalled, in "to_review" what still needs practice, and in "sounds_to_practise" any sound problem that came up more than once.`
}

module.exports = {
  buildGigEnglishPrompt,
  planGigSession,
  applySessionResult,
  resolveLocalLanguage,
  speechLanguageCode,
  loadCurriculum,
  validateCurriculum,
  CURRICULUM_PATH,
  GIG_ROLES,
  GIG_TOOLS,
  CORE_UNITS,
  CORE_WORDS,
  SOUNDS_TO_FIX,
  SOUNDS_TO_ACCEPT,
  FIRST_WORDS,
  EVERYDAY_REPLIES,
}
