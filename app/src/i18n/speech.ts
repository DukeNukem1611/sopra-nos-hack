import { langInfo, type Lang } from './langs';

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Reads text aloud with the browser's built-in voice. Queues behind anything already speaking. */
export function speak(text: string, lang: Lang) {
  if (!supported() || !text.trim()) return;
  const clean = text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/([?!।.:])\.(\s|$)/g, '$1$2'); // "Question?. Next" -> "Question? Next" when sentences are joined
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = langInfo(lang).bcp;
  // Prefer the exact regional voice (fr-FR, not fr-BE; bn-IN, not bn-BD), then any voice in the same language.
  const voices = window.speechSynthesis.getVoices();
  const want = u.lang.toLowerCase().replace('_', '-');
  const voice =
    voices.find((v) => v.lang.toLowerCase().replace('_', '-') === want) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(want.slice(0, 2)));
  if (voice) u.voice = voice;
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (supported()) window.speechSynthesis.cancel();
}
