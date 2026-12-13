// On-device analysis of a web address. Pure and dependency-free, so the browser, demo mode and the
// server all read a link the same way. It looks only at the address itself: it cannot tell whether
// a site is honest, only whether the address uses tricks that scam links use.
import { redact } from './redact';

export interface LinkSignal {
  tactic: string;
  why: string;
  /** Text copied from the displayed address, so the UI can highlight it. */
  snippet: string;
  weight: number;
}

export interface LinkOk {
  ok: true;
  /** The address as typed, minus password, query and fragment, with personal details in the path removed. */
  display: string;
  /** Where a server may fetch it (http/https only). Null for links that are not web pages. */
  fetchUrl: string | null;
  host: string;
  signals: LinkSignal[];
  /** Sum of signal weights: 0-1 ordinary, 2-3 suspicious, 4+ strong. */
  weight: number;
}
export type LinkAnalysis = LinkOk | { ok: false };

// ── Reference data ───────────────────────────────────────────────────────────

/** Two-label public suffixes, so "sbi.co.in" is seen as registrable name "sbi" + suffix "co.in". */
const TWO_LEVEL = new Set([
  'co.in', 'gov.in', 'nic.in', 'org.in', 'net.in', 'ac.in', 'res.in', 'edu.in', 'org.uk', 'co.uk', 'ac.uk', 'gov.uk',
  'com.au', 'gov.au', 'co.jp', 'com.sg', 'com.br', 'co.za', 'gouv.fr', 'org.in', 'bank.in',
]);
/** Suffixes only governments can register under, so a name there is not a lookalike. */
const GOVERNMENT = new Set(['gov.in', 'nic.in', 'gov.uk', 'gouv.fr', 'gov.au', 'gov']);
/** Country endings a global brand really uses (amazon.in, google.de ...). */
const COMMON_SUFFIX = new Set([
  'com', 'in', 'co.in', 'net', 'org', 'co.uk', 'de', 'fr', 'it', 'es', 'nl', 'pl', 'se', 'ie', 'be', 'at', 'ch', 'pt',
  'com.au', 'ca', 'jp', 'co.jp', 'eu', 'sg', 'com.sg', 'ae', 'co.za', 'com.br',
]);
const RISKY_SUFFIX = new Set([
  'top', 'xyz', 'online', 'site', 'click', 'icu', 'buzz', 'live', 'shop', 'vip', 'cc', 'rest', 'cyou', 'cfd', 'sbs',
  'monster', 'work', 'tk', 'ml', 'ga', 'cf', 'gq', 'pw', 'zip', 'mov',
]);
const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'rb.gy', 'is.gd', 'goo.gl', 'ow.ly', 'shorturl.at', 't.ly', 'tiny.cc',
  'rebrand.ly', 's.id', 'lnkd.in', 'buff.ly', 'bl.ink', 'v.gd',
]);
const KEYWORDS = new Set([
  'kyc', 'verify', 'verification', 'secure', 'security', 'update', 'login', 'signin', 'refund', 'support', 'claim',
  'reward', 'rewards', 'bonus', 'prize', 'lucky', 'account', 'alert', 'unlock', 'suspended', 'helpdesk', 'wallet',
]);

interface Brand {
  /** Shown to the user as the name being imitated. */
  name: string;
  /** Whole hyphen-separated words in the address that mean this brand. */
  exact?: string[];
  /** Words that mean this brand even when glued to others ("paytmkyc"). */
  partial?: string[];
  /** Registrable addresses that really belong to the brand. */
  official: string[];
  /** The brand's own name is also fine under any common country ending (amazon.in, amazon.de ...). */
  base?: string;
}

const BRANDS: Brand[] = [
  { name: 'SBI', exact: ['sbi'], partial: ['onlinesbi', 'sbibank', 'sbiyono'], official: ['sbi.co.in', 'onlinesbi.sbi', 'sbicard.com', 'sbilife.co.in', 'sbimf.com', 'sbiyono.sbi', 'sbi.bank.in'] },
  { name: 'HDFC Bank', exact: ['hdfc'], partial: ['hdfcbank'], official: ['hdfcbank.com', 'hdfc.com', 'hdfclife.com', 'hdfcsec.com', 'hdfcergo.com', 'hdfcfund.com', 'hdfcbank.net'] },
  { name: 'ICICI Bank', exact: ['icici'], partial: ['icicibank', 'icicidirect'], official: ['icicibank.com', 'icicidirect.com', 'icicilombard.com', 'iciciprulife.com', 'icici.com'] },
  { name: 'Axis Bank', partial: ['axisbank'], official: ['axisbank.com', 'axismf.com', 'axisdirect.in', 'axisbank.co.in'] },
  { name: 'Paytm', partial: ['paytm'], official: ['paytm.com', 'paytm.in', 'paytmbank.com', 'paytmmall.com'] },
  { name: 'PhonePe', partial: ['phonepe'], official: ['phonepe.com'] },
  { name: 'NPCI / BHIM', exact: ['npci'], partial: ['bhim'], official: ['npci.org.in', 'bhimupi.org.in'] },
  { name: 'Aadhaar (UIDAI)', exact: ['aadhaar', 'aadhar'], partial: ['uidai'], official: [] },
  { name: 'Income Tax', partial: ['incometax'], official: [] },
  { name: 'India Post', partial: ['indiapost'], official: [] },
  { name: 'IRCTC', partial: ['irctc'], official: ['irctc.co.in', 'irctc.com', 'irctctourism.com'] },
  { name: 'Flipkart', partial: ['flipkart'], official: ['flipkart.com', 'flipkart.net', 'flipkart.in'] },
  { name: 'Amazon', partial: ['amazon'], official: ['amazonaws.com', 'amazonpay.in', 'amazon.jobs'], base: 'amazon' },
  { name: 'Google', partial: ['google'], official: ['googleusercontent.com', 'googleapis.com', 'googlevideo.com', 'googlegroups.com', 'withgoogle.com'], base: 'google' },
  { name: 'WhatsApp', partial: ['whatsapp'], official: [], base: 'whatsapp' },
  { name: 'Instagram', partial: ['instagram'], official: ['cdninstagram.com'], base: 'instagram' },
  { name: 'Facebook', partial: ['facebook'], official: ['fb.com'], base: 'facebook' },
  { name: 'Telegram', partial: ['telegram'], official: ['telegram.org', 'telegram.me', 'telegram.dog'] },
  { name: 'Netflix', partial: ['netflix'], official: [], base: 'netflix' },
  { name: 'Microsoft', partial: ['microsoft'], official: ['microsoftonline.com', 'microsoft365.com'], base: 'microsoft' },
  { name: 'Apple', exact: ['apple'], partial: ['appleid'], official: ['icloud.com'], base: 'apple' },
  { name: 'PayPal', partial: ['paypal'], official: [], base: 'paypal' },
  { name: 'Revolut', partial: ['revolut'], official: ['revolut.me'], base: 'revolut' },
  { name: 'DHL', exact: ['dhl'], official: [], base: 'dhl' },
  { name: 'FedEx', partial: ['fedex'], official: [], base: 'fedex' },
  { name: 'UPS', exact: ['ups'], official: [], base: 'ups' },
  { name: 'La Poste / Colissimo', partial: ['laposte', 'colissimo'], official: ['laposte.fr', 'colissimo.fr', 'laposte.net'] },
  { name: 'Ameli (French health insurance)', partial: ['ameli'], official: ['ameli.fr'] },
  { name: 'Impots.gouv (French tax)', exact: ['impots'], official: [] },
  { name: 'HMRC', exact: ['hmrc'], official: [] },
];

// ── Parsing ──────────────────────────────────────────────────────────────────

const ODD_SCHEME = /^(javascript|data|vbscript|file|blob|intent|mailto|tel|sms):/i;
// scheme://  user@  host  :port  /path
const SHAPE = /^(?:([a-z][a-z0-9+.-]*):\/\/)?(?:([^/?#@]*)@)?([^/?#:@\s]+)(:\d{1,5})?([^?#\s]*)/i;

function suffixOf(labels: string[]): string {
  const two = labels.slice(-2).join('.');
  return TWO_LEVEL.has(two) ? two : (labels[labels.length - 1] ?? '');
}

function isOfficial(brand: Brand, registrable: string, suffix: string, base: string): boolean {
  if (GOVERNMENT.has(suffix)) return true;
  if (brand.official.includes(registrable)) return true;
  return !!brand.base && base === brand.base && COMMON_SUFFIX.has(suffix);
}

/** Reads a pasted link. Returns { ok: false } when it is not something we can sensibly check. */
export function analyzeUrl(input: string): LinkAnalysis {
  const typed = input.trim();
  if (typed.length < 4 || typed.length > 600 || /\s/.test(typed)) return { ok: false };

  const signals: LinkSignal[] = [];
  const add = (s: LinkSignal) => signals.push(s);
  const total = () => signals.reduce((n, s) => n + s.weight, 0);

  if (ODD_SCHEME.test(typed)) {
    const scheme = typed.slice(0, typed.indexOf(':') + 1);
    add({ tactic: 'Not a normal web link', why: 'This is not a web address. Links starting with "javascript:", "data:", "file:" or "intent:" can run code or open apps on your device.', snippet: scheme, weight: 4 });
    return { ok: true, display: typed.split(/[?#]/)[0], fetchUrl: null, host: '', signals, weight: total() };
  }

  const m = SHAPE.exec(typed);
  if (!m) return { ok: false };
  const [, scheme, userinfo, rawHost, port = '', rawPath = ''] = m;
  if (scheme && !/^https?$/i.test(scheme)) return { ok: false };

  const host = rawHost.toLowerCase().replace(/\.$/, '');
  let ascii: string;
  try {
    ascii = new URL(`http://${host}`).hostname;
  } catch {
    return { ok: false };
  }
  const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(ascii);
  if (!isIpv4 && !ascii.includes('.')) return { ok: false };

  // Nothing that could identify the person leaves the device: the password, the query and the fragment are
  // dropped, and phone numbers or emails inside the path are replaced.
  const path = redact(rawPath).text;
  const user = userinfo?.split(':')[0];
  const display = `${scheme ? `${scheme}://` : ''}${user !== undefined ? `${user}@` : ''}${rawHost}${port}${path}`;
  const fetchUrl = `${(scheme ?? 'https').toLowerCase()}://${ascii}${port}${path || '/'}`;

  const labels = ascii.split('.');
  const suffix = isIpv4 ? '' : suffixOf(labels);
  const baseIndex = labels.length - 1 - (suffix.includes('.') ? 2 : 1);
  const base = isIpv4 ? ascii : (labels[Math.max(0, baseIndex)] ?? '');
  const registrable = isIpv4 ? ascii : labels.slice(Math.max(0, baseIndex)).join('.');
  const tokens = labels.flatMap((l) => l.split('-'));

  if (scheme?.toLowerCase() === 'http') {
    add({ tactic: 'Not encrypted', why: 'This address uses plain "http", so nothing you type is protected. (A padlock or "https" alone does not prove a site is honest, but a missing one is a poor sign for a page that asks for details.)', snippet: `${scheme}://`, weight: 1 });
  }
  if (user !== undefined) {
    const tricky = user.includes('.');
    add({
      tactic: tricky ? 'Fake address before the @' : 'Hidden login part',
      why: tricky
        ? 'Everything before the "@" is ignored by the browser. The real site is whatever comes AFTER it, so a familiar name before the "@" is a disguise.'
        : 'A web address with an "@" in it is unusual. The real site is what comes after the "@".',
      snippet: `${user}@`,
      weight: tricky ? 3 : 2,
    });
  }
  if (isIpv4) {
    add({ tactic: 'Numbers instead of a name', why: 'Real organisations use a name you can recognise. A bare number hides who runs the site.', snippet: rawHost, weight: 3 });
  } else {
    if (ascii.includes('xn--') || /[^\x00-\x7f]/.test(host)) {
      add({ tactic: 'Look-alike letters', why: 'This address uses special characters that can look like normal letters (for example a Cyrillic "а" for an English "a"), a trick for imitating real sites.', snippet: rawHost, weight: 3 });
    }
    if (SHORTENERS.has(registrable)) {
      add({ tactic: 'Hidden destination', why: 'A shortened link hides where it really goes. You cannot judge it until you know the final address.', snippet: rawHost, weight: 2 });
    }
    if (RISKY_SUFFIX.has(suffix)) {
      add({ tactic: 'Unusual web ending', why: `Cheap endings like ".${suffix}" are popular with scam sites. Real brands use their own well-known address.`, snippet: rawHost, weight: 2 });
    }
    for (const brand of BRANDS) {
      const hit = brand.exact?.some((n) => tokens.includes(n)) || brand.partial?.some((n) => labels.some((l) => l.includes(n)));
      if (!hit || isOfficial(brand, registrable, suffix, base)) continue;
      add({ tactic: 'Imitates a known name', why: `The address uses the name "${brand.name}" but is not one of its known official addresses. Scammers build look-alike names to pass a quick glance. Check the real address yourself.`, snippet: rawHost, weight: 4 });
      break;
    }
    // Punycode ("xn--...") always contains hyphens, so they say nothing about clutter.
    const hyphens = base.startsWith('xn--') ? 0 : (base.match(/-/g) ?? []).length;
    if (hyphens >= 1 && tokens.some((t) => KEYWORDS.has(t))) {
      add({ tactic: 'Urgent-sounding address', why: 'Real organisations rarely put words like "verify", "update" or "refund" into a hyphenated address. Look-alike sites do.', snippet: rawHost, weight: 2 });
    } else if (hyphens >= 3 || labels.length - (suffix.includes('.') ? 2 : 1) >= 5) {
      add({ tactic: 'Cluttered address', why: 'Very long, hyphen-heavy or deeply nested addresses are a common way to bury the real site name.', snippet: rawHost, weight: 1 });
    }
  }
  const file = /([^/]+\.(apk|exe|scr|bat|msi))$/i.exec(path);
  if (file) {
    const apk = file[2].toLowerCase() === 'apk';
    add({ tactic: 'Downloads an app or program', why: apk ? 'An app file from a link skips the Play Store checks and can take over your phone.' : 'A program file from a link can install malware. Only install software from the official store or the maker’s own site.', snippet: file[1], weight: apk ? 4 : 3 });
  }

  return { ok: true, display, fetchUrl, host: ascii, signals, weight: total() };
}
