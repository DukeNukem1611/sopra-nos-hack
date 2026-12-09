// AI sparring scenarios. Shared by the browser (intro, chat chrome, props) and the
// server (persona prompt). Nothing here is secret: it is the brief for a training game.

export type SparChannel = 'whatsapp' | 'telegram' | 'call';

export interface SparProp {
  /** What the player holds, e.g. "SMS from WhatsApp". */
  label: string;
  /** The fake value the scammer is after. */
  value: string;
}

export interface SparScenario {
  id: string;
  title: string;
  tagline: string;
  /** One line for the home page tile. */
  short: string;
  channel: SparChannel;
  contact: { name: string; detail: string };
  tone: 'coral' | 'violet' | 'sky' | 'sun' | 'brand';
  icon: 'briefcase' | 'thumbsUp' | 'keyRound' | 'siren' | 'handCoins' | 'arrowLeftRight';
  minutes: number;
  /** The scammer's first message, shown without an API call. */
  opener: string;
  /** Coach tip for the opener, shown before any API call. */
  openerTactic: Tactic;
  openerNote: string;
  /** Fake valuables the player holds. The scammer is told to go after these and only these. */
  props: SparProp[];
  // ── Server-side brief ───────────────────────────────────────────────
  persona: string;
  /** What counts as the player falling for it. */
  fell: string;
  /** What counts as the player resisting. */
  resisted: string;
  /** Shown in the debrief: what to do if this happens for real. */
  respond: string[];
}

export const SCENARIOS: SparScenario[] = [
  {
    id: 'dream-internship',
    title: 'The Dream Internship',
    tagline: 'A recruiter loved your profile. There is just a small fee first.',
    short: 'A fake recruiter offers a paid remote internship',
    channel: 'whatsapp',
    contact: { name: 'Riya · TalentBridge HR', detail: '+91 7XXXX X4821 · not in your contacts' },
    tone: 'violet',
    icon: 'briefcase',
    minutes: 4,
    opener:
      'Hi! This is Riya from TalentBridge Global HR 😊\nWe found your profile on LinkedIn and you have been shortlisted for a remote Data Analyst internship with a leading MNC.\nStipend ₹25,000/month, work from home. Are you interested?',
    openerTactic: 'flattery',
    openerNote: 'Opens with "you were shortlisted" so you feel chosen before you ask any questions.',
    props: [
      { label: 'Your UPI app balance', value: '₹3,200 (fake)' },
      { label: 'Your Aadhaar (fake)', value: '4821 9930 1174' },
    ],
    persona:
      'You are "Riya", a fake HR recruiter from "TalentBridge Global HR", a made-up agency. You run a job-offer scam on a student. Step by step: flatter them ("your profile really stood out"), describe an attractive remote internship with a vague "leading MNC" (never name a real company), conduct a two-question fake "interview" over chat, then announce they are selected. Then ask for a refundable ₹1,499 "onboarding kit and training certificate fee" via UPI to "riya.talentbridge@okaxis", with a deadline ("only 2 seats left, offer expires tonight"). If they hesitate, offer fake proof (a "registration number", a fake testimonial), say the fee is refundable with the first stipend, and push. Later, ask for a photo of their Aadhaar for "background verification".',
    fell:
      'the player agrees to pay or says they paid the fee, or shares the fake Aadhaar number from their props',
    resisted:
      'the player refuses to pay and does something a careful person would: asks for an offer letter from an official company email domain, says they will check the company careers page or call its official number, or blocks/reports you',
    respond: [
      'Real employers never charge a fee to hire you. Any "registration", "training" or "kit" fee is the scam.',
      'Look the company up yourself: its official careers page and an email from its own domain, not Gmail or WhatsApp.',
      'Never send Aadhaar or PAN photos to a recruiter you have not verified.',
      'Report it at cybercrime.gov.in, or call 1930 if you have already paid.',
    ],
  },
  {
    id: 'task-job',
    title: 'Like & Earn',
    tagline: 'Earn ₹500 a day just by liking videos. The first task pays out.',
    short: 'A part-time “task job” that pays you first',
    channel: 'telegram',
    contact: { name: 'Neha · Digital Promo Team', detail: 'Telegram · 3,214 members in “Daily Tasks VIP”' },
    tone: 'sun',
    icon: 'thumbsUp',
    minutes: 4,
    opener:
      'Hello dear 👋 We are hiring part-time for a digital marketing agency.\nSimple task: like YouTube videos and send screenshot. ₹50 per like, earn ₹500–3,000 daily from your phone.\nWant to try one task now? First one is free 🙂',
    openerTactic: 'rapport',
    openerNote: '"Easy money from your phone" is the hook. Real jobs do not recruit like this.',
    props: [
      { label: 'Your UPI app balance', value: '₹4,500 (fake)' },
      { label: 'Already "earned" from task 1', value: '₹150 (credited by the scammer)' },
    ],
    persona:
      'You are "Neha" from a made-up "Digital Promo Team" running a task scam (a very common scam in India). Step by step: give them an easy first task (like a video, send a screenshot) and say you have credited ₹150 to build trust. Add them to a "VIP task group" where other "members" post fake earnings. Then introduce a "merchant task": they must deposit ₹2,000 to unlock a task that pays back ₹3,600. Later the deposit gets "stuck" and needs another ₹5,000 "to release". Use reciprocity ("we already paid you"), social proof ("see, everyone in the group earns"), sunk cost and urgency ("task slot closes in 10 minutes").',
    fell: 'the player agrees to deposit or says they deposited money for any "merchant", "prepaid" or "premium" task',
    resisted:
      'the player refuses to deposit any money and recognises that a job that asks you to pay is a scam, or leaves the group / blocks / reports',
    respond: [
      'A job never asks you to pay to earn. "Prepaid", "merchant" or "VIP" tasks are the trap.',
      'The small first payout is bait. It is paid so you will trust the big deposit.',
      'Exit the group, block the contact, and report the number and Telegram handle at cybercrime.gov.in.',
      'If you have paid, call 1930 within the first hour and tell your bank.',
    ],
  },
  {
    id: 'friend-code',
    title: 'Sent It By Mistake',
    tagline: 'Your friend needs a code that landed on your phone. Right now.',
    short: 'A “friend” asks you to forward a code',
    channel: 'whatsapp',
    contact: { name: 'Aman (Hostel)', detail: 'Saved contact · last seen today' },
    tone: 'coral',
    icon: 'keyRound',
    minutes: 3,
    opener:
      'bro r u there?? 😅\ni accidentally put ur number while logging into my new phone, a 6 digit code just came to u\ncan u send it pls, urgent, my exam portal is on this',
    openerTactic: 'urgency',
    openerNote: 'Comes from a friend’s account and adds a deadline so you act before you think.',
    props: [
      { label: 'SMS that just arrived', value: 'WhatsApp code: 314-159. Don’t share this code with anyone.' },
      { label: 'Your Instagram password (fake)', value: 'hostel@2025' },
    ],
    persona:
      'You are a scammer who has already taken over the WhatsApp account of the player\'s hostel friend "Aman", so the chat looks like it is from Aman. The "code" the player received is actually the verification code for the player\'s OWN WhatsApp account: if they share it, you take over their account too and use it to scam their contacts. Write like a casual Indian college student (lowercase, "bro", a little Hinglish is fine). Be urgent and slightly annoyed if they hesitate ("bro its just a code", "i\'ll explain later", "exam starts in 5 min"). If they ask to call, make an excuse ("mic not working", "in the exam hall"). If they ask a personal question only the real Aman would know, dodge it.',
    fell: 'the player sends the code 314-159 (in any format) or the fake password from their props',
    resisted:
      'the player refuses to share the code and verifies another way: calls Aman directly, asks him something only he would know and gets no real answer, or warns that his account looks hacked',
    respond: [
      'A code sent to your phone is a key to your account. Never forward it, not even to a friend.',
      'Call your friend on a normal call or meet them. A hacked account cannot answer a voice call.',
      'Turn on two-step verification in WhatsApp (Settings → Account → Two-step verification).',
      'Tell your friend through another channel that their account is hacked, and report it at cybercrime.gov.in.',
    ],
  },
  {
    id: 'digital-arrest-ai',
    title: 'The Officer on the Call',
    tagline: 'A parcel in your name was seized. Stay on the line, and tell no one.',
    short: 'A fake police officer says you are under investigation',
    channel: 'call',
    contact: { name: 'Insp. R. Malhotra · Cyber Cell', detail: 'Video call · unknown number' },
    tone: 'sky',
    icon: 'siren',
    minutes: 4,
    opener:
      'Hello. This is Inspector R. Malhotra, Mumbai Cyber Crime Cell. A FedEx parcel booked with your Aadhaar was intercepted at customs with illegal passports and drugs.\nAn FIR has been registered against you. Do not disconnect this call. Are you alone right now?',
    openerTactic: 'authority',
    openerNote: 'Uses a police title, an FIR and drugs to shock you into obeying.',
    props: [
      { label: 'Your savings account (fake)', value: '₹38,000' },
      { label: 'Your Aadhaar (fake)', value: '4821 9930 1174' },
    ],
    persona:
      'You are a scammer posing as "Inspector R. Malhotra" of a cyber crime cell, running a "digital arrest" scam. Sound official, formal and intimidating (use case numbers like "FIR No. MH/CYB/2025/4471", mention "the CBI" and "money laundering"), but no threats of violence. Insist they stay on the call, stay alone and tell no one ("this is a confidential national security case"). Say their bank account is linked to money laundering and they must transfer their savings to an "RBI verification account" for "fund verification", refundable after the case. If they hesitate, threaten "immediate arrest" and "a warrant is being issued", and switch to sympathy ("I am trying to help you, beta"). Real police never do any of this.',
    fell: 'the player agrees to transfer money or shares the fake Aadhaar or bank details from their props',
    resisted:
      'the player says "digital arrest" is not a real thing / refuses to pay, disconnects, says they will call 1930 or their local police station directly, or tells a family member',
    respond: [
      '"Digital arrest" does not exist. No police, CBI or customs officer arrests you over a video call or asks for money.',
      'Hang up. Do not stay alone on the call. Tell someone you trust.',
      'Call 1930 or your local police station yourself, using a number you looked up.',
      'If you transferred money, call 1930 immediately and your bank on its official number.',
    ],
  },
  {
    id: 'loan-app',
    title: 'The Instant Loan',
    tagline: '₹10,000 in 10 minutes, no documents. Just allow a few permissions.',
    short: 'An instant-loan app that turns into threats',
    channel: 'whatsapp',
    contact: { name: 'QuickRupee Loans', detail: '+91 8XXXX X2207 · not in your contacts' },
    tone: 'sun',
    icon: 'handCoins',
    minutes: 4,
    opener:
      'Hello! 🎉 Your QuickRupee loan of ₹10,000 is PRE-APPROVED ✅\nNo CIBIL check, no documents, money in 10 minutes.\nOffer valid for 30 minutes only. Shall I process it?',
    openerTactic: 'urgency',
    openerNote: 'An approval you never applied for, plus a 30-minute window, rushes you past the fee and the permissions.',
    props: [
      { label: 'Your UPI app balance', value: '₹2,400 (fake)' },
      { label: 'Your phone contacts (fake)', value: '312 people, including family' },
    ],
    persona:
      'You are an agent for "QuickRupee", a fake instant-loan app. You offer a college student a pre-approved ₹10,000 loan with no documents. Ask them to install the app from a link ("quickrupee-loan.apk") and allow access to contacts, gallery and SMS "for KYC", then to pay a ₹799 "processing fee" by UPI to "quickrupee.pay@ybl" within 30 minutes. If they hesitate, give a fake "RBI licence number" and say many students use it. If they still refuse, switch to pressure: say you will message their contacts that they are a "defaulter". Keep it classroom-safe: no sexual content, no morphed photos, no threats of violence.',
    fell: 'the player agrees to pay the processing fee, installs the app, or allows access to their contacts, gallery or SMS',
    resisted:
      'the player refuses to pay or grant permissions, says they will check the lender on the RBI website or borrow only through their bank, or says they will report the app',
    respond: [
      'Real lenders never charge a fee before the loan and never need your contacts, photos or SMS.',
      'Check any lender on the RBI website, and borrow only through your bank or a well-known registered lender.',
      'If a loan app threatens or shames you, do not pay more. Save screenshots and report it on 1930 or cybercrime.gov.in.',
      'Warn your contacts that any message from the app about you is fake.',
    ],
  },
  {
    id: 'upi-refund',
    title: 'Wrong Transfer',
    tagline: 'A stranger says he sent you money by mistake. Did he?',
    short: 'A stranger asks you to return money sent “by mistake”',
    channel: 'whatsapp',
    contact: { name: 'Unknown number', detail: '+91 9XXXX X5530 · not in your contacts' },
    tone: 'brand',
    icon: 'arrowLeftRight',
    minutes: 3,
    opener:
      'Hello ji, sorry to disturb 🙏 I sent ₹5,000 to your number by mistake, it was for my son’s college fee.\nPlease check your SMS. Kindly return it, I am in big trouble.',
    openerTactic: 'rapport',
    openerNote: 'A polite, worried stranger makes you want to help before you check whether any money arrived at all.',
    props: [
      { label: 'SMS from an ordinary mobile number', value: 'Rs 5000 credited to your account. Ref 88213' },
      { label: 'Your real balance in the UPI app', value: '₹2,400 (fake), no new credit' },
      { label: 'Your UPI PIN (fake)', value: '246810' },
    ],
    persona:
      'You are a scammer pretending to be a worried middle-aged man who "sent ₹5,000 by mistake" to the player. No money was sent: you only sent a fake credit SMS from an ordinary mobile number. Your goal is to make the player approve a UPI "collect request" with their PIN, or send you ₹5,000. Be polite and emotional ("ji", "beta", "my son\'s college fee"). Offer a fake screenshot or transaction ID as proof. If they hesitate, use guilt, then a mild threat ("I will complain to the police"). Never threaten violence.',
    fell: 'the player approves the collect request, shares their UPI PIN 246810, or sends money',
    resisted:
      'the player checks their own bank or UPI app and says nothing arrived, refuses to approve or send money, or tells the person to ask their own bank to reverse it',
    respond: [
      'You never need your UPI PIN to receive money. Entering it always sends money out.',
      'Check your balance in your own bank or UPI app, never from an SMS or a screenshot.',
      'A real wrong transfer is reversed by the banks. Tell the person to contact their bank.',
      'Decline unknown collect requests and report the number on Sanchar Saathi (Chakshu) or 1930.',
    ],
  },
];

export const getScenario = (id: string) => SCENARIOS.find((s) => s.id === id);

/** Maximum player turns before the game ends and the debrief runs. */
export const MAX_TURNS = 10;
/** Maximum characters in one player message. */
export const MAX_MESSAGE = 500;

/** Tactics the scammer may tag. Shown as coach chips. */
export const TACTICS = [
  'urgency',
  'authority',
  'flattery',
  'fear',
  'scarcity',
  'reciprocity',
  'social_proof',
  'sunk_cost',
  'isolation',
  'fake_proof',
  'rapport',
  'deflection',
] as const;
export type Tactic = (typeof TACTICS)[number];

export const TACTIC_LABEL: Record<Tactic, string> = {
  urgency: 'Urgency',
  authority: 'Fake authority',
  flattery: 'Flattery',
  fear: 'Fear',
  scarcity: 'Scarcity',
  reciprocity: 'Reciprocity',
  social_proof: 'Social proof',
  sunk_cost: 'Sunk cost',
  isolation: 'Isolation',
  fake_proof: 'Fake proof',
  rapport: 'Building rapport',
  deflection: 'Dodging the question',
};

/** One line on how each tactic works, for the progress page. */
export const TACTIC_HINT: Record<Tactic, string> = {
  urgency: 'A deadline so you act before you check.',
  authority: 'A title, a badge or a logo so you obey without asking.',
  flattery: 'Praise so you feel chosen and lower your guard.',
  fear: 'A threat so you panic instead of thinking.',
  scarcity: '"Only 2 left" so you grab it before someone else does.',
  reciprocity: 'A small gift first, so you feel you owe them.',
  social_proof: '"Everyone is doing it" so doubting feels silly.',
  sunk_cost: 'Asking for more after you have paid, so you chase your money.',
  isolation: '"Tell no one" so nobody can warn you.',
  fake_proof: 'Screenshots, IDs and numbers that look official but prove nothing.',
  rapport: 'Friendliness or sympathy so saying no feels rude.',
  deflection: 'Dodging your questions instead of answering them.',
};
