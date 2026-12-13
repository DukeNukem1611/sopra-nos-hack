import { ArrowRight, Award, BookMarked, Bot, Fish, Gauge, Gamepad2, Link2, Newspaper, Play, RotateCcw, Scale, ScanSearch, ShieldAlert, ShieldCheck, Star } from 'lucide-react';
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
import { useReadAloud, useT } from '../i18n/t';
import { SCENARIO_ICON } from '../spar/icons';
import { SCENARIOS } from '../spar/scenarios';

/** Home: two equal halves (scams | fake news and feeds), then quick games. */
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
  useReadAloud(
    `${pre}${markA}${mid}${markB}${post} ${t('Scams want your money. Algorithms want your attention. Practise against both where it is safe to get it wrong, then check what really reaches you.')}`,
  );

  return (
    <div className="home">
      <Fish className="home__watermark" strokeWidth={2.2} aria-hidden="true" />
      <header className="home__top">
        <Logo />
        <nav className="home__nav" aria-label="Main">
          <Link to="/decode">
            <ScanSearch size={16} /> {t('Decode a message')}
          </Link>
          <Link to="/decode?mode=link">
            <Link2 size={16} /> {t('Check a link')}
          </Link>
          <Link to="/trust">
            <Scale size={16} /> {t('Trust Lab')}
          </Link>
          <Link to="/feed">
            <Newspaper size={16} /> {t('Feed Lab')}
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
          {t('Scams want your money. Algorithms want your attention. Practise against both where it is safe to get it wrong, then check what really reaches you.')}
        </p>

        <div className="home__split">
        <section aria-labelledby="scams-title" className="pillar tone-sky">
          <header className="pillar__head">
            <span className="pillar__icon" aria-hidden="true">
              <ShieldAlert size={22} />
            </span>
            <div>
              <h2 id="scams-title">{t('Scams')}</h2>
              <p>{t('Messages, calls and links that want your money or your details.')}</p>
            </div>
          </header>

          <h3 className="pillar__sub">
            <Bot size={17} aria-hidden="true" /> {t('Spar with an AI scammer')}
          </h3>
          <p className="pillar__note">{t('No multiple choice. Reply in your own words; it adapts, pushes and dodges like the real thing.')}</p>
          <ol className="game-tiles pillar__tiles">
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

        <Link to="/decode?mode=link" className="decode-cta tone-sky">
          <span className="game-tile__icon" aria-hidden="true">
            <Link2 size={24} />
          </span>
          <span>
            <strong>{t('Not sure about a link?')}</strong>
            <span>{t('Paste it without opening it. Make your own call first, then see what is off about the address.')}</span>
          </span>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
        </section>

        <section aria-labelledby="news-title" className="pillar tone-slate">
          <header className="pillar__head">
            <span className="pillar__icon" aria-hidden="true">
              <Newspaper size={22} />
            </span>
            <div>
              <h2 id="news-title">{t('Your feed and the algorithm')}</h2>
              <p>{t('Learn to read what your feed serves you, why it serves it, and which posts are built to get a reaction.')}</p>
            </div>
          </header>

          <Link to="/feed" className="feature-card">
            <span className="feature-card__top">
              <span className="feature-card__badge">{t('New')}</span>
              <strong>{t('Feed Lab: what is your feed doing to you?')}</strong>
            </span>
            <span className="feature-card__bars" aria-hidden="true">
              {[0, 0, 1, 0, 1, 2, 1, 2, 2, 2, 2, 2].map((h, i) => (
                <span key={i} className={`feature-card__bar heat-${h}`} />
              ))}
            </span>
            <span className="feature-card__post" aria-hidden="true">
              <span className="feature-card__who">
                <b>Justice4Fans</b> @justice4fans_ · 25m
              </span>
              <span>{t('EVERYONE is saying the umpire was paid off. Thousands agree. Just look at the comments 👇')}</span>
              <span className="feature-card__replies">
                {['Paid off 100%', 'paid off 100%!!', '100% paid off'].map((c) => `“${t(c)}”`).join(' · ')}
              </span>
              <span className="feature-card__ask">{t('Real outrage, or a fake crowd?')}</span>
            </span>
            <span className="feature-card__chips">
              {['Fake crowd', 'Cropped quote', 'Fake expert', 'Hidden ad', 'AI-made photo', 'Fake notice'].map((c) => (
                <span key={c}>{t(c)}</span>
              ))}
            </span>
            <ol className="feature-card__steps">
              <li>{t('Scroll a feed that learns from every like and share.')}</li>
              <li>{t('Flag the fake posts: cropped quotes, fake crowds, fake notices.')}</li>
              <li>{t('See how your own reactions made it angrier and narrower.')}</li>
            </ol>
            <span className="feature-card__go">
              <Play size={12} fill="currentColor" /> {t('Start scrolling')} <ArrowRight size={16} aria-hidden="true" />
            </span>
          </Link>

        <Link to="/trust" className="decode-cta tone-violet">
          <span className="game-tile__icon" aria-hidden="true">
            <Scale size={24} />
          </span>
          <span>
            <strong>{t('Can you trust what the bot says?')}</strong>
            <span>{t('Six AI answers, all sounding sure. Which claims would you check?')}</span>
          </span>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
        </section>
        </div>

        <section aria-labelledby="play-title" className="home__block">
          <div className="home__head">
            <div>
              <h2 id="play-title">
                <Gamepad2 size={20} aria-hidden="true" /> {t('Two-minute games')}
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
