// The languages Unhooked supports. Shared by the browser and the server, so keep it free of browser APIs.

export const LANGS = [
  { code: 'en', name: 'English', english: 'English', bcp: 'en-IN' },
  { code: 'hi', name: 'हिंदी', english: 'Hindi', bcp: 'hi-IN' },
  { code: 'bn', name: 'বাংলা', english: 'Bengali', bcp: 'bn-IN' },
  { code: 'mr', name: 'मराठी', english: 'Marathi', bcp: 'mr-IN' },
  { code: 'ta', name: 'தமிழ்', english: 'Tamil', bcp: 'ta-IN' },
  { code: 'te', name: 'తెలుగు', english: 'Telugu', bcp: 'te-IN' },
  { code: 'fr', name: 'Français', english: 'French', bcp: 'fr-FR' },
  { code: 'es', name: 'Español', english: 'Spanish', bcp: 'es-ES' },
  { code: 'de', name: 'Deutsch', english: 'German', bcp: 'de-DE' },
] as const;

export type Lang = (typeof LANGS)[number]['code'];

export const LANG_CODES = LANGS.map((l) => l.code) as [Lang, ...Lang[]];

export const langInfo = (code: Lang) => LANGS.find((l) => l.code === code) ?? LANGS[0];
