// Request/response shapes shared by the browser and the /api functions.
import type { Tactic } from '../spar/scenarios';

export type { Lang } from '../i18n/langs';
import type { Lang } from '../i18n/langs';

export interface SparTurn {
  role: 'scammer' | 'player';
  text: string;
}

export type SparStatus = 'ongoing' | 'user_fell' | 'user_resisted';

export interface SparRequest {
  scenarioId: string;
  lang: Lang;
  /** Full chat so far, starting with the scammer's opener and ending with the player's message. */
  turns: SparTurn[];
}

export interface SparReply {
  reply: string;
  tactic: Tactic;
  tactic_note: string;
  status: SparStatus;
}

/** How the chat ended, from the browser's point of view. */
export type SparEnding = 'fell' | 'resisted' | 'blocked' | 'timeout' | 'quit';

export interface DebriefRequest {
  scenarioId: string;
  lang: Lang;
  turns: SparTurn[];
  ending: SparEnding;
}

export interface Debrief {
  score: number;
  outcome: 'safe' | 'shaken' | 'lost';
  title: string;
  summary: string;
  moments: { quote: string; good: boolean; note: string }[];
  tactics: { tactic: Tactic; quote: string; explain: string }[];
  next_time: string[];
}

export type DecodeChannel = 'sms' | 'whatsapp' | 'email' | 'social' | 'other';

export interface DecodeRequest {
  text: string;
  channel: DecodeChannel;
  lang: Lang;
}

export type Verdict = 'scam' | 'suspicious' | 'likely_safe' | 'unclear';

export interface DecodeResult {
  verdict: Verdict;
  headline: string;
  summary: string;
  flags: { snippet: string; tactic: string; why: string }[];
  ask_yourself: string;
  verify_steps: string[];
}

/** Every response says whether it came from demo mode (scripted, no AI) or a real model. */
export type WithMode<T> = T & { demo: boolean };

export interface ApiError {
  error: string;
}
