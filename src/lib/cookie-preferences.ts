export const COOKIE_PREFERENCES = 'ETE_COOKIE_PREFERENCES';
export const COOKIE_POLICY_VERSION = 1;
export const COOKIE_PREFERENCES_MAX_AGE = 180 * 24 * 60 * 60;
export const cookieCategories = ['performance', 'targeting', 'functionality'] as const;
export type CookieChoices = Record<typeof cookieCategories[number], boolean>;
export const defaultCookieChoices: CookieChoices = { performance: false, targeting: false, functionality: false };

export function readCookieChoices(raw: string | undefined): CookieChoices | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || data.version !== COOKIE_POLICY_VERSION || !Number.isSafeInteger(data.savedAt)
        || data.savedAt > Date.now() || Date.now() - data.savedAt >= COOKIE_PREFERENCES_MAX_AGE * 1000
        || !cookieCategories.every(category => typeof data[category] === 'boolean')) return null;
    return { performance: data.performance, targeting: data.targeting, functionality: data.functionality };
  } catch {
    return null;
  }
}
