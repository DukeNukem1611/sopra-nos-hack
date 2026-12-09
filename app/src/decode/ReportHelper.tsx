import { Check, Copy, ExternalLink, FileText, Phone } from 'lucide-react';
import { useState } from 'react';
import type { DecodeChannel, DecodeResult } from '../ai/contract';
import { useT } from '../i18n/t';
import { useProgress } from '../progress/store';

const CHANNEL_NAME: Record<DecodeChannel, string> = {
  sms: 'SMS',
  whatsapp: 'WhatsApp',
  email: 'Email',
  social: 'Instagram / social DM',
  other: 'Other',
};

/**
 * After a scam or suspicious verdict: a complaint the user can paste into cybercrime.gov.in,
 * plus the official places to report. Built on the device from the already-redacted message.
 */
export function ReportHelper({ text, channel, result }: { text: string; channel: DecodeChannel; result: DecodeResult }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const markReported = useProgress((s) => s.markReported);

  // The complaint stays in English: the portals and police work in English or Hindi.
  const complaint = [
    'Complaint: suspected fraud message',
    `Received via: ${CHANNEL_NAME[channel]}`,
    'Date and time received: [add]',
    "Sender's number, ID or link: [add; it was removed for privacy before the check]",
    `Message: "${text.trim()}"`,
    result.flags.length ? `Warning signs: ${result.flags.map((f) => f.tactic).join('; ')}` : '',
    'Money lost: [No / amount, date and transaction ID]',
    'I did not share any OTP, PIN or password. [Edit if you did]',
  ]
    .filter(Boolean)
    .join('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(complaint);
      setCopied(true);
      markReported();
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: the text stays selectable in the box below.
    }
  };

  return (
    <section className="game-end__section report">
      <h2>
        <FileText size={18} /> {t('Report it')}
      </h2>
      <p>{t('Reporting helps block the number and warn others. Here is a complaint ready to paste. Fill in the [add] parts first.')}</p>
      <textarea className="report__text mono" readOnly value={complaint} rows={8} aria-label={t('Complaint text')} />
      <div className="report__actions">
        <button className="btn btn--primary" onClick={copy}>
          {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? t('Copied') : t('Copy complaint')}
        </button>
        <a className="btn btn--ghost" href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" onClick={markReported}>
          {t('Report at cybercrime.gov.in')} <ExternalLink size={14} />
        </a>
        <a className="btn btn--ghost" href="https://sancharsaathi.gov.in/sfc/" target="_blank" rel="noreferrer" onClick={markReported}>
          {t('Report the number on Chakshu')} <ExternalLink size={14} />
        </a>
        <a className="btn btn--ghost report__call" href="tel:1930">
          <Phone size={15} /> {t('Lost money? Call 1930 now')}
        </a>
      </div>
      <p className="hint">{t('If you lost money, call 1930 within the first hour: the sooner you report, the better the chance of freezing it.')}</p>
    </section>
  );
}
