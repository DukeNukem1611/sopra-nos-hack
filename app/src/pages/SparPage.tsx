import { ArrowRight, Bot, Clock, Home, Lightbulb, ShieldCheck, Smartphone } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import type { SparEnding, SparTurn } from '../ai/contract';
import { useArcadeStore } from '../arcade/meta';
import { AccessControls } from '../components/AccessControls';
import { Logo } from '../components/Logo';
import { useReadAloud, useT } from '../i18n/t';
import { SCENARIO_ICON } from '../spar/icons';
import { SparChat } from '../spar/SparChat';
import { SparDebrief } from '../spar/SparDebrief';
import { getScenario, MAX_TURNS, type SparScenario } from '../spar/scenarios';

type Phase = { name: 'intro' } | { name: 'play' } | { name: 'review'; turns: SparTurn[]; ending: SparEnding };

/** /spar/:scenarioId: free-text practice against an AI scammer, then a coach's debrief. */
export function SparPage() {
  const { scenarioId = '' } = useParams();
  const scenario = getScenario(scenarioId);
  const record = useArcadeStore((s) => s.record);
  const [phase, setPhase] = useState<Phase>({ name: 'intro' });
  const [coach, setCoach] = useState(true);
  const [run, setRun] = useState(0);
  const t = useT();

  useEffect(() => {
    setPhase({ name: 'intro' });
    window.scrollTo(0, 0);
  }, [scenarioId]);

  const end = useCallback((turns: SparTurn[], ending: SparEnding) => {
    setPhase({ name: 'review', turns, ending });
    window.scrollTo(0, 0);
  }, []);

  const onScore = useCallback((score: number) => record(`spar:${scenarioId}`, score), [record, scenarioId]);

  if (!scenario) return <Navigate to="/" replace />;

  const play = () => {
    setRun((n) => n + 1);
    setPhase({ name: 'play' });
    window.scrollTo(0, 0);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="topbar__meta">
          <span className="topbar__module">{t('Spar with an AI scammer')}</span>
          <span className="topbar__chapter">{t(scenario.title)}</span>
        </div>
        <AccessControls />
        <Link to="/" className="icon-btn icon-btn--label">
          <Home size={18} />
          <span>{t('Home')}</span>
        </Link>
      </header>

      <main className="page page--game">
        {phase.name === 'intro' && <SparIntro scenario={scenario} coach={coach} setCoach={setCoach} onStart={play} />}
        {phase.name === 'play' && (
          <div className={`game-stage tone-${scenario.tone}`} key={run}>
            <SparChat scenario={scenario} coach={coach} onEnd={end} />
          </div>
        )}
        {phase.name === 'review' && (
          <SparDebrief scenario={scenario} turns={phase.turns} ending={phase.ending} onReplay={play} onScore={onScore} />
        )}
      </main>
    </div>
  );
}

interface IntroProps {
  scenario: SparScenario;
  coach: boolean;
  setCoach: (on: boolean) => void;
  onStart: () => void;
}

function SparIntro({ scenario, coach, setCoach, onStart }: IntroProps) {
  const Icon = SCENARIO_ICON[scenario.icon];
  const best = useArcadeStore((s) => s.best[`spar:${scenario.id}`]);
  const t = useT();
  useReadAloud(`${t(scenario.title)}. ${t(scenario.tagline)}`);

  return (
    <div className={`game-intro tone-${scenario.tone}`}>
      <span className="game-intro__icon">
        <Icon size={34} />
      </span>
      <span className="eyebrow">
        <Bot size={13} /> {t('AI sparring')} · <Clock size={13} /> {t('{n} min', { n: scenario.minutes })}
      </span>
      <h1 className="display">{t(scenario.title)}</h1>
      <p className="lead">{t(scenario.tagline)}</p>

      <ul className="intro-rules">
        <li>{t('An AI plays the scammer. Reply in your own words, the way you really would.')}</li>
        <li>{t('It adapts to you: hesitate and it pushes harder, ask questions and it dodges.')}</li>
        <li>{t('Up to {n} replies. Then your coach shows you every trick that was used.', { n: MAX_TURNS })}</li>
      </ul>

      <div className="intro-props">
        <strong>
          <Smartphone size={15} /> {t('For this game, your phone holds these fake details')}
        </strong>
        <dl>
          {scenario.props.map((p) => (
            <div key={p.label}>
              <dt>{t(p.label)}</dt>
              <dd className="mono">{p.value}</dd>
            </div>
          ))}
        </dl>
        <p>{t('Never type your real phone number, passwords or ID numbers. The game blocks anything that looks real.')}</p>
      </div>

      <label className="toggle">
        <input type="checkbox" checked={coach} onChange={(e) => setCoach(e.target.checked)} />
        <span>
          <Lightbulb size={15} /> <strong>{t('Coach mode')}</strong> {t('names each trick as it happens. Turn it off to test yourself.')}
        </span>
      </label>

      <button className="btn btn--primary btn--xl" onClick={onStart}>
        {t('Start the chat')} <ArrowRight size={20} />
      </button>
      {best !== undefined && <p className="hint">{t('Your best: {n}/100', { n: best })}</p>}
      <p className="game-intro__note">
        <ShieldCheck size={16} /> {t('A practice simulation. Your chat is not stored, and no account is needed.')}
      </p>
    </div>
  );
}
