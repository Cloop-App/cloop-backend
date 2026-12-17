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
 * Phrase data mirrors the "Gig worker English: curriculum and tutor prompt" doc.
 * Parts in [brackets] change at work (numbers, places, names).
 */

// ============================================================
// Core everyday English — the same for every job, taught 2 words a lesson
// ============================================================
// Each item: w = the word or chunk taught, ex = a short example. The tutor may swap
// the example for one from the learner's own job.
const CORE_UNITS = [
  { key: 'people', title: 'People', words: [
    { w: 'I', ex: 'I am the driver.' }, { w: 'you', ex: 'Can you come down?' }, { w: 'my', ex: 'This is my number.' },
    { w: 'your', ex: 'Your order is here.' }, { w: 'he', ex: 'He is not at home.' }, { w: 'she', ex: 'She is sleeping.' },
    { w: 'we', ex: 'We are closed.' }, { w: 'they', ex: 'They are coming.' },
  ] },
  { key: 'being', title: 'Am, is, are', words: [
    { w: 'am', ex: 'I am here.' }, { w: 'is', ex: 'The food is ready.' }, { w: 'are', ex: 'You are late.' },
    { w: 'this is', ex: 'This is your parcel.' }, { w: 'it is', ex: 'It is OK.' },
  ] },
  { key: 'yes_no', title: 'Yes, no, not', words: [
    { w: 'yes', ex: 'Yes, sir.' }, { w: 'no', ex: 'No, madam.' }, { w: 'not', ex: 'It is not working.' },
    { w: "don't", ex: "Don't worry." }, { w: 'OK', ex: 'OK, I will wait.' },
  ] },
  { key: 'can', title: 'Can, cannot', words: [
    { w: 'can', ex: 'I can come at 5.' }, { w: 'cannot', ex: 'I cannot come today.' },
    { w: 'can you', ex: 'Can you wait two minutes?' }, { w: 'may I', ex: 'May I come in?' },
  ] },
  { key: 'pointing', title: 'This, that, here, there', words: [
    { w: 'this', ex: 'Take this.' }, { w: 'that', ex: 'Not this, that one.' },
    { w: 'here', ex: 'Please come here.' }, { w: 'there', ex: 'Keep it there.' },
  ] },
  { key: 'numbers', title: 'Numbers and money', words: [
    { w: 'one to ten', ex: 'Five minutes.' }, { w: 'eleven to twenty', ex: 'Fifteen minutes.' },
    { w: 'thirty to ninety', ex: 'Fifty rupees.' }, { w: 'hundred', ex: 'Two hundred rupees.' },
    { w: 'thousand', ex: 'One thousand five hundred.' }, { w: 'rupees', ex: 'It is 300 rupees.' }, { w: 'half', ex: 'Half an hour.' },
  ] },
  { key: 'places_1', title: 'Up, down, in, under, over', words: [
    { w: 'up', ex: 'Please come up.' }, { w: 'down', ex: 'Please come down.' }, { w: 'in', ex: 'It is in the bag.' },
    { w: 'out', ex: 'He is out.' }, { w: 'on', ex: 'I am on the main road.' },
    { w: 'under', ex: 'I am under the flyover.' }, { w: 'over', ex: 'Go over the bridge.' },
  ] },
  { key: 'time', title: 'Now, later, today', words: [
    { w: 'now', ex: 'I am coming now.' }, { w: 'later', ex: 'Call me later.' }, { w: 'today', ex: 'Not today.' },
    { w: 'tomorrow', ex: 'I will come tomorrow.' }, { w: 'yesterday', ex: 'I came yesterday.' },
    { w: 'morning', ex: 'Good morning.' }, { w: 'evening', ex: 'I am free in the evening.' }, { w: 'night', ex: 'Good night.' },
    { w: 'minute', ex: 'One minute, please.' }, { w: 'hour', ex: 'It will take one hour.' },
  ] },
  { key: 'actions', title: 'Doing words', words: [
    { w: 'come', ex: 'Please come to the gate.' }, { w: 'go', ex: 'I will go now.' }, { w: 'wait', ex: 'Please wait.' },
    { w: 'give', ex: 'Please give me the OTP.' }, { w: 'take', ex: 'Please take your bag.' }, { w: 'bring', ex: 'Please bring water.' },
    { w: 'call', ex: 'I will call you.' }, { w: 'send', ex: 'Please send the location.' }, { w: 'pay', ex: 'You can pay by UPI.' },
    { w: 'check', ex: 'Please check.' }, { w: 'open', ex: 'Please open the gate.' }, { w: 'close', ex: 'Please close the door.' },
  ] },
  { key: 'questions', title: 'Question words', words: [
    { w: 'what', ex: 'What is the problem?' }, { w: 'where', ex: 'Where are you?' }, { w: 'when', ex: 'When should I come?' },
    { w: 'who', ex: 'Who is it?' }, { w: 'which', ex: 'Which floor?' }, { w: 'how', ex: 'How are you?' },
    { w: 'how much', ex: 'How much is it?' }, { w: 'why', ex: 'Why is it closed?' },
  ] },
  { key: 'have', title: 'Have, need, want', words: [
    { w: 'have', ex: 'I have change.' }, { w: 'has', ex: 'She has a fever.' }, { w: "don't have", ex: "I don't have change." },
    { w: 'need', ex: 'I need water.' }, { w: 'want', ex: 'Do you want tea?' },
  ] },
  { key: 'past_future', title: 'Was, will, did', words: [
    { w: 'was', ex: 'I was late.' }, { w: 'were', ex: 'You were not at home.' }, { w: 'will', ex: 'I will come tomorrow.' },
    { w: 'will not', ex: 'It will not take long.' }, { w: 'did', ex: 'I did it.' }, { w: 'did not', ex: 'I did not take it.' },
  ] },
  { key: 'places_2', title: 'Near, far, outside', words: [
    { w: 'near', ex: 'I am near the temple.' }, { w: 'far', ex: 'It is not far.' }, { w: 'inside', ex: 'Please come inside.' },
    { w: 'outside', ex: 'I am outside.' }, { w: 'opposite', ex: 'I am opposite the bank.' }, { w: 'behind', ex: 'It is behind the shop.' },
    { w: 'in front of', ex: 'I am in front of the gate.' }, { w: 'next to', ex: 'Next to the lift.' },
  ] },
  { key: 'joining', title: 'And, but, because', words: [
    { w: 'and', ex: 'Rice and dal.' }, { w: 'but', ex: 'I came, but you were out.' }, { w: 'or', ex: 'Cash or UPI?' },
    { w: 'because', ex: 'I am late because of traffic.' }, { w: 'so', ex: 'It is raining, so I am late.' },
    { w: 'also', ex: 'Clean the balcony also.' }, { w: 'only', ex: 'Only two minutes.' },
  ] },
  { key: 'amount', title: 'More, less, big, small', words: [
    { w: 'more', ex: 'One more, please.' }, { w: 'less', ex: 'Less oil.' }, { w: 'big', ex: 'A big bag.' },
    { w: 'small', ex: 'A small problem.' }, { w: 'all', ex: 'All done.' }, { w: 'some', ex: 'Some water, please.' },
    { w: 'too much', ex: 'It is too much.' }, { w: 'enough', ex: 'That is enough.' },
  ] },
  { key: 'describing', title: 'Good, hot, fast, ready', words: [
    { w: 'good', ex: 'Very good.' }, { w: 'bad', ex: 'The milk is bad.' }, { w: 'hot', ex: 'The water is hot.' },
    { w: 'cold', ex: 'It is cold.' }, { w: 'fast', ex: 'Please come fast.' }, { w: 'slow', ex: 'Please drive slow.' },
    { w: 'clean', ex: 'It is clean now.' }, { w: 'dirty', ex: 'The filter is dirty.' }, { w: 'ready', ex: 'Lunch is ready.' },
    { w: 'broken', ex: 'The tap is broken.' },
  ] },
  { key: 'help', title: 'Asking for help', words: [
    { w: 'excuse me', ex: 'Excuse me, sir.' }, { w: 'again', ex: 'Please say it again.' }, { w: 'slowly', ex: 'Please speak slowly.' },
    { w: 'understand', ex: "Sorry, I didn't understand." }, { w: 'help', ex: 'Please help me.' }, { w: 'mean', ex: 'What does it mean?' },
  ] },
]
const CORE_WORDS = CORE_UNITS.flatMap((u) => u.words.map((x) => ({ ...x, unit: u.key })))

// ============================================================
// Pronunciation — what the tutor fixes, and what it accepts
// ============================================================
// Fix: sounds that change the meaning or make a customer ask again.
const SOUNDS_TO_FIX = [
  { issue: "can / can't", fix: 'The "t" of "can\'t" is often lost, so it sounds like "can". Teach "cannot", said in full.' },
  { issue: 'fifteen / fifty (13-19 / 30-90)', fix: 'Teens end long and strong: fif-TEEN. Tens start strong: FIF-ty. If still unclear, add the digits: "fifteen, one-five".' },
  { issue: 'leave / live, feel / fill, seat / sit', fix: 'Long "ee" vs short "i": "I need leave" must not sound like "I need live".' },
  { issue: 'missing end sound', fix: 'Ends that carry meaning: "not", "late", "left", "minutes". Say the last sound clearly.' },
  { issue: 'swallowed or too quiet', fix: 'On a phone call a quiet word is lost. Ask for a clear, louder voice.' },
  { issue: 'word stress that hides the word', fix: 'Only where a customer would not recognise the word, e.g. ho-TEL, a-DDRESS, MI-nute.' },
]
// Accept: Indian English features a customer understands. Never correct these.
const SOUNDS_TO_ACCEPT = [
  'Indian accent and rhythm', 'v and w sounding the same', '"th" said as t or d (tree for three)',
  'z said as j (jero)', 'an extra vowel before s-clusters (istation, iskool)', 'a rolled or tapped r',
  'retroflex t and d',
]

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
// First words — taught before any job sentences, whatever the job
// ============================================================
const FIRST_WORDS = {
  key: 'first_words',
  title: 'First words for any job',
  say: ['OK, sir.', 'Sorry, sir.', 'Thank you.', "I'm coming.", 'One minute, please.', 'Please say it again.'],
  hear: [],
}

// Taught after the job situations: the rest of the everyday quick replies
const EVERYDAY_REPLIES = {
  key: 'everyday_replies',
  title: 'Everyday replies',
  say: [
    'Yes, madam.', 'No problem.', 'Sorry for the delay.', 'Please speak slowly.',
    "Sorry, I didn't understand.", 'Please wait two minutes.', 'Hello, can you hear me?',
    "The network is weak. I'll call you back.", 'My battery is low.', "Sorry, that's not possible.",
    'Have a nice day.', 'Please give me a good rating.',
  ],
  hear: [],
}

// ============================================================
// Job phrasebooks
// ============================================================
const GIG_ROLES = {
  driver: {
    name: 'Drivers (cab and auto)',
    learner: 'a cab or auto driver',
    words: ['left', 'right', 'straight', 'stop', 'wait', 'OTP', 'pickup', 'drop', 'fare', 'cash', 'UPI', 'traffic'],
    situations: [
      { key: 'calling_rider', title: 'Calling the rider', say: ["Hello sir, I'm your cab driver.", "I'm coming to pick you up.", "I'll reach in [5] minutes.", 'Please share your exact location.', 'Is your pickup location correct in the app?'], hear: ['Where are you?', 'How long will you take?', 'Please come fast.'] },
      { key: 'reaching_pickup', title: 'Reaching the pickup point', say: ['I have come to the location.', "I'm at the pickup point.", "I'm under the flyover.", "I'm waiting on the main road.", "I'm near [the petrol pump].", "I'm standing opposite [the bank].", "My car number is [4521]. It's a white car.", 'Please come to the main gate.'], hear: ['Which side are you?', "I can't see you.", 'Come inside the society.'] },
      { key: 'running_late', title: 'Running late', say: ["Sorry sir, I'm late because of traffic.", "There's a big jam on [the highway].", "I'll reach in [10] minutes.", "Sorry, I took a wrong turn. I'm coming now.", "Please wait, I'm almost there."], hear: ['Why are you so late?', 'Should I cancel?', 'Hurry up.'] },
      { key: 'waiting', title: 'Waiting and finding each other', say: ["I can't see you. What colour shirt are you wearing?", "I can't stop here. The police will fine me.", "I can't take a U-turn here. Please cross the road.", "I've been waiting for [5] minutes.", 'Waiting charges will start after [3] minutes.', "Please come soon, sir, or I'll have to cancel."], hear: ['Wait two minutes.', "I'm coming down."] },
      { key: 'starting_ride', title: 'Starting the ride', say: ['Please tell me the OTP.', 'Please keep your luggage in the boot.', 'Please wear your seat belt.', "You're going to [the airport], right?", 'Shall I follow the map?'], hear: [] },
      { key: 'during_ride', title: 'During the ride', say: ['Is the AC OK?', 'Shall I turn the music off?', "There's traffic on this road. Shall I take another route?", "This road is closed. I'll go from the other side.", 'I need to fill CNG. It will take [5] minutes. Is that OK?'], hear: ['Please drive slowly.', 'Take a left here.', 'Stop here for a minute.'] },
      { key: 'tolls_stops', title: 'Tolls, stops and changes', say: ["There's a toll here. It will be added to the bill.", 'I can stop, but the waiting charge will be added.', 'Please change the drop location in the app.', "Sorry, I can't take extra passengers."], hear: [] },
      { key: 'payment', title: 'Reaching and payment', say: ['We have reached.', 'Shall I stop here or near the gate?', 'The fare is [340] rupees.', 'Cash or UPI?', 'Please scan this QR code.', "Sorry, I don't have change. Can you pay by UPI?", 'Please check your things before you go.', 'Thank you, sir. Please give me a good rating.'], hear: [] },
      { key: 'problems', title: 'Problems', say: ["Sorry sir, the car has a puncture. Please book another cab. I'll cancel this ride.", "Sorry, I can't go there. It's outside my area.", 'Sir, you left your phone in my car.', 'There was a small accident. Are you OK?', "Please don't smoke in the car.", "Please don't shout, sir. I'll take you there safely.", 'Good morning, sir. Here is my licence and RC.'], hear: [] },
    ],
  },

  delivery: {
    name: 'Delivery partners',
    learner: 'a delivery partner (food, grocery or parcels)',
    words: ['order', 'parcel', 'gate', 'floor', 'lift', 'OTP', 'cash', 'UPI', 'address', 'landmark', 'late', 'security'],
    situations: [
      { key: 'pickup_order', title: 'Picking up the order', say: ["I'm here to pick up an order.", 'Order number [4521], for [Priya].', 'Is the order ready?', 'How much more time?', 'Please pack the drinks separately.', 'Please seal the packet properly.'], hear: ['Wait 10 minutes.', 'The order is not ready.', 'Which app?'] },
      { key: 'calling_customer', title: 'Calling the customer', say: ["Hello madam, I'm your delivery partner.", "I've picked up your order.", "I'll reach in [10] minutes.", 'Please send me your exact location.', 'Which tower is yours?', 'Is there a landmark near your house?'], hear: [] },
      { key: 'reaching_address', title: 'Reaching the address', say: ["I'm at your building gate.", 'Security is not letting me in. Please tell them.', 'Which floor, madam?', 'Is there a lift?', "I'm outside your door.", 'Can you please come down to the gate?', "I'm standing near [the temple]."], hear: ['Leave it with security.', 'Come to the fifth floor.', 'Ring the bell.'] },
      { key: 'running_late', title: 'Running late', say: ["Sorry madam, I'm late because of traffic.", "It's raining heavily, so I'm a little late.", 'The restaurant took time to give the order.', "I'll reach in [5] minutes.", 'Sorry for the delay.'], hear: ['Why is it taking so long?', "I'll cancel the order."] },
      { key: 'handing_over', title: 'Handing over', say: ['Here is your order.', 'Please tell me the OTP.', 'Please check the items.', 'Should I leave it at the door?', "I've left it at your door and sent you a photo."], hear: [] },
      { key: 'payment', title: 'Payment', say: ['This is a cash order. The amount is [480] rupees.', 'You can pay by UPI. Here is the QR code.', "Sorry, I don't have change for 500.", "It's already paid online.", 'Thank you for the tip, sir.'], hear: [] },
      { key: 'not_answering', title: 'Customer not answering', say: ["I've called you three times.", "I'm waiting at the gate for [5] minutes.", "If I can't reach you, I'll have to return the order.", "Sir, I'm at the gate with your order. Please call me."], hear: [] },
      { key: 'problems', title: 'Problems', say: ['Sorry, the drink spilled a little. Please report it in the app.', 'I bring the sealed packet as I get it. Please contact support for the missing item.', "Delivery staff aren't allowed upstairs. Please come to the gate.", "My bike has a puncture. I'll be [15] minutes late.", 'Please hold your dog, madam.', "Please don't shout, sir. I'm doing my best."], hear: [] },
    ],
  },

  telecaller: {
    name: 'Telecallers and customer support',
    learner: 'a telecaller or customer support agent',
    words: ['call', 'hold', 'offer', 'discount', 'number', 'name', 'complaint', 'refund', 'ticket', 'details', 'busy', 'interested'],
    situations: [
      { key: 'starting_call', title: 'Starting the call', say: ['Good morning. Am I speaking with [Mr Sharma]?', 'This is [Anita] calling from [ABC Bank].', 'Is this a good time to talk?', 'It will take only two minutes.', 'Would you like to speak in Hindi or English?'], hear: [] },
      { key: 'busy_customer', title: 'Busy customer or wrong number', say: ['When can I call you back?', "Sure, I'll call you at [5 pm].", 'Sorry to disturb you.', 'Sorry, wrong number. Have a nice day.'], hear: ["I'm busy.", 'Call me later.', 'Who gave you my number?'] },
      { key: 'explaining_offer', title: 'Explaining the offer', say: ['We have a special offer for you.', 'You get [20%] off this month.', 'There is no extra charge.', 'The offer is valid till [31st March].', 'Shall I send the details on WhatsApp?'], hear: [] },
      { key: 'taking_details', title: 'Taking details', say: ['May I have your full name, please?', 'Could you spell that, please?', 'Is this your WhatsApp number?', 'Let me repeat: [9-8-4-5]. Is that correct?', 'What time is good for our executive to visit?'], hear: [] },
      { key: 'answering_questions', title: 'Answering questions', say: ['Good question. Let me check.', 'Please hold for one minute.', 'Thank you for holding.', "I'll confirm and call you back today."], hear: [] },
      { key: 'not_interested', title: 'Customer not interested', say: ['No problem, sir. Thank you for your time.', 'Can I call you after a month?', "Sorry for the trouble. I'll remove your number from our list."], hear: [] },
      { key: 'complaints', title: 'Complaints and support', say: ["I'm sorry for the trouble.", 'Please tell me your registered number.', "I've raised a complaint. Your ticket number is [4582].", 'It will be solved in [48] hours.', 'Let me transfer your call to my senior.'], hear: ['Nobody is helping me.', "I've called five times already."] },
      { key: 'ending_call', title: 'Ending the call', say: ['Is there anything else I can help you with?', 'Thank you for your time.', 'Have a nice day.'], hear: [] },
      { key: 'hard_moments', title: 'Hard moments', say: ["I understand you're upset. Please give me one minute to check.", "Sir, please don't use bad words, or I'll have to end the call.", 'Sorry, the line is not clear. Can I call you back?', "I don't know that right now, but I'll find out and call you."], hear: [] },
    ],
  },

  cook: {
    name: 'Cooks',
    learner: 'a cook in homes',
    words: ['salt', 'oil', 'spicy', 'sweet', 'onion', 'tomato', 'rice', 'dal', 'ready', 'lunch', 'dinner', 'fridge'],
    situations: [
      { key: 'arriving', title: 'Arriving', say: ["Good morning, madam. I've come.", "Sorry, I'm late. The bus was late.", "I'll come at [7] tomorrow."], hear: [] },
      { key: 'what_to_cook', title: 'Asking what to cook', say: ['What should I cook today?', 'For how many people?', 'Lunch or dinner?', 'Rice or chapati?', 'Which sabzi should I make?'], hear: ['Make something light.', 'Guests are coming.', 'Make whatever you like.'] },
      { key: 'taste_diet', title: 'Taste and diet', say: ['Less spicy or more spicy?', 'Less oil, right?', 'No onion and garlic today?', 'Is this for the baby?', 'Is anyone fasting today?'], hear: [] },
      { key: 'groceries', title: 'Groceries', say: ['The oil is finished.', 'We need atta and rice.', 'Please order [2] kilos of onions.', 'There are no tomatoes.', 'This milk has gone bad.', 'Can I make something else instead?'], hear: [] },
      { key: 'while_cooking', title: 'While cooking', say: ['Food will be ready in [20] minutes.', 'The rice is ready.', "I'm making the chapatis now.", 'Please taste it once.', 'Is the salt OK?'], hear: [] },
      { key: 'serving', title: 'Serving and finishing', say: ['Lunch is ready. Shall I serve?', "I've kept dinner in the fridge.", 'Please heat it for [2] minutes.', "I've cleaned the kitchen.", 'What should I make tomorrow?'], hear: [] },
      { key: 'feedback', title: 'Feedback', say: ['Did you like the food?', "Sorry, it was too salty. I'll be careful.", "OK, next time I'll make it softer."], hear: ['It was very tasty.', 'Too much chilli.', 'Make it like yesterday.'] },
      { key: 'leave_problems', title: 'Leave, pay and problems', say: ['I need leave tomorrow.', 'Can I get my salary on the 1st?', 'I can smell gas. Please open the windows.', 'The cooker is not working.', 'The mixer is making a noise.', 'I cut my finger. Do you have a bandage?'], hear: [] },
    ],
  },

  house_help: {
    name: 'House help',
    learner: 'a house help (cleaning and household work)',
    words: ['sweep', 'mop', 'dust', 'dishes', 'clothes', 'wash', 'dry', 'fold', 'iron', 'bathroom', 'kitchen', 'leave'],
    situations: [
      { key: 'arriving', title: 'Arriving and starting', say: ['Good morning, madam.', 'Which room should I clean first?', 'Should I start with the dishes?', "Sorry, I'm late. The bus was late."], hear: [] },
      { key: 'cleaning', title: 'Cleaning', say: ["I'll sweep and mop the floor.", 'Should I clean the bathroom today?', 'Please keep your things off the table.', "I've dusted the living room.", 'Should I clean the fans today?', 'Careful, the floor is wet.'], hear: ['Clean the balcony also.', "Don't use too much water.", 'Do the bedroom properly.'] },
      { key: 'dishes', title: 'Dishes and kitchen', say: ['Should I wash these dishes?', 'Where should I keep the plates?', 'The dishwashing liquid is finished.'], hear: [] },
      { key: 'laundry', title: 'Laundry', say: ['Should I put the clothes in the machine?', 'Should I wash these by hand?', 'The clothes are dry. Shall I fold them?', 'Where should I keep the ironed clothes?', "This shirt's colour is running. I'll wash it separately."], hear: [] },
      { key: 'supplies', title: 'Supplies', say: ['The floor cleaner is finished.', 'We need a new broom.', 'Please buy detergent.'], hear: [] },
      { key: 'finishing', title: 'Finishing', say: ['The work is done, madam.', 'Anything else today?', "I've taken the garbage out.", "I'm going now. I'll come tomorrow at [8]."], hear: [] },
      { key: 'leave_pay', title: 'Leave and pay', say: ['I need leave on [Monday].', "I can't come tomorrow. My child is sick.", 'Can I get my salary today?', 'Can I get an advance of [2,000] rupees?', 'This is extra work. Can you pay a little extra?'], hear: [] },
      { key: 'problems', title: 'Problems', say: ['Sorry, I broke a glass by mistake.', 'The washing machine is not working.', 'Water is leaking in the bathroom.', "Sorry, I can't climb up there. It's not safe.", "I didn't take it, madam. Please check again.", "I'm not feeling well today."], hear: [] },
    ],
  },

  plumber: {
    name: 'Plumbers',
    learner: 'a plumber',
    words: ['tap', 'pipe', 'leak', 'water', 'tank', 'motor', 'flush', 'blocked', 'valve', 'part', 'bill', 'warranty'],
    situations: [
      { key: 'calling_customer', title: 'Calling the customer', say: ["Hello sir, I'm the plumber from [the service].", "I'm coming for the leak repair.", "I'll reach in [20] minutes.", 'Please send your full address.', 'Is someone at home?'], hear: [] },
      { key: 'reaching_house', title: 'Reaching the house', say: ["I've reached your building.", 'Which floor, sir?', "Please tell the security I'm coming.", 'Please show me the problem.'], hear: [] },
      { key: 'understanding_problem', title: 'Understanding the problem', say: ['Where is the water leaking?', 'Since when is this happening?', 'Is water coming in all the taps?', 'Is the motor on?', 'Is the tank full?'], hear: ['The tap is dripping.', 'The flush is not working.', 'The sink is blocked.', 'Water is coming from the ceiling.'] },
      { key: 'explaining_problem', title: 'Explaining the problem', say: ["The washer is gone. I'll change it.", 'The pipe is blocked.', 'The joint is loose.', 'The flush valve is broken.', "There's a leak inside the wall."], hear: [] },
      { key: 'price_time', title: 'Price and time', say: ['The visit charge is [200] rupees.', 'The part costs [450] rupees.', 'The total will be about [750] rupees.', 'It will take one hour.', 'Shall I start the work?'], hear: [] },
      { key: 'during_work', title: 'During the work', say: ['Please close the main valve.', 'Please switch off the motor.', 'There will be no water for [30] minutes.', 'I need a bucket and a cloth.', "I'll go and buy the part. I'll be back in [20] minutes."], hear: [] },
      { key: 'finishing', title: 'Finishing', say: ['The work is done.', 'Please open the tap and check.', "There's no leak now.", 'This part has a [30]-day warranty.', 'Cash or UPI, sir?', 'Please give me a good rating.'], hear: [] },
      { key: 'problems', title: 'Problems', say: ['This is a bigger job. It will take [2] days.', "We'll have to break the tiles.", "I don't have this part. I'll come tomorrow.", "Sorry the leak came back. I'll fix it free.", 'Sir, this is the fixed rate from the company.', "Please don't put oil in the sink. It blocks the pipe."], hear: [] },
    ],
  },

  electrician: {
    name: 'Electricians',
    learner: 'an electrician',
    words: ['switch', 'wire', 'fan', 'light', 'socket', 'main', 'MCB', 'power', 'shock', 'safe', 'part', 'bill'],
    situations: [
      { key: 'calling_customer', title: 'Calling the customer', say: ["Hello madam, I'm the electrician.", 'What is the problem?', "I'll reach in [30] minutes.", 'Please send your location.'], hear: [] },
      { key: 'reaching_house', title: 'Reaching the house', say: ["I've reached. Which floor?", 'Please show me the switchboard.', 'Where is the main switch?'], hear: [] },
      { key: 'understanding_problem', title: 'Understanding the problem', say: ['Which switch is not working?', 'Did it spark?', 'Is there a burning smell?', 'Is the power off in the whole house, or one room?', 'When did the problem start?'], hear: ['The fan is not working.', 'The light is flickering.', 'The MCB keeps tripping.', 'I got a small shock.'] },
      { key: 'safety', title: 'Safety first', say: ['Please switch off the main.', "Don't touch it. It's live.", 'Please keep the children away.', 'Please keep this area dry.', "I'm switching off the power for [15] minutes."], hear: [] },
      { key: 'explaining_problem', title: 'Explaining the problem', say: ['The wire is burnt.', 'The connection is loose.', 'The regulator is faulty.', 'The MCB is weak. It needs to be changed.', 'Too many things are on one socket.'], hear: [] },
      { key: 'price_time', title: 'Price and time', say: ['The visit charge is [200] rupees.', 'A new MCB costs [350] rupees.', 'It will take [30] minutes.', 'Shall I start?'], hear: [] },
      { key: 'finishing', title: 'Finishing', say: ["It's working now.", 'Please switch it on and check.', "Please don't use a heater on this socket.", 'Cash or UPI, madam?'], hear: [] },
      { key: 'problems', title: 'Problems', say: ["This wiring is very old. It's not safe.", "I can't connect the AC here. It can cause a fire.", 'The problem is outside the house. Please call the electricity office.', "I need a new part. I'll come back in [1] hour.", "Switch off the main! Don't touch him with your hands. Call 108."], hear: [] },
    ],
  },

  security_guard: {
    name: 'Security guards',
    learner: 'a security guard',
    words: ['visitor', 'flat', 'name', 'register', 'ID', 'parcel', 'vehicle', 'parking', 'gate', 'lift', 'emergency', 'police'],
    situations: [
      { key: 'starting_shift', title: 'Starting the shift', say: ["Good morning, sir. I've taken charge.", 'Any instructions for today?', 'The night guard has left.', 'Everything is OK. Nothing to report.'], hear: [] },
      { key: 'visitors', title: 'Visitors at the gate', say: ['Good morning, sir. Whom do you want to meet?', 'Which flat?', 'Your name, please?', 'Please write your name in the register.', 'May I see your ID?', "Please wait. I'm calling the flat.", 'You can go in. The lift is on the left.'], hear: ["I'm a guest.", "I'm here for flat 302.", 'I have an appointment.'] },
      { key: 'calling_resident', title: 'Calling the resident', say: ['Sir, [Rohit] is at the gate for you.', 'Shall I send him up?', 'Madam, your courier has come.', 'Madam, your cook has come.'], hear: [] },
      { key: 'deliveries', title: 'Deliveries', say: ['Please leave the parcel here.', "Sorry, delivery staff can't go up. Please call the customer.", 'Please use the service lift.', 'Madam, your parcel is at the gate.'], hear: [] },
      { key: 'parking', title: 'Vehicles and parking', say: ['Vehicle number, please?', 'Visitor parking is on the left.', 'Sorry, this parking is only for residents.', "Please don't park in front of the gate.", 'Please show your parking sticker.'], hear: [] },
      { key: 'rounds', title: 'Rounds and reports', say: ["I've done the round. Everything is fine.", 'The basement light is not working.', 'The water tank is overflowing.', 'The lift is stuck on the [4th] floor.', "I've written it in the register."], hear: [] },
      { key: 'saying_no', title: 'Saying no politely', say: ["Sorry sir, it's the society rule.", "Sorry, I can't let you in without the resident's OK.", 'Please call the resident yourself.', 'Sorry, no entry after [11 pm] without permission.'], hear: ['I come here every day.', "Don't you know who I am?", 'Just let me in.'] },
      { key: 'emergencies', title: 'Emergencies', say: ['Fire! Please use the stairs, not the lift.', 'Please go to the main gate.', 'Someone has fainted. Call 108.', "I'm calling the police.", 'Excuse me, who are you? Where are you going?'], hear: [] },
    ],
  },

  salon: {
    name: 'Beauty and salon workers',
    learner: 'a beauty or salon worker (at a salon or on home visits)',
    words: ['haircut', 'wash', 'colour', 'facial', 'short', 'long', 'hot', 'cold', 'pain', 'appointment', 'price', 'mirror'],
    situations: [
      { key: 'welcome', title: 'Welcome and booking', say: ['Welcome, madam. Please sit.', 'Do you have an appointment?', 'Please wait [10] minutes.', 'What would you like today?', "The next free time is [4 o'clock]."], hear: [] },
      { key: 'home_visit', title: 'Home visit arrival', say: ["Hello madam, I'm from [the salon service].", "I'm coming at [3 pm].", "I've reached. Which floor?", 'Where should I set up?', 'Please give me a chair near the light.', 'I need a bucket of warm water.'], hear: [] },
      { key: 'what_they_want', title: 'Asking what they want', say: ['How short should I cut?', 'One inch or two inches?', 'Same style or a new style?', 'Do you have a photo?', 'Which colour do you like?'], hear: ['Just a trim.', 'Not too short.', 'Make it like this photo.'] },
      { key: 'during_service', title: 'During the service', say: ['Is the water OK? Hot or cold?', 'Please close your eyes.', 'Does it hurt?', "Please tell me if it's too hot.", 'Please turn your head a little.', 'Please relax.'], hear: [] },
      { key: 'suggesting', title: 'Suggesting products', say: ['Your hair is a little dry.', 'This shampoo is good for dandruff.', "Would you like a head massage? It's [300] rupees.", 'A facial will be good for your skin.'], hear: [] },
      { key: 'payment', title: 'Finishing and payment', say: ["It's done. Please have a look.", 'Do you like it?', 'The total is [1,200] rupees.', 'Card or UPI?', 'Please come again next month.'], hear: [] },
      { key: 'problems', title: 'Problems', say: ["Sorry you don't like it. I'll fix it now.", 'Let me do a patch test first, to check for allergy.', "It's not good to bleach again so soon.", "Sorry, I'm [15] minutes late because of traffic.", "I'm not comfortable. I'm leaving and informing the company."], hear: [] },
    ],
  },

  technician: {
    name: 'AC and appliance technicians',
    learner: 'an AC and appliance technician',
    words: ['AC', 'fridge', 'filter', 'gas', 'cooling', 'noise', 'water', 'error', 'warranty', 'part', 'service', 'bill'],
    situations: [
      { key: 'calling_customer', title: 'Calling the customer', say: ["Hello sir, I'm the AC technician from [the company].", 'Your service is booked for today.', "I'll reach in [30] minutes.", 'Is someone at home?'], hear: [] },
      { key: 'reaching_house', title: 'Reaching the house', say: ["I've reached. Which floor?", 'Which room is the AC in?', 'Please show me the machine.'], hear: [] },
      { key: 'understanding_problem', title: 'Understanding the problem', say: ['What is the problem?', 'Since when?', 'Is it making a noise?', 'Is any error showing?', 'How old is the machine?', 'Is it under warranty?'], hear: ["It's not cooling.", 'Water is dripping.', "It's making a loud noise.", "It's not starting."] },
      { key: 'explaining_problem', title: 'Explaining the problem', say: ['The filter is very dirty.', 'The gas is low.', 'The drain pipe is blocked.', 'The circuit board is damaged.', 'The motor has stopped working.'], hear: [] },
      { key: 'price_time', title: 'Price and time', say: ['The service charge is [599] rupees.', 'Gas filling is [2,500] rupees.', "The part is under warranty, so there's no charge for it.", 'It will take [1] hour.', 'Shall I start?'], hear: [] },
      { key: 'during_work', title: 'During the work', say: ['Please switch off the AC at the main switch.', 'I need to go to the balcony for the outdoor unit.', "I'll cover the floor with a sheet.", 'Can we move the sofa a little?'], hear: [] },
      { key: 'finishing', title: 'Finishing and advice', say: ["It's working now. Please check.", 'Keep it at 24 degrees.', 'Clean the filter every two weeks.', 'Here is your bill.', 'Please give me a good rating.'], hear: [] },
      { key: 'problems', title: 'Problems', say: ['The part is not available. It will take [3] days.', 'The repair will cost a lot. A new one may be better.', "Sorry, the warranty doesn't cover this damage.", "Sorry it stopped again. I'll check it free.", "I'll show you the gas pressure on the meter."], hear: [] },
    ],
  },

  store_staff: {
    name: 'Retail and store staff',
    learner: 'a store or shop staff member',
    words: ['size', 'small', 'medium', 'large', 'price', 'offer', 'discount', 'bill', 'bag', 'aisle', 'exchange', 'stock'],
    situations: [
      { key: 'greeting', title: 'Greeting', say: ['Good evening. Welcome.', 'May I help you?', 'What are you looking for?'], hear: [] },
      { key: 'finding_things', title: 'Finding things', say: ["It's in aisle [4].", "Please come, I'll show you.", "It's on the top shelf.", 'Let me check the stock.', "Sorry, it's finished. New stock comes on [Friday]."], hear: ['Where is the rice?', 'Do you have this in blue?', 'Is there a bigger size?'] },
      { key: 'sizes', title: 'Sizes and trying', say: ['What size do you want?', 'We have medium and large.', 'The trial room is on the left.', 'Only [3] items in the trial room, please.', 'How is the fit?'], hear: [] },
      { key: 'prices', title: 'Prices and offers', say: ['The price is [499] rupees.', "There's [10%] off on this.", 'Buy two, get one free.', 'Sorry, this price is fixed. No discount.'], hear: [] },
      { key: 'billing', title: 'Billing', say: ['Please come to the billing counter.', 'Your total is [1,640] rupees.', 'Cash, card or UPI?', "Do you need a bag? It's [10] rupees.", 'Do you have a membership card?', 'Here is your bill.'], hear: [] },
      { key: 'exchange', title: 'Exchange and return', say: ['You can exchange it within [7] days.', 'Please bring the bill and the tag.', "Sorry, there's no return on sale items.", 'Let me ask my manager.'], hear: [] },
      { key: 'problems', title: 'Problems', say: ['Sorry for the wait. Next counter, please.', "The shelf price is [299], so I'll bill it at [299].", 'Sorry, the card machine is not working. Can you pay by UPI?', "Please don't open the packets.", "Don't worry, madam. I'm calling security to find your child."], hear: [] },
    ],
  },

  caregiver: {
    name: 'Caregivers and nannies',
    learner: 'a caregiver or nanny (for children or elders)',
    words: ['medicine', 'tablet', 'food', 'water', 'fever', 'sleep', 'pain', 'doctor', 'BP', 'sugar', 'walk', 'emergency'],
    situations: [
      { key: 'handover', title: 'Arriving and handover', say: ["Good morning, madam. I've come.", 'How was the night?', 'Did he take his medicine?', 'Any special instructions today?'], hear: [] },
      { key: 'food', title: 'Food', say: ['Did she eat breakfast?', 'He ate only half his food.', 'What should I give for lunch?', 'Can he have sweets?', 'She drank two glasses of water.'], hear: [] },
      { key: 'medicine', title: 'Medicine', say: ["It's time for your medicine.", 'Before food or after food?', 'This medicine is finished.', 'I gave the tablet at [8 am].'], hear: [] },
      { key: 'health_checks', title: 'Health checks', say: ['His BP is [140] by [90].', 'Her sugar is [110].', 'She has a slight fever, [100].', "He's coughing a lot today.", 'She says her leg hurts.'], hear: [] },
      { key: 'childs_day', title: "A child's day", say: ['Time to wake up.', "Let's brush your teeth.", 'The school bus is coming.', 'Have you finished your homework?', 'Time to sleep now.'], hear: [] },
      { key: 'daily_update', title: 'Daily update', say: ['Everything was fine today.', 'He slept for [2] hours.', 'We went for a walk.', 'She was a little upset today.'], hear: [] },
      { key: 'emergencies', title: 'Emergencies', say: ['She fell down. Please come fast.', "I didn't move her. Her hip is hurting.", "He's not breathing properly. Call 108.", 'Should I call the doctor?'], hear: [] },
      { key: 'own_needs', title: 'Own needs and problems', say: ['I need Sunday off.', 'Can I go home early today?', 'Can I get my salary today?', "Sorry, I can't open the door to strangers."], hear: [] },
    ],
  },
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
  GIG_ROLES,
  GIG_TOOLS,
  CORE_UNITS,
  CORE_WORDS,
  SOUNDS_TO_FIX,
  SOUNDS_TO_ACCEPT,
  FIRST_WORDS,
  EVERYDAY_REPLIES,
}
