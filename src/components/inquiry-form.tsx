'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { validCvFile } from '@/lib/cv';
import { useTranslations } from 'next-intl';
import { sendInquiry, type InquiryState } from '@/lib/inquiries';
import { employmentTypes } from '@/lib/input';
import { publicPath, type Locale, type Slug } from '@/lib/locales';
import { privacyCopy } from '@/lib/privacy-copy';

export function InquiryForm({ locale, kind, privacy, notice, version, options, vacancyId, submit, preview }: {
  locale: Locale; kind: 'employers' | 'job-seekers'; privacy: string; notice: Slug; version: string | null; options: { kind: string; slug: Slug; version: string; label: string }[]; vacancyId: string | null; submit: string; preview: boolean;
}) {
  const t = useTranslations();
  const cvText = {
    ru: ['Резюме (необязательно)', 'Один PDF до 5 МБ. Резюме сохранится вместе с заявкой.', 'Удалить файл', 'Выберите корректный PDF без пароля до 5 МБ или удалите файл.'],
    uk: ['Резюме (необов’язково)', 'Один PDF до 5 МБ. Резюме зберігатиметься разом із заявкою.', 'Видалити файл', 'Виберіть дійсний PDF без пароля до 5 МБ або видаліть файл.'],
    pl: ['CV (opcjonalnie)', 'Jeden plik PDF do 5 MB. CV przechowujemy wraz ze zgłoszeniem.', 'Usuń plik', 'Wybierz prawidłowy PDF bez hasła do 5 MB lub usuń plik.'],
    en: ['CV (optional)', 'One PDF up to 5 MB. We store your CV with your application.', 'Remove file', 'Choose a valid PDF without a password up to 5 MB or remove the file.'],
  }[locale];
  const cvRef = useRef<HTMLInputElement>(null);
  const [cv, setCv] = useState<File>();
  const [rejected, setRejected] = useState<File>();
  const acknowledgement = {
    pl: ['Potwierdzam, że zapoznałem się z informacją o przetwarzaniu danych i zgadzam się wysłać zgłoszenie.', 'Potwierdź zapoznanie się z informacją o przetwarzaniu danych.'],
    uk: ['Я прочитав(-ла) повідомлення про обробку даних і погоджуюся надіслати заявку.', 'Підтвердьте, що прочитали повідомлення.'],
    ru: ['Я прочитал(а) уведомление об обработке данных и согласен(на) отправить заявку.', 'Подтвердите, что прочитали уведомление.'],
    en: ['I have read the privacy notice and agree to submit my inquiry.', 'Confirm that you have read the privacy notice.'],
  }[locale];
  const [state, action, pending] = useActionState(async (previous: InquiryState, form: FormData) => {
    // Drop the browser's empty file placeholder before React serializes it as a Blob.
    const upload = form.get('cv');
    if (upload instanceof File && !upload.name && !upload.size) form.delete('cv');
    const result = await sendInquiry(kind, locale, version, Object.fromEntries(options.map(option => [option.kind, option.version])), vacancyId, previous, form);
    if (result.fields?.includes('cv')) setRejected(cv);
    if (result.status === 'success') setCv(undefined);
    return result;
  }, {});
  const formRef = useRef<HTMLFormElement>(null);
  const invalidFile = !!cv && (!validCvFile(cv) || rejected === cv);
  useEffect(() => {
    if (!cv || !cvRef.current || cvRef.current.files?.[0] === cv) return;
    const transfer = new DataTransfer();
    transfer.items.add(cv);
    cvRef.current.files = transfer.files;
  }, [cv, state.revision]);
  useEffect(() => {
    if (state.status === 'invalid') formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state.revision, state.status]);
  const employer = kind === 'employers';
  const fields = [
    ...(employer ? [{ key: 'company', label: t('company'), auto: 'organization', type: 'text' }] : []),
    { key: 'name', label: t(employer ? 'employerName' : 'candidateName'), auto: 'name', type: 'text' },
    { key: 'email', label: t('email'), auto: 'email', type: 'email' },
    { key: 'phone', label: t('phone'), auto: 'tel', type: 'tel' },
    ...(employer ? [{ key: 'employees', label: t('employees'), auto: 'off', type: 'number' }] : []),
  ];
  function error(name: string) {
    if (!state.fields?.includes(name)) return null;
    const code = { phone: 'phoneError', email: 'emailError', employees: 'employeesError' }[name] ?? 'required';
    return <span className="field-error" id={name + '-error'}>{name === 'noticeAcknowledged' ? acknowledgement[1] : t(code)}</span>;
  }
  function attributes(name: string) {
    const invalid = state.fields?.includes(name);
    return { id: name, name, 'aria-invalid': invalid || undefined, 'aria-describedby': invalid ? name + '-error' : undefined };
  }
  return <form action={action} className="inquiry-form" key={state.revision ?? 'initial'} ref={formRef}
    onSubmit={event => {
      if (invalidFile) { event.preventDefault(); cvRef.current?.focus(); }
    }}>
    <div className="form-grid">
      {fields.map(field => <label key={field.key}>
        {field.label} <span aria-hidden="true">*</span>
        <input {...attributes(field.key)} type={field.type} autoComplete={field.auto} required
          defaultValue={state.values?.[field.key] ?? ''} maxLength={field.type === 'email' ? 254 : field.type === 'tel' ? 30 : 120}
          min={field.type === 'number' ? 1 : undefined} max={field.type === 'number' ? 9999 : undefined} />
        {error(field.key)}
      </label>)}
      {!employer && <label>{t('employment')} <span aria-hidden="true">*</span>
        <select {...attributes('employment')} required defaultValue={state.values?.employment ?? ''}>
          <option value="">{t('select')}</option>
          {employmentTypes.map(type => <option key={type} value={type}>{t(type)}</option>)}
        </select>{error('employment')}
      </label>}
    </div>
    <label>{t('details')}<textarea {...attributes('details')} rows={5} maxLength={4000} defaultValue={state.values?.details ?? ''} />{error('details')}</label>
    {!employer && state.status !== 'success' && <div className="cv-field">
      <label htmlFor="cv">{cvText[0]}</label>
      <p id="cv-hint">{cvText[1]}</p>
      <input id="cv" name="cv" type="file" accept=".pdf,application/pdf" ref={cvRef} disabled={pending || preview}
        aria-invalid={invalidFile || undefined} aria-describedby={invalidFile ? 'cv-hint cv-error' : 'cv-hint'}
        onChange={event => { setRejected(undefined); setCv(event.target.files?.[0]); }}/>
      {invalidFile && <p id="cv-error" className="field-error" role="alert">{cvText[3]}</p>}
      {cv && <button className="underline" type="button" disabled={pending} onClick={() => {
        if (cvRef.current) { cvRef.current.value = ''; cvRef.current.focus(); }
        setCv(undefined); setRejected(undefined);
      }}>{cvText[2]}</button>}
    </div>}
    <p>{privacyCopy[locale].sensitive}</p>
    <p>{privacyCopy[locale].notice} <a className="underline" href={publicPath(locale, notice)}>{privacy}</a></p>
    <label className="check">
      <input {...attributes('noticeAcknowledged')} type="checkbox" required defaultChecked={state.values?.noticeAcknowledged === 'on'}/>
      <span>{acknowledgement[0]} {error('noticeAcknowledged')}</span>
    </label>
    {options.map(option => <label className="check" key={option.kind}>
      <input type="checkbox" name={option.kind}/><span><a className="underline" href={publicPath(locale, option.slug)}>{option.label}</a></span>
    </label>)}
    {state.status && <p role={state.status === 'success' ? 'status' : 'alert'} className={state.status === 'success' ? 'success' : 'field-error'}>{state.status === 'unavailable' ? privacyCopy[locale].unavailable : t(state.status)}</p>}
    <button className="button" disabled={pending || preview || state.status === 'success'}>{pending ? t('busy') : submit}</button>
  </form>;
}
