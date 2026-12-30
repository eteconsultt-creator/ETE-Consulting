import { getRequestConfig } from 'next-intl/server';
import { isLocale } from '@/lib/locales';
import { messages } from '@/lib/messages';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && isLocale(requested) ? requested : 'uk';
  return { locale, messages: messages[locale], timeZone: 'UTC' };
});
