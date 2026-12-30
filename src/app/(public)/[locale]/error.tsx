'use client';
import { useParams } from 'next/navigation';
import { isLocale, publicPath } from '@/lib/locales';

const copy = {
  pl: ['Nie udało się wczytać strony', 'Spróbuj ponownie', 'Wróć na stronę główną'],
  uk: ['Не вдалося завантажити сторінку', 'Спробувати ще раз', 'На головну'],
  ru: ['Не удалось загрузить страницу', 'Попробовать ещё раз', 'На главную'],
  en: ['Unable to load the page', 'Try again', 'Back to the homepage'],
} as const;

export default function ErrorPage({ reset }: { reset: () => void }) {
  const params = useParams<{ locale: string }>();
  const locale = isLocale(params.locale) ? params.locale : 'uk';
  return <main className="shell error-page">
    <h1>{copy[locale][0]}</h1>
    <button className="button" onClick={reset}>{copy[locale][1]}</button>
    <a className="button secondary" href={publicPath(locale, 'home')}>{copy[locale][2]}</a>
  </main>;
}
