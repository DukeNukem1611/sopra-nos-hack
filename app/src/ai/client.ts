import type {
  ApiError,
  Debrief,
  DebriefRequest,
  DecodeRequest,
  DecodeResult,
  SparReply,
  SparRequest,
  WithMode,
} from './contract';

// Same origin by default (Vercel, or the Vite dev server's /api middleware).
const BASE = import.meta.env.VITE_API_BASE ?? '';

async function post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  const data = (await res.json().catch(() => null)) as T | ApiError | null;
  if (!res.ok) {
    throw new Error((data as ApiError | null)?.error ?? `The server returned an error (${res.status}).`);
  }
  return data as T;
}

export const api = {
  spar: (req: SparRequest, signal?: AbortSignal) => post<WithMode<SparReply>>('/api/spar', req, signal),
  debrief: (req: DebriefRequest, signal?: AbortSignal) => post<WithMode<Debrief>>('/api/debrief', req, signal),
  decode: (req: DecodeRequest, signal?: AbortSignal) => post<WithMode<DecodeResult>>('/api/decode', req, signal),
};
