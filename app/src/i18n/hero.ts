import type { Lang } from './langs';

/** The home-page headline in five parts: text, highlight, text, highlight, text. */
export const HERO: Record<Lang, [string, string, string, string, string]> = {
  en: ['', 'Fall for it here', ', so you never fall for it ', 'out there', '.'],
  hi: ['', 'यहाँ झाँसे में आइए', ', ताकि ', 'बाहर कभी न आएँ', '।'],
  bn: ['', 'এখানে ফাঁদে পড়ুন', ', যাতে ', 'বাইরে কখনও না পড়েন', '।'],
  mr: ['', 'इथे जाळ्यात अडका', ', म्हणजे ', 'बाहेर कधीच अडकणार नाही', '.'],
  ta: ['', 'இங்கே வலையில் சிக்குங்கள்', ', அப்போதுதான் ', 'வெளியே ஒருபோதும் சிக்க மாட்டீர்கள்', '.'],
  te: ['', 'ఇక్కడ వలలో పడండి', ', అప్పుడు ', 'బయట ఎప్పుడూ పడరు', '.'],
  fr: ['', 'Tombez dans le piège ici', ', pour ne jamais y tomber ', 'dans la vraie vie', '.'],
  es: ['', 'Cae aquí', ', para no caer nunca ', 'ahí fuera', '.'],
  de: ['', 'Fall hier darauf rein', ', damit du ', 'draußen nie darauf reinfällst', '.'],
};
