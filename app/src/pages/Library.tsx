import { ArrowRight, BookOpen, ChevronLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AccessControls } from '../components/AccessControls';
import { Logo } from '../components/Logo';
import { Markdown } from '../components/Markdown';
import { useReadAloud, useT } from '../i18n/t';
import { ARTICLES, getArticle } from '../lib/library';

/** Markdown to plain sentences for read-aloud. */
const plain = (md: string) =>
  md
    .replace(/^#+\s*/gm, '')
    .replace(/[*_`>]/g, '')
    .replace(/^\s*[-\d.]+\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n+/g, ' ');

export function Library() {
  const t = useT();
  useReadAloud(`${t('Read up, in plain language')}. ${t('Short explainers linked from the simulation’s help panel.')}`);
  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="topbar__meta">
          <span className="topbar__module">{t('Library')}</span>
        </div>
        <AccessControls />
      </header>
      <main className="page">
        <span className="eyebrow">{t('Library')}</span>
        <h1 className="display">{t('Read up, in plain language')}</h1>
        <p className="lead">{t('Short explainers linked from the simulation’s help panel.')}</p>
        <ul className="article-grid">
          {ARTICLES.map((a) => (
            <li key={a.slug}>
              <Link to={`/library/${a.slug}`} className="article-card">
                <span className="article-card__icon">
                  <BookOpen size={20} />
                </span>
                <strong>{t(a.title)}</strong>
                <span className="article-card__more">
                  {t('Read')} <ArrowRight size={15} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export function LibraryArticle() {
  const t = useT();
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const article = getArticle(slug);
  const body = article ? t(article.body) : '';
  useReadAloud(article ? plain(body) : null);

  return (
    <div className="app-shell">
      <header className="topbar">
        <Logo />
        <div className="topbar__meta">
          <Link to="/library" className="topbar__module">
            {t('Library')}
          </Link>
        </div>
        <AccessControls />
        <button className="icon-btn icon-btn--label" onClick={() => navigate(-1)}>
          <ChevronLeft size={18} />
          <span>{t('Back')}</span>
        </button>
      </header>
      <main className="page">
        {article ? (
          <article className="article">
            <span className="eyebrow">{t('Library')}</span>
            <h1 className="display">{t(article.title)}</h1>
            <Markdown source={body} skipTitle />
          </article>
        ) : (
          <>
            <h1 className="display">{t('Article not found')}</h1>
            <p className="lead">
              <Link to="/library">{t('See all articles')}</Link>
            </p>
          </>
        )}
      </main>
    </div>
  );
}
