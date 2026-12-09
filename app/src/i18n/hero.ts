import type { Lang } from './langs';

/** The home-page headline in five parts: text, highlight, text, highlight, text. */
export const HERO: Record<Lang, [string, string, string, string, string]> = {
  en: ['Get ', 'scammed here', ', so you never get scammed ', 'out there', '.'],
  hi: ['यहाँ ', 'ठगे जाइए', ', ताकि बाहर कभी ', 'न ठगे जाएँ', '।'],
  bn: ['এখানে ', 'ঠকে যান', ', যাতে বাইরে কখনও ', 'না ঠকেন', '।'],
  mr: ['इथे ', 'फसा', ', म्हणजे बाहेर कधीच ', 'फसणार नाही', '.'],
  ta: ['இங்கே ', 'ஏமாறுங்கள்', ', அப்போதுதான் வெளியே ஒருபோதும் ', 'ஏமாற மாட்டீர்கள்', '.'],
  te: ['ఇక్కడ ', 'మోసపోండి', ', అప్పుడు బయట ఎప్పుడూ ', 'మోసపోరు', '.'],
};
