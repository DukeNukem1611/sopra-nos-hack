import { CircleHelp, EyeOff, Globe, Home, Lightbulb, Link2, RotateCcw, ScanSearch, ShieldAlert, ShieldCheck, ShieldQuestion, Siren } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../ai/client';
import type { DecodeChannel, DecodeResult, LinkResult, Verdict, WithMode } from '../ai/contract';
import { AccessControls } from '../components/AccessControls';
import { Logo } from '../components/Logo';
import { useSettings } from '../i18n/settings';
import { tx } from '../i18n/dynamic';
import { useReadAloud, useT } from '../i18n/t';
import { analyzeUrl } from '../lib/linkcheck';
import { redact, type Redaction } from '../lib/redact';
import { segment } from '../ui/segment';
import { ReportHelper } from '../decode/ReportHelper';
import { useProgress } from '../progress/store';

const CHANNELS: { id: DecodeChannel; label: string }[] = [
  { id: 'sms', label: 'SMS' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'Email' },
  { id: 'social', label: 'Instagram / social DM' },
  { id: 'other', label: 'Other' },
];

const VERDICT: Record<Verdict, { label: string; tone: string; Icon: typeof ShieldAlert }> = {
  scam: { label: 'Scam', tone: 'bad', Icon: ShieldAlert },
  suspicious: { label: 'Suspicious', tone: 'warn', Icon: ShieldQuestion },
  likely_safe: { label: 'Looks fine', tone: 'good', Icon: ShieldCheck },
  unclear: { label: 'Not sure', tone: 'neutral', Icon: CircleHelp },
};

const GUESSES: Verdict[] = ['scam', 'suspicious', 'likely_safe'];

type Mode = 'message' | 'link';
type AnyResult = WithMode<DecodeResult> | WithMode<LinkResult>;

type Phase =
  | { name: 'form' }
  | { name: 'checking'; sent: Redaction; mode: Mode };

/** /decode: paste a real message or link, guess first, then see what the decoder found and why. */
export function DecodePage() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const [params, setParams] = useSearchParams();
  const mode: Mode = params.get('mode') === 'link' ? 'link' : 'message';
  const setMode = (m: Mode) => {
    setFormError(null);
    setParams(m === 'link' ? { mode: 'link' } : {}, { replace: true });
  };
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [claim, setClaim] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [channel, setChannel] = useState<DecodeChannel>('whatsapp');
  const [phase, setPhase] = useState<Phase>({ name: 'form' });
  const [guess, setGuess] = useState<Verdict | 'skip' | null>(null);
  const [result, setResult] = useState<AnyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);
  useReadAloud(
    phase.name !== 'form'
      ? null
      : mode === 'link'
        ? `${t('Not sure about a link?')} ${t('Paste it here, without opening it. You make your own call first, then see what is off about the address and whether the message’s claims hold up.')}`
        : `${t('Got a message that feels off?')} ${t('Paste it here. You make your own call first, then see every warning sign explained, so you can spot the next one yourself.')}`,
  );

  const canSubmit = mode === 'link' ? url.trim().length >= 4 : text.trim().length >= 8;

  const check = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    abort.current?.abort();
    abort.current = new AbortController();
    const signal = abort.current.signal;
    let sent: Redaction;
    let request: Promise<AnyResult>;
    if (mode === 'link') {
      const a = analyzeUrl(url);
      if (!a.ok) {
        setFormError(t('That does not look like a web address. Paste the whole link, for example https://example.com/page'));
        return;
      }
      // The address is cleaned on the device (no password, query or fragment); what the message said is redacted too.
      const said = claim.trim() ? redact(claim.trim()) : null;
      sent = { text: said ? `${a.display}\n\n${said.text}` : a.display, found: said?.found ?? [] };
      request = api.link({ url: a.display, claim: said?.text, lang }, signal);
    } else {
      sent = redact(text.trim());
      request = api.decode({ text: sent.text, channel, lang }, signal);
    }
    setFormError(null);
    setPhase({ name: 'checking', sent, mode });
    setGuess(null);
    setResult(null);
    setError(null);
    // The request runs while the player makes their own call, so the wait doubles as practice.
    request
      .then((r) => {
        setResult(r);
        useProgress.getState().recordDecode();
      })
      .catch((err: Error) => {
        if (err.name !== 'AbortError') setError(err.message);
      });
  };

  /** Back to the form. "Check another" clears the box; "start over" after an error keeps the text to retry. */
  const reset = (clear: boolean) => {
    abort.current?.abort();
    if (clear) {
      setText('');
      setUrl('');
      setClaim('');
    }
    setPhase({ name: 'form' });
    setResult(null);
    setError(null);
    setGuess(null);
  };

  const shownMode = phase.name === 'checking' ? phase.mode : mode;

  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="topbar__meta">
          <span className="topbar__module">{shownMode === 'link' ? t('Link checker') : t('Message decoder')}</span>
          <span className="topbar__chapter">{shownMode === 'link' ? t('Can you trust this link?') : t('Is this a scam?')}</span>
        </div>
        <AccessControls />
        <Link to="/" className="icon-btn icon-btn--label">
          <Home size={18} />
          <span>{t('Home')}</span>
        </Link>
      </header>

      <main className="page page--game">
        {phase.name === 'form' && (
          <form className="game-intro tone-sky decode-form" onSubmit={check}>
            <span className="game-intro__icon">{mode === 'link' ? <Link2 size={34} /> : <ScanSearch size={34} />}</span>

            <fieldset className="channel-pick">
              <legend>{t('What do you want to check?')}</legend>
              {(['message', 'link'] as const).map((m) => (
                <label key={m} className={mode === m ? 'pill pill--on' : 'pill'}>
                  <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => setMode(m)} />
                  {m === 'message' ? t('A message') : t('A link')}
                </label>
              ))}
            </fieldset>

            {mode === 'message' ? (
              <>
                <h1 className="display">{t('Got a message that feels off?')}</h1>
                <p className="lead">
                  {t('Paste it here. You make your own call first, then see every warning sign explained, so you can spot the next one yourself.')}
                </p>

                <fieldset className="channel-pick">
                  <legend>{t('Where did it come from?')}</legend>
                  {CHANNELS.map((c) => (
                    <label key={c.id} className={channel === c.id ? 'pill pill--on' : 'pill'}>
                      <input type="radio" name="channel" value={c.id} checked={channel === c.id} onChange={() => setChannel(c.id)} />
                      {t(c.label)}
                    </label>
                  ))}
                </fieldset>

                <label className="decode-form__label" htmlFor="decode-text">
                  {t('The message')}
                </label>
                <textarea
                  id="decode-text"
                  className="decode-form__text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={7}
                  maxLength={4000}
                  placeholder={t('e.g. Dear customer, your SBI account will be blocked today. Update KYC now: http://sbi-kyc-update.in')}
                />
                <p className="game-intro__note">
                  <EyeOff size={16} /> {t('Phone numbers, emails, UPI IDs and ID numbers are removed on your device before anything is sent.')}
                </p>
              </>
            ) : (
              <>
                <h1 className="display">{t('Not sure about a link?')}</h1>
                <p className="lead">
                  {t('Paste it here, without opening it. You make your own call first, then see what is off about the address and whether the message’s claims hold up.')}
                </p>

                <label className="decode-form__label" htmlFor="decode-url">
                  {t('The link')}
                </label>
                <input
                  id="decode-url"
                  className="decode-form__text"
                  type="text"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setFormError(null);
                  }}
                  maxLength={600}
                  placeholder="e.g. http://sbi-kyc-update.in/login"
                  aria-invalid={formError ? true : undefined}
                  aria-describedby={formError ? 'decode-url-error' : undefined}
                />
                {formError && (
                  <p id="decode-url-error" className="composer__warning" role="alert">
                    {formError}
                  </p>
                )}

                <label className="decode-form__label" htmlFor="decode-claim">
                  {t('What did the message say about it? (optional)')}
                </label>
                <textarea
                  id="decode-claim"
                  className="decode-form__text"
                  value={claim}
                  onChange={(e) => setClaim(e.target.value)}
                  rows={3}
                  maxLength={1500}
                  placeholder={t('e.g. Your SBI account will be blocked today. Update KYC at this link to avoid closure.')}
                />
                <p className="game-intro__note">
                  <Globe size={16} />{' '}
                  {t('Your device never opens the link. Anything after a “?” is removed first. With the AI on, our server reads the page’s text, only from public sites, so it can judge what the page really says.')}
                </p>
              </>
            )}
            <button className="btn btn--primary btn--xl" type="submit" disabled={!canSubmit}>
              {t('Check it')} {mode === 'link' ? <Link2 size={20} /> : <ScanSearch size={20} />}
            </button>
          </form>
        )}

        {phase.name === 'checking' && (
          <div className="game-stage tone-sky decode">
            {phase.sent.found.length > 0 && (
              <p className="decode__redacted">
                <EyeOff size={15} />{' '}
                {t('Removed before checking: {list}', {
                  list: [...new Set(phase.sent.found.map((f) => f.kind))].join(', '),
                })}
              </p>
            )}

            {guess === null ? (
              <GuessStep text={phase.sent.text} mode={phase.mode} onGuess={setGuess} />
            ) : error ? (
              <div className="spar__error" role="alert">
                <span>{error}</span>
                <button className="btn btn--sm btn--ghost" onClick={() => reset(false)}>
                  <RotateCcw size={14} /> {t('Start over')}
                </button>
              </div>
            ) : !result ? (
              <div aria-busy="true">
                <h2 className="display">{t('Checking…')}</h2>
                <div className="skeleton" />
                <div className="skeleton skeleton--short" />
              </div>
            ) : (
              <DecodeView text={phase.sent.text} result={result} guess={guess} channel={phase.mode === 'link' ? 'other' : channel} />
            )}

            {(result || error || guess !== null) && (
              <div className="game-end__actions">
                <button className="btn btn--ghost" onClick={() => reset(true)}>
                  <RotateCcw size={16} /> {phase.mode === 'link' ? t('Check another link') : t('Check another message')}
                </button>
                <Link className="btn btn--primary" to="/">
                  {t('Practise against an AI scammer')}
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function GuessStep({ text, mode, onGuess }: { text: string; mode: Mode; onGuess: (g: Verdict | 'skip') => void }) {
  const t = useT();
  return (
    <div className="decode__guess">
      <span className="eyebrow">{t('Before you see the answer')}</span>
      <h2 className="display">{mode === 'link' ? t('Would you trust this link?') : t('What is your gut call?')}</h2>
      <div className="artifact decode__message">{text}</div>
      <div className="decode__guess-buttons">
        {GUESSES.map((g) => {
          const { label, Icon, tone } = VERDICT[g];
          return (
            <button key={g} className={`btn btn--lg verdict-btn verdict-btn--${tone}`} onClick={() => onGuess(g)}>
              <Icon size={18} /> {t(label)}
            </button>
          );
        })}
      </div>
      <button className="btn btn--sm btn--ghost" onClick={() => onGuess('skip')}>
        {t('Skip, just show me')}
      </button>
    </div>
  );
}

function DecodeView({ text, result, guess, channel }: { text: string; result: AnyResult; guess: Verdict | 'skip'; channel: DecodeChannel }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const v = VERDICT[result.verdict];
  const flags = result.flags.map((f, i) => ({ id: String(i), snippet: f.snippet }));
  useReadAloud(`${tx(t, result.headline)}. ${tx(t, result.summary)}`);

  const matched = guess !== 'skip' && (guess === result.verdict || (guess !== 'likely_safe' && result.verdict !== 'likely_safe' && result.verdict !== 'unclear'));

  return (
    <div className="decode__result">
      <div className={`verdict verdict--${v.tone}`}>
        <v.Icon size={28} />
        <div>
          <span className="eyebrow">
            {t(v.label)}
            {result.demo && <span className="demo-badge">{t('Demo mode: rule-based check, no AI')}</span>}
          </span>
          <h2 className="display">{tx(t, result.headline)}</h2>
        </div>
      </div>

      {guess !== 'skip' && (
        <p className={`decode__compare ${matched ? 'decode__compare--good' : 'decode__compare--bad'}`}>
          {matched
            ? t('You called it “{guess}”. Your instinct was right.', { guess: t(VERDICT[guess].label) })
            : t('You called it “{guess}”. See what you might have missed below.', { guess: t(VERDICT[guess].label) })}
        </p>
      )}

      <p className="lead">{tx(t, result.summary)}</p>

      {'page' in result && <PageNote result={result} />}

      <div className="artifact decode__message">
        {segment(text, flags).map((seg, i) =>
          seg.flagId ? (
            <button
              key={i}
              className={`rush-flag rush-flag--found ${open === Number(seg.flagId) ? 'rush-flag--open' : ''}`}
              onClick={() => setOpen(Number(seg.flagId))}
            >
              {seg.text}
            </button>
          ) : (
            <span key={i}>{seg.text}</span>
          ),
        )}
      </div>

      {result.flags.length > 0 && (
        <section className="game-end__section">
          <h2>{t('Warning signs')}</h2>
          <ul className="flag-cards">
            {result.flags.map((f, i) => (
              <li key={i} className={`flag-card ${open === i ? 'flag-card--open' : ''}`} onMouseEnter={() => setOpen(i)}>
                <span className="flag-card__icon">
                  <Siren size={18} />
                </span>
                <div>
                  <strong>{tx(t, f.tactic)}</strong>
                  <blockquote className="flag-card__quote">“{f.snippet}”</blockquote>
                  <p>{tx(t, f.why)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="ask-yourself">
        <Lightbulb size={18} aria-hidden="true" />
        <span>
          <strong>{t('Ask yourself next time')}</strong> {tx(t, result.ask_yourself)}
        </span>
      </p>

      <section className="game-end__section">
        <h2>{t('What to do')}</h2>
        <ol className="steps">
          {result.verify_steps.map((step, i) => (
            <li key={i}>
              <span className="steps__num">{i + 1}</span>
              <span>{tx(t, step)}</span>
            </li>
          ))}
        </ol>
      </section>

      {(result.verdict === 'scam' || result.verdict === 'suspicious') && <ReportHelper text={text} channel={channel} result={result} />}

      <p className="hint">{t('This check can be wrong. When in doubt, contact the organisation through its official app or website.')}</p>
    </div>
  );
}

/** What the link checker could and could not see, so the player knows how far to trust the answer. */
function PageNote({ result }: { result: WithMode<LinkResult> }) {
  const t = useT();
  return (
    <div className="page-note">
      <p>
        <Globe size={16} aria-hidden="true" />{' '}
        {result.page === 'read'
          ? t('We read the page: “{title}”.', { title: result.page_title || result.host })
          : result.page === 'skipped'
            ? t('Demo mode checks the address only. It does not open the page or judge what the message claimed.')
            : t('We could not open the page, so this check is based on the address alone.')}
        {result.landed_on && ` ${t('The link sent us on to {host}.', { host: result.landed_on })}`}
      </p>
      {result.claim_check && (
        <p>
          <strong>{t('About what the message claimed:')}</strong> {result.claim_check}
        </p>
      )}
    </div>
  );
}
