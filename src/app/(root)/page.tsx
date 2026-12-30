import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isLocale } from '@/lib/locales';
import { db } from '@/lib/db';
export default async function Index() {
  const locale = (await cookies()).get('NEXT_LOCALE')?.value ?? '';
  if (isLocale(locale)) redirect('/' + locale);
  const setting = await db.siteSetting.findUnique({ where: { key: 'defaultLocale' } });
  redirect('/' + (typeof setting?.value === 'string' && isLocale(setting.value) ? setting.value : 'uk'));
}
