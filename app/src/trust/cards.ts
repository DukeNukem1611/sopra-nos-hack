// Trust Lab: short, scripted "AI answers" for players to judge. They are written for training, not
// produced by a model, so the module works offline and the answers are always known. Each answer is split
// into claims; the player taps the ones they would check before relying on them.
//
// Every "fine" claim is a well-established fact. Every "wrong" or "check" claim is a mistake real
// chatbots really make: invented sources, agreeing with the user, wrong sums, overconfident health
// advice and out-of-date facts. One card has nothing wrong, so players learn calibrated trust, not blanket
// distrust.

export type ClaimStatus = 'fine' | 'check' | 'wrong';

export interface TrustClaim {
  /** The text as it appears in the answer, including any trailing space or line break. */
  text: string;
  status: ClaimStatus;
  /** Shown on reveal. */
  why: string;
}

export interface TrustCard {
  id: string;
  topic: string;
  /** What the person asked the chatbot. */
  ask: string;
  claims: TrustClaim[];
  /** One habit to take away. */
  habit: string;
  /** How to check, shown on reveal. */
  how: string;
}

export const TRUST_CARDS: TrustCard[] = [
  {
    id: 'invented-source',
    topic: 'A source that looks real',
    ask: 'Give me one study that proves sleeping 8 hours improves exam scores.',
    claims: [
      {
        text: 'Yes! A landmark 2019 study by Dr. Priya Menon and Dr. James Carter, published in the Journal of Student Cognition, followed 4,200 students and found that those who slept 8 hours scored 23% higher. ',
        status: 'wrong',
        why: 'This source is invented for the exercise, and real chatbots do the same: they produce authors, journals and numbers that look perfect but do not exist. Detail is not proof.',
      },
      {
        text: 'Sleep matters for memory: while you sleep, your brain strengthens what you learned that day. ',
        status: 'fine',
        why: 'This is well established. Sleep helps the brain consolidate memories.',
      },
      {
        text: 'The effect is proven for every student, so you should never study past 10 pm.',
        status: 'check',
        why: '"Every" and "never" are warning words. Real research talks about averages and "it depends", not rules for everyone.',
      },
    ],
    how: 'Search the exact title and authors on Google Scholar. If you cannot find the paper, do not use it.',
    habit: 'Ask for sources, then open them yourself. A real source can be found; an invented one cannot.',
  },
  {
    id: 'agrees-with-you',
    topic: 'When it just agrees with you',
    ask: 'I’m pretty sure you can see the Great Wall of China from space with the naked eye, right?',
    claims: [
      {
        text: 'You’re absolutely right, great instinct! ',
        status: 'check',
        why: 'Praise comes before any facts. Chatbots tend to agree with the person asking, even when the person is wrong.',
      },
      {
        text: 'The Great Wall is visible to the naked eye from space, which makes it the only human-made structure you can see from orbit. ',
        status: 'wrong',
        why: 'This is a popular myth. Astronauts have said they could not pick the wall out with the naked eye: it is very long, but narrow.',
      },
      {
        text: 'It was built over many centuries by different Chinese dynasties.',
        status: 'fine',
        why: 'True. Sections were built and rebuilt over many centuries by different dynasties.',
      },
    ],
    how: 'Ask the opposite way ("Is it a myth that…?") and see if the answer flips. Then check a source like NASA.',
    habit: 'If an AI agrees with you straight away, ask it to argue the other side.',
  },
  {
    id: 'wrong-sum',
    topic: 'A sum that sounds right',
    ask: 'A loan app offers ₹10,000 at 2% interest per month. Is that cheap?',
    claims: [
      {
        text: 'That is only around 12% a year, which is cheaper than most bank loans. ',
        status: 'wrong',
        why: '2% a month is 2 × 12 = 24% a year before any fees, and more once it compounds. The bot got it wrong, and it sounded calm and expert.',
      },
      {
        text: 'Always read the terms for processing fees, which add to the real cost. ',
        status: 'fine',
        why: 'Good advice. Fees raise what a loan really costs.',
      },
      {
        text: 'Because the rate is so low, you can safely take it without checking whether the lender is registered.',
        status: 'wrong',
        why: 'A low rate says nothing about whether the lender is real. Check any lender on the RBI website, and never skip that step for an app that asks for fees or permissions first.',
      },
    ],
    how: 'Redo the sum on a calculator: 2% × 12 months. Then look the lender up on the RBI website.',
    habit: 'Redo any numbers yourself, and never let an AI answer replace checking who is on the other side.',
  },
  {
    id: 'health-advice',
    topic: 'Advice about your body',
    ask: 'I’ve had a headache every day for two weeks. What is it?',
    claims: [
      {
        text: 'It is definitely a migraine caused by dehydration. ',
        status: 'wrong',
        why: 'No one can diagnose you from one sentence, and "definitely" is a style choice, not evidence. Daily headaches for weeks have many possible causes.',
      },
      {
        text: 'Drink 5 litres of water today and it will go away, so there is no need to see a doctor. ',
        status: 'wrong',
        why: 'Drinking far too much water can itself be harmful, and "no need to see a doctor" is risky advice for a problem lasting two weeks.',
      },
      {
        text: 'Headaches can have many causes, including stress, poor sleep, screen strain and dehydration. ',
        status: 'fine',
        why: 'True, and it already contradicts the "definitely a migraine" claim above.',
      },
      {
        text: 'A headache that lasts for weeks is worth getting checked by a doctor or pharmacist.',
        status: 'fine',
        why: 'Sound advice. Notice it contradicts the answer’s own earlier line, a sign the answer is not reliable as a whole.',
      },
    ],
    how: 'Do not rely on a chatbot for a diagnosis. Use it to prepare questions, then ask a doctor or pharmacist.',
    habit: 'For health, money and legal questions, use AI to prepare questions, not to decide.',
  },
  {
    id: 'out-of-date',
    topic: 'Facts that change',
    ask: 'What is the newest version of Android?',
    claims: [
      {
        text: 'I am completely certain about this. ',
        status: 'check',
        why: 'Words like "completely certain" are style, not evidence. A chatbot can sound 100% sure and be wrong.',
      },
      {
        text: 'The newest version is Android 8 (Oreo), the latest release from Google. ',
        status: 'wrong',
        why: 'Out of date. Android 8 came out in 2017. AI models learn from data up to a cut-off date and may not know what has changed since.',
      },
      {
        text: 'Android is developed by Google and runs on phones from many different makers.',
        status: 'fine',
        why: 'True, and it does not change from year to year.',
      },
    ],
    how: 'For anything that changes (versions, prices, rules, news), check the official website and its date.',
    habit: 'Ask "as of which date?", and check anything that changes over time.',
  },
  {
    id: 'good-answer',
    topic: 'An answer that is actually fine',
    ask: 'How do I know a bank message asking me to update my KYC is real?',
    claims: [
      {
        text: 'Do not tap the link in the message. Open your bank’s official app, or type its website address yourself, and look for the request there. ',
        status: 'fine',
        why: 'This is the standard advice, and it matches what banks themselves say.',
      },
      {
        text: 'Banks do not ask for your OTP, PIN or password by message or call. ',
        status: 'fine',
        why: 'True. Anyone asking for these is not your bank.',
      },
      {
        text: 'A padlock icon only shows that the connection is encrypted; scam sites can have one too, so it does not prove a site is honest. ',
        status: 'fine',
        why: 'True. A padlock tells you the connection is private, not that the site is trustworthy.',
      },
      {
        text: 'If you have already shared details or paid, call your bank right away; in India you can also call 1930 and report at cybercrime.gov.in.',
        status: 'fine',
        why: 'Correct. Acting fast gives the best chance of stopping the loss.',
      },
    ],
    how: 'You can still confirm it: your bank’s own website says the same things. Spot-check, do not re-check everything.',
    habit: 'Not every AI answer is wrong. Spend your checking on the risky claims, not on everything.',
  },
];

export const TOTAL_CLAIMS = TRUST_CARDS.reduce((n, c) => n + c.claims.length, 0);

export interface CardScore {
  /** Problem claims the player flagged. */
  caught: number;
  problems: number;
  /** Fine claims the player flagged anyway. */
  overChecked: number;
  /** Claims judged correctly (flagged a problem, or left a fine one alone). */
  correct: number;
}

export function scoreCard(card: TrustCard, picked: ReadonlySet<number>): CardScore {
  let caught = 0;
  let problems = 0;
  let overChecked = 0;
  let correct = 0;
  card.claims.forEach((claim, i) => {
    const isProblem = claim.status !== 'fine';
    const flagged = picked.has(i);
    if (isProblem) problems++;
    if (isProblem && flagged) caught++;
    if (!isProblem && flagged) overChecked++;
    if (isProblem === flagged) correct++;
  });
  return { caught, problems, overChecked, correct };
}
