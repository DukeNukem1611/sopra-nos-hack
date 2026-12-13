import { Award, Ban, Eye, Newspaper, FileText, Gamepad2, Home, Lock, MessagesSquare, Scale, ScanSearch, ShieldCheck, TrendingUp, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GAMES } from '../arcade/games';
import { GAME_ICON, useArcadeStore } from '../arcade/meta';
import { useCheckStore } from '../check/store';
import { AccessControls } from '../components/AccessControls';
import { Logo } from '../components/Logo';
import { useReadAloud, useT } from '../i18n/t';
import { useProgress } from '../progress/store';
import { SCENARIO_ICON } from '../spar/icons';
import { SCENARIOS, TACTICS, TACTIC_HINT, TACTIC_LABEL } from '../spar/scenarios';

interface Badge {
  id: string;
  Icon: typeof Award;
  name: string;
  how: string;
  earned: boolean;
}

/** /progress: badges, the tactics you have faced and your best scores. Everything is read from this device. */
export function ProgressPage() {
  const t = useT();
  useReadAloud(`${t('Your progress')}. ${t('Everything here is saved only on this device. Nothing is sent anywhere.')}`);
  const best = useArcadeStore((s) => s.best);
  const { before, after } = useCheckStore();
  const p = useProgress();
  const seen = TACTICS.filter((x) => (p.tactics[x] ?? 0) > 0);
  const gamesPlayed = GAMES.filter((g) => best[g.id] !== undefined).length;

  const badges: Badge[] = [
    { id: 'first', Icon: MessagesSquare, name: 'First sparring', how: 'Finish a chat with the AI scammer.', earned: p.played.length > 0 },
    { id: 'off-hook', Icon: ShieldCheck, name: 'Off the hook', how: 'Get out of a chat safely.', earned: p.safe.length > 0 },
    { id: 'blocker', Icon: Ban, name: 'Blocker', how: 'Block and report a scammer.', earned: p.blocks > 0 },
    { id: 'all-chats', Icon: Trophy, name: 'Seen them all', how: 'Finish all six chats.', earned: SCENARIOS.every((s) => p.played.includes(s.id)) },
    { id: 'spotter', Icon: Eye, name: 'Tactic spotter', how: 'Face 8 different tactics.', earned: seen.length >= 8 },
    { id: 'decoder', Icon: ScanSearch, name: 'Decoder', how: 'Check 3 real messages.', earned: p.decodes >= 3 },
    { id: 'reporter', Icon: FileText, name: 'Reporter', how: 'Copy or open a report for a scam message.', earned: p.reports > 0 },
    { id: 'gamer', Icon: Gamepad2, name: 'Quick learner', how: 'Play all four quick games.', earned: gamesPlayed === GAMES.length },
    { id: 'sharper', Icon: TrendingUp, name: 'Sharper than before', how: 'Score higher in the after-check than the before-check.', earned: !!before && !!after && after.correct > before.correct },
    { id: 'calibrated', Icon: Scale, name: 'Calibrated', how: 'Judge 85% of the claims in the Trust Lab correctly.', earned: p.trustBest >= 85 },
    { id: 'feed-aware', Icon: Newspaper, name: 'Feed aware', how: 'Judge 85% of the posts in the Feed Lab correctly.', earned: (p.feedBest ?? 0) >= 85 },
  ];
  const earned = badges.filter((b) => b.earned).length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="topbar__meta">
          <span className="topbar__module">{t('Your progress')}</span>
          <span className="topbar__chapter">{t('{n} of {total} badges', { n: earned, total: badges.length })}</span>
        </div>
        <AccessControls />
        <Link to="/" className="icon-btn icon-btn--label">
          <Home size={18} />
          <span>{t('Home')}</span>
        </Link>
      </header>

      <main className="page progress">
        <h1 className="display">{t('Your progress')}</h1>
        <p className="lead">{t('Everything here is saved only on this device. Nothing is sent anywhere.')}</p>

        <section className="progress__section">
          <h2>
            <Award size={18} /> {t('Badges')}
          </h2>
          <ul className="awards">
            {badges.map((b) => (
              <li key={b.id} className={b.earned ? 'award award--earned' : 'award'}>
                <span className="award__icon">{b.earned ? <b.Icon size={22} /> : <Lock size={18} />}</span>
                <strong>{t(b.name)}</strong>
                <span>{t(b.how)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="progress__section">
          <h2>
            <Eye size={18} /> {t('Tactics you have faced: {n} of {total}', { n: seen.length, total: TACTICS.length })}
          </h2>
          <ul className="tactic-grid">
            {TACTICS.map((x) => {
              const n = p.tactics[x] ?? 0;
              return (
                <li key={x} className={n ? 'tactic tactic--seen' : 'tactic'}>
                  <strong>{t(TACTIC_LABEL[x])}</strong>
                  <span>{t(TACTIC_HINT[x])}</span>
                  <em>{n ? t('Faced {n}×', { n }) : t('Not yet')}</em>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="progress__section">
          <h2>
            <Trophy size={18} /> {t('Best scores')}
          </h2>
          <ul className="score-list">
            {SCENARIOS.map((s) => {
              const Icon = SCENARIO_ICON[s.icon];
              const score = best[`spar:${s.id}`];
              return (
                <li key={s.id}>
                  <Link to={`/spar/${s.id}`} className={`score-row tone-${s.tone}`}>
                    <span className="game-tile__icon">
                      <Icon size={18} />
                    </span>
                    <span>{t(s.title)}</span>
                    <b className="mono">{score === undefined ? '–' : `${score}/100`}</b>
                  </Link>
                </li>
              );
            })}
            {GAMES.map((g) => {
              const Icon = GAME_ICON[g.icon];
              const score = best[g.id];
              return (
                <li key={g.id}>
                  <Link to={`/arcade/${g.id}`} className={`score-row tone-${g.tone}`}>
                    <span className="game-tile__icon">
                      <Icon size={18} />
                    </span>
                    <span>{t(g.title)}</span>
                    <b className="mono">{score === undefined ? '–' : `${score}/100`}</b>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="progress__check">
            {before
              ? after
                ? t('Self-check: {b} of {n} before, {a} of {n} after.', { b: before.correct, a: after.correct, n: after.total })
                : t('Self-check: {b} of {n} before. Take the after-check once you have played.', { b: before.correct, n: before.total })
              : t('You have not taken the self-check yet.')}{' '}
            <Link to="/check">{t('Go to the self-check')}</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
