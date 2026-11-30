import { debrief, handle } from '../server/handlers.js';

export function POST(request: Request): Promise<Response> {
  return handle(request, debrief);
}
