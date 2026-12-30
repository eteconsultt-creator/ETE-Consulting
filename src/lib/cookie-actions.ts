'use server';
import { cookies, headers } from 'next/headers';
import { COOKIE_PREFERENCES, COOKIE_POLICY_VERSION, COOKIE_PREFERENCES_MAX_AGE, cookieCategories, type CookieChoices } from './cookie-preferences';

export async function saveCookieChoices(choices: CookieChoices) {
  if (!choices || !cookieCategories.every(category => typeof choices[category] === 'boolean')) return false;
  const secure = process.env.COMMERCIAL_MODE === '1' || (await headers()).get('x-forwarded-proto') === 'https';
  (await cookies()).set(COOKIE_PREFERENCES, JSON.stringify({
    version: COOKIE_POLICY_VERSION, savedAt: Date.now(), performance: choices.performance,
    targeting: choices.targeting, functionality: choices.functionality,
  }), { path: '/', httpOnly: true, secure, sameSite: 'lax', maxAge: COOKIE_PREFERENCES_MAX_AGE });
  return true;
}
export async function forgetLanguage() {
  (await cookies()).delete('NEXT_LOCALE');
}
