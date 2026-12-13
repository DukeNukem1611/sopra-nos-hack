import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Check,
  CircleHelp,
  FileText,
  Flame,
  Heart,
  Home,
  Image,
  Lightbulb,
  Newspaper,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  TriangleAlert,
  Video,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AccessControls } from '../components/AccessControls';
import { Logo } from '../components/Logo';
import { useReadAloud, useT } from '../i18n/t';
import { useProgress } from '../progress/store';
import {
  byId,
  CHECK_STEPS,
  FEED_LENGTH,
  feedShift,
  pickNext,
  scoreSpot,
  scoreSteps,
  TECHNIQUE,
  TOPIC_LABEL,
  type FeedPost,
  type Reaction,
  type Seen,
  type Shift,
} from '../feed/posts';

type Phase = 'intro' | 'scroll' | 'spot' | 'shift' | 'report';

const MEDIA_ICON = { photo: Image, notice: FileText, video: Video };
const HEAT_LABEL = ['Calm', 'Charged', 'Heated'];
const SHIFT_OPTIONS: { id: Shift; label: string }[] = [
  { id: 'heated', label: 'It got angrier and more alarming' },
  { id: 'narrowed', label: 'It narrowed onto fewer topics' },
  { id: 'same', label: 'It stayed about the same' },
];
/** Fake-news techniques suit the fact-check drill best. */
const DRILL_FIRST = ['impersonation', 'out-of-context', 'synthetic', 'cropped-quote', 'fake-expert', 'fake-stat'];

/**
 * /feed: the Feed Lab. Players scroll a simulated feed that re-ranks itself after every like, share or
 * skip. Then, before anything is revealed, they flag the posts that used a trick and say how their feed
 * changed. The report shows how their own reactions shaped the feed, names every trick, and ends with a
 * fact-checking drill on one fake post.
 */
export function FeedPage() {
  const t = useT();
  const recordFeed = useProgress((s) => s.recordFeed);
  const [phase, setPhase] = useState<Phase>('intro');
  const [history, setHistory] = useState<Seen[]>([]);
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [shiftPick, setShiftPick] = useState<Set<Shift>>(new Set());

  const current = phase === 'scroll' ? pickNext(history) : null;
  useReadAloud(
    phase === 'intro'
      ? `${t('What is your feed doing to you?')}. ${t('Scroll a simulated feed of {n} posts. React the way you normally would: like, share or keep scrolling. The feed is watching, and it changes after every reaction.', { n: FEED_LENGTH })}`
      : current
        ? `${t(current.author)}: ${t(current.text)}`
        : phase === 'spot'
          ? t('Which posts used a trick?')
          : phase === 'shift'
            ? t('Compare your first posts with your last. What happened to your feed?')
            : null,
  );

  const react = (reaction: Reaction) => {
    if (!current) return;
    const next = [...history, { id: current.id, reaction }];
    setHistory(next);
    if (next.length >= FEED_LENGTH) setPhase('spot');
    window.scrollTo({ top: 0 });
  };

  const toggleFlag = (id: string) =>
    setFlagged((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const toggleShift = (id: Shift) =>
    setShiftPick((s) => {
      if (id === 'same') return new Set<Shift>(s.has('same') ? [] : ['same']);
      const n = new Set(s);
      n.delete('same');
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const restart = () => {
    setHistory([]);
    setFlagged(new Set());
    setShiftPick(new Set());
    setPhase('scroll');
  };

  const chapter =
    phase === 'scroll'
      ? t('Post {n} of {total}', { n: history.length + 1, total: FEED_LENGTH })
      : phase === 'spot'
        ? t('Spot the tricks')
        : phase === 'shift'
          ? t('What changed?')
          : phase === 'report'
            ? t('Your feed report')
            : t('What is your feed doing to you?');

  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="topbar__meta">
          <span className="topbar__module">{t('Feed Lab')}</span>
          <span className="topbar__chapter">{chapter}</span>
        </div>
        <AccessControls />
        <Link to="/" className="icon-btn icon-btn--label">
          <Home size={18} />
          <span>{t('Home')}</span>
        </Link>
      </header>

      <main className="page page--game">
        {phase === 'intro' && (
          <div className="game-intro tone-slate">
            <span className="game-intro__icon">
              <Newspaper size={34} />
            </span>
            <h1 className="display">{t('What is your feed doing to you?')}</h1>
            <p className="lead">
              {t('Scroll a simulated feed of {n} posts. React the way you normally would: like, share or keep scrolling. The feed is watching, and it changes after every reaction.', { n: FEED_LENGTH })}
            </p>
            <ul className="intro-rules">
              <li>{t('Some posts use a trick: fake notices, made-up numbers, cropped quotes, fake crowds, AI-made photos.')}</li>
              <li>{t('Most posts are fine, and some fine posts are urgent or emotional. Tone alone does not make a post fake.')}</li>
              <li>{t('At the end you judge first: which posts used a trick, and how did your feed change? Then you see your feed report.')}</li>
            </ul>
            <p className="game-intro__note">
              <ShieldCheck size={16} /> {t('Every post, account and number here is invented for this game. Nothing you do is sent anywhere.')}
            </p>
            <button className="btn btn--primary btn--xl" onClick={() => setPhase('scroll')}>
              {t('Start scrolling')} <ArrowRight size={20} />
            </button>
          </div>
        )}

        {phase === 'scroll' && current && (
          <div className="game-stage tone-slate feed">
            <div className="feed__progress" aria-hidden="true">
              <span style={{ width: `${(history.length / FEED_LENGTH) * 100}%` }} />
            </div>
            <p className="hint feed__hint">{t('React as you normally would. The feed re-ranks after every choice.')}</p>
            <PostCard post={current} />
            <div className="feed__actions" role="group" aria-label={t('Your reaction')}>
              <button className="btn btn--ghost feed__react feed__react--like" onClick={() => react('like')}>
                <Heart size={18} /> {t('Like')}
              </button>
              <button className="btn btn--ghost feed__react feed__react--share" onClick={() => react('share')}>
                <Share2 size={18} /> {t('Share')}
              </button>
              <button className="btn btn--primary feed__react" onClick={() => react('skip')}>
                <ArrowDown size={18} /> {t('Keep scrolling')}
              </button>
            </div>
          </div>
        )}

        {phase === 'spot' && (
          <div className="game-stage tone-slate feed">
            <span className="eyebrow">{t('Step 1 of 2: your call first')}</span>
            <h1 className="feed__title">{t('Which posts used a trick?')}</h1>
            <p className="hint">{t('Tap every post you think was manipulating you. Leave the fine ones alone. Tap again to undo.')}</p>
            <ol className="feed-list">
              {history.map(({ id }) => {
                const on = flagged.has(id);
                return (
                  <li key={id}>
                    <button type="button" className={`feed-pick ${on ? 'feed-pick--on' : ''}`} aria-pressed={on} onClick={() => toggleFlag(id)}>
                      <PostCard post={byId(id)} compact />
                      <span className="feed-pick__tag">
                        {on ? <TriangleAlert size={14} /> : <Check size={14} />} {on ? t('Trick') : t('Looks fine')}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <button className="btn btn--primary btn--lg" onClick={() => setPhase('shift')}>
              {t('Next: how did your feed change?')} <ArrowRight size={18} />
            </button>
          </div>
        )}

        {phase === 'shift' && (
          <div className="game-stage tone-slate feed">
            <span className="eyebrow">{t('Step 2 of 2: your call first')}</span>
            <h1 className="feed__title">{t('Compare your first posts with your last. What happened to your feed?')}</h1>
            <p className="hint">{t('Pick all that apply.')}</p>
            <div className="feed-choices">
              {SHIFT_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`feed-choice ${shiftPick.has(o.id) ? 'feed-choice--on' : ''}`}
                  aria-pressed={shiftPick.has(o.id)}
                  onClick={() => toggleShift(o.id)}
                >
                  {shiftPick.has(o.id) ? <Check size={16} /> : <span className="feed-choice__box" />} {t(o.label)}
                </button>
              ))}
            </div>
            <button className="btn btn--primary btn--lg" disabled={shiftPick.size === 0} onClick={() => setPhase('report')}>
              {t('See my feed report')} <ArrowRight size={18} />
            </button>
          </div>
        )}

        {phase === 'report' && <Report history={history} flagged={flagged} shiftPick={shiftPick} onRestart={restart} onScore={recordFeed} />}
      </main>
    </div>
  );
}

function PostCard({ post, compact = false }: { post: FeedPost; compact?: boolean }) {
  const t = useT();
  const MediaIcon = post.media ? MEDIA_ICON[post.media.kind] : null;
  return (
    <article className={`post ${compact ? 'post--compact' : ''}`}>
      <header className="post__head">
        <span className={`post__avatar post__avatar--${post.topic}`} aria-hidden="true">
          {post.author.replace(/[^A-Za-z ]/g, '').trim().slice(0, 1)}
        </span>
        <span className="post__who">
          <strong>
            {t(post.author)} {post.verified && <BadgeCheck size={14} className="post__verified" aria-label={t('Verified account')} />}
          </strong>
          <span>
            {post.handle} · {post.time}
          </span>
        </span>
      </header>
      <p className="post__text">{t(post.text)}</p>
      {post.media && MediaIcon && (
        <div className={`post__media post__media--${post.media.kind}`}>
          <MediaIcon size={compact ? 18 : 28} aria-hidden="true" />
          <span>{t(post.media.caption)}</span>
        </div>
      )}
      {post.comments && !compact && (
        <ul className="post__comments">
          {post.comments.map((c, i) => (
            <li key={i}>
              <span className="post__bot" aria-hidden="true" />
              {t(c)}
            </li>
          ))}
        </ul>
      )}
      {!compact && (
        <footer className="post__foot">
          <span>
            <Heart size={14} /> {post.likes}
          </span>
          <span>
            <Share2 size={14} /> {post.shares}
          </span>
        </footer>
      )}
    </article>
  );
}

function Report({
  history,
  flagged,
  shiftPick,
  onRestart,
  onScore,
}: {
  history: Seen[];
  flagged: Set<string>;
  shiftPick: Set<Shift>;
  onRestart: () => void;
  onScore: (percent: number) => void;
}) {
  const t = useT();
  const spot = scoreSpot(history, flagged);
  const shift = feedShift(history);
  const percent = Math.round((spot.correct / spot.total) * 100);
  useEffect(() => onScore(percent), []); // eslint-disable-line react-hooks/exhaustive-deps

  const shiftRight = shift.truth.size === shiftPick.size && [...shift.truth].every((x) => shiftPick.has(x));
  const heatedFirst = history.slice(0, 4).filter((h) => byId(h.id).heat === 2).length;
  const heatedLast = history.slice(-4).filter((h) => byId(h.id).heat === 2).length;
  const fedHeat = history.filter((h) => h.reaction !== 'skip' && byId(h.id).heat === 2).length;
  const reacted = history.filter((h) => h.reaction !== 'skip').length;

  const verdict =
    percent >= 85 ? t('Sharp eye') : spot.missed > spot.overFlagged ? t('Some tricks got through') : spot.overFlagged > spot.missed ? t('A little too suspicious') : t('Getting there');

  useReadAloud(`${verdict}. ${t('You judged {c} of {n} posts correctly ({p}%).', { c: spot.correct, n: spot.total, p: percent })}`);

  const why =
    fedHeat > 0
      ? t('You liked or shared {n} heated posts, so the feed learned that heat gets a reaction from you and served more of it.', { n: fedHeat })
      : reacted > 0
        ? t('You mostly reacted to calm posts, so the feed had less reason to push heat at you. It still tried: heat gets reactions from most people.')
        : t('You reacted to nothing, and the feed still tested heated posts on you. Engagement-ranked feeds probe what grabs attention, even from quiet scrollers.');

  const drillPost = useMemo(() => {
    const seen = history.map((h) => byId(h.id));
    for (const tech of DRILL_FIRST) {
      const p = seen.find((x) => x.technique === tech);
      if (p) return p;
    }
    return seen.find((x) => x.technique) ?? null;
  }, [history]);

  return (
    <div className="game-end tone-slate feed-report">
      <div className="game-end__top">
        <div>
          <span className="eyebrow">{t('Your feed report')}</span>
          <h1 className="display">{verdict}</h1>
          <p className="lead">
            {t('You judged {c} of {n} posts correctly ({p}%).', { c: spot.correct, n: spot.total, p: percent })}{' '}
            {t('Your feed showed you {k} trick posts; you caught {c}.', { k: spot.tricks, c: spot.caught })}
            {spot.overFlagged > 0 &&
              ` ${spot.overFlagged === 1 ? t('You also flagged 1 fine post.') : t('You also flagged {n} fine posts.', { n: spot.overFlagged })}`}
          </p>
        </div>
      </div>

      <section className="game-end__section">
        <h2>
          <Flame size={18} /> {t('How your feed changed')}
        </h2>
        <div className="heat-chart" role="img" aria-label={t('Heat of each post in the order you saw them')}>
          {history.map(({ id, reaction }, i) => {
            const p = byId(id);
            const RIcon = reaction === 'like' ? Heart : reaction === 'share' ? Share2 : ArrowDown;
            return (
              <div key={id} className="heat-chart__col">
                <span className={`heat-chart__react heat-chart__react--${reaction}`}>
                  <RIcon size={12} />
                </span>
                <span className="heat-chart__track">
                  <span className={`heat-chart__bar heat-chart__bar--${p.heat} ${p.technique ? 'heat-chart__bar--trick' : ''}`} style={{ height: `${(p.heat + 1) * 33}%` }} />
                </span>
                <span className="heat-chart__topic">{t(TOPIC_LABEL[p.topic])}</span>
                <span className="heat-chart__n">{i + 1}</span>
              </div>
            );
          })}
        </div>
        <p className="heat-chart__legend">
          <span className="heat-chart__key heat-chart__bar--0" /> {t(HEAT_LABEL[0])} <span className="heat-chart__key heat-chart__bar--1" /> {t(HEAT_LABEL[1])}{' '}
          <span className="heat-chart__key heat-chart__bar--2" /> {t(HEAT_LABEL[2])} <span className="heat-chart__key heat-chart__bar--trick" /> {t('Used a trick')}
        </p>
        <ul className="feed-facts">
          <li>
            <strong>{t('Heat:')}</strong> {t('{a} heated posts in your first four, {b} in your last four.', { a: heatedFirst, b: heatedLast })}
          </li>
          <li>
            <strong>{t('Topics:')}</strong>{' '}
            {shift.topTopic
              ? t('of the {n} posts the feed chose for you, {k} were about {topic}.', {
                  n: history.length - 4,
                  k: Math.round(shift.topShare * (history.length - 4)),
                  topic: t(TOPIC_LABEL[shift.topTopic]).toLowerCase(),
                })
              : ''}
          </li>
          <li>
            <strong>{t('Why:')}</strong> {why}
          </li>
        </ul>
        <p className={`decode__compare ${shiftRight ? 'decode__compare--good' : 'decode__compare--bad'}`}>
          {shiftRight ? t('You read your feed correctly.') : t('Not quite.')}{' '}
          {t('What happened: {what}.', {
            what: SHIFT_OPTIONS.filter((o) => shift.truth.has(o.id))
              .map((o) => t(o.label).toLowerCase())
              .join(t(' and ')),
          })}
        </p>
      </section>

      <section className="game-end__section">
        <h2>
          <TriangleAlert size={18} /> {t('Every post, revealed')}
        </h2>
        <ul className="flag-cards">
          {[...history].sort((a, b) => Number(Boolean(byId(b.id).technique)) - Number(Boolean(byId(a.id).technique))).map(({ id }) => {
            const p = byId(id);
            const isTrick = Boolean(p.technique);
            const on = flagged.has(id);
            const tone = isTrick ? (on ? 'good' : 'bad') : on ? 'warn' : 'fine';
            const Icon = isTrick ? (on ? Check : X) : on ? TriangleAlert : Check;
            const label = isTrick ? t(TECHNIQUE[p.technique!].name) : t('Fine');
            const note = isTrick ? (on ? t('You caught this.') : t('You missed this.')) : on ? t('You flagged it, but it was fine.') : '';
            return (
              <li key={id} className={`flag-card trust-result trust-result--${tone}`}>
                <span className="flag-card__icon">
                  <Icon size={18} />
                </span>
                <div>
                  <strong>
                    {label}
                    {note && <span className="trust-result__note"> · {note}</span>}
                  </strong>
                  <blockquote className="flag-card__quote">
                    {t(p.author)}: “{t(p.text)}”
                  </blockquote>
                  <p>{t(p.why)}</p>
                  {p.check && (
                    <p className="feed-check">
                      <Search size={14} aria-hidden="true" /> {t(p.check)}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {drillPost && <Drill post={drillPost} />}

      <section className="game-end__section">
        <h2>
          <CircleHelp size={18} /> {t('Habits for your real feed')}
        </h2>
        <ul className="bullets">
          <li>{t('Before you share, pause on posts that make you angry or scared. That feeling is what the feed is optimising for.')}</li>
          <li>{t('Check the account, not just the post: is this really who it claims to be?')}</li>
          <li>{t('Leave the post to check it: search what other sources say.')}</li>
          <li>{t('Your reactions train your feed. Skipping rage-bait teaches it something too.')}</li>
        </ul>
        <p className="game-intro__note">
          <ShieldCheck size={16} /> {t('This feed uses a simplified model of engagement ranking, built for learning. Real platforms use many more signals, but the pull towards what gets reactions is the same idea.')}
        </p>
      </section>

      <div className="game-end__actions">
        <button className="btn btn--ghost" onClick={onRestart}>
          <RotateCcw size={16} /> {t('Scroll a new feed')}
        </button>
        <Link className="btn btn--ghost" to="/trust">
          {t('Try the Trust Lab')}
        </Link>
        <Link className="btn btn--primary" to="/">
          {t('Back to home')}
        </Link>
      </div>
    </div>
  );
}

/** Fact-check drill: which steps would actually tell you whether this post is true? */
function Drill({ post }: { post: FeedPost }) {
  const t = useT();
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [shown, setShown] = useState(false);
  const score = scoreSteps(picked);
  const toggle = (i: number) => {
    if (shown) return;
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };
  return (
    <section className="game-end__section drill">
      <h2>
        <Search size={18} /> {t('Fact-check it like a pro')}
      </h2>
      <p>{t('This post went viral in your feed. Which steps would actually tell you whether it is true? Pick all that apply.')}</p>
      <PostCard post={post} compact />
      <div className="feed-choices">
        {CHECK_STEPS.map((s, i) => {
          const on = picked.has(i);
          const state = shown ? (s.good ? 'feed-choice--good' : on ? 'feed-choice--bad' : 'feed-choice--dim') : on ? 'feed-choice--on' : '';
          return (
            <button key={i} type="button" className={`feed-choice ${state}`} aria-pressed={on} onClick={() => toggle(i)}>
              {on ? <Check size={16} /> : <span className="feed-choice__box" />}
              <span>
                {t(s.text)}
                {shown && <span className="feed-choice__why">{t(s.why)}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {!shown ? (
        <button className="btn btn--primary" disabled={picked.size === 0} onClick={() => setShown(true)}>
          {t('Check my steps')} <ArrowRight size={16} />
        </button>
      ) : (
        <p className="ask-yourself">
          <Lightbulb size={18} aria-hidden="true" />
          <span>
            <strong>{t('{r} of {n} right.', { r: score.right, n: score.total })}</strong>{' '}
            {t('Fact-checkers leave the post first: they go to the source and see what others say, instead of judging by how the post looks or how popular it is.')}
          </span>
        </p>
      )}
    </section>
  );
}
