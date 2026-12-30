const notices: Record<string, string> = {
  saved: 'Changes saved.', published: 'Published on the website.', restored: 'Revision restored as a draft.',
  conflict: 'Someone saved a newer version. Review the current draft and try again.',
  vacancy: 'Verify the vacancy, enter a future closing date and publish the company KRAZ number for this language.',
  legal: 'Enter a new document version, an effective date no later than today, and complete every section. Confirm legal approval before publishing.',
  invalid: 'Check the values and try again.', forbidden: 'Your role cannot access that area.',
  uploaded: 'Image uploaded.', image: 'Choose a JPEG, PNG or WebP image up to 5 MB.',
  created: 'User created.', existing: 'An account already uses that email.',
};
export function Notice({ code }: { code?: string }) {
  if (!code || !notices[code]) return null;
  const good = ['saved', 'published', 'restored', 'uploaded', 'created'].includes(code);
  return <p className={good ? 'success' : 'field-error'} role={good ? 'status' : 'alert'}>{notices[code]}</p>;
}
