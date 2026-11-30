// Optional Claude adapter. Used only when AI_PROVIDER=anthropic and ANTHROPIC_API_KEY is set.
import Anthropic from '@anthropic-ai/sdk';
import { PublicError } from '../errors.js';
import { outputSchema, parseJson, type AskOptions } from '../llm.js';

const MODEL = 'claude-opus-5-5';

let client: Anthropic | undefined;
const getClient = () => (client ??= new Anthropic());

export async function askJson<T>({ system, user, schema, effort }: AskOptions<T>): Promise<T> {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('AI_PROVIDER=anthropic but ANTHROPIC_API_KEY is not set.');
    throw new PublicError(503, 'The AI service is not set up yet. Please try again later.');
  }
  let response: Anthropic.Beta.BetaMessage;
  try {
    response = await getClient().beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      // On a safety decline, the API re-runs the request on a fallback model in the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: user }],
      output_config: { effort, format: { type: 'json_schema', schema: outputSchema(schema) } },
    });
  } catch (error) {
    throw toPublicError(error);
  }

  if (response.stop_reason === 'refusal') {
    throw new PublicError(422, 'The AI declined to continue this one. Try rephrasing, or start again.');
  }
  if (response.stop_reason === 'max_tokens') {
    throw new PublicError(502, 'The AI ran out of room before finishing. Please try again.');
  }
  const text = response.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
  return parseJson(text, schema);
}

function toPublicError(error: unknown): PublicError {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    console.error('Claude auth error:', error.message);
    return new PublicError(503, 'The AI is not configured on this server (missing or invalid ANTHROPIC_API_KEY).');
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new PublicError(429, 'Too many people are practising right now. Wait a few seconds and try again.');
  }
  if (error instanceof Anthropic.BadRequestError) {
    console.error('Claude bad request:', error.message);
    return new PublicError(502, 'The AI could not process that request.');
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new PublicError(503, 'Could not reach the AI. Check the connection and try again.');
  }
  if (error instanceof Anthropic.APIError) {
    console.error(`Claude API error ${error.status}:`, error.message);
    return new PublicError(502, 'The AI is having trouble right now. Please try again.');
  }
  if (error instanceof Anthropic.AnthropicError) {
    // Thrown at construction when no credentials are available at all.
    console.error('Claude client error:', error.message);
    return new PublicError(503, 'The AI is not configured on this server (missing ANTHROPIC_API_KEY).');
  }
  console.error(error);
  return new PublicError(500, 'Something went wrong. Please try again.');
}
