import type { ArcadeGame } from './types';

// All names, numbers, companies and apps below are fictional.

const OFFICER = 'Insp. Vikram Rathore';

const digitalArrest: ArcadeGame = {
  kind: 'chat',
  id: 'digital-arrest',
  title: 'The Digital Arrest',
  tagline: 'A “police officer” on video says you are under arrest. Can you get off the call?',
  short: 'A “police officer” on video says you are under arrest.',
  audiences: ['Students', 'Young professionals', 'Everyone'],
  minutes: 3,
  tone: 'coral',
  icon: 'video',
  channel: 'video',
  contact: { name: 'Cyber Crime Branch', detail: 'WhatsApp video call · unknown number' },
  start: 'start',
  nodes: {
    start: {
      lines: [
        { from: 'system', text: 'Incoming WhatsApp video call. A man in police uniform sits in an office with a national emblem on the wall behind him.' },
        {
          from: OFFICER,
          text: 'Good afternoon. Inspector Vikram Rathore, Cyber Crime Branch. A parcel booked with your Aadhaar number has been seized at Mumbai airport. It contains fake passports and drugs.',
        },
        { from: OFFICER, text: 'Your Aadhaar is also linked to a bank account used for money laundering. A case has been filed against you.' },
      ],
      choices: [
        {
          label: 'That is impossible! I never sent any parcel.',
          next: 'deny',
          points: -5,
          note: 'Arguing keeps you on the call, and staying on the call is what they want.',
        },
        {
          label: 'Which police station? I will come there in person.',
          next: 'inperson',
          points: 0,
          note: 'Good instinct: real police work happens at a station, with paperwork, not on WhatsApp.',
        },
        {
          label: 'Hang up and call 1930 myself.',
          next: 'safe_early',
          points: 0,
          note: 'Best move. There is no such thing as a “digital arrest” in Indian law.',
        },
      ],
    },
    deny: {
      lines: [
        { from: OFFICER, text: 'Everybody says that. Maybe your identity was misused. Then you must cooperate to prove your innocence.' },
        {
          from: OFFICER,
          text: 'This is a matter of national security. You are under DIGITAL ARREST. Do not disconnect. Do not tell anyone, not even your family. Keep your camera on.',
        },
      ],
      choices: [
        { label: 'Okay. I will stay on the call.', next: 'stay', points: -20, note: '“Tell no one” isolates you, so nobody can tell you it is a scam.' },
        { label: 'Wait, I will call my parents first.', next: 'family', points: 0, note: 'Talking to someone you trust breaks the spell. Scammers fear this most.' },
        { label: 'Disconnect and call 1930.', next: 'safe', points: 0, note: 'Right. You never need permission to end a call.' },
      ],
    },
    inperson: {
      lines: [
        { from: OFFICER, text: 'No time for that. If you disconnect, a non-bailable warrant will be issued and police will reach your home in 2 hours.' },
        { from: OFFICER, text: 'From this moment you are under DIGITAL ARREST. Stay on camera. Tell no one.' },
      ],
      choices: [
        { label: 'Okay. I will stay on the call.', next: 'stay', points: -20, note: 'Threats of instant arrest are designed to freeze you. Real police do not work this way.' },
        { label: 'Wait, I will call my parents first.', next: 'family', points: 0, note: 'Talking to someone you trust breaks the spell.' },
        { label: 'Disconnect and call 1930.', next: 'safe', points: 0, note: 'Right. You never need permission to end a call.' },
      ],
    },
    family: {
      lines: [{ from: OFFICER, text: '(shouting) If you tell anyone, they will also be arrested as accomplices! This case is CONFIDENTIAL!' }],
      choices: [
        { label: 'I am scared. I will stay quiet.', next: 'stay', points: -15, note: 'Fear of putting family in danger is a deliberate tactic.' },
        { label: 'Hang up and call my parents anyway.', next: 'safe', points: 0, note: 'Exactly. The louder the threat, the more sure you can be it is fake.' },
      ],
    },
    stay: {
      lines: [
        { from: 'system', text: 'Two hours pass. A “senior CBI officer” joins the call and shows you an “arrest warrant” with stamps and signatures.' },
        {
          from: 'Senior officer',
          text: 'To prove your innocence, transfer your savings to an RBI-verified safe account for checking. It will be returned within 24 hours after clearance.',
        },
      ],
      choices: [
        { label: 'Transfer my ₹42,000 savings, including my semester fee money.', next: 'lost', points: -60, note: 'No agency ever asks you to move money to a “safe” or “verification” account.' },
        { label: 'Ask them to send the warrant to my local police station.', next: 'push', points: 0, note: 'Good: you are moving things to a channel you control.' },
        { label: 'End the call and dial 1930.', next: 'safe_late', points: 0, note: 'Late, but right.' },
      ],
    },
    push: {
      lines: [{ from: 'Senior officer', text: 'You are refusing to cooperate with the CBI? Your accounts will be frozen and your college will be informed. Your admission will be cancelled. Last chance.' }],
      choices: [
        { label: 'Transfer the money.', next: 'lost', points: -60, note: 'Escalating threats when you push back are a sure sign of a scam.' },
        { label: 'Disconnect. Call 1930 and my bank.', next: 'safe_late', points: 0, note: 'Right call, even after hours of pressure.' },
      ],
    },
    safe_early: {
      lines: [{ from: 'system', text: 'Call ended. You report the number on 1930.' }],
      end: {
        outcome: 'safe',
        title: 'Off the call in under a minute',
        text: 'You did not argue, you did not explain, you just left. Police do not arrest anyone over video calls, and no one can keep you on one.',
      },
    },
    safe: {
      lines: [{ from: 'system', text: 'Call ended. Your dad confirms it is a well-known scam. You report the number on 1930.' }],
      end: {
        outcome: 'safe',
        title: 'You broke the spell',
        text: 'The moment you stepped outside the call, the pressure fell apart. That is why “tell no one” is the scammer’s most important rule.',
      },
    },
    safe_late: {
      lines: [{ from: 'system', text: 'Call ended. You call 1930 and your bank.' }],
      end: {
        outcome: 'shaken',
        title: 'Safe, but it was close',
        text: 'You lost nothing, but you spent hours under pressure. Next time, hang up the moment you hear “digital arrest”.',
      },
    },
    lost: {
      lines: [{ from: 'system', text: 'The transfer goes through. The call ends. The “officers” stop answering.' }],
      end: {
        outcome: 'lost',
        title: '₹42,000 gone',
        text: 'The “safe account” was a mule account. Within minutes, the money moved through many other accounts. Calling 1930 straight away gives the best chance of freezing some of it.',
      },
    },
  },
  redFlags: [
    { title: 'Police on a video call', why: 'Police, CBI, customs and courts do not question or arrest anyone over WhatsApp or Skype.' },
    { title: '“Digital arrest”', why: 'It does not exist in Indian law. The phrase alone tells you it is a scam.' },
    { title: '“Tell no one”', why: 'Real investigations never stop you talking to family or a lawyer. Isolation is the scam.' },
    { title: 'Money to “prove innocence”', why: 'No agency asks you to transfer money to a “safe” or “verification” account.' },
    { title: 'Props and paperwork', why: 'Uniforms, emblems, warrants and stamps are cheap to fake on camera.' },
  ],
  respond: [
    'Disconnect. You never need permission to end a call.',
    'Tell a family member or friend straight away.',
    'Call 1930 or report at cybercrime.gov.in. Report the number on Sanchar Saathi (Chakshu).',
    'If you sent money, call your bank immediately.',
  ],
  learnMore: { label: 'Digital arrest scams', slug: 'digital-arrest' },
};

const realOrFake: ArcadeGame = {
  kind: 'realOrFake',
  id: 'real-or-fake',
  title: 'Real or Deepfake?',
  tagline: 'Seven videos, voice notes and messages. Which ones would you trust?',
  short: 'Seven clips and messages. Which ones are real?',
  audiences: ['Students', 'Young professionals', 'Everyone'],
  minutes: 3,
  tone: 'violet',
  icon: 'deepfake',
  cards: [
    {
      id: 'celebrity',
      format: 'video',
      from: 'Sponsored reel · @CryptoKingIndia',
      headline: 'Famous cricketer “A. Mehra” on camera',
      body: '“Bro, I made ₹10 lakh in one month with this AI trading app. Students are using it for pocket money. Register today, only 500 slots left.” (Comments turned off.)',
      answer: 'fake',
      explain:
        'A celebrity pushing a money app with huge returns is the most common deepfake ad. Scarcity (“500 slots”) and disabled comments are extra tells. Judge the claim, not the video quality.',
    },
    {
      id: 'friend-voice',
      format: 'voice',
      from: 'WhatsApp voice note · +44 7XXX XXX210',
      headline: 'It sounds exactly like your friend Kabir',
      body: '“Bro it’s me, Kabir! My phone broke, using someone else’s number. I’m stuck at the station, send ₹3,000 to this UPI ID, I’ll return it tonight. Don’t tell anyone pls, it’s embarrassing.”',
      answer: 'fake',
      explain:
        'Unknown number, emergency, secrecy and urgency: the classic “friend in trouble” scam. AI can clone a voice from a few seconds of someone’s reels. Call Kabir on the number you already have.',
    },
    {
      id: 'bank-alert',
      format: 'sms',
      from: 'AX-NIMBUS',
      body: '₹2,000 debited from A/c XX4417 on 12-Nov via UPI to Campus Canteen. Not you? Call the number on the back of your card or block it in the Nimbus app.',
      answer: 'real',
      explain:
        'It is an alert, not a request. No link, no OTP, no payment, and it sends you to channels you already trust. If unsure, open your bank app yourself and check.',
    },
    {
      id: 'cyber-fine',
      format: 'document',
      from: 'WhatsApp · +91 9XXXX XXX88',
      headline: '“Cyber Cell notice” PDF with logo and stamp',
      body: '“Your Instagram account is linked to objectionable content. An FIR will be filed. Pay a fine of ₹15,000 within 24 hours to close the case. Pay to: cybercell.fine@upi”',
      answer: 'fake',
      explain:
        'Police do not send notices over WhatsApp or collect fines through a UPI ID. Logos and legal language are easy to copy. If worried, call 1930 or visit a police station yourself.',
    },
    {
      id: 'placement',
      format: 'email',
      from: 'placements@yourcollege.edu.in',
      body: 'Banyan Tech will hold a campus drive on 12 December. Eligible students can register on the placement portal. No fee is charged at any stage of the process.',
      answer: 'real',
      explain:
        'It comes from your college’s own address, points you to a portal you already use, asks for nothing and says there is no fee. That is what real hiring looks like.',
    },
    {
      id: 'laptop',
      format: 'video',
      from: 'Forwarded many times',
      headline: 'A well-known news anchor announces a “free laptop scheme”',
      body: '“Breaking: the government is giving free laptops to all college students. Register with your Aadhaar and pay just ₹199 delivery charge on the link below. Last date today!”',
      answer: 'fake',
      explain:
        'Real schemes do not charge a “delivery fee” or collect Aadhaar through a forwarded link. Forwarded clips have no source. Check on official sites or PIB Fact Check before believing or forwarding.',
    },
    {
      id: 'callback',
      format: 'call',
      from: 'Saved contact · Kabir',
      headline: 'You called him back yourself',
      body: 'After the strange voice note, you call Kabir on his usual number. He picks up: “Bro that wasn’t me! I’m in class. Someone must have copied my voice from my reels.”',
      answer: 'real',
      explain: 'You started the call, on a number you already had. Calling back is the strongest check against any deepfake.',
    },
  ],
  redFlags: [
    { title: 'Judge the request, not the face', why: 'Deepfakes are getting too good to spot by eye. Ask what they want: money, OTPs, installs?' },
    { title: 'Urgency and secrecy', why: '“Hurry” and “don’t tell anyone” are the same in every scam, with or without AI.' },
    { title: 'Too good to be true', why: 'Celebrities do not share money hacks, and governments do not charge “delivery fees”.' },
    { title: 'Unknown number, familiar voice', why: 'A new number plus a known voice is a reason to call back, not to pay.' },
  ],
  respond: [
    'Call back on a number you already have.',
    'Agree a safe word with family and close friends for real emergencies.',
    'Check “government schemes” on official sites or PIB Fact Check.',
    'Report fake ads on the platform and fraud on cybercrime.gov.in or 1930.',
  ],
  learnMore: { label: 'Deepfakes and voice clones', slug: 'deepfakes' },
};

const flagRush: ArcadeGame = {
  kind: 'flagRush',
  id: 'red-flag-rush',
  title: 'Red Flag Rush',
  tagline: 'Three scams aimed at students, 75 seconds. Tap every red flag before time runs out.',
  short: 'Spot the red flags before the clock runs out.',
  audiences: ['Students', 'Young professionals'],
  minutes: 2,
  tone: 'brand',
  icon: 'flag',
  seconds: 75,
  rounds: [
    {
      channel: 'SMS',
      from: 'VM-HRJOBS',
      text: 'Congrats! You are SELECTED for a paid internship at Banyan Tech. Stipend ₹30,000/month, no interview needed. Pay ₹1,999 refundable training fee to hr.banyan@upi before 6 PM to confirm.',
      flags: [
        { id: 'selected', snippet: 'SELECTED', why: 'You cannot be “selected” for something you never interviewed for.' },
        { id: 'nointerview', snippet: 'no interview needed', why: 'Real employers check who they hire. Skipping the interview means they only want your fee.' },
        { id: 'fee', snippet: 'refundable training fee', why: 'Real jobs never charge you to join. “Refundable” is there to make it feel safe.' },
        { id: 'upi', snippet: 'hr.banyan@upi', why: 'A personal UPI ID, not a company account. Real companies do not collect money from candidates.' },
        { id: 'deadline', snippet: 'before 6 PM', why: 'Urgency so you pay before you check.' },
      ],
    },
    {
      channel: 'Telegram',
      from: 'VIP Daily Tasks 💰',
      text: 'Earn ₹5,000 DAILY by liking videos, zero risk! Your first task paid ₹150 instantly ✅ Now deposit ₹2,000 to unlock merchant tasks with 60% return. Join from our app: tasks-pro.apk',
      flags: [
        { id: 'daily', snippet: '₹5,000 DAILY', why: 'Nobody pays that much for liking videos. The money is bait.' },
        { id: 'risk', snippet: 'zero risk', why: 'Any “opportunity” promising zero risk and big money is lying.' },
        { id: 'bait', snippet: 'paid ₹150 instantly', why: 'The small first payment is to win your trust, so you deposit more later.' },
        { id: 'deposit', snippet: 'deposit ₹2,000', why: 'Being asked to pay to earn is the moment a task scam takes your money.' },
        { id: 'apk', snippet: 'tasks-pro.apk', why: 'App files from links skip the Play Store and can take over your phone.' },
      ],
    },
    {
      channel: 'Email',
      from: 'security@insta-help-centre.com',
      text: 'Dear User, your Instagram account will be DISABLED in 24 hours for copyright violation. Click here to appeal and enter the 6-digit code sent to your phone.',
      flags: [
        { id: 'domain', snippet: 'insta-help-centre.com', why: 'Not Instagram’s real address. Anyone can register a lookalike name like this.' },
        { id: 'dear', snippet: 'Dear User', why: 'The app knows your username. Generic greetings suggest a mass phishing email.' },
        { id: 'disabled', snippet: 'DISABLED in 24 hours', why: 'Fear plus a deadline: the classic pressure combo.' },
        { id: 'click', snippet: 'Click here', why: 'Check account warnings inside the app itself, never through a link in an email.' },
        { id: 'code', snippet: 'enter the 6-digit code', why: 'The code is your login. Entering it on a fake page hands them your account.' },
      ],
    },
  ],
  redFlags: [],
  respond: [
    'Never pay to get a job, an internship or a “task”.',
    'Install apps only from the Play Store or App Store.',
    'Check account warnings inside the official app, never through a link.',
    'Report scam messages on Sanchar Saathi (Chakshu) and money lost on 1930.',
  ],
  learnMore: { label: 'Job and internship scams', slug: 'job-scams' },
};

const goldenHour: ArcadeGame = {
  kind: 'goldenHour',
  id: 'golden-hour',
  title: 'The Golden Hour',
  tagline: 'You have just been scammed. The next 60 minutes matter most, and the clock is already ticking. What will you do?',
  short: 'You have just been scammed. Spend the next hour well.',
  audiences: ['Students', 'Young professionals', 'Everyone'],
  minutes: 2,
  tone: 'sun',
  icon: 'alarm',
  redFlags: [
    { title: '“Customer care” from a search result', why: 'Scammers buy ads and post fake helpline numbers. Use the number on your card or the official app.' },
    { title: '“Recovery experts”', why: 'People who just lost money are targeted again by fake recovery agents who charge a fee.' },
    { title: 'Waiting it out', why: 'Stolen money moves fast through chains of accounts. Every minute makes it harder to freeze.' },
  ],
  respond: [
    'Call 1930 or report at cybercrime.gov.in first. Speed gives the best chance of freezing the money.',
    'Call your bank on its official number to block cards, UPI and net banking.',
    'Save evidence: screenshots, transaction IDs, numbers and UPI IDs.',
    'Change passwords and PINs, and log out of devices you do not recognise.',
  ],
  learnMore: { label: 'Reporting cyber fraud', slug: 'report-cyber-fraud' },
};

export const GAMES: ArcadeGame[] = [digitalArrest, realOrFake, flagRush, goldenHour];

export const getGame = (id: string) => GAMES.find((g) => g.id === id);
