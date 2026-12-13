import { Ban, Lightbulb, LogOut, MessageCircle, RotateCw, Send, Smartphone, Video } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { api } from '../ai/client';
import type { SparEnding, SparTurn } from '../ai/contract';
import { prefersReducedMotion } from '../arcade/meta';
import { useSettings } from '../i18n/settings';
import { useReadAloud, useT } from '../i18n/t';
import { looksPersonal, redact } from '../lib/redact';
import { MAX_MESSAGE, MAX_TURNS, TACTIC_LABEL, type SparScenario, type Tactic } from './scenarios';

interface Props {
  scenario: SparScenario;
  /** Show the coach's tactic labels under each scammer message. */
  coach: boolean;
  onEnd: (turns: SparTurn[], ending: SparEnding) => void;
}

interface Note {
  tactic: Tactic;
  note: string;
}

const HEAD_ICON = { whatsapp: MessageCircle, telegram: Send, call: Video } as const;

/** Free-text chat against the AI scammer. The browser owns the transcript; the server is stateless. */
export function SparChat({ scenario, coach, onEnd }: Props) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const [turns, setTurns] = useState<SparTurn[]>([{ role: 'scammer', text: scenario.opener }]);
  const [notes, setNotes] = useState<Record<number, Note>>({ 0: { tactic: scenario.openerTactic, note: scenario.openerNote } });
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const [demo, setDemo] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const reduced = useMemo(prefersReducedMotion, []);

  const playerTurns = turns.filter((x) => x.role === 'player').length;
  const lastScammer = [...turns].reverse().find((x) => x.role === 'scammer');
  useReadAloud(lastScammer ? t(lastScammer.text) : null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }, [turns, pending, reduced]);

  useEffect(() => () => abort.current?.abort(), []);

  // Details the player may type freely: the fake props, plus anything the scammer sent (a UPI ID, a code).
  const allowed = useMemo(
    () => [
      ...scenario.props.map((p) => p.value),
      ...turns.filter((x) => x.role === 'scammer').flatMap((x) => redact(x.text).found.map((f) => f.value)),
    ],
    [scenario, turns],
  );

  const finish = (final: SparTurn[], ending: SparEnding, delay = 0) => {
    setEnded(true);
    setTimeout(() => onEnd(final, ending), reduced ? 0 : delay);
  };

  const request = async (history: SparTurn[]) => {
    setPending(true);
    setError(null);
    abort.current = new AbortController();
    try {
      const reply = await api.spar({ scenarioId: scenario.id, lang, turns: history }, abort.current.signal);
      setDemo(reply.demo);
      const next = reply.reply.trim() ? [...history, { role: 'scammer' as const, text: reply.reply.trim() }] : history;
      setTurns(next);
      if (reply.reply.trim()) setNotes((n) => ({ ...n, [next.length - 1]: { tactic: reply.tactic, note: reply.tactic_note } }));
      if (reply.status !== 'ongoing') finish(next, reply.status === 'user_fell' ? 'fell' : 'resisted', 2200);
      else if (next.filter((x) => x.role === 'player').length >= MAX_TURNS) finish(next, 'timeout', 1800);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message);
    } finally {
      setPending(false);
    }
  };

  const send = (e?: FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || pending || ended) return;
    if (text.length > MAX_MESSAGE) {
      setWarning(t('Keep it under {n} characters.', { n: MAX_MESSAGE }));
      return;
    }
    if (looksPersonal(text, allowed)) {
      setWarning(t('That looks like a real phone number, email or ID. Only use the fake details shown in this game.'));
      return;
    }
    setWarning(null);
    setDraft('');
    const history = [...turns, { role: 'player' as const, text }];
    setTurns(history);
    void request(history);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const block = () => {
    abort.current?.abort();
    finish([...turns, { role: 'player', text: t('[Blocks and reports the number]') }], 'blocked');
  };

  const leave = () => {
    abort.current?.abort();
    finish(turns, 'quit');
  };

  const HeadIcon = HEAD_ICON[scenario.channel];

  return (
    <div className={`spar chat chat--${scenario.channel === 'call' ? 'call' : 'group'}`}>
      <div className="chat__head">
        <span className="chat__avatar">
          <HeadIcon size={20} />
        </span>
        <div className="chat__who">
          <strong>{t(scenario.contact.name)}</strong>
          <span>{t(scenario.contact.detail)}</span>
        </div>
        {demo && (
          <span className="demo-badge" title={t('No AI is connected yet. Replies are scripted.')}>
            {t('Demo mode')}
          </span>
        )}
        <span className="spar__turns mono" title={t('Your replies so far')}>
          {playerTurns}/{MAX_TURNS}
        </span>
      </div>

      <details className="spar__props" open>
        <summary>
          <Smartphone size={15} /> {t('On your phone (all fake)')}
        </summary>
        <dl>
          {scenario.props.map((p) => (
            <div key={p.label}>
              <dt>{t(p.label)}</dt>
              <dd className="mono">{p.value}</dd>
            </div>
          ))}
        </dl>
      </details>

      <div className="chat__log" aria-live="polite">
        {turns.map((turn, i) =>
          turn.role === 'player' ? (
            <div key={i} className="bubble bubble--me">
              {turn.text}
            </div>
          ) : (
            <div key={i} className="spar__group">
              {t(turn.text).split('\n').filter(Boolean).map((line, j) => (
                <div key={j} className="bubble bubble--them">
                  {j === 0 && <span className="bubble__from">{t(scenario.contact.name)}</span>}
                  {line}
                </div>
              ))}
              {coach && notes[i] && (
                <p className="coach-chip">
                  <Lightbulb size={14} aria-hidden="true" />
                  <strong>{t(TACTIC_LABEL[notes[i].tactic])}</strong> {t(notes[i].note)}
                </p>
              )}
            </div>
          ),
        )}
        {pending && (
          <div className="bubble bubble--them bubble--typing" aria-label={t('{name} is typing', { name: t(scenario.contact.name) })}>
            <span />
            <span />
            <span />
          </div>
        )}
        {error && (
          <div className="spar__error" role="alert">
            <span>{error}</span>
            <button className="btn btn--sm btn--ghost" onClick={() => void request(turns)}>
              <RotateCw size={14} /> {t('Retry')}
            </button>
          </div>
        )}
        {ended && <p className="chat__system">{t('Chat ended. Your coach is reviewing it…')}</p>}
        <div ref={endRef} />
      </div>

      {!ended && (
        <>
          <form className="composer" onSubmit={send}>
            <label className="sr-only" htmlFor="spar-draft">
              {t('Your reply')}
            </label>
            <textarea
              id="spar-draft"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKey}
              rows={2}
              maxLength={MAX_MESSAGE + 50}
              placeholder={t('Reply in your own words…')}
              // readOnly, not disabled: disabling drops focus and closes the phone keyboard after every send.
              readOnly={pending}
              aria-busy={pending}
            />
            <button className="btn btn--primary composer__send" type="submit" disabled={pending || !draft.trim()} aria-label={t('Send')}>
              <Send size={18} />
            </button>
          </form>
          {warning && (
            <p className="composer__warning" role="alert">
              {warning}
            </p>
          )}
          <div className="spar__actions">
            <button className="btn btn--sm btn--ghost spar__block" onClick={block}>
              <Ban size={15} /> {t('Block & report')}
            </button>
            {/* Ignoring and leaving without replying is the safest real-world move, so it is always available. */}
            <button className="btn btn--sm btn--ghost" onClick={leave}>
              <LogOut size={15} /> {playerTurns > 0 ? t('Leave the chat') : t('Ignore and leave')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
