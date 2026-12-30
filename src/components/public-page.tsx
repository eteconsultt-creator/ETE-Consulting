import Link from 'next/link';
import { SiteNavigation } from './site-navigation';
import { Campaign, PageMotion } from './campaign';
import { ArrowUpRight, CalendarDays, GraduationCap, Layers3 } from 'lucide-react';
import { BriefcaseBusiness, FileCheck2, UsersRound } from 'lucide-react';
import type { Vacancy } from '@prisma/client';
import { listVacancies, vacancyCopy } from '@/lib/vacancies';
import { cookies, headers } from 'next/headers';
import { CookieBanner } from './cookie-banner';
import { COOKIE_PREFERENCES, readCookieChoices } from '@/lib/cookie-preferences';
import Image from 'next/image';
import { ArrowDown, ArrowRight, ChevronDown, Mail, MapPin, Phone, Plus } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getContent, safeImage, secureLink, siteOrigin, type Fields } from '@/lib/content';
import { locales, localeLabels, localeNames, publicPath, type Locale, type Slug } from '@/lib/locales';
import { messages } from '@/lib/messages';
import { InquiryForm } from './inquiry-form';
import { isLegal } from '@/lib/legal';
import { legalDraft } from '@/lib/legal-drafts';
import { forgetLanguage } from '@/lib/cookie-actions';
import { privacyCopy } from '@/lib/privacy-copy';
import { approvedConsents, noticeSlug, noticeVersion } from '@/lib/privacy-state';

function LanguageLinks({ locale, slug, preview, vacancy, application }: { locale: Locale; slug: Slug; preview: boolean; vacancy?: Vacancy | null; application?: { id: string } | null }) {
  const href = (lang: Locale) => {
    const query = new URLSearchParams({ language: 'set' });
    if (preview) query.set('preview', '1');
    if (application && lang === locale) query.set('vacancy', application.id);
    return publicPath(lang, slug) + (vacancy?.locale === lang ? '/' + vacancy.id : '') + '?' + query;
  };
  return <nav className="languages" aria-label={messages[locale].languages}>
    {locales.map(lang => <a key={lang} lang={lang} hrefLang={lang} aria-label={localeLabels[lang] + ' · ' + localeNames[lang]}
      aria-current={lang === locale ? 'true' : undefined} href={href(lang)}>
      {localeLabels[lang]}
    </a>)}
  </nav>;
}

function entries(fields: Fields) {
  return Object.keys(fields).filter(key => /^item\d+$/.test(key))
    .sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)))
    .filter(key => fields[key])
    .map(key => ({ number: key.slice(4), title: fields[key], detail: fields['detail' + key.slice(4)] }));
}

function Section({ fields, variant = '', children }: { fields: Fields; variant?: string; children?: React.ReactNode }) {
  if (!fields?.title) return null;
  const items = entries(fields);
  return <section className={'editorial ' + variant}>
    <h2>{fields.title}</h2>
    <div>{fields.text && <p>{fields.text}</p>}
      {items.length > 0 && <div className="item-list">
        {items.map(({ title, detail }, index) => <div key={index}><h3>{title}</h3><p>{detail}</p></div>)}
      </div>}
      {children}
    </div>
  </section>;
}

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  const list = <ul>{links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>;
  return <div className="footer-link-group">
    <nav className="footer-links-wide" aria-label={title}><h2>{title}</h2>{list}</nav>
    <details className="footer-links-narrow">
      <summary>{title}<ChevronDown size={16} aria-hidden="true"/></summary>
      <nav aria-label={title}>{list}</nav>
    </details>
  </div>;
}

export async function PublicPage({ locale, slug, preview, vacancy, application, unavailableVacancy }: { locale: Locale; slug: Slug; preview: boolean; vacancy?: Vacancy | null; application?: { id: string; title: string } | null; unavailableVacancy?: boolean }) {
  const [page, site, hiring] = await Promise.all([getContent(slug, locale, preview), getContent('site', locale, preview),
    slug === 'home' ? getContent('employers', locale) : null]);
  const { identity, navigation: nav, contact } = site;
  if (!page.hero || !identity || !nav || !contact) notFound();
  const t = messages[locale];
  const home = slug === 'home';
  const inquiry = slug === 'employers' || slug === 'job-seekers';
  const privacy = privacyCopy[locale];
  // Only show bundled examples in demo mode. Never expose a private CMS draft.
  const sample = !preview && process.env.COMMERCIAL_MODE === '0' && !page.hero.documentVersion
    ? legalDraft(slug, locale) : undefined;
  const version = inquiry ? await noticeVersion(slug, locale) : null;
  const options = inquiry ? (await approvedConsents(slug, locale)).flatMap(option =>
    option.version ? [{ ...option, version: option.version, label: privacy[option.kind] }] : []) : [];
  const notice = inquiry ? noticeSlug(slug) : 'privacy';
  const noticeTitle = inquiry ? (await getContent(notice, locale)).hero?.title : undefined;
  const company = site.company;
  const vacancyText = vacancyCopy[locale];
  const jobs = (slug === 'vacancies' || home) && !vacancy && company?.kraz ? await listVacancies(locale) : [];
  const registry = secureLink(company?.registryUrl ?? '');
  const organization = home && !preview && company?.legalName ? {
    '@context': 'https://schema.org', '@type': 'Organization', name: company.tradingName || company.legalName,
    legalName: company.legalName, url: siteOrigin(), ...(company.address ? { address: company.address } : {}),
  } : null;
  const jobPosting = vacancy?.publishedAt && !preview ? {
    '@context': 'https://schema.org', '@type': 'JobPosting', title: vacancy.title,
    description: vacancy.description.replace(/[<>&]/g, character => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[character]!),
    datePosted: vacancy.publishedAt.toISOString(), validThrough: vacancy.expiresAt.toISOString(),
    hiringOrganization: { '@type': 'Organization', name: vacancy.employer },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: vacancy.city } },
    ...(vacancy.temporary ? { employmentType: 'TEMPORARY' } : {}),
  } : null;
  const structuredData = organization ?? jobPosting;
  const nonce = structuredData && process.env.COMMERCIAL_MODE === '1' ? (await headers()).get('x-nonce') ?? undefined : undefined;
  const path = (target: Slug) => publicPath(locale, target) + (preview ? '?preview=1' : '');
  const logo = safeImage(identity.logo);
  const about = slug === 'about' && !!page.expertise;
  const photo = safeImage(page.hero.image || (about ? page.expertise.image : '') || '');
  const topics = [
    ['employers', UsersRound], ['job-seekers', BriefcaseBusiness], ['education', GraduationCap],
    ['services', FileCheck2], ['events', CalendarDays],
  ] as const;
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ? contact.email : '';
  const address = contact.address?.trim();
  const phone = contact.phone && /^[+\d ().-]{7,30}$/.test(contact.phone) ? contact.phone : '';
  const b2bEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.b2bEmail) ? contact.b2bEmail : '';
  const copy = {
    pl: { work: 'Szukam pracy', hire: 'Szukam pracowników', general: 'Wyślij ogólne zgłoszenie', closed: 'Nie przyjmujemy już zgłoszeń na tę ofertę.', details: 'O ofercie', menu: 'Menu', media: 'Brak publikacji.' },
    uk: { work: 'Шукаю роботу', hire: 'Шукаю працівників', general: 'Подати загальну заявку', closed: 'Ця вакансія більше не приймає відгуки.', details: 'Про вакансію', menu: 'Меню', media: 'Публікацій поки немає.' },
    ru: { work: 'Ищу работу', hire: 'Ищу сотрудников', general: 'Подать общую заявку', closed: 'Эта вакансия больше не принимает отклики.', details: 'О вакансии', menu: 'Меню', media: 'Публикаций пока нет.' },
    en: { work: 'I’m looking for work', hire: 'I’m hiring', general: 'Send a general inquiry', closed: 'This vacancy is no longer accepting applications.', details: 'About the vacancy', menu: 'Menu', media: 'No publications yet.' },
  }[locale];
  const audienceLinks = [{ slug: 'employers', label: nav.employers }, { slug: 'job-seekers', label: nav.candidates }] as const;
  const linkList = [...audienceLinks, { slug: 'education', label: nav.education }, { slug: 'events', label: nav.events }, { slug: 'services', label: nav.services }, { slug: 'about', label: nav.about }, { slug: 'vacancies', label: vacancyText.title }, { slug: 'media', label: nav.media }] as const;
  const programs = linkList.filter(link => ['education', 'services', 'events'].includes(link.slug));
  const menuLabels = { uk: ['Робота', 'Компанія'], ru: ['Работа', 'Компания'], en: ['Employment', 'Company'], pl: ['Praca', 'Firma'] }[locale];
  const footerLabels = {
    pl: { directions: 'Obszary działalności', legal: 'Informacje prawne', details: 'Dane firmy' },
    uk: { directions: 'Напрями', legal: 'Правова інформація', details: 'Реквізити компанії' },
    ru: { directions: 'Направления', legal: 'Правовая информация', details: 'Реквизиты компании' },
    en: { directions: 'Services', legal: 'Legal information', details: 'Company details' },
  }[locale];
  const footerLinks = (slugs: Slug[]) => slugs.flatMap(target => {
    const link = linkList.find(item => item.slug === target);
    return link?.label ? [{ label: link.label, href: path(link.slug) }] : [];
  });
  const menuGroups = [
    { id: 'employment', label: menuLabels[0], slugs: ['job-seekers', 'vacancies', 'employers'] },
    { id: 'services', label: nav.services, slugs: ['services', 'education', 'events'] },
    { id: 'company', label: menuLabels[1], slugs: ['about', 'media'] },
  ].map(group => ({
    id: group.id, label: group.label,
    links: group.slugs.flatMap(target => {
      const link = linkList.find(item => item.slug === target);
      return link?.label ? [{ href: path(link.slug), label: link.label, current: slug === link.slug }] : [];
    }),
  }));
  const resourceGroups = [page.destinations, page.resources].filter(Boolean).map(group => ({
    title: group.title,
    links: Object.keys(group).flatMap(key => {
      if (!/^url\d+$/.test(key)) return [];
      const url = secureLink(group[key]);
      const label = group['item' + key.slice(3)];
      return group.title && url && new URL(url).hostname === 'www.eieu.pl' && label ? [{ url, label }] : [];
    }),
  }));
  const brand = logo
    ? <Image src={logo} alt={identity.logoAlt || identity.brand} width={110} height={36} className="logo" unoptimized={preview && logo.startsWith('/api/')} />
    : <span className="public-wordmark">
        <Image src="/images/ete-logo.webp" alt="" width={43} height={43} className="ete-mark" unoptimized />
        <strong>{identity.brand}</strong>
      </span>;
  return <>
    {structuredData && <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}/>}
    <a className="skip" href="#main">{t.skip}</a>
    {preview && <aside className="preview-banner">{t.preview} <Link href="/admin/content" prefetch={false}>{t.back}</Link></aside>}
    <header className="site-header">
      <div className="shell header-inner">
        <a className="brand" href={path('home')} aria-current={home ? 'page' : undefined}>{brand}</a>
        <SiteNavigation label={t.navigation} menu={copy.menu} groups={menuGroups} contact={nav.contact}/>
        <LanguageLinks locale={locale} slug={slug} preview={preview} vacancy={vacancy} application={application}/>
        <a className="button header-contact" href="#contact">{nav.contact}<ArrowRight size={17} aria-hidden="true"/></a>
      </div>
    </header>
    <main id="main" className={home ? 'home-main' : about ? 'about-main' : isLegal(slug) ? 'legal-main' : undefined}>
      {!preview && <PageMotion/>}
      {home ? <Campaign audiences={[
        { label: nav.candidates, title: page.hero.title, text: page.hero.text, action: page.paths?.workAction || copy.work, href: path('job-seekers') },
        { label: nav.employers, title: hiring?.hero?.title || page.hero.title, text: hiring?.hero?.text || page.hero.text, action: page.paths?.hireAction || copy.hire, href: path('employers') },
      ]}/> : <section className={'hero shell' + (slug === 'about' || slug === 'services' ? ' hero-information' : '') + (photo ? ' with-photo' : '') + (slug === 'employers' && !photo ? ' hero-employers' : '')}>
        <div className="hero-copy"><h1>{about && page.hero.title.endsWith('ETE Consulting')
          ? <>{page.hero.title.slice(0,-14)}ETE <span>Consulting</span></> : vacancy?.title ?? page.hero.title}</h1><div className="hero-lead"><p>{vacancy ? vacancy.city + ' · ' + vacancy.employer : page.hero.text}</p>
          {about && <p>{page.expertise.text}</p>}
          {slug === 'job-seekers' && !application && !unavailableVacancy && <div className="hero-actions">
            <a className="button" href={path('vacancies')}>{vacancyText.title}<ArrowRight aria-hidden="true" size={18}/></a>
            <a className="button secondary" href="#inquiry">{copy.general}</a>
          </div>}
          {((slug === 'employers') || application || unavailableVacancy) && <a className="button" href={slug === 'employers' && page.comparison?.title ? '#cooperation' : '#inquiry'}>{page.hero.cta}<ArrowDown aria-hidden="true" size={18}/></a>}
          {slug === 'about' && <div className="hero-actions"><a className="button" href={path('services')}>{page.hero.cta}<ArrowRight aria-hidden="true" size={18}/></a>
            {about && <a className="about-jump" href="#consultation">{nav.contact}<ArrowDown aria-hidden="true" size={18}/></a>}</div>}
        </div></div>
        {photo && <div className="hero-photo">
          <Image src={photo} alt={page.hero.imageAlt || page.expertise?.imageAlt || ''} fill sizes="(max-width: 700px) 92vw, (max-width: 1440px) 46vw, 720px" preload unoptimized={preview && photo.startsWith('/api/')} />
        </div>}
      </section>}
      <div className="shell body-content">
        {about && <section className="editorial expertise">
          <h2>{page.expertise.title}</h2>
          <div>{entries(page.expertise).map(item => {
            const [target, Icon] = topics[Number(item.number)-1] ?? topics[3];
            return <article key={item.number}>
              <Icon size={34} strokeWidth={1.5} aria-hidden="true"/>
              <div><h3><a href={path(target)}>{item.title}<ArrowUpRight aria-hidden="true"/></a></h3>
                <p>{item.detail}</p></div>
            </article>;
          })}</div>
        </section>}
        {home && page.programs && <section id="directions" className="programs">
          <h2 className="sr-only">{page.programs.title}</h2>
          <ul>{programs.filter(link => link.label).map(link => {
            const Icon = link.slug === 'education' ? GraduationCap : link.slug === 'events' ? CalendarDays : Layers3;
            return <li key={link.slug}><a href={path(link.slug)}><Icon strokeWidth={1.45} aria-hidden="true"/>{link.label}<ArrowUpRight aria-hidden="true"/></a></li>;
          })}</ul>
        </section>}
        {slug === 'employers' && page.comparison?.title && <section className="editorial" id="cooperation">
          <h2>{page.comparison.title}</h2><div>
            <div className="cooperation-models" aria-hidden="true">
              <span>{page.comparison.temporary}</span><span>{page.comparison.recruitment}</span>
            </div>
            <dl className="cooperation-list">{entries(page.comparison).map(({ number, title, detail }) => <div key={number}>
              <dt>{title}</dt><dd><strong>{page.comparison.temporary}</strong>{detail}</dd>
              <dd><strong>{page.comparison.recruitment}</strong>{page.comparison['comparison' + number]}</dd>
            </div>)}</dl>
            <p>{page.comparison.text}</p>
            <a className="button secondary mt-4" href="#inquiry">{page.form.submit}</a>
          </div>
        </section>}
        {page.partnerships && <Section fields={page.partnerships}>
          <a className="button secondary mt-4" href={path('education')}>{nav.education}</a>
        </Section>}
        {page.employmentSupport && <Section fields={page.employmentSupport}/>}
        {slug === 'services' && page.directory?.title ? <section className="editorial service-directory">
          <div className="service-rail"><h2>{page.directory.title}</h2>
            <ul className="service-index">{entries(page.directory).map(({ title }, index) => <li key={title}><a className="underline" href={'#service-' + index}>{title}</a></li>)}</ul>
          </div><div className="service-topics">
            {entries(page.directory).map(({ title, detail }, index) => <article id={'service-' + index} key={title}>
              <span className="service-order" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
              <div><h3>{title}</h3><p>{detail}</p></div>
              {email && <a aria-label={nav.contact + ' — ' + title} href={'mailto:' + email + '?subject=' + encodeURIComponent(title)}>{nav.contact}<ArrowUpRight size={18} aria-hidden="true"/></a>}
            </article>)}
          </div>
        </section> : page.relocation && <Section fields={page.relocation}/>}
        {resourceGroups.filter(group => group.links.length).map(group => <section key={group.title} className="editorial"><h2>{group.title}</h2><ul className="stack">
          {group.links.map(resource => <li key={resource.url}><a className="underline" href={resource.url}>{resource.label}</a></li>)}
        </ul></section>)}
        {(slug === 'education' || slug === 'events' || slug === 'services') && email && <section className="editorial">
          <h2>{nav.contact}</h2><a className="button" href={'mailto:' + email + '?subject=' + encodeURIComponent(page.hero.title)}>{email}<Mail size={18} aria-hidden="true"/></a>
        </section>}
        {isLegal(slug) && (page.hero.documentVersion || preview || sample ? <section className={page.hero.documentVersion ? 'editorial' : 'legal-copy'}>
          {page.hero.documentVersion && <h2>{page.hero.documentVersion} {page.hero.effectiveDate}</h2>}
          <div className="stack">{entries(sample ?? page.hero).map(item => {
            const Heading = page.hero.documentVersion ? 'h3' : 'h2';
            return <section key={item.number}><Heading>{item.title}</Heading><p>{item.detail}</p></section>;
          })}</div>
        </section> : <p id={slug === 'cookies' ? 'cookie-settings' : undefined}>{slug === 'cookies' ? privacy.cookies : privacy.pending}</p>)}
        {slug === 'cookies' && page.hero.documentVersion && <p id="cookie-settings">{privacy.cookies}</p>}
        {vacancy ? <section className="editorial">
          <h2>{copy.details}</h2><div className="stack">
            {vacancy.temporary && <strong>{vacancyText.temporary}</strong>}
            <p>{privacy.kraz} {company?.kraz}</p><p>{vacancy.description}</p>
            <a className="button" href={publicPath(locale, 'job-seekers') + '?vacancy=' + vacancy.id + '#inquiry'}>{vacancyText.apply}</a>
          </div>
        </section> : (slug === 'vacancies' || (home && jobs.length > 0)) && <section className="vacancy-results">
          {home && <h2>{vacancyText.title}</h2>}
          {jobs.length ? <ul className="stack">
          {(home ? jobs.slice(0, 3) : jobs).map(job => <li className="record" key={job.id}><a className="underline" href={publicPath(locale, 'vacancies') + '/' + job.id}>{job.title}</a>
            <p>{job.city} · {privacy.kraz} {company?.kraz}{job.temporary && ' · ' + vacancyText.temporary}</p></li>)}
          </ul> : <p>{vacancyText.empty}</p>}
          <a className="button secondary mt-4" href={home ? path('vacancies') : path('job-seekers') + '#inquiry'}>{home ? vacancyText.title : copy.general}</a>
        </section>}
        {page.prices?.text && <Section fields={page.prices}/>}
        {slug === 'cookies' && !preview && <form action={forgetLanguage} className="admin-section"><button className="button secondary">{privacy.forgetLanguage}</button></form>}
        {about ? <section className="about-process">
          <h2>{page.consultation?.processTitle || page.advantages.title}</h2>
          <div className="about-flow">
            <div><h3>{page.introduction.title}</h3><p>{page.introduction.text}</p></div>
            {entries(page.advantages).map(item => <div key={item.number}><h3>{item.title}</h3><p>{item.detail}</p></div>)}
          </div>
        </section> : page.introduction && <Section fields={page.introduction} />}
        {slug === 'services' && !page.directory?.title ? <div className="service-grid">
          {audienceLinks.map((link, index) => <Section key={link.slug} fields={index === 0 ? page.services : page.candidateServices} variant="service-panel">
            <a className="button" href={path(link.slug)}>{link.label}<ArrowRight aria-hidden="true" size={18}/></a>
          </Section>)}
        </div> : page.services && <Section fields={page.services} variant={home ? 'advantages' : ''} />}
        {page.process && <Section fields={page.process} variant="process" />}
        {home && photo ? <section className="feature-story">
          <div className="story-photo"><Image src={photo} alt={page.hero.imageAlt || ''} fill sizes="(max-width: 700px) 100vw, 48vw" unoptimized={preview && photo.startsWith('/api/')}/></div>
          <Section fields={page.advantages} variant="story-copy">
            <a className="button" href={path('about')}>{nav.about}<ArrowRight size={18} aria-hidden="true"/></a>
          </Section>
        </section> : !about && page.advantages && <Section fields={page.advantages} variant="advantages" />}
        {slug === 'media' && !resourceGroups.some(group => group.links.length) && <p>{copy.media}</p>}
        {page.faq?.title && <section className="editorial">
          <h2>{page.faq.title}</h2><div className="faq">
            {entries(page.faq).map(({ title, detail }, index) => <details key={index}>
              <summary>{title}<Plus size={19} aria-hidden="true"/></summary><p>{detail}</p>
            </details>)}
          </div>
        </section>}
        {about && page.consultation && <section className="about-contact" id="consultation">
          <div><h2>{page.consultation.title}</h2><p>{page.consultation.text}</p>
            <div className="hero-actions">
              <a className="button" href={path('job-seekers') + '#inquiry'}>{nav.candidates}<ArrowRight size={18} aria-hidden="true"/></a>
              <a className="button secondary" href={path('employers') + '#inquiry'}>{nav.employers}<ArrowRight size={18} aria-hidden="true"/></a>
            </div>
          </div>
          <address>
            {address && <p><MapPin aria-hidden="true"/>{address}</p>}
            {email && <a href={'mailto:' + email}><Mail aria-hidden="true"/>{email}</a>}
          </address>
        </section>}
        {inquiry && <section className="editorial inquiry" id="inquiry">
          <div><h2>{page.form.title}</h2><p>{page.form.text}</p>{application && <p><strong>{application.title}</strong></p>}</div>
          {unavailableVacancy ? <div className="stack"><p>{copy.closed}</p><a className="button secondary" href={path('job-seekers') + '#inquiry'}>{copy.general}</a></div>
          : process.env.COMMERCIAL_MODE === '1' && !version && !preview ? <p>{privacy.unavailable}</p> :
            <InquiryForm kind={slug} locale={locale} privacy={noticeTitle ?? nav.privacy} notice={notice} version={version} options={options} vacancyId={application?.id ?? null} submit={page.form.submit} preview={preview}/>} 
        </section>}
      </div>
    </main>
    <footer id="contact" className="site-footer">
      <div className="shell footer-inner">
        <div className="footer-brand"><a className="brand" href={path('home')}>{brand}</a>{contact.footer && <p>{contact.footer}</p>}</div>
        <FooterLinks title={footerLabels.directions} links={footerLinks(['employers', 'job-seekers', 'education', 'services'])}/>
        <FooterLinks title={menuLabels[1]} links={footerLinks(['about', 'vacancies', 'media', 'events'])}/>
        <div className="footer-contacts"><h2>{contact.title}</h2>
          <address className="footer-contact-list">
            {address && <div><MapPin size={16} aria-hidden="true"/><span>{contact.addressLabel && <><strong>{contact.addressLabel}</strong><br/></>}{address}</span></div>}
            {email && <a href={'mailto:' + email}><Mail size={16} aria-hidden="true"/>{email}</a>}
            {phone && ['vacancies', 'job-seekers'].includes(slug) && <a href={'tel:' + phone.replace(/[ ().-]/g, '')}><Phone size={16} aria-hidden="true"/>{vacancyText.title} · {phone}</a>}
            {b2bEmail && slug === 'employers' && <a href={'mailto:' + b2bEmail}><Mail size={16} aria-hidden="true"/>{b2bEmail}</a>}
          </address>
          {company?.legalName && <details className="footer-company-details"><summary>{footerLabels.details}</summary><address className="prewrap">
            {company.legalName}{company.tradingName && ' · ' + company.tradingName}<br/>{company.address}
            {(['nip', 'regon', 'krs', 'kraz'] as const).map(key => company[key] && <span key={key}><br/>{key === 'kraz' ? privacy.kraz : key.toUpperCase()} {company[key]}</span>)}
            {company.hours && <><br/>{company.hours}</>}
            {company.email && <><br/><a href={'mailto:' + company.email}>{company.email}</a></>}
            {company.phone && <><br/><a href={'tel:' + company.phone.replace(/[ ().-]/g, '')}>{company.phone}</a></>}
            {registry && <><br/><a href={registry}>{privacy.registry}</a></>}
          </address></details>}
        </div>
      </div>
      <div className="shell footer-bottom">
        <p>© {new Date().getFullYear()} {identity.brand}</p>
        <nav className="footer-legal" aria-label={footerLabels.legal}>
          <a href={path('privacy')}>{nav.privacy}</a><a href={path('cookies')}>{nav.cookies}</a><a href={path('terms')}>{privacy.terms}</a>
          {!preview && <CookieBanner locale={locale} policyHref={path('cookies')}
            initialChoices={readCookieChoices((await cookies()).get(COOKIE_PREFERENCES)?.value)}/>}
        </nav>
      </div>
    </footer>
  </>;
}
