export const legalSlugs = ['privacy', 'cookies', 'terms', 'candidate-privacy', 'employer-privacy', 'future-consent', 'marketing-consent'] as const;
export const isLegal = (slug: string) => legalSlugs.some(value => value === slug);
export function validLegalFields(fields: Record<string, string>) {
  const date = fields.effectiveDate;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !/^[a-zA-Z0-9._-]{1,40}$/.test(fields.documentVersion ?? '')) return false;
  const parsed = new Date(date + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
    && Object.keys(fields).filter(key => /^detail\d+$/.test(key)).length > 0
    && Object.keys(fields).filter(key => /^detail\d+$/.test(key)).every(key => Boolean(fields['item' + key.slice(6)]?.trim() && fields[key].trim()));
}
