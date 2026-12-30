import 'server-only';
import { db } from './db';
import type { Locale } from './locales';
export const visibleVacancies = (locale: Locale) => ({
  locale, publishedAt: { not: null }, expiresAt: { gt: new Date() },
});
export const listVacancies = (locale: Locale) => db.vacancy.findMany({
  where: visibleVacancies(locale), select: { id: true, title: true, city: true, temporary: true },
  orderBy: { publishedAt: 'desc' }, take: 50,
});
export const vacancyCopy = {
  pl: { title: 'Oferty pracy', empty: 'Obecnie nie ma opublikowanych ofert pracy.', temporary: 'Oferta pracy tymczasowej', apply: 'Zgłoś się na tę ofertę' },
  uk: { title: 'Вакансії', empty: 'Зараз немає опублікованих вакансій.', temporary: 'Пропозиція тимчасової роботи', apply: 'Звернутися щодо роботи' },
  ru: { title: 'Вакансии', empty: 'Сейчас нет опубликованных вакансий.', temporary: 'Предложение временной работы', apply: 'Обратиться по поводу работы' },
  en: { title: 'Vacancies', empty: 'There are no published vacancies at the moment.', temporary: 'Temporary employment offer', apply: 'Make a job inquiry' },
} as const;
