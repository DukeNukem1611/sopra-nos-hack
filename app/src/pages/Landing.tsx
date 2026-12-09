import { ArrowRight, Award, BookMarked, Bot, Fish, Gauge, Gamepad2, Play, RotateCcw, ScanSearch, ShieldAlert, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GAMES } from '../arcade/games';
import { GAME_ICON, useArcadeStore } from '../arcade/meta';
import { useCheckStore } from '../check/store';
import { AccessControls } from '../components/AccessControls';
import { ConfirmButton } from '../components/ConfirmButton';
import { InstallButton } from '../components/InstallButton';
import { Logo } from '../components/Logo';
import { HERO } from '../i18n/hero';
import { useProgress } from '../progress/store';
import { useSettings } from '../i18n/settings';
import { useT } from '../i18n/t';
import { SCENARIO_ICON } from '../spar/icons';
import { SCENARIOS } from '../spar/scenarios';

/** Home: three ways in. Spar (practise), Decode (real life), Games (quick drills). */
export function Landing() {
  const { best, clear } = useArcadeStore();
  const clearChecks = useCheckStore((s) => s.clear);
  const lang = useSettings((s) => s.lang);
  const t = useT();

  const clearProgress = useProgress((s) => s.clear);
  const restart = () => {
    clear();
    clearChecks();
    clearProgress();
  };
  const [pre, markA, mid, markB, post] = HERO[lang];

  return (
    <div className="home">
      <Fish className="home__watermark" strokeWidth={2.2} aria-hidden="true" />
      <header className="home__top">
        <Logo />
        <nav className="home__nav" aria-label="Main">
          <Link to="/decode">
            <ScanSearch size={16} /> {t('Decode a message')}
          </Link>
          <Link to="/check">
            <Gauge size={16} /> {t('Self-check')}
          </Link>
          <Link to="/library">
            <BookMarked size={16} /> {t('Library')}
          </Link>
          <Link to="/progress">
            <Award size={16} /> {t('Progress')}
          </Link>
          <InstallButton />
          <AccessControls />
        </nav>
      </header>

      <main className="home__main">
        <h1 className="home__title">
          {pre}
          <mark className="home__mark home__mark--coral">{markA}</mark>
          {mid}
          <mark className="home__mark home__mark--brand">{markB}</mark>
          {post}
        </h1>
        <p className="home__lede">
          {t('Practise against an AI that talks like a real scammer, learn the tricks it uses on you, then check the messages you really get.')}
        </p>

        <section aria-labelledby="spar-title" className="home__block">
          <div className="home__head">
            <div>
              <h2 id="spar-title">
                <Bot size={20} aria-hidden="true" /> {t('Spar with an AI scammer')}
              </h2>
              <p>{t('No multiple choice. Reply in your own words; it adapts, pushes and dodges like the real thing.')}</p>
            </div>
          </div>
          <ol className="game-tiles game-tiles--wide">
            {SCENARIOS.map((s) => {
              const Icon = SCENARIO_ICON[s.icon];
              const score = best[`spar:${s.id}`];
              return (
                <li key={s.id}>
                  <Link to={`/spar/${s.id}`} className={`game-tile tone-${s.tone}`}>
                    <span className="game-tile__icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={2} />
                    </span>
                    <span className="game-tile__title">{t(s.title)}</span>
                    <span className="game-tile__short">{t(s.short)}</span>
                    <span className="game-tile__foot">
                      <span className="game-tile__play">
                        <Play size={11} fill="currentColor" /> {t('Start chat')}
                      </span>
                      {score !== undefined && (
                        <span className="game-tile__best">
                          <Star size={12} fill="currentColor" /> {score}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <Link to="/decode" className="decode-cta tone-sky">
          <span className="game-tile__icon" aria-hidden="true">
            <ScanSearch size={24} />
          </span>
          <span>
            <strong>{t('Got a message that feels off?')}</strong>
            <span>{t('Paste it in. Make your own call first, then see every warning sign explained.')}</span>
          </span>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>

        <section aria-labelledby="play-title" className="home__block">
          <div className="home__head">
            <div>
              <h2 id="play-title">
                <Gamepad2 size={20} aria-hidden="true" /> {t('Two-minute scam games')}
              </h2>
              <p>{t('Quick drills you can forward to friends and family.')}</p>
            </div>
            <Link to="/check" className="home__start">
              <Gauge size={14} /> {t('Take the before/after self-check')} <ArrowRight size={14} />
            </Link>
          </div>
          <ol className="game-tiles">
            {GAMES.map((g) => {
              const Icon = GAME_ICON[g.icon];
              return (
                <li key={g.id}>
                  <Link to={`/arcade/${g.id}`} className={`game-tile tone-${g.tone}`} title={t(g.short)}>
                    <span className="game-tile__icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={2} />
                    </span>
                    <span className="game-tile__title">{t(g.title)}</span>
                    <span className="sr-only">{t(g.short)}</span>
                    <span className="game-tile__foot">
                      <span className="game-tile__play">
                        <Play size={11} fill="currentColor" /> {t('Play')}
                      </span>
                      {best[g.id] !== undefined && (
                        <span className="game-tile__best">
                          <Star size={12} fill="currentColor" /> {best[g.id]}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      </main>

      <footer className="home__foot">
        <p>
          <ShieldCheck size={14} aria-hidden="true" /> {t('Everything here is simulated. No sign-up, and your chats are not stored.')}
        </p>
        <p className="home__foot-alert">
          <ShieldAlert size={14} aria-hidden="true" /> {t('Lost money to a scam? In India, call')} <strong>1930</strong>.
        </p>
      </footer>

      <ConfirmButton
        className="home__restart"
        onConfirm={restart}
        confirmLabel={
          <>
            <RotateCcw size={15} /> {t('Click again: delete all scores')}
          </>
        }
      >
        <RotateCcw size={15} /> {t('Reset scores')}
      </ConfirmButton>
    </div>
  );
}
