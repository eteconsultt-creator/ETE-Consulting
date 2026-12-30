import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { isLocale } from '@/lib/locales';
import { messages } from '@/lib/messages';
import '@fontsource-variable/manrope';
import '../../styles.css';
import '../../campaign.css';

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return <html lang={locale}><body><NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="UTC">
    {children}
  </NextIntlClientProvider></body></html>;
}
