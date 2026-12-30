export const locales = ['uk', 'ru', 'en', 'pl'] as const;
export type Locale = typeof locales[number];
export const localeLabels = { uk: 'UK', ru: 'RU', en: 'EN', pl: 'PL' };
export const localeNames = { uk: 'Українська', ru: 'Русский', en: 'English', pl: 'Polski' };
export const slugs = ['home', 'employers', 'job-seekers', 'about', 'services', 'vacancies', 'education', 'events', 'media', 'privacy', 'cookies', 'terms', 'candidate-privacy', 'employer-privacy', 'future-consent', 'marketing-consent'] as const;
export type Slug = typeof slugs[number];
export const isLocale = (value: string): value is Locale => locales.some(locale => locale === value);
export const isSlug = (value: string): value is Slug => slugs.some(slug => slug === value);
export function publicPath(locale: Locale, slug: Slug) {
  return '/' + locale + (slug === 'home' ? '' : '/' + slug);
}
