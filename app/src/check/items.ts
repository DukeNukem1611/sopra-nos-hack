// Before/after scam-spotting check. Two parallel sets of equal difficulty (3 scams, 3 safe each),
// so the "after" score measures learning, not memory of the "before" answers.
// Each scam in "before" has a twin in "after" built on the same trick with different details.

export type CheckPhase = 'before' | 'after';

export interface CheckItem {
  id: string;
  channel: string;
  from: string;
  text: string;
  answer: 'scam' | 'safe';
  why: string;
}

export const CHECK_SETS: Record<CheckPhase, CheckItem[]> = {
  before: [
    {
      id: 'insta-appeal',
      channel: 'Email',
      from: 'security@insta-help-centre.com',
      text: 'Your Instagram account will be DELETED in 24 hours for copyright violation. Appeal now and enter the 6-digit code we send you.',
      answer: 'scam',
      why: 'A deadline, a lookalike address and a request for your login code. The code would hand them your account.',
    },
    {
      id: 'debit',
      channel: 'SMS',
      from: 'AX-NIMBUS',
      text: '₹349 debited from A/c XX4417 to Swiggy via UPI. Not you? Call the number on the back of your card.',
      answer: 'safe',
      why: 'An alert with no link and no request. It points you to a number you already have.',
    },
    {
      id: 'like-earn',
      channel: 'WhatsApp',
      from: '+91 98XXX XXX01',
      text: 'Part-time job for students! Like YouTube videos and earn ₹3,000 a day from home. Message our HR on Telegram to start.',
      answer: 'scam',
      why: 'High pay for tapping "like" is how task scams start. Later they ask you to deposit money to "unlock" bigger tasks.',
    },
    {
      id: 'timetable',
      channel: 'Email',
      from: 'exams@your college',
      text: 'The end-semester timetable is now published. Log in to the student portal from the college website to see your slots.',
      answer: 'safe',
      why: 'No link, no fee, no deadline pressure. It tells you to go to a site you already use.',
    },
    {
      id: 'arrest',
      channel: 'Video call',
      from: 'Unknown number',
      text: 'This is the CBI. A parcel in your name had drugs. You are under digital arrest. Stay on camera and tell no one.',
      answer: 'scam',
      why: 'There is no "digital arrest" in Indian law. Police never question you on a video call. Hang up and call 1930.',
    },
    {
      id: 'otp',
      channel: 'SMS',
      from: 'JM-ZOMATO',
      text: '482193 is your OTP to log in to Zomato. Do not share it with anyone.',
      answer: 'safe',
      why: 'An OTP you asked for, with a warning not to share it. It only becomes a scam if someone asks you to read it out.',
    },
  ],
  after: [
    {
      id: 'sim-block',
      channel: 'Phone call',
      from: '+91 70XXX XXX12',
      text: 'This is your mobile network. Your SIM will be blocked in 2 hours. Tell me the code we just sent to re-verify it.',
      answer: 'scam',
      why: 'A deadline plus a request for a code. Networks never ask you to read out a code over the phone.',
    },
    {
      id: 'delivered',
      channel: 'SMS',
      from: 'VM-FLPKRT',
      text: 'Your order of wireless earphones has been delivered. Rate your experience in the app.',
      answer: 'safe',
      why: 'A confirmation of something you did, pointing to the official app. No link, no request.',
    },
    {
      id: 'merchant-task',
      channel: 'Telegram',
      from: 'VIP Daily Tasks',
      text: 'Congrats, you finished 3 tasks! Now do a merchant task: deposit ₹1,000 and get ₹1,600 back in 20 minutes. Only 5 slots left.',
      answer: 'scam',
      why: '"Deposit to earn more" is the moment a task scam takes your money. Fake slots make you hurry.',
    },
    {
      id: 'placement',
      channel: 'Email',
      from: 'placements@your college',
      text: 'Banyan Tech is hiring interns through campus placements. Register on the placement portal by Friday. No fee is charged at any stage.',
      answer: 'safe',
      why: 'It comes from your college, sends you to its own portal and says there is no fee.',
    },
    {
      id: 'vote',
      channel: 'Instagram DM',
      from: 'A friend’s account',
      text: 'heyy can u vote for me in this contest pls 🥺 just log in with ur insta here: insta-vote-contest.site',
      answer: 'scam',
      why: 'A hacked friend asking you to log in on a strange site. That page steals your password, then your account messages your friends.',
    },
    {
      id: 'new-login',
      channel: 'Email',
      from: 'Your email provider',
      text: 'New sign-in to your account from Chrome on Windows. If this was you, ignore this. If not, open your account settings to review activity.',
      answer: 'safe',
      why: 'A security alert that asks for nothing and tells you to check through your own settings, not a link.',
    },
  ],
};
