// Translates English strings that were built with a value inside (a web ending, a brand, a tactic name).
// The offline checkers produce these; each pattern maps the finished sentence back to a dictionary key
// with a {placeholder}, so the sentence can be translated like any other.

type T = (s: string, vars?: Record<string, string | number>) => string;

/** [pattern, dictionary key, whether the captured value is itself translatable]. */
const PATTERNS: [RegExp, string, string, boolean][] = [
  [
    /^Cheap endings like "\.(.+?)" are popular with scam sites\. Real brands use their own well-known address\.$/,
    'Cheap endings like ".{suffix}" are popular with scam sites. Real brands use their own well-known address.',
    'suffix',
    false,
  ],
  [
    /^The address uses the name "(.+?)" but is not one of its known official addresses\. Scammers build look-alike names to pass a quick glance\. Check the real address yourself\.$/,
    'The address uses the name "{brand}" but is not one of its known official addresses. Scammers build look-alike names to pass a quick glance. Check the real address yourself.',
    'brand',
    false,
  ],
  [
    /^It combines several classic tricks, starting with "(.+)"\. Do not reply, click or pay\.$/,
    'It combines several classic tricks, starting with "{top}". Do not reply, click or pay.',
    'top',
    true,
  ],
  [
    /^This link uses classic scam tricks, starting with "(.+)"\. Do not open it, log in or pay on it\.$/,
    'This link uses classic scam tricks, starting with "{top}". Do not open it, log in or pay on it.',
    'top',
    true,
  ],
];

/** Like t(), but also translates the offline checkers' sentences that carry a value. */
export function tx(t: T, s: string): string {
  for (const [re, key, name, translatable] of PATTERNS) {
    const m = re.exec(s);
    if (m) return t(key, { [name]: translatable ? t(m[1]) : m[1] });
  }
  return t(s);
}

/** Keys for the extractor: the templates above. */
export const DYNAMIC_KEYS = PATTERNS.map((p) => p[1]);
