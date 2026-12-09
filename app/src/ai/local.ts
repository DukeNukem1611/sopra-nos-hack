// Demo mode running in the browser, for static hosting (GitHub Pages) where there is no /api server.
// Same scripted logic the server uses with AI_PROVIDER=demo, so both behave identically.
import { demoDebrief, demoDecode, demoSpar } from '../../server/demo';
import { getScenario } from '../spar/scenarios';
import type { Debrief, DebriefRequest, DecodeRequest, DecodeResult, SparReply, SparRequest, WithMode } from './contract';

/** A short pause so the typing indicator shows, as it would with a real server. */
const pause = (signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, 450);
    signal?.addEventListener('abort', () => {
      clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });

function scenarioOrThrow(id: string) {
  const scenario = getScenario(id);
  if (!scenario) throw new Error('Unknown scenario.');
  return scenario;
}

export const localApi = {
  async spar(req: SparRequest, signal?: AbortSignal): Promise<WithMode<SparReply>> {
    await pause(signal);
    if (req.turns.at(-1)?.role !== 'player') throw new Error('That request was not in the expected format.');
    return { ...demoSpar(scenarioOrThrow(req.scenarioId), req.turns), demo: true };
  },
  async debrief(req: DebriefRequest, signal?: AbortSignal): Promise<WithMode<Debrief>> {
    await pause(signal);
    return { ...demoDebrief(scenarioOrThrow(req.scenarioId), req.turns, req.ending), demo: true };
  },
  async decode(req: DecodeRequest, signal?: AbortSignal): Promise<WithMode<DecodeResult>> {
    await pause(signal);
    return { ...demoDecode(req.text.trim().replace(/[<>]/g, '')), demo: true };
  },
};
