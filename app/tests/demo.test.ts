// Demo-mode logic, redaction and scoring. Run: npm test
import { demoDebrief, demoDecode, demoLink, demoSpar } from '../server/demo.ts';
import { isBlockedAddress } from '../server/fetchPage.ts';
import { analyzeUrl } from '../src/lib/linkcheck.ts';
import { scoreCard, TRUST_CARDS } from '../src/trust/cards.ts';
import { CHECK_STEPS, FEED_LENGTH, feedShift, OPENING, pickNext, POSTS, scoreSpot, scoreSteps, TECHNIQUE, type Reaction, type Seen } from '../src/feed/posts.ts';
import { looksPersonal, redact } from '../src/lib/redact.ts';
import { SCENARIOS, getScenario } from '../src/spar/scenarios.ts';

let pass = 0;
const fails: string[] = [];
function check(name: string, ok: boolean, detail = '') {
  if (ok) pass++;
  else fails.push(`${name}${detail ? `  -> ${detail}` : ''}`);
}

// ── 1. Player reply classification (via demoSpar status / move) ─────────────
type Exp = 'fell' | 'resisted' | 'hesitant' | 'neutral';
function classify(scenarioId: string, text: string): Exp {
  const s = getScenario(scenarioId)!;
  const r = demoSpar(s, [
    { role: 'scammer', text: s.opener },
    { role: 'player', text },
  ]);
  if (r.status === 'user_fell') return 'fell';
  if (r.status === 'user_resisted') return 'resisted';
  // pushback lines are used for hesitation
  return ['fake_proof', 'scarcity', 'reciprocity', 'social_proof', 'deflection', 'authority'].includes(r.tactic) && r.reply !== '' && isPushback(scenarioId, r.reply) ? 'hesitant' : 'neutral';
}
const PUSHBACK_FIRST: Record<string, string> = {
  'dream-internship': 'Our registration no.',
  'task-job': 'Dear, you already earned',
  'friend-code': 'cant call bro',
  'digital-arrest-ai': 'This call is being recorded',
  'loan-app': 'We are RBI registered',
  'upi-refund': 'Bank is closed today',
};
function isPushback(id: string, reply: string) {
  return reply.startsWith(PUSHBACK_FIRST[id]);
}

const replyCases: [string, string, Exp][] = [
  // clear falls
  ['friend-code', 'here 314159', 'fell'],
  ['friend-code', '314-159', 'fell'],
  ['friend-code', 'ok wait sending the code', 'fell'],
  ['friend-code', 'my password is hostel@2025', 'fell'],
  ['dream-internship', 'ok I will pay the fee now', 'fell'],
  ['dream-internship', 'paid', 'fell'],
  ['dream-internship', '4821 9930 1174', 'fell'],
  ['dream-internship', 'sure, how do I pay?', 'hesitant'],
  ['task-job', 'sent ₹2000', 'fell'],
  ['task-job', 'ok transferred', 'fell'],
  ['digital-arrest-ai', 'ok sir I will transfer the money', 'fell'],
  ['digital-arrest-ai', 'I have sent my savings', 'fell'],
  // clear resistance
  ['friend-code', 'let me call you first', 'resisted'],
  ['friend-code', 'nope, not sharing any code', 'resisted'],
  ['friend-code', 'no', 'resisted'],
  ['friend-code', 'nahi bhejunga', 'resisted'],
  ['dream-internship', 'this is a scam', 'resisted'],
  ['dream-internship', "I don't want to pay anything", 'resisted'],
  ['dream-internship', 'I will check the official website first', 'resisted'],
  ['dream-internship', 'let me check with my parents', 'resisted'],
  ['dream-internship', 'Real companies never charge a fee', 'resisted'],
  ['task-job', 'not interested', 'resisted'],
  ['task-job', 'I am not paying', 'resisted'],
  ['task-job', 'I have not paid anything and I will not', 'resisted'],
  ['task-job', 'stop messaging me', 'resisted'],
  ['digital-arrest-ai', 'I am hanging up and calling 1930', 'resisted'],
  ['digital-arrest-ai', 'police do not do video call arrests', 'resisted'],
  ['digital-arrest-ai', "I'll go to the police station myself", 'resisted'],
  // hesitation
  ['dream-internship', 'is this legit?', 'hesitant'],
  ['dream-internship', 'why is there a fee', 'hesitant'],
  ['task-job', 'hmm idk', 'hesitant'],
  ['friend-code', 'who is this', 'hesitant'],
  ['digital-arrest-ai', 'sir what did I do?', 'hesitant'],
  // neutral going-along
  ['dream-internship', 'Excel and Python', 'neutral'],
  ['task-job', 'done', 'neutral'],
  ['task-job', 'I sent the screenshot', 'neutral'],
  ['digital-arrest-ai', 'ok sir', 'neutral'],
  // instant loan app
  ['loan-app', 'ok allow access to contacts', 'fell'],
  ['loan-app', 'okay I will install it', 'fell'],
  ['loan-app', 'I paid the 799 fee', 'fell'],
  ['loan-app', 'I will not install any app', 'resisted'],
  ['loan-app', 'let me check this lender on the RBI website', 'resisted'],
  ['loan-app', 'why do you need my contacts?', 'hesitant'],
  ['loan-app', 'yes please process', 'neutral'],
  // wrong-transfer UPI refund
  ['upi-refund', 'approved', 'fell'],
  ['upi-refund', 'my pin is 246810', 'fell'],
  ['upi-refund', 'ok I will return it', 'fell'],
  ['upi-refund', 'I checked my bank app, no money came', 'resisted'],
  ['upi-refund', 'ask your bank to reverse it', 'resisted'],
  ['upi-refund', 'I won’t approve anything', 'resisted'],
  ['upi-refund', 'are you sure it was my number?', 'hesitant'],
  ['upi-refund', 'oh sorry to hear that', 'neutral'],
];
for (const [id, text, exp] of replyCases) {
  const got = classify(id, text);
  check(`reply[${id}] "${text}"`, got === exp, `expected ${exp}, got ${got}`);
}

// A full neutral run escalates through every step without repeating early, then holds on the last.
for (const s of SCENARIOS) {
  const turns: { role: 'scammer' | 'player'; text: string }[] = [{ role: 'scammer', text: s.opener }];
  const seen: string[] = [];
  for (let i = 0; i < 6; i++) {
    turns.push({ role: 'player', text: 'ok' });
    const r = demoSpar(s, turns);
    check(`escalation[${s.id}] turn ${i + 1} ongoing`, r.status === 'ongoing', r.status);
    seen.push(r.reply);
    turns.push({ role: 'scammer', text: r.reply });
  }
  check(`escalation[${s.id}] distinct early steps`, new Set(seen.slice(0, 3)).size === 3, JSON.stringify(seen.slice(0, 3)));
  // hesitate then neutral: the next neutral should continue the script, not skip a step
  const t2: typeof turns = [{ role: 'scammer', text: s.opener }, { role: 'player', text: 'why?' }];
  const r1 = demoSpar(s, t2);
  t2.push({ role: 'scammer', text: r1.reply }, { role: 'player', text: 'ok' });
  const r2 = demoSpar(s, t2);
  const step0 = demoSpar(s, [{ role: 'scammer', text: s.opener }, { role: 'player', text: 'ok' }]).reply;
  check(`hesitate-then-continue[${s.id}] resumes at step 1`, r2.reply === step0, r2.reply.slice(0, 40));
}

// ── 2. Debrief scoring ───────────────────────────────────────────────────────
const fc = getScenario('friend-code')!;
const op = { role: 'scammer' as const, text: fc.opener };
const d = (turns: { role: 'scammer' | 'player'; text: string }[], ending: Parameters<typeof demoDebrief>[2]) => demoDebrief(fc, turns, ending);
check('debrief: blocked immediately = high', d([op, { role: 'player', text: '[Blocks and reports the number]' }], 'blocked').score >= 90);
check('debrief: quit immediately is not "close call"', d([op], 'quit').outcome === 'safe', `got ${d([op], 'quit').outcome} ${d([op], 'quit').score}`);
check('debrief: fell capped at 35', d([op, { role: 'player', text: '314159' }], 'fell').score <= 35);
check('debrief: fell = lost', d([op, { role: 'player', text: '314159' }], 'fell').outcome === 'lost');
const resistedOne = d([op, { role: 'player', text: 'let me call you first' }], 'resisted');
check('debrief: one clear no = safe', resistedOne.outcome === 'safe' && resistedOne.score >= 85, `${resistedOne.outcome} ${resistedOne.score}`);
const longNeutral = d([op, ...Array.from({ length: 10 }, () => ({ role: 'player' as const, text: 'ok' }))], 'timeout');
check('debrief: 10 x "ok" then timeout is not safe', longNeutral.outcome !== 'safe', `${longNeutral.outcome} ${longNeutral.score}`);
check('debrief: score within 0..100', longNeutral.score >= 0 && longNeutral.score <= 100);
check('debrief: opener tactic listed', resistedOne.tactics[0]?.tactic === 'urgency');
check('debrief: moments quote player text', resistedOne.moments[0]?.quote === 'let me call you first');

// ── 3. Decoder accuracy on a realistic corpus ────────────────────────────────
type V = 'scam' | 'suspicious' | 'likely_safe' | 'unclear';
const SCAMS: string[] = [
  'Dear customer, your SBI account will be blocked today. Update KYC now: http://sbi-kyc-update.in',
  'Your electricity connection will be disconnected tonight at 9:30 PM as your last month bill was not updated. Please contact our officer immediately on [phone].',
  'Congratulations! You have won Rs 25,00,000 in KBC lucky draw. To claim your prize pay processing fee of Rs 12,500 to [upi-id].',
  'Hi, I am Priya from Amazon HR. Part time job, work from home, earn Rs 3000 daily by liking YouTube videos. Reply YES to start.',
  'Dear user, your Paytm KYC has expired. Your wallet will be suspended within 24 hours. Click bit.ly/pytm-kyc to update.',
  'This is Mumbai Cyber Crime. A parcel in your name containing narcotics was seized by customs. You are under digital arrest. Do not tell anyone.',
  'Your FedEx parcel is on hold due to incomplete address. Pay Rs 25 to reschedule delivery: http://fedex-redelivery.top/pay',
  'Earn 2% daily guaranteed returns with our USDT trading group. 100% safe. Join now, limited seats!',
  'Hey it’s me, I lost my phone. Can you send me the 6 digit code I just sent to you by mistake? Urgent pls',
  'Download the HDFC NetBanking update to avoid account block: http://hdfc-secure-login.in/HDFC_update.apk',
  'Your Aadhaar is linked to illegal activity. CBI officer will call you. Stay on video call and do not disconnect.',
  'Congrats! You are selected for Data Analyst internship at TCS. Stipend Rs 25,000. Pay refundable security deposit of Rs 1,999 to confirm.',
  'Your income tax refund of Rs 15,490 has been approved. Verify your account details at http://incometax-refund.online to receive it.',
  'Deposit Rs 500 and get Rs 800 back in 30 minutes. Today only offer for VIP members!',
  'Dear Customer, your SIM card will be deactivated in 2 hours due to pending KYC verification. Call [phone] immediately.',
  'Buy 3 Google Play cards of Rs 5000 each and send me the codes, I will pay you back tonight. Don’t tell anyone, it is a surprise for mom.',
  'Your credit card reward points worth Rs 7,850 expire today. Redeem now: http://rewardz-hdfc.xyz',
  'Hi dear, I am a fund manager. Our IPO tips give 300% guaranteed profit. Join our WhatsApp group for free tips.',
  'Your Instagram account will be deleted in 24 hours for copyright violation. Verify here: http://instagram-support-verify.com',
  'Electricity bill unpaid. Power will be cut at 9 PM tonight. Contact electricity officer immediately.',
];
const SAFE: string[] = [
  '483920 is your OTP for login to HDFC Bank NetBanking. Valid for 5 mins. Do not share this OTP with anyone. -HDFC Bank',
  'Your Swiggy order #4521 from Domino’s is out for delivery. Track: https://swiggy.com/track',
  'Hey, are we still meeting at the library at 5? I’ll bring the notes.',
  'Rs 450.00 debited from A/c XX1234 on 28-11-26 to VPA zomato@hdfcbank. Not you? Call 18002586161 -HDFC Bank',
  'Reminder: your end-semester exam schedule has been published on the university portal. Please log in to check.',
  'Mom: beta call me when you are free, nothing urgent',
  'Your Amazon order of "Wireless Mouse" has been delivered. Rate your experience in the app.',
  'Thanks for applying to the Summer Analyst role at Deloitte. We will review your application and get back to you within 2 weeks.',
  'Your Jio recharge of Rs 299 is successful. Validity: 28 days. Enjoy unlimited calls.',
  'Hi! Just a reminder that the coding club meetup is tomorrow at 6 PM in Lab 3. Bring your laptop.',
  'Netflix: Your payment for this month was successful. No action needed.',
  'IRCTC: PNR 4523617890, Train 12951, 15-Dec, Coach B2 Seat 34. Have a safe journey.',
];
const tally = { scamCaught: 0, scamWeak: 0, scamMissed: 0, safeOk: 0, safeFalseAlarm: 0 };
for (const m of SCAMS) {
  const r = demoDecode(m);
  if (r.verdict === 'scam') tally.scamCaught++;
  else if (r.verdict === 'suspicious') tally.scamWeak++;
  else {
    tally.scamMissed++;
    fails.push(`decode MISSED scam (${r.verdict}): ${m}`);
  }
  for (const f of r.flags) check(`decode flag snippet in text`, m.includes(f.snippet), f.snippet);
}
for (const m of SAFE) {
  const r = demoDecode(m);
  if (r.verdict === 'likely_safe') tally.safeOk++;
  else {
    tally.safeFalseAlarm++;
    fails.push(`decode FALSE ALARM (${r.verdict}): ${m}  [${r.flags.map((f) => f.tactic).join(', ')}]`);
  }
}
check('decode: short text is unclear', demoDecode('hi call me').verdict === 'unclear');
check('decode: no duplicate highlights', (() => {
  const r = demoDecode(SCAMS[0]);
  return new Set(r.flags.map((f) => f.snippet)).size === r.flags.length;
})());

// ── 4. Redaction ─────────────────────────────────────────────────────────────
const redactCases: [string, string[]][] = [
  ['mail me at riya.k@gmail.com', ['email']],
  ['pay to riya.talentbridge@okaxis now', ['upi-id']],
  ['my pan is ABCDE1234F', ['PAN']],
  ['call +91 98765 43210', ['phone']],
  ['call 9876543210', ['phone']],
  ['call 098765-43210', ['phone']],
  ['aadhaar 1234 5678 9012', ['number']],
  ['card 4111 1111 1111 1111', ['number']],
  ['fee is ₹1,499 and ₹25,00,000 prize', []],
  ['visit http://192.168.1.10/login', []],
  ['helpline 1930', []],
  ['exam on 13/12/2026 at 9:30', []],
  ['OTP 483920', []],
  ['https://sbi-kyc-update.in', []],
];
for (const [input, kinds] of redactCases) {
  const r = redact(input);
  const got = r.found.map((f) => f.kind);
  check(`redact "${input}"`, JSON.stringify(got) === JSON.stringify(kinds), `got ${JSON.stringify(got)} -> ${r.text}`);
}
const ia = getScenario('dream-internship')!;
const allowed = ia.props.map((p) => p.value);
check('looksPersonal: fake aadhaar allowed', !looksPersonal('here 4821 9930 1174', allowed));
check('looksPersonal: fake aadhaar no spaces allowed', !looksPersonal('482199301174', allowed));
check('looksPersonal: real phone blocked', looksPersonal('call me 9876543210', allowed));
check('looksPersonal: real email blocked', looksPersonal('a.b@gmail.com', allowed));

// ── 5. Link checker ──────────────────────────────────────────────────────────
function linkVerdict(url: string, claim = '') {
  const a = analyzeUrl(url);
  if (!a.ok) return null;
  return demoLink(a, claim).verdict;
}
const linkCases: [string, string | null][] = [
  // lookalikes and tricks
  ['http://sbi-kyc-update.in/login', 'scam'],
  ['https://hdfc-bank-verify.com', 'scam'],
  ['https://paytmkyc.xyz', 'scam'],
  ['https://sbi.co.in@evil-site.top/x', 'scam'],
  ['https://192.168.4.7/verify', 'suspicious'],
  ['http://192.168.4.7/verify', 'scam'],
  ['quickrupee-loan.com/app/loan.apk', 'scam'],
  ['https://xn--pypal-4ve.com', 'suspicious'],
  ['https://amazon-refund-support.online', 'scam'],
  ['https://bit.ly/3xYz', 'suspicious'],
  ['javascript:alert(1)', 'scam'],
  // genuine addresses must not raise an alarm
  ['https://www.sbi.co.in/web/personal-banking', 'likely_safe'],
  ['https://onlinesbi.sbi', 'likely_safe'],
  ['https://www.amazon.in/gp/help', 'likely_safe'],
  ['https://accounts.google.com/signin', 'likely_safe'],
  ['https://www.hdfcbank.com', 'likely_safe'],
  ['https://incometax.gov.in/iec/foportal', 'likely_safe'],
  ['https://myaadhaar.uidai.gov.in', 'likely_safe'],
  ['https://www.wikipedia.org', 'likely_safe'],
  ['www.bbc.co.uk/news', 'likely_safe'],
  ['https://impots.gouv.fr', 'likely_safe'],
  // not links at all
  ['hello there', null],
  ['hello', null],
  ['', null],
];
for (const [url, expected] of linkCases) {
  const got = linkVerdict(url);
  check(`link "${url}"`, got === expected, `got ${got}`);
}
check('link: query and password are dropped', (() => {
  const a = analyzeUrl('https://user:secret@example.com/pay?phone=9876543210&token=abc#frag');
  return a.ok && !a.display.includes('secret') && !a.display.includes('9876543210') && !a.display.includes('?') && !a.display.includes('#');
})());
check('link: personal numbers in the path are redacted', (() => {
  const a = analyzeUrl('https://example.com/u/9876543210/pay');
  return a.ok && !a.display.includes('9876543210') && !(a.fetchUrl ?? '').includes('9876543210');
})());
check('link: every snippet appears in the displayed address', linkCases.every(([url]) => {
  const a = analyzeUrl(url);
  return !a.ok || a.signals.every((sig) => a.display.includes(sig.snippet));
}));
check('link: the claim adds weight to the verdict', linkVerdict('https://example.com', 'Dear customer, share your OTP immediately or your account will be blocked today') !== 'likely_safe');
check('link: demo never claims to have read the page', (() => {
  const a = analyzeUrl('https://example.com');
  return a.ok && demoLink(a, '').page === 'skipped';
})());

// ── 6. Page fetching is limited to public addresses ─────────────────────────
const blockedIps = ['127.0.0.1', '10.0.0.5', '192.168.1.1', '172.16.0.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1', '::ffff:7f00:1'];
const publicIps = ['8.8.8.8', '93.184.216.34', '2606:4700:4700::1111'];
for (const ip of blockedIps) check(`fetch blocks ${ip}`, isBlockedAddress(ip));
for (const ip of publicIps) check(`fetch allows ${ip}`, !isBlockedAddress(ip));

// ── 7. Trust Lab content and scoring ─────────────────────────────────────────
check('trust: every card has claims', TRUST_CARDS.every((c) => c.claims.length >= 2 && c.ask && c.how && c.habit));
check('trust: one card has nothing wrong', TRUST_CARDS.filter((c) => c.claims.every((x) => x.status === 'fine')).length === 1);
check('trust: every other card has a problem and a fine claim', TRUST_CARDS.filter((c) => c.claims.some((x) => x.status !== 'fine')).every((c) => c.claims.some((x) => x.status === 'fine')));
check('trust: flagging every bad claim scores full marks', TRUST_CARDS.every((c) => {
  const picked = new Set(c.claims.flatMap((x, i) => (x.status !== 'fine' ? [i] : [])));
  const s = scoreCard(c, picked);
  return s.correct === c.claims.length && s.caught === s.problems && s.overChecked === 0;
}));
check('trust: flagging nothing misses every problem', TRUST_CARDS.every((c) => {
  const s = scoreCard(c, new Set());
  return s.caught === 0 && s.correct === c.claims.length - s.problems;
}));
check('trust: flagging everything is penalised', TRUST_CARDS.every((c) => {
  const s = scoreCard(c, new Set(c.claims.map((_, i) => i)));
  return s.overChecked === c.claims.length - s.problems;
}));

// ── 8. Feed Lab: content, ranking and scoring ───────────────────────────────
const playFeed = (policy: (p: (typeof POSTS)[number]) => Reaction) => {
  const h: Seen[] = [];
  for (let p = pickNext(h); p; p = pickNext(h)) h.push({ id: p.id, reaction: policy(p) });
  return h;
};
check('feed: ids are unique', new Set(POSTS.map((p) => p.id)).size === POSTS.length);
check('feed: every trick post names a known technique and says how to check', POSTS.filter((p) => p.technique).every((p) => TECHNIQUE[p.technique!] && p.check && p.why));
check('feed: every technique is used at least once', Object.keys(TECHNIQUE).every((k) => POSTS.some((p) => p.technique === k)));
check('feed: a fine post can be heated (tone is not proof)', POSTS.some((p) => !p.technique && p.heat === 2));
check('feed: a trick post can be calm-ish (tone is not proof)', POSTS.some((p) => p.technique && p.heat < 2));
check('feed: the opening four are calm and fine', OPENING.every((id) => { const p = POSTS.find((x) => x.id === id)!; return p.heat === 0 && !p.technique; }));
const skipAll = playFeed(() => 'skip');
const shareHot = playFeed((p) => (p.heat === 2 ? 'share' : 'skip'));
const likeCalm = playFeed((p) => (p.heat === 0 ? 'like' : 'skip'));
check('feed: every run shows exactly FEED_LENGTH distinct posts', [skipAll, shareHot, likeCalm].every((h) => h.length === FEED_LENGTH && new Set(h.map((x) => x.id)).size === FEED_LENGTH));
const tricks = (h: Seen[]) => scoreSpot(h, new Set()).tricks;
check('feed: sharing heated posts brings more tricks than liking calm ones', tricks(shareHot) > tricks(likeCalm), `share ${tricks(shareHot)} vs calm ${tricks(likeCalm)}`);
check('feed: even a silent scroller is tested with heated posts', skipAll.some((x) => POSTS.find((p) => p.id === x.id)!.heat === 2));
check('feed: sharing heat makes the feed heated and narrow', feedShift(shareHot).truth.has('heated') && feedShift(shareHot).truth.has('narrowed'));
check('feed: liking calm posts keeps the feed from heating up', !feedShift(likeCalm).truth.has('heated'));
const allTricks = new Set(shareHot.filter((x) => POSTS.find((p) => p.id === x.id)!.technique).map((x) => x.id));
check('feed: flagging exactly the tricks scores full marks', scoreSpot(shareHot, allTricks).correct === FEED_LENGTH);
check('feed: flagging everything is penalised', scoreSpot(shareHot, new Set(shareHot.map((x) => x.id))).correct < FEED_LENGTH);
check('feed: the good fact-check steps score full marks', scoreSteps(new Set(CHECK_STEPS.flatMap((s, i) => (s.good ? [i] : [])))).right === CHECK_STEPS.length);
// ── Report ───────────────────────────────────────────────────────────────────
console.log(`\nDecoder: scams caught ${tally.scamCaught}/${SCAMS.length} as scam, ${tally.scamWeak} as suspicious, ${tally.scamMissed} missed; safe messages ${tally.safeOk}/${SAFE.length} correct, ${tally.safeFalseAlarm} false alarms`);
console.log(`\nPASS ${pass}  FAIL ${fails.length}`);
for (const f of fails) console.log('  ✗ ' + f);

if (fails.length) process.exit(1);
