import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const installed = process.env.TARAN_PLAYWRIGHT_MODULE;
const { chromium } = await import(installed ? pathToFileURL(path.resolve(installed, 'index.mjs')).href : 'playwright');
const base = process.env.QA_SITE || 'http://localhost:3001';

async function main() {
  assert.ok(/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base), 'Use a disposable local test server');
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const get = route => page.goto(base + route);
    const button = name => page.getByRole('button', { name, exact: true });
    const signIn = async (email, code = '') => {
      await get('/admin/login');
      await page.getByLabel('Email', { exact: true }).fill(email);
      await page.getByLabel('Password', { exact: true }).fill(process.env.QA_PASSWORD);
      if (code) await page.getByLabel('Authenticator or recovery code').fill(code);
      await button('Sign in').click();
    };
    const external = [];
    page.on('request', request => {
      if (/^https?:/.test(request.url()) && !request.url().startsWith(base + '/')) external.push(request.url());
    });
    await get('/en');
    const cookiePanel = page.locator('.cookie-panel');
    await cookiePanel.waitFor();
    assert.equal(await cookiePanel.locator('input:checked').count(), 0);
    await button('Decline all').click();
    await cookiePanel.waitFor({ state: 'hidden' });
    await page.reload();
    assert.equal(await cookiePanel.isVisible(), false);
    for (const [width, height] of [[1440,900], [768,1024], [390,844]]) {
      await page.setViewportSize({ width, height });
      await get('/en/employers');
      await page.getByRole('heading', { name: 'Employer inquiry', exact: true }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      if (width === 390) {
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '#main');
      }
    }
    await page.getByRole('link', { name: /Русский/ }).click();
    await page.waitForURL(base + '/ru/employers');
    await get('/');
    await page.waitForURL(base + '/ru');
    await get('/en/cookies');
    await Promise.all([
      page.waitForResponse(response => response.request().method() === 'POST' && response.url() === base + '/en/cookies'),
      button('Forget saved language').click(),
    ]);
    assert.equal((await context.cookies()).find(cookie => cookie.name === 'NEXT_LOCALE'), undefined);
    await get('/');
    await page.waitForURL(base + '/uk');
    assert.deepEqual(external, []);
    await get('/en/privacy');
    await page.getByText('This document has not been published.').waitFor();
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex, nofollow');
    const sitemap = await (await page.request.get(base + '/sitemap.xml')).text();
    assert.ok(!sitemap.includes('/en/privacy'));
    await get('/en/job-seekers');
    const acknowledgement = page.locator('input[name=noticeAcknowledged]');
    assert.equal(await page.locator('.inquiry-form input[type=checkbox]').count(), 1);
    assert.equal(await acknowledgement.isChecked(), false);
    if (process.env.QA_AXE_SCRIPT) {
      for (const [route, name] of [['/en','home'], ['/en/job-seekers','application'], ['/en/cookies','cookies'], ['/admin/login','login']]) {
        await get(route);
        await page.addScriptTag({ path: process.env.QA_AXE_SCRIPT });
        const violations = await page.evaluate(async () => (await window.axe.run({
          runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] },
        })).violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) })));
        assert.deepEqual(violations, [], 'Accessibility violations at ' + name);
        await page.screenshot({ path: path.join('output','playwright','readiness-' + name + '.png') });
      }
    }
    await get('/en/job-seekers');
    await page.getByLabel('Full name').fill('Readiness Fixture');
    await page.getByLabel('Email').fill('readiness-candidate@example.test');
    await page.getByLabel('Phone number').fill('invalid phone');
    await page.getByLabel('Preferred type of employment').selectOption('temporary');
    await acknowledgement.check();
    await button('Send job inquiry').click();
    await page.getByText('Enter a phone number with 7 to 15 digits.').waitFor();
    await page.getByLabel('Phone number').fill('+12025550129');
    await button('Send job inquiry').click();
    await page.getByText('Your inquiry has been received.').waitFor().catch(async error => {
      const feedback = await page.locator('form.inquiry-form .field-error').allTextContents();
      throw new Error(feedback.join(' | ') || error.message);
    });

    const protectedResponse = await page.request.get(base + '/admin/privacy/export/00000000-0000-4000-8000-000000000001');
    assert.equal(protectedResponse.status(), 403);
    assert.match(protectedResponse.headers()['cache-control'], /no-store/);
    await get('/admin/privacy');
    await page.waitForURL(base + '/admin/login');
    await signIn('readiness-editor@example.test');
    await page.waitForURL(base + '/admin');
    await get('/admin/inquiries/job-seekers');
    await page.getByText('Your role cannot access that area.').waitFor();
    await get('/admin/content?page=privacy&section=hero&lang=en');
    assert.equal(await button('Publish').count(), 0);
    await button('Sign out').click();

    await signIn('readiness-recruiter@example.test');
    await page.waitForURL(base + '/admin');
    await get('/admin/inquiries/employers');
    await page.getByText('Your role cannot access that area.').waitFor();
    await get('/admin/inquiries/job-seekers');
    const record = page.locator('article').filter({ hasText: 'Readiness Fixture' }).first();
    await record.waitFor();
    const reference = await record.getByText('Inquiry reference', { exact: true }).locator('xpath=following-sibling::dd[1]').innerText();
    await button('Sign out').click();

    await signIn('readiness-admin@example.test');
    await page.getByText(/Sign-in failed/).waitFor();
    await signIn('readiness-admin@example.test', process.env.QA_MFA);
    await page.waitForURL(base + '/admin');
    await get('/admin/privacy');
    await page.getByLabel('Inquiry reference').fill(reference);
    await page.getByLabel('Request type').selectOption('EXPORT');
    await button('Record request').click();
    await page.getByText('Changes saved.').waitFor();
    await page.getByRole('checkbox').first().check();
    await button('Record identity verification').first().click();
    const exportRoute = await page.getByRole('link', { name: 'Download verified request data' }).first().getAttribute('href');
    const exportedResponse = await page.request.get(base + exportRoute);
    assert.equal(exportedResponse.status(), 200);
    assert.equal((await exportedResponse.json()).name, 'Readiness Fixture');

    await get('/admin/content?page=privacy&section=hero&lang=en');
    await page.locator('input[name=documentVersion]').fill('qa-v1');
    await page.locator('input[name=effectiveDate]').fill('2026-01-01');
    await page.locator('textarea[name=text]').fill('Synthetic policy for local verification.');
    await page.locator('textarea[name=seoDescription]').fill('Synthetic policy for local verification.');
    for (const detail of await page.locator('textarea[name^=detail]').all()) await detail.fill('Synthetic section for local verification.');
    await button('Publish').click();
    await page.getByText(/Confirm legal approval/).waitFor();
    await page.locator('input[name=documentVersion]').fill('qa-v1');
    await page.locator('input[name=effectiveDate]').fill('2026-01-01');
    await page.locator('textarea[name=text]').fill('Synthetic policy for local verification.');
    await page.locator('textarea[name=seoDescription]').fill('Synthetic policy for local verification.');
    for (const detail of await page.locator('textarea[name^=detail]').all()) await detail.fill('Synthetic section for local verification.');
    await page.locator('input[name=approved]').check();
    await button('Publish').click();
    await page.getByText('Published on the website.').waitFor();
    await get('/en/privacy');
    await page.getByText('Synthetic policy for local verification.', { exact: true }).waitFor();

    await get('/admin/privacy');
    await page.getByLabel('Inquiry reference').fill(reference);
    await page.getByLabel('Request type').selectOption('DELETE');
    await button('Record request').click();
    const deletion = page.locator('article').filter({ has: page.getByRole('heading', { name: 'DELETE', exact: true }) }).first();
    await deletion.getByRole('checkbox').check();
    await deletion.getByRole('button', { name: 'Record identity verification' }).click();
    await deletion.getByLabel('Confirm apply legal hold', { exact: true }).check();
    await Promise.all([
      page.waitForResponse(response => response.request().method() === 'POST' && response.url().includes('/admin/privacy')),
      deletion.getByRole('button', { name: 'Apply legal hold' }).click(),
    ]);
    await get('/admin/privacy');
    await deletion.getByLabel(/I verified the request/).check();
    const [blockedDeletion] = await Promise.all([
      page.waitForResponse(response => response.request().method() === 'POST' && response.url().includes('/admin/privacy')),
      deletion.getByRole('button', { name: 'Delete inquiry and resolve' }).click(),
    ]);
    assert.match(blockedDeletion.headers()['x-action-redirect'] ?? '', /notice=invalid/);
    await get('/admin/privacy');
    await deletion.getByLabel('Confirm release legal hold', { exact: true }).check();
    await Promise.all([
      page.waitForResponse(response => response.request().method() === 'POST' && response.url().includes('/admin/privacy')),
      deletion.getByRole('button', { name: 'Release legal hold' }).click(),
    ]);
    await get('/admin/privacy');
    await deletion.getByLabel(/I verified the request/).check();
    const [approvedDeletion] = await Promise.all([
      page.waitForResponse(response => response.request().method() === 'POST' && response.url().includes('/admin/privacy')),
      deletion.getByRole('button', { name: 'Delete inquiry and resolve' }).click(),
    ]);
    assert.match(approvedDeletion.headers()['x-action-redirect'] ?? '', /notice=saved/);
    await get('/admin/privacy');
    await deletion.getByText(/Resolved/).waitFor();
    assert.equal((await page.request.get(base + exportRoute)).status(), 404);

    await get('/admin/content?page=site&section=company&lang=en');
    await page.locator('input[name=legalName]').fill('Synthetic Agency QA');
    await page.locator('input[name=kraz]').fill('999999');
    await button('Publish').click();
    await page.getByText('Published on the website.').waitFor();
    await get('/admin/vacancies');
    await page.getByText('Create a vacancy', { exact: true }).click();
    const vacancy = page.locator('details[open]').first();
    await vacancy.locator('select[name=locale]').selectOption('en');
    await vacancy.getByLabel('Job title').fill('Synthetic QA vacancy');
    await vacancy.getByLabel('Hiring organization').fill('Synthetic Agency QA');
    await vacancy.getByLabel('City in Poland').fill('Warsaw');
    await vacancy.getByLabel('Description').fill('Synthetic vacancy description for the isolated browser check.');
    await vacancy.getByLabel('Last application date').fill('2030-01-01');
    await vacancy.getByLabel('Temporary employment offer').check();
    await vacancy.getByLabel(/The vacancy is genuine/).check();
    await vacancy.getByRole('button', { name: 'Publish', exact: true }).click();
    await page.getByText('Changes saved.').waitFor();
    await get('/en/vacancies');
    await page.getByRole('link', { name: 'Synthetic QA vacancy', exact: true }).click();
    await page.getByRole('heading', { name: 'Synthetic QA vacancy', exact: true, level: 1 }).waitFor();
    assert.match(await page.locator('script[type="application/ld+json"]').textContent(), /"@type":"JobPosting"/);
    await page.getByRole('link', { name: 'Make a job inquiry', exact: true }).click();
    await page.locator('#inquiry').getByText('Synthetic QA vacancy').waitFor();

    await get('/admin');
    await button('Sign out').click();
    await signIn('readiness-admin@example.test', process.env.QA_MFA);
    await page.getByText(/Sign-in failed/).waitFor();
    assert.deepEqual(errors, []);
    console.log('Browser checks passed: layouts, locale reset, no optional requests, RBAC, MFA recovery, legal approval, inquiry validation, export, legal hold/deletion and vacancy publication.');
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
