import { handle, link } from '../server/handlers.js';

export function POST(request: Request): Promise<Response> {
  return handle(request, link);
}
