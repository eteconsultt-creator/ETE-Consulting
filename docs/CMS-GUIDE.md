# Website editing guide

1. Sign in at `/admin` with the account issued by your administrator.
2. Open **Content**. Choose a page and select **Open page**. Use **about** for the agency introduction and **services** for the two service lists. Use **Site-wide content** for the logo, navigation, contact information and footer.
3. Open a section and choose Українська, Русский or English. Each translation has its own draft and published content.
4. Edit the fields. In sections with entries, use the next empty title and text to add an entry. Clear an entry title to hide it. Leave contact details blank until you have the correct details.
5. Select **Save draft**. Open **Preview saved draft** to see it in the public layout. You can navigate among draft pages while signed in. Preview inquiry forms are disabled.
6. Return to the editor and select **Publish**. The selected section and language appear on the public site immediately. Repeat for the other translations.
7. Use **Revision history** to restore an earlier version as a draft. Preview the restored content before publishing.

## Images

Open **Images** and upload a JPEG, PNG or WebP of up to 5 MB. In the page editor, select the upload from the image field and add descriptive alternative text in that translation. Save a draft and check the crop before publishing.

## Inquiries and accounts

Administrators can open **Employer inquiries** and **Job seeker inquiries**. Use the status menu on a submission and select **Save status**. Editors can manage content and images. Administrators can create users, change roles, reset staff passwords and disable accounts through **Users**. Account changes end the affected user's existing sessions.

## Предпросмотр обновлений EiEU для заполненной CMS

Запустите `npm run db:content-refresh` с явно выбранным DATABASE_URL, чтобы увидеть предлагаемые значения и пропуски. Команда по умолчанию ничего не записывает. После проверки запустите `npm run db:content-refresh -- --apply <admin-id>` от имени оператора с доступом к базе. Требуется ID активного администратора. Импорт добавляет только черновики и их записи аудита, пропускает секции с уже существующими редакторскими правками и при повторном применении пропускает совпадающие значения. При конфликте записи транзакция откатывается.

Откройте нужную секцию и язык в админ-панели, проверьте защищённый предпросмотр и опубликуйте выбранные переводы по отдельности. Политики, юридические данные и вакансии не включены в этот импорт.
