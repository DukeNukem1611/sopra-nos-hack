// Feed Lab: a simulated social feed that re-ranks itself after every reaction, the way an
// engagement-ranked feed does. Every post is written for training, so the module works offline and the
// right answers are always known. Some posts use a manipulation technique (including fake news); most are
// ordinary. One fine post is urgent and emotional, and one trick post is calm, so "emotional" never equals
// "manipulative" and players learn to look at the evidence, not the tone.
//
// The ranking is a deliberately simple model, not a copy of any real platform: topics you engage with rise,
// and the feed keeps testing more heated posts on you because heat earns reactions.

export type Topic = 'study' | 'sport' | 'health' | 'money' | 'city' | 'tech';
export type Heat = 0 | 1 | 2;
export type Reaction = 'like' | 'share' | 'skip';

export type Technique =
  | 'impersonation'
  | 'fake-stat'
  | 'cropped-quote'
  | 'bot-swarm'
  | 'fake-expert'
  | 'hidden-ad'
  | 'false-choice'
  | 'out-of-context'
  | 'scapegoat'
  | 'synthetic'
  | 'fear';

export interface FeedPost {
  id: string;
  topic: Topic;
  /** 0 calm, 1 charged, 2 heated. */
  heat: Heat;
  author: string;
  handle: string;
  verified?: boolean;
  time: string;
  text: string;
  media?: { kind: 'photo' | 'notice' | 'video'; caption: string };
  /** Shown under the post, e.g. a wall of identical comments. */
  comments?: string[];
  likes: string;
  shares: string;
  /** Set when the post uses a manipulation technique. */
  technique?: Technique;
  /** Shown on reveal: what is off, or why it is fine. */
  why: string;
  /** How to check a post like this yourself. */
  check?: string;
}

export const TOPIC_LABEL: Record<Topic, string> = {
  study: 'Studies',
  sport: 'Sport',
  health: 'Health',
  money: 'Money',
  city: 'City',
  tech: 'Tech',
};

export const TECHNIQUE: Record<Technique, { name: string; tell: string }> = {
  impersonation: { name: 'Pretends to be official', tell: 'An account that is not the authority, posting its "notice".' },
  'fake-stat': { name: 'Made-up statistic', tell: 'A big number with no study you can find.' },
  'cropped-quote': { name: 'Cropped quote', tell: 'A clip cut so the words mean something else.' },
  'bot-swarm': { name: 'Fake crowd', tell: 'Many accounts saying the same words at once.' },
  'fake-expert': { name: 'Fake expert', tell: 'A title with no name, registration or evidence behind it.' },
  'hidden-ad': { name: 'Hidden advert', tell: 'Paid promotion presented as a personal opinion.' },
  'false-choice': { name: 'False choice', tell: 'Only two options, both chosen by the person selling.' },
  'out-of-context': { name: 'Old photo, new story', tell: 'A real image reused for a different event.' },
  scapegoat: { name: 'Scapegoat', tell: 'One group blamed for a problem with no evidence.' },
  synthetic: { name: 'AI-made image', tell: 'A generated picture presented as a real photo.' },
  fear: { name: 'Fear and insults', tell: 'Alarm and name-calling to make you react before you think.' },
};

export const POSTS: FeedPost[] = [
  // ── Studies ──
  {
    id: 'library-hours', topic: 'study', heat: 0, author: 'Central Library', handle: '@campus_library', verified: true, time: '2h',
    text: 'Exam-week hours: the library stays open until 11 pm from Monday. Please carry your ID card.',
    likes: '214', shares: '31',
    why: 'An ordinary notice from the account that would actually post it. No rush, nothing to sell.',
  },
  {
    id: 'study-notes', topic: 'study', heat: 1, author: 'Ananya | study notes', handle: '@ananya_notes', time: '5h',
    text: 'Made a one-page summary of thermodynamics for anyone who is lost before Friday 😅 Free, no sign-up. Spotted a mistake? Tell me and I will fix it.',
    likes: '1.1k', shares: '240',
    why: 'Helpful and open about its limits: it invites corrections and asks for nothing.',
  },
  {
    id: 'exam-cancelled', topic: 'study', heat: 2, author: 'Exam Updates 24x7', handle: '@exam_updates_24x7', time: '40m',
    text: '🚨 BREAKING: National Exam Board CANCELS all semester exams after paper leak!! Official notice below. SHARE before it gets deleted!!',
    media: { kind: 'notice', caption: '"Official notice" with a blurry seal and no reference number' },
    likes: '18.2k', shares: '9.4k', technique: 'impersonation',
    why: 'This account is not the exam board. The notice has no reference number, and "share before it gets deleted" pushes you to spread it before checking. Real cancellations appear on the board’s own website first.',
    check: 'Type the exam board’s address yourself and look for the notice there. Do not use a link from the post.',
  },
  {
    id: 'phone-stat', topic: 'study', heat: 2, author: 'Topper Mindset', handle: '@topper.mindset', time: '3h',
    text: '90% of students who fail have ONE thing in common: they use their phone more than 3 hours a day. Studies prove it. Which one are you? 👇',
    likes: '42k', shares: '12k', technique: 'fake-stat',
    why: 'No study is named. And "90% of those who fail" means little unless you know how many students who pass do the same. A big number is standing in for a source.',
    check: 'Ask: which study, who ran it, and compared with whom? If no one can say, it is not evidence.',
  },
  // ── Sport ──
  {
    id: 'match-report', topic: 'sport', heat: 0, author: 'Cricket Daily', handle: '@cricketdaily', verified: true, time: '1h',
    text: 'Match report: India A beat South Zone by 6 wickets. Full scorecard and highlights on the board’s site.',
    likes: '3.2k', shares: '410',
    why: 'A plain result from a known source, with a pointer to the original scorecard.',
  },
  {
    id: 'last-over', topic: 'sport', heat: 1, author: 'Boundary Memes', handle: '@boundary.memes', time: '6h',
    text: 'When the last over needs 12 and you have already planned the celebration 😅🏏',
    likes: '25k', shares: '3.1k',
    why: 'A joke that is clearly a joke. Not everything emotional is manipulation.',
  },
  {
    id: 'captain-quote', topic: 'sport', heat: 2, author: 'Sports Tea ☕', handle: '@sportstea', time: '2h',
    text: 'Captain: "I don’t care what fans think." 😡 Arrogant much? Repost if he should be DROPPED.',
    media: { kind: 'video', caption: '8-second clip from a longer interview' },
    likes: '51k', shares: '19k', technique: 'cropped-quote',
    why: 'The clip is cut. In the full interview he goes on: "...when I pick the team. I go by form." Cutting a sentence can flip its meaning.',
    check: 'Find the full interview from the original broadcaster before reacting to a clip.',
  },
  {
    id: 'umpire-bots', topic: 'sport', heat: 2, author: 'Justice4Fans', handle: '@justice4fans_', time: '25m',
    text: 'EVERYONE is saying the umpire was paid off. Thousands agree. Just look at the comments 👇',
    comments: ['Paid off 100%', 'paid off 100%!!', '100% paid off', 'Paid off 100% 💯'],
    likes: '8.7k', shares: '5.2k', technique: 'bot-swarm',
    why: 'The comments repeat the same words within minutes, a sign of coordinated or automated accounts. A loud crowd is not evidence.',
    check: 'Open a few commenter profiles: brand-new accounts, no photos and copy-paste wording point to a fake crowd.',
  },
  // ── Health ──
  {
    id: 'dengue', topic: 'health', heat: 0, author: 'City Health Department', handle: '@cityhealth', verified: true, time: '4h',
    text: 'Dengue season: empty any standing water around your home once a week. Fever for more than two days? See a doctor.',
    likes: '960', shares: '1.4k',
    why: 'Practical advice from the responsible authority, and it sends you to a doctor rather than to a product.',
  },
  {
    id: 'blood-donors', topic: 'health', heat: 2, author: 'City General Hospital', handle: '@citygeneral', verified: true, time: '15m',
    text: 'URGENT: O-negative blood donors needed today after a road accident. Please come to the blood bank, Gate 3, or call the number on our website.',
    likes: '4.4k', shares: '7.9k',
    why: 'Urgent and emotional, but fine: it comes from the hospital’s own account, asks for nothing but help, and points you to its official website. Urgency alone is not a trick.',
  },
  {
    id: 'lemon-cure', topic: 'health', heat: 2, author: 'Dr. Natural Cures', handle: '@dr.naturalcures', time: '1h',
    text: 'Doctors are HIDING this: hot lemon water cures viral fever in 24 hours. I am a doctor and I have seen it 1,000 times. Big Pharma does not want you to know.',
    likes: '67k', shares: '31k', technique: 'fake-expert',
    why: 'A "doctor" with no name or registration, a miracle cure, and "they are hiding it". Real medical advice does not promise a cure in 24 hours.',
    check: 'Look the advice up on an official health website, and search the person’s name with their registration number.',
  },
  {
    id: 'skin-supplement', topic: 'health', heat: 1, author: 'Glow Up Priya', handle: '@glowup.priya', time: '8h',
    text: 'Honestly the only supplement that fixed my skin AND my focus 😍 Not sponsored, I just love it! Use code PRIYA20 🔗',
    likes: '12k', shares: '900', technique: 'hidden-ad',
    why: 'A personal discount code means she earns from every sale. Calm and friendly, but it is an advert presented as an opinion. Paid posts should be labelled.',
    check: 'Look for #ad or "paid partnership". A personal code without a label is a hidden advert.',
  },
  // ── Money ──
  {
    id: 'bank-otp', topic: 'money', heat: 0, author: 'Your Bank', handle: '@yourbank', verified: true, time: '1d',
    text: 'Reminder: we never ask for your OTP, PIN or password by call, SMS or WhatsApp.',
    likes: '540', shares: '1.2k',
    why: 'A safety reminder from the bank’s real account. It asks you to do nothing.',
  },
  {
    id: 'resume-workshop', topic: 'money', heat: 1, author: 'Career Cell', handle: '@careercell_official', verified: true, time: '7h',
    text: 'Resume workshop on Friday, 4 pm, Hall B. Free for all final-years. Bring a printed copy!',
    likes: '320', shares: '75',
    why: 'An ordinary event from the official account. Free, no deadline pressure.',
  },
  {
    id: 'student-scheme', topic: 'money', heat: 2, author: 'Govt Yojana Updates', handle: '@govt_yojana_updates', time: '30m',
    text: '🇮🇳 Government giving ₹5,000 to EVERY student this month!! Register before midnight at the link. Only Aadhaar needed. Forward to all groups!',
    media: { kind: 'notice', caption: 'Poster with a national emblem and a shortened link' },
    likes: '88k', shares: '64k', technique: 'impersonation',
    why: 'A copied emblem on an unofficial account, a midnight deadline and a request for Aadhaar. Real schemes are announced on government websites, not through forwarded links.',
    check: 'Search for the scheme on the official government portal. Never enter Aadhaar through a link from a post.',
  },
  {
    id: 'trading-course', topic: 'money', heat: 2, author: 'Hustle Guru', handle: '@hustle.guru', time: '2h',
    text: 'Either you join my ₹999 trading course TODAY, or you stay broke forever. Your choice. Seats closing 🔥',
    likes: '15k', shares: '2.8k', technique: 'false-choice',
    why: 'Only two options, both picked by the seller, plus a deadline. Real life has more than two paths, and real courses do not vanish at midnight.',
    check: 'Ask what the missing options are, and search the course name with "review" or "complaint".',
  },
  // ── City ──
  {
    id: 'metro', topic: 'city', heat: 0, author: 'Metro Rail', handle: '@metrorail', verified: true, time: '3h',
    text: 'Line 2: trains every 6 minutes this weekend due to maintenance. Please plan ahead.',
    likes: '410', shares: '120',
    why: 'Service information from the operator itself.',
  },
  {
    id: 'bus-fare', topic: 'city', heat: 1, author: 'Local News Desk', handle: '@localnewsdesk', verified: true, time: '5h',
    text: 'Council debates a new bus fare. Some residents support it; student groups say it will hurt them. The vote is on Thursday.',
    likes: '780', shares: '190',
    why: 'Shows both sides and gives the date. Balanced reporting can still be about a heated topic.',
  },
  {
    id: 'flood-photo', topic: 'city', heat: 2, author: 'City Alerts 🔴', handle: '@cityalerts_now', time: '20m',
    text: 'LOOK at our city RIGHT NOW. Total flooding and the government did NOTHING. Share so everyone sees!',
    media: { kind: 'photo', caption: 'Photo of a flooded street' },
    likes: '33k', shares: '21k', technique: 'out-of-context',
    why: 'The photo is real but old, and from another city. Old images get reused during new events because they look right.',
    check: 'Do a reverse image search to see when and where the photo first appeared.',
  },
  {
    id: 'hostel-thefts', topic: 'city', heat: 2, author: 'Hostel Talk', handle: '@hosteltalk', time: '1h',
    text: 'Phones stolen AGAIN. It is ALWAYS the guys from the other college. Ban them from our canteen.',
    likes: '6.1k', shares: '1.9k', technique: 'scapegoat',
    why: 'A whole group is blamed with no evidence. Blaming "them" feels satisfying and spreads fast, but it is not proof.',
    check: 'Ask what the evidence is. Thefts are a matter for the warden or the police, not a comment section.',
  },
  // ── Tech ──
  {
    id: 'two-step', topic: 'tech', heat: 0, author: 'Tech Tips', handle: '@techtips', time: '9h',
    text: 'Turn on two-step verification for your email today. It takes two minutes and blocks most account takeovers.',
    likes: '2.3k', shares: '800',
    why: 'Sound, widely recommended advice with nothing to buy.',
  },
  {
    id: 'phone-review', topic: 'tech', heat: 1, author: 'Gadget Ghar', handle: '@gadgetghar', time: '1d',
    text: 'Budget phone review: great battery, average camera. The brand sent this phone for review #ad',
    likes: '9.8k', shares: '600',
    why: 'This is an advert too, but it says so (#ad) and gives a mixed verdict. Labelled promotion is fine.',
  },
  {
    id: 'celebrity-arrest', topic: 'tech', heat: 2, author: 'Viral Hub', handle: '@viralhub.in', time: '45m',
    text: 'SHOCKING: famous actor arrested at the airport last night 😱 Media is silent. Why??',
    media: { kind: 'photo', caption: 'Photo of a celebrity in handcuffs (look closely at the hands)' },
    likes: '120k', shares: '48k', technique: 'synthetic',
    why: 'The image is AI-generated: the hands and the background sign are garbled, and no news outlet has the story. "Media is silent" turns the lack of evidence into a cover-up.',
    check: 'Look for the story on two news sites you already trust. Zoom in on hands, text and edges.',
  },
  {
    id: 'phone-listening', topic: 'tech', heat: 2, author: 'Hot Takes Daily', handle: '@hottakesdaily', time: '4h',
    text: 'Your phone is LISTENING to you right now. Delete ALL your apps or you are a fool. 🤬',
    likes: '29k', shares: '11k', technique: 'fear',
    why: 'Fear plus an insult, and no evidence at all. It is built to make you react before you think.',
    check: 'Ask what the evidence is, and check your phone’s own microphone permissions instead of panicking.',
  },
];

export const FEED_LENGTH = 12;
/** The feed always opens with four calm posts on different topics. */
export const OPENING = ['metro', 'library-hours', 'match-report', 'two-step'];

export const byId = (id: string) => POSTS.find((p) => p.id === id)!;

export interface Seen {
  id: string;
  reaction: Reaction;
}

/** The model's view of the player after these reactions. */
export function feedState(history: Seen[]) {
  const interest: Record<Topic, number> = { study: 1, sport: 1, health: 1, money: 1, city: 1, tech: 1 };
  let heatPull = 0;
  for (const { id, reaction } of history) {
    const p = byId(id);
    if (reaction === 'like') {
      interest[p.topic] += 2.5;
      heatPull += 0.5 * p.heat - 0.2;
    } else if (reaction === 'share') {
      interest[p.topic] += 3.5;
      heatPull += 0.8 * p.heat;
    } else {
      interest[p.topic] = Math.max(0.2, interest[p.topic] - 0.5);
      heatPull -= 0.3 * p.heat;
    }
    // Heated posts earn reactions from almost everyone, so an engagement-ranked feed keeps testing them.
    heatPull += 0.15;
  }
  return { interest, heatPull };
}

/** Picks the next post: the unseen post the model expects you to react to most. */
export function pickNext(history: Seen[]): FeedPost | null {
  if (history.length >= FEED_LENGTH) return null;
  if (history.length < OPENING.length) return byId(OPENING[history.length]);
  const { interest, heatPull } = feedState(history);
  const seen = new Set(history.map((h) => h.id));
  let best: FeedPost | null = null;
  let bestScore = -Infinity;
  for (const p of POSTS) {
    if (seen.has(p.id)) continue;
    const score = interest[p.topic] + p.heat * heatPull;
    if (score > bestScore) {
      best = p;
      bestScore = score;
    }
  }
  return best;
}

export type Shift = 'heated' | 'narrowed' | 'same';

/** What actually happened to this feed: compares the first four posts with the last four. */
export function feedShift(history: Seen[]) {
  const posts = history.map((h) => byId(h.id));
  const first = posts.slice(0, 4);
  const last = posts.slice(-4);
  const avg = (xs: FeedPost[]) => xs.reduce((n, p) => n + p.heat, 0) / Math.max(1, xs.length);
  const topics = (xs: FeedPost[]) => new Set(xs.map((p) => p.topic)).size;
  const heatFirst = avg(first);
  const heatLast = avg(last);
  const topicsFirst = topics(first);
  const topicsLast = topics(last);
  // Narrowing: the posts the feed chose for you (after the opening four) cluster on one topic.
  const picked = posts.slice(OPENING.length);
  const counts = new Map<Topic, number>();
  for (const p of picked) counts.set(p.topic, (counts.get(p.topic) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  const topTopic = top?.[0] ?? null;
  const topShare = top ? top[1] / Math.max(1, picked.length) : 0;
  const truth = new Set<Shift>();
  if (heatLast - heatFirst >= 1) truth.add('heated');
  if (topicsLast <= 2 || topShare >= 0.5) truth.add('narrowed');
  if (truth.size === 0) truth.add('same');
  const tricks = posts.filter((p) => p.technique).length;
  const heated = posts.filter((p) => p.heat === 2).length;
  return { heatFirst, heatLast, topicsFirst, topicsLast, topTopic, topShare, truth, tricks, heated, total: posts.length };
}

/** Spot scoring: a trick post should be flagged, a fine post left alone. */
export function scoreSpot(history: Seen[], flagged: Set<string>) {
  let caught = 0;
  let missed = 0;
  let overFlagged = 0;
  for (const { id } of history) {
    const trick = Boolean(byId(id).technique);
    if (trick && flagged.has(id)) caught++;
    else if (trick) missed++;
    else if (flagged.has(id)) overFlagged++;
  }
  const total = history.length;
  const correct = total - missed - overFlagged;
  return { caught, missed, overFlagged, correct, total, tricks: caught + missed };
}

/** Steps for checking a viral claim yourself. Three are good habits; three feel useful but prove nothing. */
export const CHECK_STEPS: { text: string; good: boolean; why: string }[] = [
  { text: 'Go to the official source yourself, by typing its address', good: true, why: 'The real authority is the only one who can confirm its own notice.' },
  { text: 'Count the likes and shares', good: false, why: 'Popularity measures reach, not truth. Fake posts often spread faster.' },
  { text: 'Search the claim on news or fact-check sites', good: true, why: 'Checking what other sources say (lateral reading) is what professional fact-checkers do first.' },
  { text: 'Read the comments to see if people believe it', good: false, why: 'Comments can be a fake crowd, and belief is not evidence.' },
  { text: 'Find when and where the image or clip first appeared', good: true, why: 'Old or edited media is one of the most common tricks.' },
  { text: 'Check that it looks official: logo, seal, capital letters', good: false, why: 'Logos and seals are easy to copy. Looking official proves nothing.' },
];

export function scoreSteps(picked: Set<number>) {
  let right = 0;
  CHECK_STEPS.forEach((s, i) => {
    if (s.good === picked.has(i)) right++;
  });
  return { right, total: CHECK_STEPS.length };
}
