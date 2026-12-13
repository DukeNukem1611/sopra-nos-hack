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

export interface LinkRequest {
  /** The link as cleaned on the device: no password, query or fragment. */
  url: string;
  /** What the message said about the link, personal details already removed. Optional. */
  claim?: string;
  lang: Lang;
}

/** A decode result for a link, plus what the checker could and could not see. */
export interface LinkResult extends DecodeResult {
  host: string;
  /** read: the page was opened and read. unavailable: it could not be. skipped: demo mode, address only. */
  page: 'read' | 'unavailable' | 'skipped';
  page_title?: string;
  /** Set when the link redirected somewhere else. */
  landed_on?: string;
  /** Whether the page and the address support what the message claimed. Only when a claim was given. */
  claim_check?: string;
}

/** Every response says whether it came from demo mode (scripted, no AI) or a real model. */
export type WithMode<T> = T & { demo: boolean };

export interface ApiError {
  error: string;
}
