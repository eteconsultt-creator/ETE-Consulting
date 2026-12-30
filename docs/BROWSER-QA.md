# Browser verification checklist

- At 1440, 768 and 390 CSS pixels, open the homepage and check both audience paths, navigation, text wrapping, focus visibility and footer.
- Follow both audience choices. Exercise the FAQ, form anchor, privacy and cookie links. Check keyboard navigation.
- Switch between UK, RU and EN from an audience page. Check that the page stays the same, content and metadata use the selected language, and returning to the root remembers the locale.
- Try submitting incomplete data and an invalid phone. Submit valid synthetic employer and candidate inquiries. Check the confirmation and the two separate admin queues.
- Open `/admin/content` signed out and verify redirection. Test an incorrect password, correct sign-in and sign-out.
- With an administrator, create a content editor, update an inquiry status and verify the status after a reload.
- With the editor, check that direct navigation to users and inquiry pages is denied. Save a draft in one language, confirm the normal page still shows the published copy, inspect the protected preview and publish the draft. Check that the change appears immediately and that another locale is unaffected.
- Submit a small valid image and an invalid upload in a disposable database. Assign the valid upload and translated alternative text.
- Restart the application with the same database. Verify the published change and inquiry status persist. Inspect the browser console and review screenshots.

## Initial build results

- ESLint, TypeScript, and the Next.js production build passed.
- Playwright in Edge verified public navigation, both audience paths, language switching and locale persistence, keyboard focus, localized metadata, and the sitemap and robots endpoints. Public layouts showed no horizontal overflow at 1440, 768 and 390 CSS pixels.
- Server validation rejected an invalid phone. Both valid inquiry types reached their corresponding administrator queues.
- Playwright verified sign-in, sign-out, route protection, editor restrictions, inquiry status updates, independent translations, draft previews, immediate publication, image upload validation, and image assignment. A synthetic account reached the configured login attempt limit.
- After restarting the production server, inquiry status, revision history, revision restoration and uploaded media were still available. The unpublished media URL returned 404 to an unauthenticated request.
- Screenshots are in `output/playwright/`. No browser console errors were recorded during the final checks. The local verification used PostgreSQL 17 directly because Docker was unavailable on the test host. The Compose configuration was supplied but not run there.

## Production-readiness suite

Run npm test for the unit checks. The browser test is tests/readiness-browser.mjs. Use a disposable loopback PostgreSQL instance on port 55433 and never point the fixture script at existing application data. Set up an ignored .local/readiness.env with matching DATABASE_URL, AUTH_URL/SITE_URL on localhost:3001, AUTH_SECRET and a synthetic MFA_ENCRYPTION_KEY. Apply migrations, seed and run tests/readiness-fixtures.mts with Node --env-file=.local/readiness.env. Start the production build against that environment. Set TARAN_PLAYWRIGHT_MODULE to the installed Playwright package directory (or install Playwright in the test environment). Set QA_AXE_SCRIPT to the installed axe-core browser bundle to run the automated accessibility sweep. Invoke node --env-file=.local/readiness.env tests/readiness-browser.mjs. Use fresh test data for each run because the suite publishes synthetic content and consumes a recovery code.

## Регрессия интерфейса ETE Consulting

`tests/ete-browser.mjs` использует только отдельную PostgreSQL по адресу 127.0.0.1:55439 с базой ete_after и локальную сборку на localhost:3018. Укажите DATABASE_URL, примените миграции и seed в чистой тестовой базе. Передайте TARAN_PLAYWRIGHT_MODULE и при наличии QA_AXE_SCRIPT, как в основном сценарии. Запустите `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tests/ete-browser.mjs`. Сценарий создаёт синтетические записи и предназначен для одноразовой базы.

Проверяются прямые маршруты, 360, 390, 720, 768 и 1440 px, три языка, управление меню с клавиатуры, валидация, общий и связанный отклики, закрытие вакансии, обращение работодателя и изоляция черновика и перевода. Снимки `ete-after-*` создаются до ввода синтетических контактных данных.
