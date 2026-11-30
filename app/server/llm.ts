// Provider-neutral entry point for every model call.
//
// AI_PROVIDER selects the backend:
//   demo       (default) no model at all: scripted, rule-based answers from server/demo.ts
//   anthropic  Claude via server/providers/anthropic.ts (needs ANTHROPIC_API_KEY)
// To add another provider, write an adapter with the same `askJson` signature and add a case below.
import { z } from 'zod';
import { PublicError } from './errors.js';

export type Provider = 'demo' | 'anthropic';

export function provider(): Provider {
  const value = (process.env.AI_PROVIDER ?? 'demo').toLowerCase();
  if (value === 'demo' || value === 'anthropic') return value;
  throw new PublicError(503, `Unknown AI_PROVIDER "${value}". Use "demo" or "anthropic".`);
}

export interface AskOptions<T> {
  system: string;
  user: string;
  /** Validates the model's JSON. Its JSON Schema (via outputSchema) constrains the output where supported. */
  schema: z.ZodType<T>;
  effort: 'low' | 'medium' | 'high';
}

export async function askJson<T>(options: AskOptions<T>): Promise<T> {
  switch (provider()) {
    case 'anthropic': {
      // Loaded lazily so demo mode never touches the SDK or needs a key.
      const { askJson: anthropic } = await import('./providers/anthropic.js');
      return anthropic(options);
    }
    default:
      throw new PublicError(500, 'askJson was called in demo mode.');
  }
}

// Most structured-output APIs accept only a subset of JSON Schema; length and range
// keywords are enforced in code (zod) instead.
const UNSUPPORTED = new Set(['$schema', 'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'minLength', 'maxLength', 'minItems', 'maxItems', 'pattern', 'format']);

function scrub(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(scrub);
  if (node && typeof node === 'object') {
    return Object.fromEntries(
      Object.entries(node as Record<string, unknown>)
        .filter(([k]) => !UNSUPPORTED.has(k))
        .map(([k, v]) => [k, scrub(v)]),
    );
  }
  return node;
}

export function outputSchema(schema: z.ZodType): Record<string, unknown> {
  return scrub(z.toJSONSchema(schema, { target: 'draft-7' })) as Record<string, unknown>;
}

/** Parses and validates a model's JSON text. */
export function parseJson<T>(text: string, schema: z.ZodType<T>): T {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new PublicError(502, 'The AI sent back something unreadable. Please try again.');
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    console.error('Schema mismatch', parsed.error.issues, text);
    throw new PublicError(502, 'The AI sent back an incomplete answer. Please try again.');
  }
  return parsed.data;
}
