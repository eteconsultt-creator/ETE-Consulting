import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password.ts';

const database = new URL(process.env.DATABASE_URL || 'postgresql://localhost');
const origin = new URL(process.env.QA_SITE || 'http://localhost:3018');
assert.equal(database.hostname, '127.0.0.1');
assert.equal(database.port, '55439');
assert.equal(database.pathname, '/ete_after');
assert.equal(origin.origin, 'http://localhost:3018');
const packagePath = process.env.TARAN_PLAYWRIGHT_MODULE;
const { chromium } = await import(packagePath ? pathToFileURL(resolve(packagePath, 'index.mjs')).href : 'playwright');
const db = new PrismaClient();
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage({ baseURL: origin.origin });
  const go = route => page.goto(origin.origin + route);
  const errors = [];
  const external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin.origin) external.push(request.url());
  });
  const routes = { home: '/ru', employers: '/ru/employers', 'job-seekers': '/ru/job-seekers', form: '/ru/job-seekers#inquiry', vacancies: '/ru/vacancies' };
  await mkdir('output/playwright', { recursive: true });
  await go('/en');
  await page.getByRole('button', { name: 'Decline all', exact: true }).click();
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  for (const [width, height] of [[360, 800], [390, 844], [720, 460], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const [name, route] of Object.entries(routes)) {
      const response = await go(route);
      if (response) assert.equal(response.status(), 200);
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, route + ' at ' + width);
      if (width === 390 || width === 1440) {
        if (name === 'form') await page.locator('#inquiry').scrollIntoViewIfNeeded();
        await page.screenshot({ path: 'output/playwright/ete-after-' + name + '-' + width + '.png', animations: 'disabled' });
      }
      if ((width === 390 || width === 720) && process.env.QA_AXE_SCRIPT) {
        await page.addScriptTag({ path: process.env.QA_AXE_SCRIPT });
        const violations = await page.evaluate(async () => (await window.axe.run({
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        })).violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) })));
        assert.deepEqual(violations, [], route);
      }
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const lang of ['uk', 'ru', 'en']) {
    await go('/' + lang);
    for (const slug of ['job-seekers', 'employers', 'education', 'services', 'events']) {
      assert.equal(await page.locator('main a[href="/' + lang + '/' + slug + '"]').count(), 1);
      assert.equal((await page.request.get('/' + lang + '/' + slug)).status(), 200);
    }
    await page.locator('.nav-mobile-toggle').click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.nav-mobile-toggle').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('.nav-mobile-toggle').evaluate(node => node === document.activeElement), true);
  }
  await go('/en');
  await page.locator('main a[href="/en/job-seekers"]').click();
  await page.waitForURL('**/en/job-seekers');
  await page.goBack();
  await page.waitForURL('**/en');
  assert.equal(new URL(page.url()).pathname, '/en');
  await go('/en/vacancies');
  assert.equal(await page.getByText('There are no published vacancies at the moment.').count(), 1);

  const marker = randomBytes(6).toString('hex');
  const company = await db.contentTranslation.findFirstOrThrow({ where: { locale: 'en', section: { pageSlug: 'site', key: 'company' } } });
  await db.contentTranslation.update({ where: { id: company.id }, data: { published: { ...company.published, kraz: 'QA' } } });
  const job = await db.vacancy.create({ data: {
    locale: 'en', title: 'Synthetic vacancy ' + marker, city: 'QA city', employer: 'QA employer',
    description: 'Synthetic browser fixture.', expiresAt: new Date(Date.now() + 86400000), publishedAt: new Date(),
  } });
  await go('/en/vacancies');
  await page.getByRole('link', { name: job.title }).click();
  await page.getByRole('link', { name: 'Make a job inquiry' }).click();
  await page.waitForURL(/vacancy=/);
  assert.equal(await page.locator('#inquiry strong').textContent(), job.title);

  const fill = async (email, phone, employer = false) => {
    const form = page.locator('.inquiry-form');
    await form.locator('[name=name]').fill('Synthetic Tester');
    await form.locator('[name=email]').fill(email);
    await form.locator('[name=phone]').fill(phone);
    if (employer) {
      await form.locator('[name=company]').fill('Example Employer');
      await form.locator('[name=employees]').fill('2');
    } else await form.locator('[name=employment]').selectOption('temporary');
    await form.locator('[name=noticeAcknowledged]').check();
    await form.getByRole('button').click();
  };
  const attached = 'vacancy-' + marker + '@example.test';
  await fill(attached, 'invalid phone');
  await page.getByText('Enter a phone number with 7 to 15 digits.').waitFor();
  assert.equal(await page.locator('[name=email]').inputValue(), attached);
  assert.equal(await db.candidateInquiry.count({ where: { email: attached } }), 0);
  await fill(attached, '+12025550129');
  await page.getByText('Your inquiry has been received.').waitFor();
  assert.deepEqual(await db.candidateInquiry.findMany({ where: { email: attached }, select: { vacancyId: true } }), [{ vacancyId: job.id }]);

  const general = 'general-' + marker + '@example.test';
  await go('/en/job-seekers#inquiry');
  await fill(general, '+12025550129');
  await page.getByText('Your inquiry has been received.').waitFor();
  assert.deepEqual(await db.candidateInquiry.findMany({ where: { email: general }, select: { vacancyId: true } }), [{ vacancyId: null }]);

  await go('/en/job-seekers?vacancy=' + job.id + '#inquiry');
  await db.vacancy.update({ where: { id: job.id }, data: { publishedAt: null } });
  const closed = 'closed-' + marker + '@example.test';
  await fill(closed, '+12025550129');
  await page.getByRole('alert').waitFor();
  assert.equal(await db.candidateInquiry.count({ where: { email: closed } }), 0);
  await page.reload();
  await page.getByText('This vacancy is no longer accepting applications.').waitFor();
  assert.equal(await page.locator('.inquiry-form').count(), 0);
  assert.equal((await page.request.get('/en/vacancies/' + job.id)).status(), 404);

  await go('/en/employers#inquiry');
  const employer = 'employer-' + marker + '@example.test';
  await fill(employer, '+12025550129', true);
  await page.getByText('Your inquiry has been received.').waitFor();
  assert.equal(await db.employerInquiry.count({ where: { email: employer } }), 1);

  const adminEmail = 'ete-qa-' + marker + '@example.test';
  const password = randomBytes(20).toString('hex');
  await db.user.create({ data: { email: adminEmail, passwordHash: await hashPassword(password), roleName: 'ADMIN' } });
  await go('/ru');
  const otherH1 = await page.locator('h1').textContent();
  const homeContent = await db.contentTranslation.findFirstOrThrow({ where: { locale: 'en', section: { pageSlug: 'home', key: 'hero' } } });
  await go('/admin/login');
  await page.getByLabel('Email', { exact: true }).fill(adminEmail);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/admin');
  const editor = '/admin/content?page=home&section=hero&lang=en';
  const testTitle = 'QA preview ' + marker;
  await go(editor);
  await page.locator('.editor-form [name=title]').fill(testTitle);
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await page.getByText('Unpublished draft', { exact: true }).waitFor();
  assert.ok(!(await (await page.request.get('/en')).text()).includes(testTitle));
  const visitor = await browser.newContext();
  assert.ok(!(await (await visitor.request.get(origin.origin + '/en?preview=1')).text()).includes(testTitle));
  await visitor.close();
  await go('/en?preview=1');
  assert.equal(await page.locator('h1').textContent(), testTitle);
  await go(editor);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await page.locator('.editor-status').getByText('Published', { exact: true }).waitFor();
  await go('/en');
  assert.equal(await page.locator('h1').textContent(), testTitle);
  await go('/ru');
  assert.equal(await page.locator('h1').textContent(), otherH1);
  await db.contentTranslation.update({
    where: { id: homeContent.id },
    data: { draft: homeContent.draft, published: homeContent.published },
  });
  await db.contentTranslation.update({ where: { id: company.id }, data: { published: company.published } });
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('ETE browser regression passed: 5 viewports, 3 languages, intake, protected preview and independent publication.');
} finally {
  await browser.close();
  await db.$disconnect();
}
