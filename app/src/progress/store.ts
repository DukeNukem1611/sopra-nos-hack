import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Debrief, SparEnding } from '../ai/contract';
import type { Tactic } from '../spar/scenarios';

interface ProgressStore {
  /** How often each tactic was used on the player in a finished chat. */
  tactics: Partial<Record<Tactic, number>>;
  /** Scenario ids played to the end at least once. */
  played: string[];
  /** Scenario ids where the player got off the hook (debrief outcome "safe"). */
  safe: string[];
  blocks: number;
  decodes: number;
  reports: number;
  /** Best Trust Lab result, as a percentage of claims judged correctly. */
  trustBest: number;
  /** Best Feed Lab result, as a percentage of posts judged correctly. */
  feedBest: number;
  recordSpar: (scenarioId: string, ending: SparEnding, debrief: Pick<Debrief, 'outcome' | 'tactics'>) => void;
  recordDecode: () => void;
  markReported: () => void;
  recordTrust: (percent: number) => void;
  recordFeed: (percent: number) => void;
  clear: () => void;
}

const EMPTY = { tactics: {}, played: [], safe: [], blocks: 0, decodes: 0, reports: 0, trustBest: 0, feedBest: 0 };
const add = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);

/** The player's progress, kept only in this browser. Nothing is sent anywhere. */
export const useProgress = create<ProgressStore>()(
  persist(
    (set) => ({
      ...EMPTY,
      recordSpar: (scenarioId, ending, debrief) =>
        set((s) => {
          const tactics = { ...s.tactics };
          for (const { tactic } of debrief.tactics) tactics[tactic] = (tactics[tactic] ?? 0) + 1;
          return {
            tactics,
            played: add(s.played, scenarioId),
            safe: debrief.outcome === 'safe' ? add(s.safe, scenarioId) : s.safe,
            blocks: s.blocks + (ending === 'blocked' ? 1 : 0),
          };
        }),
      recordDecode: () => set((s) => ({ decodes: s.decodes + 1 })),
      markReported: () => set((s) => ({ reports: s.reports + 1 })),
      recordTrust: (percent) => set((s) => ({ trustBest: Math.max(s.trustBest, Math.round(percent)) })),
      recordFeed: (percent) => set((s) => ({ feedBest: Math.max(s.feedBest ?? 0, Math.round(percent)) })),
      clear: () => set(EMPTY),
    }),
    { name: 'unhooked-progress-v1' },
  ),
);
