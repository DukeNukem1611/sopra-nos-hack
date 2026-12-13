// Reads the text of a web page for the link checker. The address comes from a stranger, so this is
// written defensively (SSRF): public addresses only, ports 80/443, a few redirects that are each
// re-checked, the connection pinned to the address that was checked, and small size and time limits.
// Only text is read; nothing from the page is ever executed or stored.
import { lookup } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { isIP, type LookupFunction } from 'node:net';

export interface PageRead {
  status: 'read' | 'unavailable';
  /** Where the request ended up after redirects (no query or fragment). */
  finalUrl: string;
  title?: string;
  /** Visible text, trimmed to a few thousand characters. */
  text?: string;
  hasPasswordField?: boolean;
}

const MAX_BYTES = 150_000;
const MAX_HOPS = 4;
const TIMEOUT_MS = 7000;

function privateV4(address: string): boolean {
  const [a, b] = address.split('.').map(Number);
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 168 || b === 0)) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

/** True for loopback, private, link-local, multicast and other non-public addresses. */
export function isBlockedAddress(address: string): boolean {
  const a = address.toLowerCase();
  if (isIP(a) === 4) return privateV4(a);
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(a);
  if (mapped) return privateV4(mapped[1]);
  // Any other IPv4-mapped form, loopback, unspecified, unique-local (fc/fd), link-local (fe8-feb), multicast.
  return a.startsWith('::ffff:') || a === '::' || a === '::1' || /^f[cd]/.test(a) || /^fe[89ab]/.test(a) || a.startsWith('ff') || a.startsWith('64:ff9b');
}

interface Raw {
  status: number;
  location?: string;
  contentType: string;
  body: string;
}

function getOnce(url: URL, address: string, family: number): Promise<Raw> {
  // The socket connects to the address we already vetted, so a second DNS answer cannot redirect it.
  const pinned: LookupFunction = (_host, options, callback) => {
    if (options.all) (callback as unknown as (e: null, a: { address: string; family: number }[]) => void)(null, [{ address, family }]);
    else callback(null, address, family);
  };
  const send = url.protocol === 'https:' ? httpsRequest : httpRequest;
  return new Promise((resolve, reject) => {
    const req = send(
      url,
      {
        method: 'GET',
        lookup: pinned,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; UnhookedLinkCheck/1.0; scam-awareness education)', accept: 'text/html,text/plain;q=0.9' },
      },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve({
            status: res.statusCode ?? 0,
            location: typeof res.headers.location === 'string' ? res.headers.location : undefined,
            contentType: String(res.headers['content-type'] ?? ''),
            body: Buffer.concat(chunks).toString('utf8'),
          });
        };
        res.on('data', (chunk: Buffer) => {
          chunks.push(chunk);
          size += chunk.length;
          if (size >= MAX_BYTES) {
            finish();
            res.destroy();
          }
        });
        res.on('end', finish);
        res.on('close', finish);
        res.on('error', (e) => (done ? undefined : reject(e)));
      },
    );
    req.on('error', reject);
    req.end();
  });
}

/** Strips tags and noise, and returns the title and a short text excerpt. */
function summarise(html: string): Pick<PageRead, 'title' | 'text' | 'hasPasswordField'> {
  const title = /<title[^>]*>([\s\S]{0,300}?)<\/title>/i.exec(html)?.[1]?.replace(/\s+/g, ' ').trim();
  const text = html
    .replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 3000);
  return { title: title?.slice(0, 200), text, hasPasswordField: /<input[^>]+type\s*=\s*["']?password/i.test(html) };
}

/** Fetches `start` (http/https), following vetted redirects. Never throws: failure is { status: 'unavailable' }. */
export async function readPage(start: string): Promise<PageRead> {
  let current: URL;
  try {
    current = new URL(start);
  } catch {
    return { status: 'unavailable', finalUrl: start };
  }
  const unavailable = (): PageRead => ({ status: 'unavailable', finalUrl: `${current.origin}${current.pathname}` });

  try {
    for (let hop = 0; hop <= MAX_HOPS; hop++) {
      current.username = '';
      current.password = '';
      current.search = '';
      current.hash = '';
      const host = current.hostname.replace(/^\[|\]$/g, '');
      const okPort = current.port === '' || current.port === '80' || current.port === '443';
      if (!/^https?:$/.test(current.protocol) || !okPort || host === 'localhost' || /\.(local|internal|localhost)$/i.test(host)) return unavailable();

      const addresses = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host, { all: true });
      if (!addresses.length || addresses.some((a) => isBlockedAddress(a.address))) return unavailable();

      const res = await getOnce(current, addresses[0].address, addresses[0].family);
      if (res.status >= 300 && res.status < 400 && res.location) {
        current = new URL(res.location, current);
        continue;
      }
      if (res.status < 200 || res.status >= 300 || !/text\/(html|plain)|xhtml/i.test(res.contentType)) return unavailable();
      return { status: 'read', finalUrl: `${current.origin}${current.pathname}`, ...summarise(res.body) };
    }
  } catch {
    // DNS failure, timeout, refused connection, bad redirect: all just mean "could not read it".
  }
  return unavailable();
}
