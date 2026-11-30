// Removes personal details from text before it leaves the browser.
// Scam signals (links, amounts, wording) are kept; identifiers are replaced with placeholders.

export type RedactionKind = 'email' | 'upi-id' | 'PAN' | 'phone' | 'number';

interface Rule {
  kind: RedactionKind;
  pattern: RegExp;
}

const RULES: Rule[] = [
  { kind: 'email', pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  // UPI IDs look like name@bank, with no dot after the @.
  { kind: 'upi-id', pattern: /\b[\w.-]{2,}@[a-z]{2,}\b(?!\.)/gi },
  // Indian PAN: five letters, four digits, one letter.
  { kind: 'PAN', pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/g },
  // Indian mobile numbers, optionally with +91 / 0 prefix and spaces or dashes.
  { kind: 'phone', pattern: /(?:\+?91[\s-]?|\b0)?[6-9]\d{4}[\s-]?\d{5}\b/g },
  // Any other long run of digits: Aadhaar, account and card numbers.
  { kind: 'number', pattern: /\b\d(?:[\s-]?\d){9,}\b/g },
];

export interface Redaction {
  text: string;
  found: { kind: RedactionKind; value: string }[];
}

export function redact(input: string): Redaction {
  const found: Redaction['found'] = [];
  let text = input;
  for (const { kind, pattern } of RULES) {
    text = text.replace(pattern, (value) => {
      found.push({ kind, value });
      return `[${kind}]`;
    });
  }
  return { text, found };
}

/** True if the text contains something that looks like real personal data, ignoring the allowed values. */
export function looksPersonal(text: string, allowed: string[] = []): boolean {
  let rest = text;
  for (const value of allowed) {
    // Allow the fake props in any spacing, e.g. "4821 9930 1174" or "482199301174".
    const digits = value.replace(/\D/g, '');
    rest = rest.split(value).join(' ');
    if (digits.length >= 6) rest = rest.replace(new RegExp(digits.split('').join('[\\s-]?'), 'g'), ' ');
  }
  return redact(rest).found.length > 0;
}
