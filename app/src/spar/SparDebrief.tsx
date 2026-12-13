import { ArrowRight, CircleCheck, CircleX, Footprints, Home, RotateCcw, RotateCw, ScanSearch, Siren } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../ai/client';
import type { Debrief, SparEnding, SparTurn } from '../ai/contract';
import { scoreTier } from '../arcade/meta';
import { ShareBar } from '../arcade/ShareBar';
import { ScoreRing } from '../components/ScoreRing';
import { useSettings } from '../i18n/settings';
import { useReadAloud, useT } from '../i18n/t';
import { useProgress } from '../progress/store';
import { SCENARIOS, TACTIC_LABEL, type SparScenario } from './scenarios';

interface Props {
  scenario: SparScenario;
  turns: SparTurn[];
  ending: SparEnding;
  onReplay: () => void;
  onScore: (score: number) => void;
}

/** Asks the AI coach to review the finished chat, then shows the debrief. */
export function SparDebrief({ scenario, turns, ending, onReplay, onScore }: Props) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const [debrief, setDebrief] = useState<Debrief | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const recorded = useRef(false);
  const next = SCENARIOS[(SCENARIOS.indexOf(scenario) + 1) % SCENARIOS.length];

  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    api
      .debrief({ scenarioId: scenario.id, lang, turns, ending }, controller.signal)
      .then((d) => {
        setDebrief(d);
        onScore(d.score);
        // Count the chat once, even if the debrief is fetched again (e.g. after a language switch).
        if (!recorded.current) {
          recorded.current = true;
          useProgress.getState().recordSpar(scenario.id, ending, d);
        }
      })
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setError(e.message);
      });
    return () => controller.abort();
    // Run once per attempt; `onScore` identity is not a reason to re-review.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario.id, lang, turns, ending, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useReadAloud(debrief ? `${t(debrief.title)}. ${t(debrief.summary)}` : null);

  if (error) {
    return (
      <div className="game-end">
        <h1 className="display">{t('The coach could not review this chat')}</h1>
        <p className="lead">{error}</p>
        <div className="game-end__actions">
          <button className="btn btn--primary" onClick={retry}>
            <RotateCw size={16} /> {t('Try again')}
          </button>
          <button className="btn btn--ghost" onClick={onReplay}>
            <RotateCcw size={16} /> {t('Play again')}
          </button>
        </div>
      </div>
    );
  }

  if (!debrief) {
    return (
      <div className="game-end debrief-loading" aria-busy="true">
        <span className="eyebrow">{t(scenario.title)}</span>
        <h1 className="display">{t('Your coach is reading the chat…')}</h1>
        <p className="lead">{t('Spotting the tactics used on you, and the moments you got right.')}</p>
        <div className="skeleton" />
        <div className="skeleton skeleton--short" />
      </div>
    );
  }

  const { tier, label } = scoreTier(debrief.score);

  return (
    <div className={`game-end game-end--${debrief.outcome}`}>
      <div className="game-end__top">
        <ScoreRing score={debrief.score} tier={tier} label={t(label)} />
        <div>
          <span className="eyebrow">{t(scenario.title)}</span>
          <h1 className="display">{t(debrief.title)}</h1>
          <p className="lead">{t(debrief.summary)}</p>
        </div>
      </div>

      <ShareBar
        text={t('I scored {score}/100 against an AI scammer in “{title}”. Can you beat it?', {
          score: debrief.score,
          title: t(scenario.title),
        })}
        path={`/spar/${scenario.id}`}
      />

      {debrief.moments.length > 0 && (
        <section className="game-end__section">
          <h2>{t('Your key moments')}</h2>
          <ul className="review">
            {debrief.moments.map((m, i) => (
              <li key={i} className={m.good ? 'review__item review__item--good' : 'review__item review__item--bad'}>
                {m.good ? <CircleCheck size={20} /> : <CircleX size={20} />}
                <div>
                  <strong>“{m.quote}”</strong>
                  <p>{t(m.note)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {debrief.tactics.length > 0 && (
        <section className="game-end__section">
          <h2>{t('The tricks used on you')}</h2>
          <ul className="flag-cards">
            {debrief.tactics.map((x, i) => (
              <li key={i} className="flag-card">
                <span className="flag-card__icon">
                  <Siren size={18} />
                </span>
                <div>
                  <strong>{t(TACTIC_LABEL[x.tactic])}</strong>
                  <blockquote className="flag-card__quote">“{t(x.quote)}”</blockquote>
                  <p>{t(x.explain)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {debrief.next_time.length > 0 && (
        <section className="game-end__section">
          <h2>
            <Footprints size={18} aria-hidden="true" /> {t('Next time')}
          </h2>
          <ul className="bullets">
            {debrief.next_time.map((tip, i) => (
              <li key={i}>{t(tip)}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="game-end__section">
        <h2>{t('If this happens for real')}</h2>
        <ol className="steps">
          {scenario.respond.map((step, i) => (
            <li key={i}>
              <span className="steps__num">{i + 1}</span>
              <span>{t(step)}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="game-end__actions">
        <button className="btn btn--ghost" onClick={onReplay}>
          <RotateCcw size={16} /> {t('Play again')}
        </button>
        <Link className="btn btn--ghost" to="/decode">
          <ScanSearch size={16} /> {t('Check a real message')}
        </Link>
        <Link className="btn btn--ghost" to="/">
          <Home size={16} /> {t('Home')}
        </Link>
        <Link className="btn btn--primary" to={`/spar/${next.id}`}>
          {t('Next: {title}', { title: t(next.title) })} <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
