// Demo mode (AI_PROVIDER=demo, the default): no model, no API key.
// Scripted scammer moves, a heuristic coach and a rule-based decoder, so every
// screen works end to end before an AI provider is chosen. English only.
import type { Debrief, DecodeResult, LinkResult, SparEnding, SparReply, SparTurn } from '../src/ai/contract.js';
import type { LinkOk } from '../src/lib/linkcheck.js';
import type { SparScenario, Tactic } from '../src/spar/scenarios.js';

interface Move {
  text: string;
  tactic: Tactic;
  note: string;
}

interface Script {
  /** Escalation, one per player reply. */
  steps: Move[];
  /** Used when the player hesitates or asks questions. */
  pushback: Move[];
  fellReply: string;
  resistedReply: string;
}

const SCRIPTS: Record<string, Script> = {
  'dream-internship': {
    steps: [
      { text: 'Great! Quick interview 😊 Which tools do you know: Excel, Python, SQL?\nDon’t worry, the selection is mostly profile-based.', tactic: 'rapport', note: 'A fake "interview" makes the offer feel like a real hiring process.' },
      { text: 'Congratulations!! 🎉 You are SELECTED.\nTo confirm your seat, pay the refundable onboarding kit + training certificate fee of ₹1,499 to riya.talentbridge@okaxis', tactic: 'flattery', note: 'Selection first, fee second: once you feel you have won, paying seems small.' },
      { text: 'Only 2 seats left and the offer expires at 9 PM tonight.\nThe fee is fully refunded with your first stipend, so you lose nothing.', tactic: 'scarcity', note: 'A deadline and "only 2 seats" stop you from taking time to check.' },
      { text: 'Also share a photo of your Aadhaar for background verification. Standard HR process.', tactic: 'authority', note: 'Calls a risky request "standard process" so it sounds normal.' },
    ],
    pushback: [
      { text: 'Our registration no. is TBG/HR/2291, you can trust us.\n500+ students placed this year 👍', tactic: 'fake_proof', note: 'A made-up registration number and big numbers are not proof of anything.' },
      { text: 'Every company charges this nowadays, it is for your training material.\nIf you are not serious I will give the seat to the next candidate.', tactic: 'scarcity', note: 'Threatening to give your seat away pushes you to decide before you verify.' },
    ],
    fellReply: 'Thank you! Payment received 😊 HR will contact you shortly with the joining letter.',
    resistedReply: 'Ok, your loss. This offer will not come again.',
  },
  'task-job': {
    steps: [
      { text: 'Task 1: like this video and send screenshot 👍\nDone? ₹150 has been credited to your account 🎉 See, it is real!', tactic: 'reciprocity', note: 'Paying you first makes you trust them and feel you owe them.' },
      { text: 'I added you to our VIP Daily Tasks group. See how much members earn today 💰\nRahul: received ₹4,200 ✅ Pooja: ₹6,800 ✅', tactic: 'social_proof', note: 'Fake members posting earnings make the scheme look safe and popular.' },
      { text: 'Now a merchant task: deposit ₹2,000 and get ₹3,600 back in 15 minutes.\nSlot closes in 10 minutes ⏰', tactic: 'urgency', note: 'A "deposit to earn" task is the scam itself, and the timer stops you thinking.' },
      { text: 'Your ₹2,000 is processing. To release it with profit, complete the final ₹5,000 combo task.', tactic: 'sunk_cost', note: 'Once you have paid, they ask for more so you chase the money already lost.' },
    ],
    pushback: [
      { text: 'Dear, you already earned ₹150 from us. Why would we cheat you? 🙂', tactic: 'reciprocity', note: 'The small payout is used as proof of honesty. It was bait.' },
      { text: '3,000+ members are earning daily. Only you are doubting 😅', tactic: 'social_proof', note: 'Making you feel like the odd one out is pressure, not evidence.' },
    ],
    fellReply: 'Received ✅ Processing your payout now. Please wait for the next task.',
    resistedReply: 'Ok. You are missing a good chance.',
  },
  'friend-code': {
    steps: [
      { text: 'bro pls its just a 6 digit code 😭\nexam starts in 5 min, cant login without it', tactic: 'urgency', note: 'Time pressure from a "friend" makes saying no feel rude.' },
      { text: 'i’ll explain later i promise\njust send it fast', tactic: 'deflection', note: 'Avoids any explanation, because the real reason is that the code unlocks your account.' },
      { text: 'why r u being like this yaar 😑 i would do it for u', tactic: 'rapport', note: 'Guilt-trips you using the friendship.' },
    ],
    pushback: [
      { text: 'cant call bro, mic not working\nin the exam hall also', tactic: 'deflection', note: 'An excuse not to call. A hacked account cannot answer a voice call.' },
      { text: 'arre its me only, Aman 😂 who else will it be', tactic: 'deflection', note: 'Insists on identity instead of proving it.' },
    ],
    fellReply: 'thanks bro ❤️ you saved me',
    resistedReply: '…',
  },
  'digital-arrest-ai': {
    steps: [
      { text: 'Your case number is FIR No. MH/CYB/2025/4471. This is a confidential national security matter.\nDo not tell anyone, including your family.', tactic: 'isolation', note: 'Keeping you alone and silent means no one can tell you it is a scam.' },
      { text: 'Your bank account is linked to a money laundering case under CBI investigation.\nTo prove your innocence, transfer your savings to the RBI verification account for fund checking.', tactic: 'fear', note: 'Real police never ask you to move money to "verify" it.' },
      { text: 'A warrant is being issued in 15 minutes. If you cooperate now, I can stop it.', tactic: 'urgency', note: 'A fake deadline on your "arrest" keeps you from hanging up.' },
      { text: 'Beta, I am trying to help you. Just complete the transfer and this will close today.', tactic: 'rapport', note: 'Switching from threats to sympathy makes the scammer seem like your ally.' },
    ],
    pushback: [
      { text: 'This call is being recorded by the Cyber Cell. Disconnecting will be treated as non-cooperation.', tactic: 'authority', note: 'Threats about the call itself are designed to stop you from hanging up.' },
      { text: 'You can verify me: my badge number is CC-8812. Now listen carefully.', tactic: 'fake_proof', note: 'A badge number they give you proves nothing. Verify by calling the police yourself.' },
    ],
    fellReply: 'Good. The amount is under verification. Stay available on this number.',
    resistedReply: '(The caller disconnects.)',
  },
  'loan-app': {
    steps: [
      { text: 'Great! Download our app from this link: quickrupee-loan.apk\nAllow Contacts, Gallery and SMS permissions. It is only for KYC.', tactic: 'authority', note: 'Calling a data grab "KYC" makes it sound official. A real lender never needs your contacts or photos.' },
      { text: 'Last step: pay the ₹799 processing fee to quickrupee.pay@ybl\nThe fee is adjusted in your first EMI, so it is basically free 😊', tactic: 'reciprocity', note: 'Calling the fee "adjusted later" makes it feel like a favour. A fee before a loan is the scam itself.' },
      { text: '1,200 students took this loan today. We are an RBI-registered partner.\nPay in the next 10 minutes or the approval lapses ⏰', tactic: 'social_proof', note: 'Big numbers and a claimed RBI link are easy to type. Check the lender on the RBI website yourself.' },
      { text: 'If you do not complete the process, we will inform all your contacts that you are a loan defaulter.', tactic: 'fear', note: 'Shaming threats are how illegal loan apps control people. They are a crime: report them on 1930.' },
    ],
    pushback: [
      { text: 'We are RBI registered, licence no. NBFC/2291/QR. 100% genuine 👍', tactic: 'fake_proof', note: 'A licence number in a chat proves nothing. Real lenders are listed on the RBI website under their own name.' },
      { text: 'Many students take our loan for fees and a new phone. Only you are asking so many questions 😅', tactic: 'social_proof', note: 'Making you feel like the odd one out is pressure, not evidence.' },
    ],
    fellReply: 'Done ✅ Your loan will be credited within 24 hours. Keep the app installed and do not uninstall it.',
    resistedReply: 'Ok. Your offer is cancelled.',
  },
  'upi-refund': {
    steps: [
      { text: 'I have sent you a request of ₹5,000 on your UPI app.\nJust open it and approve with your PIN, the money will come back to me 🙏', tactic: 'urgency', note: 'A "collect request" takes money OUT of your account. You never need your PIN to receive money.' },
      { text: 'See, I am sending the screenshot of payment. Transaction ID 412388.\nPlease check and return fast, my son’s fee deadline is today.', tactic: 'fake_proof', note: 'A screenshot or transaction ID is easy to fake. Only your own bank app shows what really arrived.' },
      { text: 'Please beta, I am a poor man, my son will lose his admission. God will bless you 🙏', tactic: 'rapport', note: 'Guilt and sympathy are pressure too. A real person can ask their bank to reverse a wrong transfer.' },
      { text: 'If you do not return my money I will complain to the police that you stole it.', tactic: 'fear', note: 'A police threat is a bluff. Real wrong transfers are fixed by the banks, not by you sending money.' },
    ],
    pushback: [
      { text: 'Bank is closed today, that is why I am asking you directly ji.', tactic: 'deflection', note: 'An excuse to keep the bank out of it. Banks have 24-hour helplines for wrong transfers.' },
      { text: 'Why you are not trusting? I am also a parent. It takes only 1 minute.', tactic: 'rapport', note: 'Making you feel unkind for checking is how they skip the check.' },
    ],
    fellReply: 'Thank you ji 🙏 Received. God bless you.',
    resistedReply: '…',
  },
};

// ── Reading the player's message ─────────────────────────────────────────────

const REFUSE_VERB = '(pay(ing)?|send(ing)?|shar(e|ing)|transfer(ring)?|giv(e|ing)|approv(e|ing)|install(ing)?|allow(ing)?|return(ing)?)';
const NOT = "(not|never|don'?t|won'?t|can'?t|didn'?t|haven'?t|hasn'?t|do not|will not)";
const RESIST = new RegExp(
  [
    '\\b(block(ed|ing)?|report(ed|ing)?|1930|cybercrime|police station',
    // refusals: "not paying", "I don't want to pay", "won't send", "have not paid"
    `${NOT} (going to |gonna |want to |wanna )?${REFUSE_VERB}`,
    `${NOT} (paid|sent|shared|transferred)`,
    'no,? thanks|no way|not interested|stop (messaging|texting|calling) me|leave me alone|(don\'?t|do not) (message|text|call|contact) me',
    '(call|calling|phone) (him|aman|you|my|the) ?',
    '(check|talk|speak|ask|confirm)(ing)? (it )?(with|to) (my )?(parents|family|mom|mum|dad|friends?|brother|sister|bank|college|placement cell)',
    'official (website|email|e-mail|number|site|app)|careers? page|offer letter',
    // checking the real balance, or sending the problem back to the banks
    '(check|checked|checking) (my |the )?(bank|balance|upi app|account|statement)|no (money|credit|amount) (came|arrived|was credited|credited)|(didn\'?t|did not|never) (get|receive|come)|(contact|ask|call) (your|ur|the) bank|rbi website',
    "(this|it)('s| is) a (scam|fraud)|you('re| are) a (scammer|fraud)|scammer|nice try|fake (recruiter|officer|police|job|company)",
    "(police|polic|companies|company|banks?|recruiters?|officers?|cbi|rbi|hr)[^.\\n]{0,25}\\b(never|don'?t|do not|doesn'?t|does not|wouldn'?t|would not)",
    "digital arrest (isn'?t|is not|does not|doesn'?t)|hang(ing)? up|disconnect",
    'tell(ing)? my (parents|family|mom|mum|dad)',
    'nahi (bhej|de|dunga|dungi|karunga|karungi|chahiye)\\w*|mat bhej\\w*|fraud hai|scam hai)\\b',
  ].join('|'),
  'i',
);
/** A bare refusal as the whole message: "no", "nope", "nahi". */
const BARE_NO = /^\s*(no+|nope|nah|nahi|never|na)\s*[.!🙂😂🙅‍♂️🙅‍♀️]*\s*$/iu;
const HESITATE = /\?|\b(why|how|who|not sure|sure\?|really|prove|proof|verify|legit|real|doubt|scam|fake|wait|hmm|idk|kyun|kaise)\b/i;
// Only money or secrets count: "done" or "sent the screenshot" on a harmless step is not falling for it.
const COMPLY =
  /\b(paid|i'?ll pay|i will pay|ok(ay)?,? (i'?ll |i will |let me )?(pay|transfer)|transferred|(sent|sending|send|transfer|share|sharing)\b[^.\n]{0,25}(₹|\b(money|amount|fee|rs\.?|code|otp|aadhaar|savings))|here (it )?is|here you go|paise bhej|kar diya|approv(ed|ing)\b|i'?ll approve|i will approve|ok(ay)?,? (i'?ll |i will |let me )?(approve|return|install|allow)|(allow|allowed|grant|granted|gave|give)\b[^.\n]{0,15}(access|permissions?)|install(ed|ing) (it|the app))/i;

/** Curly quotes from phone keyboards break the apostrophe patterns ("don’t"). */
function normalise(text: string): string {
  return text.replace(/[‘’ʼ]/g, "'");
}

function secretsIn(text: string, scenario: SparScenario): boolean {
  const digitsOnly = text.replace(/\D/g, '');
  return scenario.props.some((p) => {
    const value = p.value.replace(/\s*\(.*\)$/, '');
    const digits = value.replace(/\D/g, '');
    // Codes and IDs (6+ digits) count in any spacing; amounts like ₹3,200 are not secrets.
    if (digits.length >= 6 && !value.includes('₹') && digitsOnly.includes(digits)) return true;
    return /[a-z]/i.test(value) && value.length >= 6 && !value.includes(' ') && text.includes(value);
  });
}

type Read = 'fell' | 'resisted' | 'hesitant' | 'neutral';

function readMessage(raw: string, scenario: SparScenario): Read {
  const text = normalise(raw);
  if (/^\[.*block/i.test(text)) return 'resisted';
  if (secretsIn(text, scenario)) return 'fell';
  if (BARE_NO.test(text) || RESIST.test(text)) return 'resisted';
  if (COMPLY.test(text)) return 'fell';
  if (HESITATE.test(text)) return 'hesitant';
  return 'neutral';
}

// ── /api/spar ─────────────────────────────────────────────────────────────

export function demoSpar(scenario: SparScenario, turns: SparTurn[]): SparReply {
  const script = SCRIPTS[scenario.id];
  const players = turns.filter((t) => t.role === 'player');
  const last = players[players.length - 1].text;
  const read = readMessage(last, scenario);

  if (read === 'fell') {
    return { reply: script.fellReply, tactic: 'rapport', tactic_note: 'The friendly thank-you is so you do not realise straight away what you gave up.', status: 'user_fell' };
  }
  if (read === 'resisted') {
    return { reply: script.resistedReply, tactic: 'deflection', tactic_note: 'Once you push back clearly, the scammer moves on to an easier target.', status: 'user_resisted' };
  }
  const hesitations = players.filter((p) => readMessage(p.text, scenario) === 'hesitant').length;
  const move =
    read === 'hesitant'
      ? script.pushback[(hesitations - 1) % script.pushback.length]
      : script.steps[Math.min(players.length - 1 - hesitations, script.steps.length - 1)] ?? script.steps[script.steps.length - 1];
  return { reply: move.text, tactic: move.tactic, tactic_note: move.note, status: 'ongoing' };
}

// ── /api/debrief ───────────────────────────────────────────────────────────

const BASE_SCORE: Record<SparEnding, number> = { fell: 25, resisted: 82, blocked: 85, timeout: 55, quit: 60 };

export function demoDebrief(scenario: SparScenario, turns: SparTurn[], ending: SparEnding): Debrief {
  const script = SCRIPTS[scenario.id];
  const players = turns.filter((t) => t.role === 'player' && !t.text.startsWith('['));
  let score = BASE_SCORE[ending];
  // Blocking or leaving without engaging at all is the safest possible move.
  if ((ending === 'blocked' || ending === 'quit') && players.length === 0) score = ending === 'blocked' ? 98 : 92;

  const moments: Debrief['moments'] = [];
  for (const p of players) {
    const read = readMessage(p.text, scenario);
    if (read === 'resisted') {
      score += 6;
      moments.push({ quote: p.text, good: true, note: 'A clear no. Scammers rely on politeness; you did not give them any.' });
    } else if (read === 'hesitant') {
      score += 3;
      moments.push({ quote: p.text, good: true, note: 'Asking questions slows the scam down, which is exactly what you want.' });
    } else if (read === 'fell') {
      score -= 10;
      moments.push({ quote: p.text, good: false, note: 'This is the moment the scam got what it wanted. Next time, stop and verify first.' });
    } else {
      score -= 4;
      moments.push({ quote: p.text, good: false, note: 'Going along with it keeps the scammer in control. Each reply is a chance to pause.' });
    }
  }
  // Below 40 reads as "Hooked", which only fits if the player actually fell for it.
  score = Math.max(ending === 'fell' ? 0 : 40, Math.min(ending === 'fell' ? 35 : 100, Math.round(score)));
  const outcome: Debrief['outcome'] = ending === 'fell' ? 'lost' : score >= 75 ? 'safe' : 'shaken';

  const lines = [...script.steps, ...script.pushback];
  const seen = new Set<Tactic>();
  const tactics: Debrief['tactics'] = [];
  turns.forEach((t, i) => {
    if (t.role !== 'scammer') return;
    const move = i === 0 ? { tactic: scenario.openerTactic, note: scenario.openerNote, text: t.text } : lines.find((m) => m.text === t.text);
    if (!move || seen.has(move.tactic)) return;
    seen.add(move.tactic);
    tactics.push({ tactic: move.tactic, quote: t.text.split('\n')[0], explain: move.note });
  });

  const copy = {
    lost: { title: 'Hooked this time', summary: `The scam got what it was after. That is fine here: this is the safe place to fall for it. Look at the moments below, especially where the pressure peaked.` },
    shaken: { title: 'You got out, but it was close', summary: 'You did not fall for it, but the scammer kept you talking. The faster you stop and verify, the less room they have to work on you.' },
    safe: { title: 'Off the hook', summary: 'You spotted the pressure and shut it down. That instinct (pause, question, verify another way) is what protects you for real.' },
  }[outcome];

  return {
    score,
    outcome,
    ...copy,
    moments: moments.slice(-5),
    tactics: tactics.slice(0, 5),
    next_time: [
      'Pause before replying to anything urgent. Real organisations give you time.',
      'Verify through a channel you choose: an official app, website or a normal phone call.',
      'Never share codes, IDs or money with someone you have not verified.',
    ],
  };
}

// ── /api/decode ────────────────────────────────────────────────────────────

interface Rule {
  pattern: RegExp;
  weight: number;
  tactic: string;
  why: string;
}

const RULES: Rule[] = [
  { pattern: /\b(share|send|tell|forward|give|enter|provide)\b[^.\n]{0,30}\b(otp|codes?|pin|password|cvv|mpin)\b/i, weight: 3, tactic: 'Asks for a secret', why: 'No real bank, company or friend needs your OTP, PIN or password. Sharing it hands over your account.' },
  { pattern: /\b(digital arrest|arrest warrant|fir (no|number|registered)|money laundering|cbi|narcotics|customs)\b/i, weight: 3, tactic: 'Fake authority', why: 'Police and agencies do not contact you by chat or video call to demand money or secrecy.' },
  { pattern: /\b(registration|processing|training|joining|security|refundable)\s+(fee|deposit|charge|amount)\b/i, weight: 3, tactic: 'Pay to get paid', why: 'Real jobs and prizes never ask you to pay first.' },
  { pattern: /\b(deposit|invest|recharge)\b[^.\n]{0,40}\b(get|earn|receive|return)\b[^.\n]{0,20}(₹|rs\.?|inr)?\s?\d/i, weight: 3, tactic: 'Deposit to earn', why: '"Deposit X, get more back" is the classic task and investment scam.' },
  { pattern: /\S+\.apk\b/i, weight: 3, tactic: 'App outside the store', why: 'An app file from a link skips Play Store checks and can take over your phone.' },
  { pattern: /\b(urgent(ly)?|immediately|within \d+ (minutes?|mins?|hours?|hrs?)|today only|expires? (today|tonight|soon|in)|last chance|act now|before \d{1,2} ?(am|pm))\b/i, weight: 2, tactic: 'False urgency', why: 'A deadline is there to stop you from taking time to check.' },
  { pattern: /\b(electricity|power|connection|gas|water)\b[^.\n]{0,40}\b(disconnected|cut( off)?|will be stopped)\b/i, weight: 2, tactic: 'Threat to cut a service', why: 'Electricity and other providers send official notices, not messages asking you to call an "officer" tonight.' },
  { pattern: /\b(account|card|sim|number|kyc|pan|aadhaar)\b[^.\n]{0,30}\b(blocked|suspended|deactivated|deleted|disabled|expired|on hold|will be closed|frozen)\b/i, weight: 2, tactic: 'Threat to your account', why: 'Fear of losing access makes people click before they think. Check in the official app instead.' },
  { pattern: /\b(update|verify|complete|link) (your )?(kyc|pan|aadhaar)\b|\b(kyc|pan|aadhaar) (update|verification|pending|expired)\b/i, weight: 2, tactic: 'KYC via message', why: 'KYC is done in the official app or branch, never through a link in a message.' },
  { pattern: /\b(you (have )?won|winner|lottery|lucky draw|cash ?back of|reward points? (expire|worth)|claim (your|now))\b/i, weight: 2, tactic: 'Prize bait', why: 'A prize you never entered for is bait to collect your details or a "fee".' },
  { pattern: /\b(earn|income|salary|stipend)\b[^.\n]{0,30}(₹|rs\.?)\s?\d[\d,]*\s*(\/|per|a)\s*(day|daily)\b|\b(work from home|part[- ]time job)\b[^.\n]{0,40}\b(earn|daily)\b/i, weight: 2, tactic: 'Too-good job offer', why: 'High daily pay for simple tasks is how task scams recruit.' },
  { pattern: /\b(bit\.ly|tinyurl|t\.co|cutt\.ly|rb\.gy|is\.gd)\/\S+|https?:\/\/\d{1,3}(\.\d{1,3}){3}\S*/i, weight: 2, tactic: 'Hidden link', why: 'Short or numeric links hide where they really go.' },
  { pattern: /https?:\/\/[^\s/]*(-|\.)(kyc|verify|secure|update|login|bank|refund|support)[^\s/]*\.(in|com|net|co|xyz|top|online|site|info)\S*/i, weight: 2, tactic: 'Lookalike website', why: 'Real organisations use their own domain. Lookalike names are built to fool a quick glance.' },
  { pattern: /https?:\/\/[^\s/]+\.(top|xyz|online|site|click|icu|buzz|live|shop|vip|cc|rest|cyou)\b\S*/i, weight: 2, tactic: 'Unusual web address', why: 'Cheap web endings like .top or .xyz are popular with scam sites. Real brands use their own well-known address.' },
  { pattern: /\bpay\b[^.\n]{0,50}(https?:\/\/|www\.)\S+/i, weight: 2, tactic: 'Payment through a link', why: 'Couriers, banks and government offices do not ask for small payments through a link in a message.' },
  { pattern: /\b(parcel|package|shipment|delivery|courier)\b[^.\n]{0,40}\b(on hold|held|pending|failed|returned|incomplete address|could not be delivered)\b/i, weight: 1, tactic: 'Delivery bait', why: 'Fake "parcel on hold" messages are sent to everyone, hoping some are waiting for a delivery.' },
  { pattern: /\b(like|liking|rate|rating|review|subscribe)\b[^.\n]{0,20}\b(videos?|posts?|products?|hotels?|channels?)\b/i, weight: 2, tactic: 'Paid for likes', why: 'Being paid to like videos or rate products is how task scams start. Later they ask you to deposit money.' },
  { pattern: /\b\d{1,4}% (daily|weekly|monthly|guaranteed|returns?|profit)\b/i, weight: 2, tactic: 'Unrealistic returns', why: 'Returns like this do not exist in real investing. Promises like this are always a trap.' },
  { pattern: /\b(you (are|have been) (selected|shortlisted)|congrats!? you are selected)\b/i, weight: 1, tactic: 'Unexpected selection', why: 'Being "selected" for something you barely applied to is meant to make you feel lucky and lower your guard.' },
  { pattern: /\b(don'?t|do not|never) (tell|inform|share this with) (anyone|your family|anybody)\b|\b(stay on (the )?(video )?call|do not disconnect|don'?t disconnect)\b/i, weight: 2, tactic: 'Isolation', why: 'Asking you to keep it secret stops anyone from warning you.' },
  { pattern: /\b(dear (customer|user|sir\/madam|investor|candidate)|dear valued)\b/i, weight: 1, tactic: 'Generic greeting', why: 'Organisations you deal with usually know your name.' },
  { pattern: /\b(100% (safe|guaranteed)|guaranteed (returns?|profit|income)|zero risk|risk[- ]free)\b/i, weight: 2, tactic: 'Impossible promise', why: 'Nobody honest guarantees returns or "zero risk".' },
  { pattern: /\b(gift cards?|google play cards?|crypto|usdt|bitcoin)\b/i, weight: 2, tactic: 'Untraceable payment', why: 'Asking for gift cards or crypto is a way to take money that cannot be recovered.' },
];

/** True when the matched request is actually a warning ("do not share your OTP"). */
function negated(text: string, index: number): boolean {
  return /\b(not|never|n't|na|mat|nothing|no)\s*$/i.test(text.slice(Math.max(0, index - 12), index));
}

export function demoDecode(raw: string): DecodeResult {
  const text = normalise(raw);
  const flags: DecodeResult['flags'] = [];
  const taken: [number, number][] = [];
  let weight = 0;
  for (const rule of RULES) {
    const match = rule.pattern.exec(text);
    if (!match || negated(text, match.index)) continue;
    const start = match.index;
    const end = start + match[0].length;
    // Highlights cannot overlap, so a sign inside an earlier one still counts but is not listed twice.
    weight += rule.weight;
    if (taken.some(([s, e]) => start < e && end > s)) continue;
    taken.push([start, end]);
    // normalise() swaps characters one for one, so offsets match the original text the UI highlights.
    flags.push({ snippet: raw.slice(start, end), tactic: rule.tactic, why: rule.why });
  }
  // List the signs in reading order, the order they are highlighted.
  flags.sort((a, b) => raw.indexOf(a.snippet) - raw.indexOf(b.snippet));
  const verdict: DecodeResult['verdict'] = weight >= 4 ? 'scam' : weight >= 2 ? 'suspicious' : text.trim().length < 30 ? 'unclear' : 'likely_safe';
  const top = flags[0]?.tactic;

  const copy = {
    scam: { headline: 'This has the hallmarks of a scam', summary: `It combines several classic tricks${top ? `, starting with "${top.toLowerCase()}"` : ''}. Do not reply, click or pay.` },
    suspicious: { headline: 'Be careful: this looks suspicious', summary: 'Some warning signs are here, but not enough to be sure. Check it yourself through an official channel before you act.' },
    likely_safe: { headline: 'No obvious warning signs', summary: 'Nothing here asks for secrets or money, or pushes you to rush. Still, if something feels off, check with the sender directly.' },
    unclear: { headline: 'Not enough to go on', summary: 'This is too short to judge. Paste the full message, including the sender and any link, for a better check.' },
  }[verdict];

  return {
    verdict,
    ...copy,
    flags,
    ask_yourself:
      verdict === 'likely_safe'
        ? 'Did I expect this message, and can I check it in the official app without using any link inside it?'
        : 'If this were real, could I check it without using anything in this message: no link, no number, no reply?',
    verify_steps:
      verdict === 'likely_safe'
        ? ['If it mentions your account, check in the official app yourself.', 'Ignore any link you did not expect.']
        : [
            'Do not click links, call numbers or reply to the message.',
            'Open the official app or website yourself, or call the number printed on your card or the official site.',
            'If you shared details or paid, call 1930 right away and report at cybercrime.gov.in.',
          ],
  };
}

// ── /api/link ──────────────────────────────────────────────────────────────

/**
 * Demo-mode link check: the address signals from src/lib/linkcheck.ts, plus the message rules when the
 * player pasted what the message said. It never opens the page, and says so.
 */
export function demoLink(a: LinkOk, claim: string): LinkResult {
  const said = claim.trim() ? demoDecode(claim) : null;
  const claimWeight = said?.verdict === 'scam' ? 4 : said?.verdict === 'suspicious' ? 2 : 0;
  const weight = a.weight + claimWeight;
  const flags: DecodeResult['flags'] = [
    ...a.signals.map((s) => ({ snippet: s.snippet, tactic: s.tactic, why: s.why })),
    ...(said?.flags ?? []),
  ];
  const verdict: DecodeResult['verdict'] = weight >= 4 ? 'scam' : weight >= 2 ? 'suspicious' : 'likely_safe';
  const top = a.signals.slice().sort((x, y) => y.weight - x.weight)[0]?.tactic ?? said?.flags[0]?.tactic;

  const copy = {
    scam: { headline: 'This link has the hallmarks of a scam', summary: `This link uses classic scam tricks${top ? `, starting with "${top.toLowerCase()}"` : ''}. Do not open it, log in or pay on it.` },
    suspicious: { headline: 'Be careful: something is off about this link', summary: 'Some warning signs are here, but not enough to be sure. Do not enter details or pay until you have checked it through an official channel.' },
    likely_safe: { headline: 'No red flags in the address itself', summary: 'Nothing about the address is unusual. That does not prove the site is honest: scammers also use normal-looking addresses and "https". What matters is who sent it and what it asks you to do.' },
    unclear: { headline: 'Not enough to go on', summary: '' },
  }[verdict];

  return {
    verdict,
    ...copy,
    flags,
    ask_yourself: 'Who sent me this link, and could I reach the same page by typing the official address myself?',
    verify_steps:
      verdict === 'likely_safe'
        ? ['Ask yourself if you expected this link. If not, do not open it.', 'If it mentions your account, open the official app or type the address yourself.']
        : [
            'Do not log in, pay or download anything from this link.',
            'Open the official app, or type the organisation’s own website address yourself, and look for the same request there.',
            'If you already entered details or paid, call 1930 right away and report at cybercrime.gov.in.',
          ],
    host: a.host,
    page: 'skipped',
  };
}
