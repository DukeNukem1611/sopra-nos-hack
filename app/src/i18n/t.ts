import { useCallback, useEffect, useRef } from 'react';
import { create } from 'zustand';
import { HI } from './hi';
import type { Lang } from './langs';
import { useSettings } from './settings';
import { speak } from './speech';

export type Vars = Record<string, string | number>;
type Dict = Record<string, string>;

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => String(vars[k] ?? m)) : s);

// Hindi ships in the main bundle; the other dictionaries load the first time their language is chosen.
const LOADERS: Partial<Record<Lang, () => Promise<Dict>>> = {
  bn: () => import('./dict/bn').then((m) => m.BN),
  mr: () => import('./dict/mr').then((m) => m.MR),
  ta: () => import('./dict/ta').then((m) => m.TA),
  te: () => import('./dict/te').then((m) => m.TE),
  fr: () => import('./dict/fr').then((m) => m.FR),
  es: () => import('./dict/es').then((m) => m.ES),
  de: () => import('./dict/de').then((m) => m.DE),
};

const useDicts = create<{ loaded: Partial<Record<Lang, Dict>> }>(() => ({ loaded: { hi: HI } }));

/** Starts loading a language's dictionary; screens re-render in that language when it arrives. */
export function loadDict(lang: Lang) {
  const load = LOADERS[lang];
  if (!load || useDicts.getState().loaded[lang]) return;
  void load().then((dict) => useDicts.setState((s) => ({ loaded: { ...s.loaded, [lang]: dict } })));
}

// Development aid: every string shown without a translation is collected per language.
// Inspect it in the browser console with `__missingStrings`.
const missing = import.meta.env.DEV ? new Map<Lang, Set<string>>() : null;
if (missing) (globalThis as { __missingStrings?: typeof missing }).__missingStrings = missing;

/** Translates an English string (the dictionary key) into the given language; falls back to English. */
export function translate(lang: Lang, s: string, vars?: Vars): string {
  if (lang === 'en') return fill(s, vars);
  const dict = useDicts.getState().loaded[lang];
  if (missing && dict && !(s in dict) && /[a-z]/i.test(s)) {
    if (!missing.has(lang)) missing.set(lang, new Set());
    missing.get(lang)!.add(s);
  }
  return fill(dict?.[s] ?? s, vars);
}

export function useT() {
  const lang = useSettings((s) => s.lang);
  // Subscribing to the loaded dictionary re-renders the screen once it arrives.
  const dict = useDicts((s) => s.loaded[lang]);
  useEffect(() => loadDict(lang), [lang]);
  return useCallback((s: string, vars?: Vars) => translate(lang, s, vars), [lang, dict]);
}

/** Speaks `text` whenever it changes, if read-aloud is switched on. `voice` pins the voice for untranslated text. */
export function useReadAloud(text: string | null | undefined, voice?: Lang) {
  const { readAloud, lang } = useSettings();
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!readAloud || !text || last.current === text) return;
    last.current = text;
    speak(text, voice ?? lang);
  }, [readAloud, lang, voice, text]);
}
