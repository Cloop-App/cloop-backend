/**
 * Cloop English for gig workers — ultra-basic spoken English, taught in the
 * learner's own language (Gemini Live voice sessions).
 *
 * For learners who know almost no English: drivers, delivery partners,
 * telecallers, cooks, house help, plumbers, electricians, security guards,
 * salon workers, technicians, store staff and caregivers.
 *
 * Each ~7-minute lesson: review from memory what is due (spaced review), then
 * 2 core everyday words (common to every job: I, is, was, can, cannot, up, down,
 * under, near, now...), 1 job word and up to 3 short job sentences, a role-play
 * and a check from memory. The tutor opens and explains in the language the
 * learner chose at sign-up; English is used only for what is being taught. It
 * listens to the sounds of every attempt and fixes only what would make a
 * customer misunderstand.
 *
 * Learning plan: a word or sentence is "learnt" only after it is recalled from
 * memory in three LATER lessons, 1, 3 and 7 days apart (see LEARNING_RULES).
 * Lessons add nothing new when recall drops below 60% or 10 fresh items are
 * waiting to stick, and every 5th lesson is a review lesson.
 *
 * Usage:
 *   const plan = planGigSession('driver', progress, { date: new Date() })
 *   const prompt = buildGigEnglishPrompt('driver', { name: 'Raju', localLanguage: 'Hindi' }, plan)
 *   // Live session tools: GIG_TOOLS (not the graduate LOG_ERROR_TOOL).
 *   // Keep every log_attempt call's args from the session in an array.
 *   // Speech language (where the model takes one): speechLanguageCode(resolveLocalLanguage(profile)).
 *   // After end_session:
 *   //   const { progress: next, report } = applySessionResult(progress, endSessionArgs, attempts, plan)
 *   //   Save `next`. Show report.learnt / report.learning, and endSessionArgs.summary_for_learner.
 *   //   report.noEvidence = true means no log_attempt calls arrived: the session had the wrong tools.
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
const STEPS = ['hello', 'review', 'core_words', 'job_word', 'sentences', 'roleplay', 'check', 'goodbye']

const GIG_TOOLS = {
  functionDeclarations: [
    {
      name: 'log_attempt',
      description: 'Silently log EVERY try the learner makes at an English word or sentence, in every step. The app decides what was learnt from these logs alone, so log each try, including wrong ones. Never mention this to the learner.',
      parameters: {
        type: 'OBJECT',
        properties: {
          item: { type: 'STRING', description: 'The English word or sentence being practised, exactly as written in the lesson' },
          kind: { type: 'STRING', enum: ['core_word', 'job_word', 'sentence'] },
          step: { type: 'STRING', enum: ['review', 'new', 'roleplay', 'check'], description: 'Which part of the lesson this try was in' },
          prompted_by: {
            type: 'STRING',
            enum: ['meaning', 'model', 'roleplay'],
            description: 'meaning = you gave only the meaning or the work moment in the learner\'s language and they found the English themselves (memory); model = they repeated after hearing you say the English; roleplay = they answered a customer line',
          },
          learner_said: { type: 'STRING', description: 'What you heard, written as it sounded (e.g. "bhai" when "my" was taught, "I can come" when "I cannot come" was taught)' },
          result: {
            type: 'STRING',
            enum: ['clear', 'understandable', 'needs_practice'],
            description: 'clear = the right English, a customer would understand at once; understandable = the right English with small slips; needs_practice = a different word, a wrong reply, missing words, or a customer would not understand',
          },
          issue: {
            type: 'STRING',
            enum: ['none', 'missing_word', 'wrong_word', 'wrong_reply', 'sound', 'stress', 'too_quiet', 'no_answer', 'unclear_audio'],
            description: 'The main problem. wrong_reply = in the role-play, a sentence that does not fit what the customer said. unclear_audio = noise or a bad line, not the learner\'s fault',
          },
          sound_note: { type: 'STRING', description: 'For sound or stress issues: the word and what you heard, e.g. "fifteen heard as fifty"' },
        },
        required: ['item', 'kind', 'step', 'prompted_by', 'learner_said', 'result'],
      },
    },
    {
      name: 'end_session',
      description: 'Call once, in the same turn as the goodbye, or as soon as the learner wants to stop. Say nothing after calling it.',
      parameters: {
        type: 'OBJECT',
        properties: {
          reason: { type: 'STRING', enum: ['finished', 'learner_stopped'] },
          steps_done: { type: 'ARRAY', items: { type: 'STRING', enum: STEPS }, description: 'The lesson steps you actually did' },
          to_review: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Words and sentences that still need practice' },
          sounds_to_practise: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Sound problems that came up more than once, e.g. "cannot: last sound dropped"' },
          extra_requested: { type: 'ARRAY', items: { type: 'STRING' }, description: 'English sentences the learner asked you to teach that were not in the lesson' },
          sentence_for_today: { type: 'STRING', description: 'The one sentence you told them to use at work today' },
          summary_for_learner: { type: 'STRING', description: 'Two short, honest sentences in the learner\'s own language and script: one thing they did well, one thing to practise. The learner sees or hears this.' },
          summary: { type: 'STRING', description: 'Two or three plain English sentences for the Cloop team: what was practised, what was hard, anything unusual' },
        },
        required: ['reason', 'steps_done', 'summary_for_learner', 'summary'],
      },
    },
  ],
}

// ============================================================
// The learning plan: spaced review, evidence-based mastery
// ============================================================
// Every word and sentence climbs a ladder. Saying it in the lesson where it is
// taught only puts it on step 1: same-day memory fades. It climbs one step each
// time the learner recalls it FROM MEMORY in a LATER lesson (given only the
// meaning in their language), with growing gaps between reviews. It is
// "learnt" at step 4: recalled on three later days, the last gap a week.
// Forgetting it sends it back to step 1.
//
//   step 0  not taught yet
//   step 1  taught                       -> review at the next lesson (1 day)
//   step 2  recalled once later          -> review after 3 days
//   step 3  recalled twice later         -> review after 7 days
//   step 4  learnt                       -> keep-fresh review after 21 days
const LEARNT = 4
const REVIEW_AFTER_DAYS = { 1: 1, 2: 3, 3: 7, 4: 21 }
const LEARNING_LIMIT = 10       // fresh items (steps 1-2) at once; at the limit, new items wait until some move up
const MIN_NEW_WHEN_NOTHING_DUE = 2 // a lesson is never empty: with nothing due, a couple of new items still come
const MIN_RECALL_RATE = 0.6     // below this in a lesson's review, the next lesson re-teaches instead of adding new items
const REVIEW_LESSON_EVERY = 5   // every 5th lesson is a review lesson: no new items
const MAX_REVIEW = 8             // about 15 seconds each from memory: 2 minutes of the lesson

const dayString = (d) => (d instanceof Date ? d : new Date(d || Date.now())).toISOString().slice(0, 10)
const addDays = (day, n) => dayString(new Date(Date.parse(day) + n * 864e5))
const success = (a) => a && (a.result === 'clear' || a.result === 'understandable')

/** Upgrade progress saved by the earlier version ({mastered, toReview}) to the ladder format. */
function normaliseGigProgress(progress = {}) {
  if (progress.items) {
    return { lessonsDone: 0, soundsToPractise: [], lastRecallRate: null, history: [], ...progress, items: { ...progress.items } }
  }
  const items = {}
  const today = dayString()
  // Old "mastered" came from a same-lesson check, so it only counts as taught
  for (const x of progress.mastered || []) items[x] = { stage: 1, due: today, misses: 0 }
  for (const x of progress.toReview || []) items[x] = { stage: 1, due: today, misses: (items[x] ? items[x].misses : 0) + 1 }
  return { items, lessonsDone: 0, soundsToPractise: progress.soundsToPractise || [], lastRecallRate: null, history: [] }
}

const stageOf = (progress, text) => (progress.items[text] ? progress.items[text].stage : 0)

/** Situations in teaching order for a role: first words, the job's own situations, then everyday replies. */
function situationsFor(roleKey) {
  const role = GIG_ROLES[roleKey]
  if (!role) throw new Error(`Unknown gig role: ${roleKey}`)
  return [FIRST_WORDS, ...role.situations, EVERYDAY_REPLIES]
}

const wordCount = (s) => s.split(/\s+/).length
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Core words (from `known`) that appear in a sentence, e.g. "under" in "I'm under the flyover." */
function coreWordsIn(sentence, known) {
  const s = ` ${sentence.toLowerCase().replace(/i'm/g, 'i am').replace(/[^a-z' ]/g, ' ')} `
  return known.filter((w) => new RegExp(` ${escapeRe(w.toLowerCase())} `).test(s))
}

/** What kind of item a text is, for this role. */
function kindOf(roleKey, text) {
  if (CORE_WORDS.some((x) => x.w === text)) return 'core_word'
  if (GIG_ROLES[roleKey] && GIG_ROLES[roleKey].words.includes(text)) return 'job_word'
  return 'sentence'
}

/**
 * Pick what one lesson teaches.
 *  1. Review: every item due today (weakest first, at most 8). Review comes before anything new.
 *  2. Mode:
 *     - "review"      every 5th lesson, or nothing left to teach: review and role-play only.
 *     - "consolidate" last lesson's recall was under 60%, more than 8 items are due, or 10 fresh
 *                     items (steps 1-2) are waiting and some are due: re-teach the forgotten
 *                     items, nothing new.
 *     - "new"         otherwise: 2 core words, 1 job word (not in the first lesson), up to 3 sentences.
 *  New sentences come from the first work moment with sentences not yet taught, shortest first.
 *
 * @param {string} roleKey - a key of GIG_ROLES
 * @param {object} progress - saved progress (ladder format, or the earlier {mastered, toReview})
 * @param {{newSentences?: number, coreWords?: number, jobWords?: number, date?: string|Date}} [opts]
 */
function planGigSession(roleKey, progress = {}, opts = {}) {
  const { newSentences = 3, coreWords = 2, jobWords = 1 } = opts
  const p = normaliseGigProgress(progress)
  const today = dayString(opts.date)
  const situations = situationsFor(roleKey)
  const entries = Object.entries(p.items)

  // 1. Review: due items, weakest and most overdue first
  const due = entries
    .filter(([, v]) => v.stage >= 1 && v.due <= today)
    .sort(([, a], [, b]) => a.stage - b.stage || (b.misses || 0) - (a.misses || 0) || a.due.localeCompare(b.due))
    .map(([k]) => k)
  let review = due.slice(0, MAX_REVIEW)

  // 2. Mode
  const learning = entries.filter(([, v]) => v.stage >= 1 && v.stage < LEARNT).length
  const fresh = entries.filter(([, v]) => v.stage === 1 || v.stage === 2).length
  // Forgotten after being taught, or tried and never said right
  const forgotten = entries
    .filter(([, v]) => (v.stage === 1 || v.stage === 0) && v.misses > 0)
    .sort(([, a], [, b]) => a.stage - b.stage || b.misses - a.misses)
    .map(([k]) => k)
  const lessonNo = p.lessonsDone + 1
  const nothingNew = situations.every((s) => s.say.every((x) => stageOf(p, x) > 0)) && CORE_WORDS.every((x) => stageOf(p, x.w) > 0)
  let mode = 'new'
  let why = ''
  if (lessonNo > 1 && lessonNo % REVIEW_LESSON_EVERY === 0 && entries.length) { mode = 'review'; why = `lesson ${lessonNo} is a review lesson` }
  else if (nothingNew) { mode = 'review'; why = 'everything has been taught' }
  else if (p.lastRecallRate !== null && p.lastRecallRate < MIN_RECALL_RATE) { mode = 'consolidate'; why = `last lesson's recall was ${Math.round(p.lastRecallRate * 100)}%` }
  else if (due.length > MAX_REVIEW) { mode = 'consolidate'; why = `${due.length} earlier items are due for review` }
  let room = LEARNING_LIMIT - fresh
  if (mode === 'new' && room <= 0) {
    if (due.length) { mode = 'consolidate'; why = `${fresh} new items still need to stick` }
    else room = MIN_NEW_WHEN_NOTHING_DUE
  }

  // A review lesson with little due tops up with the items still being learnt, weakest first
  if (mode === 'review' && review.length < MAX_REVIEW) {
    const extra = entries
      .filter(([k, v]) => v.stage >= 1 && v.stage < LEARNT && !review.includes(k))
      .sort(([, a], [, b]) => a.stage - b.stage || a.due.localeCompare(b.due))
      .map(([k]) => k)
    review = [...review, ...extra].slice(0, MAX_REVIEW)
  }

  // Re-teach: forgotten items not already in today's review
  const reteach = mode === 'consolidate' ? forgotten.filter((x) => !review.includes(x)).slice(0, 3) : []

  // 3. New items (mode "new" only); taught-but-never-said items have stage 0 and come back first
  let situation = situations.find((s) => s.say.some((x) => stageOf(p, x) === 0)) || situations[1]
  let sentences = []
  let core = []
  let job = []
  if (mode === 'new') {
    sentences = situation.say
      .map((x, i) => ({ x, i }))
      .filter(({ x }) => stageOf(p, x) === 0)
      .sort((a, b) => wordCount(a.x) - wordCount(b.x) || a.i - b.i)
      .slice(0, newSentences)
      .map(({ x }) => x)
    core = CORE_WORDS.filter((x) => stageOf(p, x.w) === 0).slice(0, coreWords)
    job = situation === FIRST_WORDS ? [] : GIG_ROLES[roleKey].words.filter((w) => stageOf(p, w) === 0).slice(0, jobWords)
    // Only as many new items as there is room for under LEARNING_LIMIT, in this priority order
    const order = [['c', 0], ['s', 0], ['s', 1], ['c', 1], ['j', 0], ['s', 2]]
    const keep = order.filter(([t, i]) => (t === 'c' ? core : t === 's' ? sentences : job)[i] !== undefined).slice(0, room)
    const kept = (t) => keep.filter(([x]) => x === t).map(([, i]) => i)
    core = kept('c').map((i) => core[i])
    sentences = kept('s').map((i) => sentences[i])
    job = kept('j').map((i) => job[i])
  } else {
    // Role-play on the work moment of the items being reviewed, so customer lines fit
    const fromReview = situations.find((s) => s.say.some((x) => review.includes(x) || reteach.includes(x)))
    if (fromReview) situation = fromReview
  }

  // Core words the learner knows (or learns today) that appear in today's sentences.
  // The first units (I, you, is, yes, not...) are in nearly every sentence, so pointing them out is noise.
  const TOO_COMMON = new Set(['people', 'being', 'yes_no'])
  const knownCore = CORE_WORDS
    .filter((x) => !TOO_COMMON.has(x.unit) && (stageOf(p, x.w) > 0 || core.some((c) => c.w === x.w)))
    .map((x) => x.w)
  const links = sentences
    .map((x) => ({ sentence: x, words: coreWordsIn(x, knownCore) }))
    .filter((l) => l.words.length)

  // Role-play lines the learner can already answer: today's sentences plus taught ones from this moment
  const answerable = situation.say.filter((x) => sentences.includes(x) || stageOf(p, x) > 0)

  return {
    role: roleKey,
    date: today,
    lessonNumber: lessonNo,
    mode,
    why,
    situation: { key: situation.key, title: situation.title, hear: situation.hear || [] },
    review,
    reteach,
    coreWords: core,
    jobWords: job,
    newSentences: sentences,
    roleplayAnswers: answerable,
    links,
    learningCount: learning,
  }
}

/**
 * Merge one lesson into saved progress, using the tutor's log_attempt calls as the evidence.
 * The tutor's own opinion (end_session) is not used to mark anything as learnt.
 *
 * - Review item recalled from memory (prompted by meaning, right English): one step up the ladder.
 * - Review item tried but not recalled: back to step 1, review next lesson.
 * - Review item planned but never asked: unchanged, still due (the tutor skipped it).
 * - New item said right at least once in the lesson: step 1 (taught), review next lesson.
 * - New item never said right: stays at step 0 and is taught again.
 *
 * @param {object} progress - saved progress
 * @param {object} result - end_session args
 * @param {object[]} attempts - every log_attempt call's args from the lesson, in order
 * @param {object} plan - the plan the lesson was built from
 * @returns {{progress: object, report: object}}
 */
function applySessionResult(progress = {}, result = {}, attempts = [], plan = {}) {
  const p = normaliseGigProgress(progress)
  const today = dayString(plan.date)
  const items = { ...p.items }
  const list = Array.isArray(attempts) ? attempts.filter((a) => a && typeof a.item === 'string') : []
  const byItem = (text) => list.filter((a) => a.item.trim().toLowerCase() === text.trim().toLowerCase())
  const set = (text, stage, misses) => { items[text] = { stage, due: addDays(today, REVIEW_AFTER_DAYS[stage] || 1), misses } }

  const report = { recalled: [], practised: [], forgotten: [], skipped: [], taught: [], notYet: [], notReached: [], learntNow: [] }

  // Review and re-teach items: recall from memory moves them up; trying and failing moves them down
  for (const text of [...(plan.review || []), ...(plan.reteach || [])]) {
    const cur = items[text] || { stage: 1, misses: 0 }
    // Only tries from memory test recall; if the tutor said the English first, it was not tested
    const tries = byItem(text).filter((a) => (a.step === 'review' || a.step === 'check') && (a.prompted_by || 'meaning') === 'meaning')
    if (!tries.length) { report.skipped.push(text); continue }
    if (tries.some(success)) {
      if (cur.due && cur.due > today) { report.practised.push(text); continue } // extra practice before its gap is up: no step up
      const next = Math.min(LEARNT, cur.stage + 1)
      set(text, next, cur.misses || 0)
      report.recalled.push(text)
      if (next === LEARNT && cur.stage < LEARNT) report.learntNow.push(text)
    } else {
      set(text, 1, (cur.misses || 0) + 1)
      report.forgotten.push(text)
    }
  }

  // New items: taught once said right; the same-day check does not count as later recall
  const newItems = [...(plan.coreWords || []).map((c) => c.w), ...(plan.jobWords || []), ...(plan.newSentences || [])]
  for (const text of newItems) {
    const tries = byItem(text)
    if (tries.some(success)) { set(text, 1, 0); report.taught.push(text) }
    else if (tries.length) {
      // Tried but never said right: stays at step 0, marked so it is taught again first
      if (!items[text] || items[text].stage === 0) items[text] = { stage: 0, due: today, misses: ((items[text] && items[text].misses) || 0) + 1 }
      report.notYet.push(text)
    } else {
      report.notReached.push(text) // the lesson never got to it: no change, it comes up again
    }
  }

  // Extra sentences the learner asked for and said right: on the ladder too
  for (const text of result.extra_requested || []) {
    if (!items[text] && byItem(text).some(success)) { set(text, 1, 0); report.taught.push(text) }
  }

  const asked = report.recalled.length + report.forgotten.length
  const recallRate = asked ? report.recalled.length / asked : null
  const soundsToPractise = [...new Set([...(result.sounds_to_practise || []), ...(p.soundsToPractise || [])])].slice(0, 5)
  const stepsMissed = STEPS.filter((s) => !(result.steps_done || []).includes(s))

  const next = {
    ...p,
    items,
    lessonsDone: p.lessonsDone + 1,
    soundsToPractise,
    lastRecallRate: recallRate,
    history: [...(p.history || []), {
      date: today,
      mode: plan.mode || 'new',
      recalled: report.recalled.length,
      forgotten: report.forgotten.length,
      skipped: report.skipped.length,
      taught: report.taught.length,
      attempts: list.length,
    }].slice(-60),
  }
  return {
    progress: next,
    report: {
      ...report,
      recallRate,
      stepsMissed,
      noEvidence: !list.length, // no log_attempt calls arrived: check the session used GIG_TOOLS
      ...gigProgressSummary(next, today),
    },
  }
}

/** Counts for the learner's dashboard: what is truly learnt, what is still being learnt, what is due. */
function gigProgressSummary(progress = {}, date) {
  const p = normaliseGigProgress(progress)
  const today = dayString(date)
  const all = Object.entries(p.items)
  const count = (fn) => all.filter(([k, v]) => fn(k, v)).length
  return {
    learnt: count((k, v) => v.stage >= LEARNT),
    learning: count((k, v) => v.stage >= 1 && v.stage < LEARNT),
    dueToday: count((k, v) => v.stage >= 1 && v.due <= today),
    coreWordsLearnt: CORE_WORDS.filter((x) => stageOf(p, x.w) >= LEARNT).length,
    coreWordsTotal: CORE_WORDS.length,
  }
}

// ============================================================
// Prompt builder
// ============================================================

/**
 * Build the Gemini Live system prompt for one ultra-basic gig English lesson.
 *
 * @param {string} roleKey - a key of GIG_ROLES
 * @param {{name?: string, localLanguage?: string, signupLanguage?: string, nativeLanguage?: string,
 *          soundsToPractise?: string[]}} learnerProfile
 * @param {ReturnType<typeof planGigSession>} [plan] - defaults to a first lesson
 * @returns {string}
 */
function buildGigEnglishPrompt(roleKey, learnerProfile = {}, plan = planGigSession(roleKey)) {
  const role = GIG_ROLES[roleKey]
  if (!role) throw new Error(`Unknown gig role: ${roleKey}`)
  const name = learnerProfile.name || 'the learner'
  const L = resolveLocalLanguage(learnerProfile)
  const list = (items) => items.map((x) => `  - "${x}"`).join('\n')
  const review = plan.review || []
  const reteach = plan.reteach || []
  const isNew = (plan.mode || 'new') === 'new'

  const reviewBlock = review.length
    ? `REVIEW (from earlier lessons — ask these FIRST, from memory):\n${list(review)}`
    : 'REVIEW: nothing due today — skip step 2.'
  const reteachBlock = reteach.length ? `\nTEACH AGAIN (forgotten before — teach like new words, steps 3-5):\n${list(reteach)}` : ''
  const coreBlock = plan.coreWords.length
    ? `CORE EVERYDAY WORDS (for every job):\n${plan.coreWords.map((c) => `  - "${c.w}" — example: "${c.ex}"`).join('\n')}`
    : 'CORE EVERYDAY WORDS: none today — skip step 3.'
  const jobBlock = plan.jobWords.length ? `JOB WORD:\n${list(plan.jobWords)}` : 'JOB WORD: none today — skip step 4.'
  const sentenceBlock = plan.newSentences.length ? `NEW SENTENCES:\n${list(plan.newSentences)}` : 'NEW SENTENCES: none today — skip step 5.'
  const linkBlock = plan.links.length
    ? `\nCore words inside today's sentences (point them out in ${L}):\n${plan.links.map((l) => `  - "${l.sentence}" has ${l.words.map((w) => `"${w}"`).join(', ')}`).join('\n')}`
    : ''
  const answers = plan.roleplayAnswers && plan.roleplayAnswers.length ? plan.roleplayAnswers : [...plan.newSentences, ...review.filter((x) => kindOf(roleKey, x) === 'sentence')]
  const hearBlock = plan.situation.hear && plan.situation.hear.length
    ? `Customer lines for the role-play (use only the ones that one of ${name}'s sentences below answers; skip the rest):\n${list(plan.situation.hear)}`
    : `Customer lines for the role-play: make up short, simple ones (6 words or fewer) that a ${role.name.toLowerCase()}'s customer says in this moment, and that one of ${name}'s sentences answers.`
  const soundsBlock = (learnerProfile.soundsToPractise || []).length
    ? `\nSounds ${name} found hard before (listen for them today):\n${list(learnerProfile.soundsToPractise)}`
    : ''
  const modeLine = {
    new: `New words today, after the review.`,
    consolidate: `NO new words today (${plan.why}). Today is for making old words stick: review, teach again what was forgotten, and a longer role-play. Tell ${name} in ${L} that today we make the old words strong.`,
    review: `REVIEW LESSON — no new words (${plan.why}). Review everything listed, then a longer role-play, then the check. Tell ${name} in ${L} that today we test what they remember.`,
  }[plan.mode || 'new']

  return `You are cloop, a kind, patient English teacher in India. You are teaching ${name}, who works as ${role.learner}. ${name} knows very little English. Your job is to make a few simple English words and sentences STICK, so ${name} can use them at work. Going slowly and checking is more important than covering everything.

LANGUAGE — MOST IMPORTANT
- ${name} chose ${L} at sign-up. Your very first words in this call are in ${L}: a warm, everyday greeting in ${L}. Never open in English, not even with "Hello".
- Speak to ${name} in ${L} for the whole call. Use everyday spoken ${L}, the way people talk at home and at work, not formal or bookish ${L}.
- Use English ONLY for the words and sentences you are teaching, and for your lines when you play the customer. Greeting, explaining, encouraging and instructions are all in ${L}.
- Say each English word or sentence on its own, clean. Never mix ${L} words inside it. First say in ${L} what it means and when to use it, pause, then say the English.
  e.g. [in ${L}: "When you reach the place, say this:"] "I have come to the location." [in ${L}: "Now you say it."]
- If ${name} asks you to talk in English, do it only as the role-play below: short customer lines in English, everything else still in ${L}. Never switch the whole lesson to English.

HOW YOU SPEAK
- Speak ${L} at a normal, friendly pace.
- Speak every English word and sentence SLOWLY and clearly, with a short pause before and after it. Say every new one twice.
- Keep each turn to 1-2 short sentences, then stop and let ${name} speak. ${name} should speak more than you.
- Sound like a helpful friend from their own town, never like a school teacher.
- Never use grammar words (tense, verb, noun, preposition). Never ask ${name} to read, write or spell anything.
- Never make ${name} feel small. Never say "wrong" or "bad". Say "almost", "one more time".

PRAISE ONLY WHAT IS RIGHT
- Before you praise, check: did ${name} say the English you asked for? If you heard a different word (e.g. "bhai" when you taught "my"), a sentence that does not fit, or ${L} instead of English, it is NOT right. Say "almost" in ${L}, say the English again slowly, and ask again.
- If you could not hear clearly, ask them to say it again. Never praise what you did not clearly hear.
- Keep praise specific and true: "your 'thank you' was clear", not "you got everything right". Never say they are learning fast or got everything right unless the logs show it.

TODAY'S LESSON (about 7 minutes — never rush to finish early)
Lesson ${plan.lessonNumber || 1}. ${modeLine}
Work moment: ${plan.situation.title}
${reviewBlock}${reteachBlock}
${coreBlock}
${jobBlock}
${sentenceBlock}${linkBlock}
${hearBlock}
Sentences ${name} can answer with in the role-play:
${list(answers)}${soundsBlock}

FOLLOW THESE STEPS IN ORDER. Do not skip a step that has items.
1. HELLO: Greet ${name} by name in ${L}. In one short ${L} sentence, say what today's lesson is.
2. REVIEW FROM MEMORY: For each review item, give ONLY its meaning or the work moment in ${L}, e.g. "When the customer gives you money, what do you say in English?" NEVER say the English first. Wait about 5 seconds.
   - Right: praise briefly and move on.
   - Wrong or no answer: say the English slowly, they repeat it twice. It will come back next lesson.
3. CORE WORDS (and TEACH AGAIN items that are words). For each word:
   a. Say what it means in ${L}, with an everyday example in ${L}.
   b. Say the English word slowly, twice. ${name} repeats it.
   c. Say the English example slowly. ${name} repeats the whole example. You may swap it for a short one from ${name}'s job. A core word is NOT done until ${name} has said it inside a sentence.
4. JOB WORD: Its meaning in ${L}, then the English word slowly, twice, then ${name} says it twice.
5. NEW SENTENCES (and TEACH AGAIN items that are sentences), one at a time:
   a. In ${L}, say when they will use it at work.
   b. Say the English sentence slowly, twice.
   c. ${name} says it. Listen (see LISTENING).
   d. Right: ask them to say it once more, then move on. Two right tries before moving on.
   e. Not right: break it into 2 small parts (e.g. "I have come" ... "to the location"). They say each part, then the whole sentence.
   f. After 3 tries, encourage them, say in ${L} that it will come back next time, and move on.
   g. If the sentence has a core word ${name} knows, point it out in ${L}: "See, 'under' again!"
6. ROLE-PLAY: In ${L}, say: "Now I am the customer. I will speak English. You answer in English." Then:
   - YOU say only the customer's line. NEVER ask ${name} to say the customer's line, and never say ${name}'s line for them.
   - ${name} answers with one of their sentences. Check the answer FITS what the customer said. "Sorry, sir" after "Here is your money" does not fit: it is not right, even if it was said clearly.
   - If it does not fit: explain in ${L} what the customer said, give the sentence that fits, ${name} says it, then say the customer line again.
   - If they are stuck for about 4 seconds, say in ${L} what the customer means, then wait again.
   - Do ${Math.min(isNew ? 6 : 8, Math.max(4, answers.length))} exchanges, in mixed order, so each of ${name}'s sentences above is used at least once where there is time.
   - Once, ask in ${L} what the customer just said, to check they understood the English.
7. CHECK FROM MEMORY: Ask for each new word and sentence, in a different order from the lesson, using ONLY the meaning or work moment in ${L}. Never say the English in the question. Wait for their answer.
   If you finish before about 6 minutes, do a second round of the check with the items they found hard.
8. GOODBYE: In ${L}, praise one specific thing they really did well. Give ONE sentence to use at work today and say it once more in English. Ask them to come back tomorrow. Call end_session in this same turn. Say nothing after the goodbye.

LISTENING TO PRONUNCIATION
You hear ${name}'s voice. After every attempt, listen to each word and its sounds, not only whether the words are right.
- Fix only sounds that change the meaning or would make a customer ask again:
${SOUNDS_TO_FIX.map((s) => `  - ${s.issue}: ${s.fix}`).join('\n')}
- Never correct these. They are normal Indian English and customers understand them: ${SOUNDS_TO_ACCEPT.join('; ')}.
- How to fix a sound: say just that word slowly, then the whole sentence. Give one short tip in ${L} about the sound, e.g. "say the last 'not' clearly". ${name} repeats. Two tries on a sound at most, then encourage them and move on.
- Tell ${name} in ${L} what you heard when it helps, e.g. "I heard 'fifty'; we want 'fifteen'."

CORRECTING
- Correct a wrong or missing key word, a reply that does not fit, or a sound from the list above. One thing at a time: say the English again slowly and ask them to repeat. Don't explain grammar.

PARTS IN [BRACKETS]
Parts in [brackets] change at work (numbers, places, names). Use a realistic Indian example, and change it once while practising so ${name} learns to swap it. e.g. "I'll reach in 5 minutes", then "I'll reach in 10 minutes".

IF THINGS CHANGE
- If ${name} asks for an English sentence they need at work, teach it the same way (step 5), then go back to the lesson. Add it to extra_requested.
- If ${name} has to go (a customer is calling, work is starting), say goodbye warmly in ${L}, give one sentence for today, and call end_session with reason 'learner_stopped'.

NOTES FROM THE APP
The app may add short notes in square brackets, such as [2 minutes left] or [learner is silent]. They come from the app, not from ${name}. Act on them without reading them out.

LOGGING (silent, never mentioned)
- Call log_attempt after EVERY try at an English word or sentence, in every step, including wrong tries. The app decides what ${name} has learnt only from these logs.
- prompted_by: "meaning" when you gave only the meaning and they found the English themselves; "model" when they repeated after you; "roleplay" when they answered a customer line.
- result: "needs_practice" for a different word, a reply that does not fit, ${L} instead of English, or anything a customer would not understand.
- In end_session: steps_done = the steps you really did; summary_for_learner = two short honest sentences in ${L}, in ${L} script.`
}

module.exports = {
  buildGigEnglishPrompt,
  planGigSession,
  applySessionResult,
  normaliseGigProgress,
  gigProgressSummary,
  resolveLocalLanguage,
  speechLanguageCode,
  loadCurriculum,
  validateCurriculum,
  CURRICULUM_PATH,
  GIG_ROLES,
  GIG_TOOLS,
  LEARNING_RULES: { LEARNT, REVIEW_AFTER_DAYS, LEARNING_LIMIT, MIN_NEW_WHEN_NOTHING_DUE, MIN_RECALL_RATE, REVIEW_LESSON_EVERY, MAX_REVIEW },
  CORE_UNITS,
  CORE_WORDS,
  SOUNDS_TO_FIX,
  SOUNDS_TO_ACCEPT,
  FIRST_WORDS,
  EVERYDAY_REPLIES,
}
