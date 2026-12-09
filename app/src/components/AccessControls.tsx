import { Languages, Volume2, VolumeX } from 'lucide-react';
import { LANGS, type Lang } from '../i18n/langs';
import { useSettings } from '../i18n/settings';
import { stopSpeaking } from '../i18n/speech';
import { useT } from '../i18n/t';

/** Language, text size and read-aloud switches. Same everywhere, so people learn them once. */
export function AccessControls() {
  const { lang, largeText, readAloud, setLang, toggleLargeText, toggleReadAloud } = useSettings();
  const t = useT();

  const onReadAloud = () => {
    if (readAloud) stopSpeaking();
    toggleReadAloud();
  };

  return (
    <div className="access" role="group" aria-label="Accessibility">
      <label className="access__lang" title={t('Language')}>
        <Languages size={15} aria-hidden="true" />
        <span className="sr-only">{t('Language')}</span>
        {/* Each language is listed in its own script, so people find theirs without reading English. */}
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          {LANGS.map((l) => (
            <option key={l.code} value={l.code} lang={l.bcp}>
              {l.name}
            </option>
          ))}
        </select>
      </label>
      <button
        className={`access__btn ${largeText ? 'access__btn--on' : ''}`}
        onClick={toggleLargeText}
        aria-pressed={largeText}
        aria-label={t('Larger text')}
        title={t('Larger text')}
      >
        A<span className="access__plus">+</span>
      </button>
      <button
        className={`access__btn ${readAloud ? 'access__btn--on' : ''}`}
        onClick={onReadAloud}
        aria-pressed={readAloud}
        aria-label={t('Read aloud')}
        title={t('Read aloud')}
      >
        {readAloud ? <Volume2 size={16} /> : <VolumeX size={16} />}
      </button>
    </div>
  );
}
