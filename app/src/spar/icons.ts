import { ArrowLeftRight, Briefcase, HandCoins, KeyRound, Siren, ThumbsUp, type LucideIcon } from 'lucide-react';
import type { SparScenario } from './scenarios';

export const SCENARIO_ICON: Record<SparScenario['icon'], LucideIcon> = {
  briefcase: Briefcase,
  thumbsUp: ThumbsUp,
  keyRound: KeyRound,
  siren: Siren,
  handCoins: HandCoins,
  arrowLeftRight: ArrowLeftRight,
};
