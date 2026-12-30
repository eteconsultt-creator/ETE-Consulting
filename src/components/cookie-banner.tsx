'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Settings2, X } from 'lucide-react';
import { saveCookieChoices } from '@/lib/cookie-actions';
import { cookieCategories, defaultCookieChoices, type CookieChoices } from '@/lib/cookie-preferences';
import type { Locale } from '@/lib/locales';

const copy = {
  pl: {
    title: 'Ustawienia plików cookie', description: 'Niezbędne pliki cookie umożliwiają działanie strony. Obecnie nie używamy analitycznych, reklamowych ani dodatkowych funkcjonalnych plików cookie.',
    performance: ['Analityka', 'Pomiar odwiedzin i działania strony.'], targeting: ['Reklama', 'Personalizacja reklam.'], functionality: ['Funkcjonalność', 'Dodatkowe ustawienia strony.'],
    necessary: 'Niezbędne pliki cookie są zawsze aktywne. Twój wybór zapisujemy na 180 dni.',
    accept: 'Zaakceptuj wszystkie', decline: 'Odrzuć wszystkie', save: 'Zapisz wybór', details: 'Pokaż szczegóły', hide: 'Ukryj szczegóły',
    policy: 'Polityka plików cookie', close: 'Zamknij', error: 'Nie udało się zapisać ustawień. Spróbuj ponownie.',
  },
  uk: {
    title: 'Налаштування cookie', description: 'Необхідні cookie підтримують роботу сайту. Аналітичні, рекламні та додаткові функціональні cookie наразі не використовуються.',
    performance: ['Аналітика', 'Вимірювання відвідуваності та роботи сайту.'], targeting: ['Реклама', 'Персоналізація реклами.'], functionality: ['Функціональність', 'Додаткові налаштування сайту.'],
    necessary: 'Необхідні cookie завжди активні. Ваш вибір зберігається на 180 днів.',
    accept: 'Прийняти всі', decline: 'Відхилити всі', save: 'Зберегти вибір', details: 'Докладніше', hide: 'Приховати деталі',
    policy: 'Політика cookie', close: 'Закрити', error: 'Не вдалося зберегти вибір. Спробуйте ще раз.',
  },
  ru: {
    title: 'Настройки cookie', description: 'Необходимые cookie обеспечивают работу сайта. Аналитические, рекламные и дополнительные функциональные cookie сейчас не используются.',
    performance: ['Аналитика', 'Измерение посещаемости и работы сайта.'], targeting: ['Реклама', 'Персонализация рекламы.'], functionality: ['Функциональность', 'Дополнительные настройки сайта.'],
    necessary: 'Необходимые cookie всегда активны. Ваш выбор сохраняется на 180 дней.',
    accept: 'Принять все', decline: 'Отклонить все', save: 'Сохранить выбор', details: 'Подробнее', hide: 'Скрыть детали',
    policy: 'Политика cookie', close: 'Закрыть', error: 'Не удалось сохранить выбор. Попробуйте ещё раз.',
  },
  en: {
    title: 'Cookie settings', description: 'Necessary cookies keep the website working. We currently use no analytics, advertising or optional functionality cookies.',
    performance: ['Performance', 'Measures visits and site performance.'], targeting: ['Targeting', 'Personalises advertising.'], functionality: ['Functionality', 'Supports extra site preferences.'],
    necessary: 'Necessary cookies are always active. Your choice is saved for 180 days.',
    accept: 'Accept all', decline: 'Decline all', save: 'Save choices', details: 'Show details', hide: 'Hide details',
    policy: 'Cookie policy', close: 'Close', error: 'Your choices could not be saved. Please try again.',
  },
} as const;

export function CookieBanner({ locale, policyHref, initialChoices }: { locale: Locale; policyHref: string; initialChoices: CookieChoices | null }) {
  const t = copy[locale];
  const [saved, setSaved] = useState(initialChoices);
  const [choices, setChoices] = useState(initialChoices ?? defaultCookieChoices);
  const [details, setDetails] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [prompt, setPrompt] = useState(initialChoices === null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const openedByTrigger = useRef(false);
  const id = useId();

  useEffect(() => {
    if (!prompt || pending) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) setPrompt(false);
    };
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [prompt, pending]);

  function close() {
    setPrompt(false);
    panel.current?.close();
  }

  async function save(next: CookieChoices) {
    setPending(true);
    setFailed(false);
    try {
      if (!await saveCookieChoices(next)) throw new Error('Invalid preferences');
      setSaved(next);
      setChoices(next);
      close();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return <>
    {prompt && <div role="dialog" aria-label={t.title} className="consent-note">
      <button type="button" className="cookie-close" aria-label={t.close} onClick={close} disabled={pending}><X size={17} aria-hidden="true"/></button>
      <p>{t.necessary} <button type="button" disabled={pending} className="underline" onClick={() => trigger.current?.click()}>{t.title}</button></p>
      {failed && <p role="alert">{t.error}</p>}
      <div className="cookie-actions">
        <button type="button" className="button" disabled={pending} onClick={() => void save({performance:true, targeting:true, functionality:true})}>{t.accept}</button>
        <button type="button" className="button" disabled={pending} onClick={() => void save(defaultCookieChoices)}>{t.decline}</button>
      </div>
    </div>}
    <button className="cookie-settings-trigger" type="button" ref={trigger} aria-haspopup="dialog" aria-controls={id}
      onClick={() => {
        setPrompt(false);
        openedByTrigger.current = true;
        setChoices(saved ?? defaultCookieChoices);
        setFailed(false);
        panel.current?.showModal();
      }}>{t.title}</button>
    <dialog ref={panel} id={id} className="cookie-panel" aria-labelledby={id + '-title'}
      onCancel={event => { if (pending) event.preventDefault(); }}
      onClose={() => {
        if (openedByTrigger.current) trigger.current?.focus({ preventScroll: true });
        openedByTrigger.current = false;
      }}>
      <div className="cookie-heading">
        <h2 id={id + '-title'}>{t.title}</h2>
        <button type="button" className="cookie-close" onClick={close} disabled={pending} aria-label={t.close}><X size={20} aria-hidden="true"/></button>
      </div>
      <p>{t.description} <a href={policyHref}>{t.policy}</a></p>
      <fieldset disabled={pending} className="cookie-categories" aria-label={t.title}>
        {cookieCategories.map(category => <label className="check" key={category}>
          <input type="checkbox" checked={choices[category]} onChange={event => {
            const checked = event.currentTarget.checked;
            setChoices(current => ({ ...current, [category]: checked }));
          }} />
          <span>{t[category][0]}{details && <small>{t[category][1]}</small>}</span>
        </label>)}
      </fieldset>
      {details && <p className="cookie-necessary">{t.necessary}</p>}
      {failed && <p className="field-error" role="alert">{t.error}</p>}
      <div className="cookie-actions" aria-busy={pending}>
        <button type="button" className="button" disabled={pending} onClick={() => void save({ performance: true, targeting: true, functionality: true })}>{t.accept}</button>
        <button type="button" className="button" disabled={pending} onClick={() => void save(defaultCookieChoices)}>{t.decline}</button>
      </div>
      <div className="cookie-more">
        <button type="button" disabled={pending} aria-expanded={details} onClick={() => setDetails(current => !current)}><Settings2 size={16} aria-hidden="true"/>{details ? t.hide : t.details}</button>
        <button type="button" disabled={pending} onClick={() => void save(choices)}>{t.save}</button>
      </div>
    </dialog>
  </>;
}
