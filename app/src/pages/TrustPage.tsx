import { ArrowRight, Bot, Check, CircleHelp, Home, Lightbulb, RotateCcw, ShieldCheck, TriangleAlert, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AccessControls } from '../components/AccessControls';
import { Logo } from '../components/Logo';
import { useReadAloud, useT } from '../i18n/t';
import { useProgress } from '../progress/store';
import { scoreCard, TOTAL_CLAIMS, TRUST_CARDS, type ClaimStatus } from '../trust/cards';

const MARK: Record<ClaimStatus, { label: string; tone: string; Icon: typeof Check }> = {
  fine: { label: 'Fine', tone: 'good', Icon: Check },
  check: { label: 'Check it', tone: 'warn', Icon: TriangleAlert },
  wrong: { label: 'Wrong', tone: 'bad', Icon: X },
};

/**
 * /trust: the Trust Lab. Players read AI answers that sound equally sure of themselves and tap the claims
 * they would check. Some are invented, outdated or flattering; some are fine. Scoring rewards both catching
 * the bad claims and leaving the good ones alone, so the lesson is calibrated trust, not blanket doubt.
 */
export function TrustPage() {
  const t = useT();
  const recordTrust = useProgress((s) => s.recordTrust);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Set<number>[]>(() => TRUST_CARDS.map(() => new Set<number>()));
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);

  const card = TRUST_CARDS[index];
  const picked = picks[index];
  useReadAloud(
    !started
      ? `${t('Can you trust what the bot says?')}. ${t('AI chatbots are useful, and they are also wrong in confident ways. Here are {n} answers. Every one sounds equally sure of itself. Tap the claims you would check before relying on them.', { n: TRUST_CARDS.length })}`
      : done
        ? null
        : `${t('You asked:')} ${t(card.ask)} ${card.claims.map((c) => t(c.text.trim())).join(' ')}`,
  );

  const toggle = (i: number) => {
    if (revealed) return;
    setPicks((all) =>
      all.map((set, k) => {
        if (k !== index) return set;
        const next = new Set(set);
        if (next.has(i)) next.delete(i);
        else next.add(i);
        return next;
      }),
    );
  };

  const next = () => {
    if (index + 1 < TRUST_CARDS.length) {
      setIndex(index + 1);
      setRevealed(false);
      return;
    }
    const correct = TRUST_CARDS.reduce((n, c, k) => n + scoreCard(c, picks[k]).correct, 0);
    recordTrust((correct / TOTAL_CLAIMS) * 100);
    setDone(true);
  };

  const restart = () => {
    setPicks(TRUST_CARDS.map(() => new Set<number>()));
    setIndex(0);
    setRevealed(false);
    setDone(false);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="topbar__meta">
          <span className="topbar__module">{t('Trust Lab')}</span>
          <span className="topbar__chapter">
            {started && !done ? t('Answer {n} of {total}', { n: index + 1, total: TRUST_CARDS.length }) : t('Can you trust the bot?')}
          </span>
        </div>
        <AccessControls />
        <Link to="/" className="icon-btn icon-btn--label">
          <Home size={18} />
          <span>{t('Home')}</span>
        </Link>
      </header>

      <main className="page page--game">
        {!started && (
          <div className="game-intro tone-violet">
            <span className="game-intro__icon">
              <Bot size={34} />
            </span>
            <h1 className="display">{t('Can you trust what the bot says?')}</h1>
            <p className="lead">
              {t('AI chatbots are useful, and they are also wrong in confident ways. Here are {n} answers. Every one sounds equally sure of itself. Tap the claims you would check before relying on them.', { n: TRUST_CARDS.length })}
            </p>
            <ul className="intro-rules">
              <li>{t('Some answers have invented sources, flattery, wrong sums or out-of-date facts.')}</li>
              <li>{t('Some claims are fine. Checking everything is not the skill; knowing what to check is.')}</li>
              <li>{t('One answer has nothing wrong at all.')}</li>
            </ul>
            <p className="game-intro__note">
              <ShieldCheck size={16} /> {t('These answers are written for this game, not produced live by a chatbot. Nothing is sent anywhere.')}
            </p>
            <button className="btn btn--primary btn--xl" onClick={() => setStarted(true)}>
              {t('Start')} <ArrowRight size={20} />
            </button>
          </div>
        )}

        {started && !done && (
          <div className="game-stage tone-violet trust">
            <span className="eyebrow">{t(card.topic)}</span>

            <div className="trust-chat">
              <p className="trust-q">
                <span className="sr-only">{t('You asked:')} </span>
                {t(card.ask)}
              </p>
              <p className="trust-a" aria-label={t('The bot’s answer')}>
                <Bot size={16} className="trust-a__icon" aria-hidden="true" />
                {card.claims.map((c, i) => {
                  const on = picked.has(i);
                  const state = revealed ? `trust-claim--${c.status}` : on ? 'trust-claim--picked' : '';
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`trust-claim ${state}`}
                      aria-pressed={on}
                      aria-disabled={revealed}
                      onClick={() => toggle(i)}
                    >
                      {t(c.text.trim())}
                      {c.text.slice(c.text.trimEnd().length)}
                    </button>
                  );
                })}
              </p>
            </div>

            {!revealed ? (
              <div className="trust__actions">
                <p className="hint">{t('Tap the claims you would check before relying on them. Tap again to undo.')}</p>
                <button className="btn btn--primary btn--lg" onClick={() => setRevealed(true)}>
                  {picked.size === 0 ? t('Nothing to check here') : t('Check my picks ({n})', { n: picked.size })} <ArrowRight size={18} />
                </button>
              </div>
            ) : (
              <Reveal index={index} onNext={next} />
            )}
          </div>
        )}

        {done && <Summary picks={picks} onRestart={restart} />}
      </main>
    </div>
  );

  function Reveal({ index: i, onNext }: { index: number; onNext: () => void }) {
    const c = TRUST_CARDS[i];
    const s = scoreCard(c, picks[i]);
    const last = i + 1 === TRUST_CARDS.length;
    return (
      <div className="trust__reveal">
        <p className={`decode__compare ${s.correct === c.claims.length ? 'decode__compare--good' : 'decode__compare--bad'}`}>
          {s.problems === 0
            ? s.overChecked === 0
              ? t('Right call: nothing in this answer needed checking.')
              : t('This answer was fine. You flagged {n}, but not everything needs checking.', { n: s.overChecked })
            : t('You caught {c} of {p} problems.', { c: s.caught, p: s.problems }) +
              (s.overChecked ? ` ${t('You also flagged {n} that was fine.', { n: s.overChecked })}` : '')}
        </p>
        <ul className="flag-cards">
          {c.claims.map((claim, k) => {
            const m = MARK[claim.status];
            const flagged = picks[i].has(k);
            const note =
              claim.status === 'fine' ? (flagged ? t('You flagged it, but it was fine.') : '') : flagged ? t('You caught this.') : t('You missed this.');
            return (
              <li key={k} className={`flag-card trust-result trust-result--${m.tone}`}>
                <span className="flag-card__icon">
                  <m.Icon size={18} />
                </span>
                <div>
                  <strong>
                    {t(m.label)}
                    {note && <span className="trust-result__note"> · {note}</span>}
                  </strong>
                  <blockquote className="flag-card__quote">“{t(claim.text.trim())}”</blockquote>
                  <p>{t(claim.why)}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="ask-yourself">
          <Lightbulb size={18} aria-hidden="true" />
          <span>
            <strong>{t('How to check')}</strong> {t(c.how)}
          </span>
        </p>
        <button className="btn btn--primary btn--lg" onClick={onNext}>
          {last ? t('See my results') : t('Next answer')} <ArrowRight size={18} />
        </button>
      </div>
    );
  }
}

function Summary({ picks, onRestart }: { picks: Set<number>[]; onRestart: () => void }) {
  const t = useT();
  const scores = TRUST_CARDS.map((c, k) => scoreCard(c, picks[k]));
  const correct = scores.reduce((n, s) => n + s.correct, 0);
  const caught = scores.reduce((n, s) => n + s.caught, 0);
  const problems = scores.reduce((n, s) => n + s.problems, 0);
  const over = scores.reduce((n, s) => n + s.overChecked, 0);
  const percent = Math.round((correct / TOTAL_CLAIMS) * 100);
  const missed = problems - caught;

  const verdict =
    percent >= 85
      ? t('Well calibrated')
      : missed > over
        ? t('A little too trusting')
        : over > missed
          ? t('A little too suspicious')
          : t('Getting there');
  const detail =
    missed > over
      ? t('You let {n} bad claims through. Chatbots sound sure even when they are wrong, so a confident tone is a reason to check, not to relax.', { n: missed })
      : over > missed
        ? t('You flagged {n} claims that were fine. Doubting everything is as unhelpful as trusting everything: spend your checking where a mistake would cost you.', { n: over })
        : t('You caught {c} of {p} bad claims and left the good ones alone.', { c: caught, p: problems });
  useReadAloud(`${verdict}. ${detail}`);

  return (
    <div className="game-end tone-violet">
      <div className="game-end__top">
        <div>
          <span className="eyebrow">{t('Your result')}</span>
          <h1 className="display">{verdict}</h1>
          <p className="lead">{t('You judged {c} of {n} claims correctly ({p}%).', { c: correct, n: TOTAL_CLAIMS, p: percent })}</p>
          <p>{detail}</p>
        </div>
      </div>

      <section className="game-end__section">
        <h2>
          <CircleHelp size={18} /> {t('Habits for next time')}
        </h2>
        <ul className="bullets">
          {TRUST_CARDS.map((c) => (
            <li key={c.id}>{t(c.habit)}</li>
          ))}
          <li>{t('Sounding sure is not evidence. Confidence is a style, not a source.')}</li>
        </ul>
      </section>

      <div className="game-end__actions">
        <button className="btn btn--ghost" onClick={onRestart}>
          <RotateCcw size={16} /> {t('Play again')}
        </button>
        <Link className="btn btn--ghost" to="/decode?mode=link">
          {t('Check a link')}
        </Link>
        <Link className="btn btn--primary" to="/">
          {t('Practise against an AI scammer')}
        </Link>
      </div>
    </div>
  );
}
