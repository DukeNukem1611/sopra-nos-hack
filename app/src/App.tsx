import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { applySettings, useSettings } from './i18n/settings';
import { stopSpeaking } from './i18n/speech';
import { ArcadePage } from './pages/ArcadePage';
import { DecodePage } from './pages/DecodePage';
import { FeedPage } from './pages/FeedPage';
import { Landing } from './pages/Landing';
import { ProgressPage } from './pages/ProgressPage';
import { Library, LibraryArticle } from './pages/Library';
import { SelfCheck } from './pages/SelfCheck';
import { SparPage } from './pages/SparPage';
import { TrustPage } from './pages/TrustPage';

export default function App() {
  const lang = useSettings((s) => s.lang);
  const largeText = useSettings((s) => s.largeText);

  useEffect(() => {
    applySettings({ lang, largeText });
    stopSpeaking();
  }, [lang, largeText]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/spar/:scenarioId" element={<SparPage />} />
      <Route path="/decode" element={<DecodePage />} />
      <Route path="/trust" element={<TrustPage />} />
      <Route path="/feed" element={<FeedPage />} />
      <Route path="/arcade/:gameId" element={<ArcadePage />} />
      <Route path="/check" element={<SelfCheck />} />
      <Route path="/progress" element={<ProgressPage />} />
      <Route path="/library" element={<Library />} />
      <Route path="/library/:slug" element={<LibraryArticle />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
