'use client';
import { useParams } from 'next/navigation';
import { isLocale, publicPath } from '@/lib/locales';

const copy = {
  pl: ['Nie znaleziono strony', 'Wróć na stronę główną'],
  uk: ['Сторінку не знайдено', 'На головну'],
  ru: ['Страница не найдена', 'На главную'],
  en: ['Page not found', 'Back to the homepage'],
} as const;

export default function NotFound() {
  const params = useParams<{ locale: string }>();
  const locale = isLocale(params.locale) ? params.locale : 'uk';
  return <main className="shell error-page">
    <h1>{copy[locale][0]}</h1>
    <a className="button" href={publicPath(locale, 'home')}>{copy[locale][1]}</a>
  </main>;
}
