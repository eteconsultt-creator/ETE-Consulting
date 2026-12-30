import type { Locale } from './locales.ts';

// Adaptations for CMS review. The editor assigns a version and effective date.
const documents = {
  privacy: {
    ru: [
      ["Кто отвечает за данные","За обработку заявок отвечает ETE Consulting Corp Sp. z o.o. По вопросам конфиденциальности пишите на etecollab@gmail.com. Укажите, какой формы касается вопрос, и дату обращения. Не прикладывайте удостоверение личности."],
      ["Что мы получаем","Мы сохраняем имя, указанные телефон и электронную почту, язык формы, текст обращения и версию уведомления. Для проверки согласий фиксируем выбранные цели и версии формулировок. Для защиты от спама используем технические сведения о запросах."],
      ["Для чего нужны данные","Чтобы по вашей просьбе подготовить заключение договора, обрабатываем необходимые сведения по ст. 6(1)(b) GDPR. Для ответов на общие вопросы, связи с представителями компаний и защиты сайта опираемся на законный интерес по ст. 6(1)(f). Для будущих подборов и маркетинга требуется отдельное согласие по ст. 6(1)(a)."],
      ["Заявки и вакансии","Можно приложить резюме в PDF. Оно хранится и удаляется вместе с заявкой. В отклике учитываем выбранную вакансию и предпочтения по работе. В запросе работодателя учитываем компанию и потребность в персонале. Без обязательных полей отправить форму нельзя. Не указывайте PESEL, сведения о здоровье, банковские реквизиты или номера документов."],
      ["Кто получает доступ","Заявки доступны уполномоченным сотрудникам в рамках их обязанностей. Подрядчики по хостингу и обслуживанию могут обрабатывать данные по поручению компании. Передача отклика работодателю требует правового основания. Отправка формы не публикует ваши данные."],
      ["Передача за пределы ЕЭЗ","Если потребуется передача данных за пределы Европейской экономической зоны, мы сообщим о стране и основании передачи. Применимые гарантии, в том числе стандартные договорные условия, можно уточнить по электронной почте."],
      ["Сроки хранения","Мы храним переписку до завершения рассмотрения вопроса, отклики — до окончания соответствующего подбора. Дальнейшее хранение возможно при наличии отдельного основания, например для защиты от претензий до истечения срока давности или исполнения обязанности по закону."],
      ["Ваши права","Вы можете запросить доступ, исправление, удаление, ограничение обработки и в предусмотренных случаях перенос данных, а также возразить против обработки на основании законного интереса. Согласие можно отозвать в любое время без влияния на законность предыдущей обработки. Жалобу можно подать в польский надзорный орган Prezes UODO или другой компетентный орган."],
      ["Решения по заявкам","Сайт не принимает автоматических решений о трудоустройстве. Техническая проверка формы выявляет ошибки и ограничивает повторные отправки. Если заявку не удаётся отправить, свяжитесь с нами по электронной почте."],
      ["Файлы cookie","Необходимые cookie обеспечивают работу сайта. Ваш выбор хранится 180 дней. Изменить его можно через настройки cookie внизу страницы. Сейчас аналитические и рекламные cookie не используются."],
    ],
    uk: [
      ["Хто відповідає за дані","За обробку звернень відповідає ETE Consulting Corp Sp. z o.o. З питань конфіденційності пишіть на etecollab@gmail.com. Вкажіть форму та дату звернення. Не додавайте посвідчення особи."],
      ["Які дані ми отримуємо","Зберігаємо ім’я, вказані телефон та електронну адресу, мову форми, текст звернення й версію повідомлення. Для перевірки згоди фіксуємо обрані цілі та версії формулювань. Для захисту від спаму використовуємо технічні відомості про запити."],
      ["Мета обробки","Для підготовки договору на ваше прохання обробляємо необхідні дані за ст. 6(1)(b) GDPR. Відповіді на загальні запитання, зв’язок із представниками компаній і захист сайту ґрунтуються на законному інтересі за ст. 6(1)(f). Для майбутнього підбору та маркетингу потрібні окремі згоди за ст. 6(1)(a)."],
      ["Звернення та вакансії","Можна додати резюме у PDF. Його зберігаємо й видаляємо разом із заявкою. Для кандидатів враховуємо обрану вакансію та побажання щодо роботи. Для роботодавців — компанію та потребу в персоналі. Без обов’язкових полів форму надіслати неможливо. Не вказуйте PESEL, медичні дані, банківські реквізити чи номери документів."],
      ["Доступ до даних","Звернення бачать уповноважені працівники в межах своїх обов’язків. Постачальники хостингу та технічної підтримки можуть обробляти дані за дорученням компанії. Для передачі відгуку роботодавцю потрібна правова підстава. Надсилання форми не публікує дані."],
      ["Передача за межі ЄЕЗ","Якщо знадобиться передача даних за межі Європейської економічної зони, повідомимо про країну та підставу. Інформацію про гарантії, зокрема стандартні договірні положення, можна отримати електронною поштою."],
      ["Строки зберігання","Листування зберігаємо до вирішення питання, відгуки — до завершення відповідного підбору. Подальше зберігання потребує окремої підстави, зокрема захисту від претензій до спливу позовної давності або виконання вимог закону."],
      ["Ваші права","Можна запитати доступ, виправлення, видалення, обмеження обробки та у визначених випадках перенесення даних, а також заперечити проти обробки на підставі законного інтересу. Згоду можна відкликати будь-коли без впливу на законність попередньої обробки. Скарги приймає польський наглядовий орган Prezes UODO або інший компетентний орган."],
      ["Рішення щодо заявок","Сайт не ухвалює автоматичних рішень про працевлаштування. Технічна перевірка виявляє помилки й обмежує повторні надсилання. Якщо форма не працює, напишіть нам електронною поштою."],
      ["Файли cookie","Необхідні cookie забезпечують роботу сайту. Ваш вибір зберігається 180 днів. Змінити його можна в налаштуваннях cookie внизу сторінки. Аналітичні й рекламні cookie наразі не використовуються."],
    ],
    en: [
      ["Data controller","ETE Consulting Corp Sp. z o.o. handles enquiries. For privacy questions, email etecollab@gmail.com with the form you used and the date of your enquiry. Please do not attach identity documents."],
      ["Data we receive","We store your name, the phone number and email you provide, form language, message and notice version. We record selected purposes and statement versions to document consent. Technical request data helps us prevent spam."],
      ["Purposes and legal grounds","We use necessary data to take steps towards a contract at your request under GDPR Article 6(1)(b). Our legitimate interests under Article 6(1)(f) include responding to general enquiries, communicating with business contacts and securing the site. Future recruitment and marketing each require separate consent under Article 6(1)(a)."],
      ["Applications and staffing requests","You may attach a PDF CV. We store and delete it with your application. We record the vacancy and work preferences for candidates, and company and staffing needs for employers. We cannot accept a form without the required fields. Do not send PESEL numbers, health details, bank information or document numbers."],
      ["Who can access your data","Authorised staff access requests according to their duties. Hosting and support providers may process data on our instructions. Sharing an application with an employer requires a legal basis. Submitting the form does not make your data public."],
      ["Transfers outside the EEA","If a transfer outside the European Economic Area is needed, we will identify the destination and transfer basis. Email us for information about applicable safeguards, including standard contractual clauses."],
      ["Retention","We keep correspondence until the matter is resolved and applications until the relevant recruitment ends. Longer storage requires a separate basis, such as a legal obligation or defending claims within the limitation period."],
      ["Your rights","You may request access, correction, erasure, restriction and, where applicable, portability. You may object to processing based on legitimate interests. Withdrawing consent at any time does not affect the lawfulness of earlier processing. You may complain to the Polish supervisory authority, Prezes UODO, or another competent authority."],
      ["Application decisions","The site does not make automated hiring decisions. Technical checks detect form errors and limit repeated submissions. If you cannot submit the form, please email us."],
      ["Cookies","Essential cookies keep the site working. Your choice is stored for 180 days. You can change it in the cookie settings at the bottom of the page. We currently use no analytics or advertising cookies."],
    ],
    pl: [
      ["Administrator danych","Administratorem danych ze zgłoszeń jest ETE Consulting Corp Sp. z o.o. Pytania dotyczące prywatności kieruj na etecollab@gmail.com. Podaj rodzaj formularza i datę zgłoszenia. Nie dołączaj dokumentu tożsamości."],
      ["Zakres danych","Zapisujemy imię, podany telefon i adres e-mail, język formularza, treść zgłoszenia i wersję informacji o przetwarzaniu. Dokumentujemy cele i wersje udzielonych zgód. Dane techniczne żądań pomagają ograniczać spam."],
      ["Cele i podstawy prawne","Na Twoje żądanie podejmujemy działania przed zawarciem umowy na podstawie art. 6 ust. 1 lit. b RODO. Odpowiedzi na pytania ogólne, kontakt z przedstawicielami firm i ochrona serwisu wynikają z prawnie uzasadnionych interesów (lit. f). Przyszłe rekrutacje i marketing wymagają odrębnych zgód (lit. a)."],
      ["Zgłoszenia i oferty pracy","Możesz dołączyć CV w PDF. Przechowujemy je i usuwamy wraz ze zgłoszeniem. W przypadku kandydatów zapisujemy wybraną ofertę i preferencje zawodowe, a w przypadku pracodawców firmę i zapotrzebowanie na personel. Pola obowiązkowe są niezbędne do wysłania formularza. Nie podawaj numeru PESEL, danych zdrowotnych, bankowych ani numerów dokumentów."],
      ["Odbiorcy danych","Dostęp mają upoważnieni pracownicy w zakresie swoich zadań. Dostawcy hostingu i wsparcia mogą przetwarzać dane na nasze polecenie. Przekazanie aplikacji pracodawcy wymaga podstawy prawnej. Wysłanie formularza nie powoduje publikacji danych."],
      ["Przekazanie poza EOG","Jeżeli konieczne będzie przekazanie danych poza Europejski Obszar Gospodarczy, poinformujemy o kraju i podstawie przekazania. Informacje o zabezpieczeniach, w tym standardowych klauzulach umownych, można uzyskać drogą elektroniczną."],
      ["Okres przechowywania","Korespondencję przechowujemy do zakończenia sprawy, a aplikacje do zakończenia danej rekrutacji. Dalsze przechowywanie wymaga odrębnej podstawy, np. obowiązku prawnego lub obrony przed roszczeniami do upływu okresu przedawnienia."],
      ["Twoje prawa","Możesz żądać dostępu, sprostowania, usunięcia, ograniczenia przetwarzania oraz, gdy ma to zastosowanie, przeniesienia danych. Możesz wnieść sprzeciw wobec przetwarzania opartego na uzasadnionym interesie. Zgodę możesz wycofać w każdej chwili bez wpływu na zgodność z prawem wcześniejszego przetwarzania. Skargę możesz wnieść do Prezesa UODO lub innego właściwego organu."],
      ["Decyzje rekrutacyjne","Serwis nie podejmuje automatycznych decyzji o zatrudnieniu. Kontrole techniczne wykrywają błędy i ograniczają wielokrotne wysyłanie formularzy. W razie problemów napisz do nas."],
      ["Pliki cookie","Niezbędne pliki cookie umożliwiają działanie serwisu. Twój wybór zapisujemy na 180 dni. Możesz go zmienić w ustawieniach cookie na dole strony. Obecnie nie stosujemy cookies analitycznych ani reklamowych."],
    ],
  },
  terms: {
    ru: [
      ["О сайте","ETE Consulting Corp Sp. z o.o. размещает сведения о работе, подборе персонала, образовании и мероприятиях. Для просмотра нужен браузер с доступом в интернет. Вопросы можно направить на etecollab@gmail.com."],
      ["Работодателям","Запрос на подбор помогает уточнить требования к вакансии. Объём услуг, сроки и стоимость стороны согласуют отдельно до начала сотрудничества."],
      ["Соискателям","Можно откликнуться на открытую вакансию или оставить общую заявку. Отклик не гарантирует собеседование, трудоустройство, визу или разрешение на работу. Перед поездкой уточните условия у консультанта."],
      ["Отправка обращения","Регистрация не требуется. Заполните обязательные поля, ознакомьтесь с уведомлением об обработке данных и отправьте форму. Дождитесь подтверждения. Для исправления или отзыва обращения напишите нам."],
      ["Достоверность информации","Указывайте актуальные данные. Представитель работодателя должен иметь полномочия действовать от имени компании и предоставлять законные, недискриминационные требования к кандидатам."],
      ["Допустимое использование","Не отправляйте спам, вредоносные файлы или чужие данные без правового основания. Запрещены попытки получить доступ к чужим заявкам, нарушить работу сайта или обойти ограничения доступа."],
      ["Материалы и права","Права на тексты, фотографии и знаки принадлежат их правообладателям. Повторное использование требует разрешения, если закон не предусматривает исключение. Для сообщения о нарушении укажите страницу, материал и основание своих прав."],
      ["Жалобы и споры","Отправьте описание проблемы, адрес страницы, дату и способ связи на etecollab@gmail.com. Ответим по указанному адресу. Обращение не ограничивает право на судебную защиту."],
      ["Оплата и отмена","Просмотр страниц и отправка форм бесплатны. Сайт не принимает оплату. Для отдельно заказанных услуг порядок оплаты и отмены определяется договором с учётом обязательных требований закона."],
      ["Права потребителей и изменения","Условия не ограничивают обязательные права потребителя, включая применимое право на отказ от дистанционного договора. Новая редакция публикуется с датой действия. Для внешних сайтов действуют их собственные условия."],
    ],
    uk: [
      ["Про сайт","ETE Consulting Corp Sp. z o.o. публікує інформацію про роботу, підбір персоналу, освіту й заходи. Для перегляду потрібен браузер із доступом до інтернету. Звертайтеся на etecollab@gmail.com."],
      ["Роботодавцям","Запит на підбір допомагає уточнити вимоги до вакансії. Обсяг послуг, строки та вартість сторони узгоджують окремо до початку співпраці."],
      ["Шукачам роботи","Можна відгукнутися на відкриту вакансію або залишити загальну заявку. Відгук не гарантує співбесіди, працевлаштування, візи чи дозволу на роботу. До поїздки уточніть умови в консультанта."],
      ["Надсилання звернення","Реєстрація не потрібна. Заповніть обов’язкові поля, ознайомтеся з повідомленням про обробку даних і надішліть форму. Дочекайтеся підтвердження. Щоб виправити або відкликати звернення, напишіть нам."],
      ["Достовірність інформації","Надавайте актуальні дані. Представник роботодавця повинен мати повноваження діяти від імені компанії й надавати законні, недискримінаційні вимоги до кандидатів."],
      ["Правила користування","Не надсилайте спам, шкідливі файли або чужі дані без правової підстави. Заборонено намагатися отримати доступ до чужих заявок, порушувати роботу сайту чи обходити обмеження доступу."],
      ["Матеріали та права","Права на тексти, фотографії та знаки належать їхнім правовласникам. Повторне використання потребує дозволу, якщо закон не передбачає винятку. Повідомляючи про порушення, вкажіть сторінку, матеріал і підставу своїх прав."],
      ["Скарги та спори","Надішліть опис проблеми, адресу сторінки, дату та контакт на etecollab@gmail.com. Відповімо за вказаною адресою. Звернення не обмежує права на судовий захист."],
      ["Оплата та скасування","Перегляд сторінок і надсилання форм безкоштовні. Сайт не приймає платежів. Для окремо замовлених послуг порядок оплати й скасування визначає договір з урахуванням обов’язкових вимог закону."],
      ["Права споживачів та зміни","Умови не обмежують обов’язкових прав споживача, зокрема застосовного права на відмову від дистанційного договору. Нову редакцію публікуємо з датою чинності. Зовнішні сайти мають власні умови."],
    ],
    en: [
      ["About the site","ETE Consulting Corp Sp. z o.o. provides information about jobs, recruitment, education and events. You need a browser and internet access. Contact etecollab@gmail.com with questions."],
      ["Employers","A staffing enquiry helps us clarify your requirements. We agree on the scope, schedule and price separately before work starts."],
      ["Job seekers","Apply for an open vacancy or send a general enquiry. An application does not guarantee an interview, employment, a visa or a work permit. Confirm the conditions with a consultant before travelling."],
      ["Sending a request","No registration is needed. Complete the required fields, read the data notice, submit the form and wait for confirmation. Email us to correct or withdraw a request."],
      ["Accuracy","Keep information current. Employer representatives must be authorised to act for the company and provide lawful, non-discriminatory job requirements."],
      ["Acceptable use","Do not send spam, harmful files or other people’s data without a legal basis. Do not try to access other applications, disrupt the service or bypass access controls."],
      ["Content and rights","Text, photographs and marks belong to their respective rights holders. Reuse requires permission unless permitted by law. To report infringement, identify the page, the material and the basis of your rights."],
      ["Complaints and disputes","Email etecollab@gmail.com with the issue, page address, date and contact details. We will reply to the address provided. Making a complaint does not restrict your right to seek a judicial remedy."],
      ["Payment and cancellation","Browsing and submitting forms are free. The site does not take payments. Separate service agreements govern payment and cancellation subject to mandatory law."],
      ["Consumers and changes","These terms preserve mandatory consumer protections, including any applicable right to withdraw from a distance contract. Revised terms will state their effective date. External sites have their own terms."],
    ],
    pl: [
      ["O serwisie","ETE Consulting Corp Sp. z o.o. udostępnia informacje o pracy, rekrutacji, edukacji i wydarzeniach. Potrzebujesz przeglądarki z dostępem do internetu. Pytania kieruj na etecollab@gmail.com."],
      ["Dla pracodawców","Zapytanie o rekrutację pomaga ustalić wymagania dotyczące stanowiska. Zakres usług, terminy i ceny uzgadniamy oddzielnie przed rozpoczęciem współpracy."],
      ["Dla kandydatów","Możesz odpowiedzieć na aktualną ofertę lub wysłać zgłoszenie ogólne. Zgłoszenie nie gwarantuje rozmowy, zatrudnienia, wizy ani zezwolenia na pracę. Przed wyjazdem potwierdź warunki z konsultantem."],
      ["Wysyłanie formularza","Rejestracja nie jest wymagana. Wypełnij pola obowiązkowe, przeczytaj informację o przetwarzaniu danych, wyślij formularz i poczekaj na potwierdzenie. Aby poprawić lub wycofać zgłoszenie, napisz do nas."],
      ["Rzetelność informacji","Podawaj aktualne dane. Przedstawiciel pracodawcy musi mieć upoważnienie do działania w imieniu firmy i przekazywać zgodne z prawem, niedyskryminujące wymagania."],
      ["Zasady korzystania","Nie wysyłaj spamu, szkodliwych plików ani cudzych danych bez podstawy prawnej. Nie próbuj uzyskać dostępu do cudzych zgłoszeń, zakłócać działania serwisu ani omijać zabezpieczeń."],
      ["Materiały i prawa","Prawa do tekstów, zdjęć i znaków należą do ich właścicieli. Ponowne wykorzystanie wymaga zgody, chyba że prawo stanowi inaczej. Zgłaszając naruszenie, wskaż stronę, materiał i podstawę swoich praw."],
      ["Reklamacje i spory","Wyślij opis problemu, adres strony, datę i dane kontaktowe na etecollab@gmail.com. Odpowiemy na podany adres. Reklamacja nie ogranicza prawa do skorzystania z drogi sądowej."],
      ["Płatności i rezygnacja","Przeglądanie stron i wysyłanie formularzy jest bezpłatne. Serwis nie przyjmuje płatności. Płatności i rezygnację z odrębnie zamówionych usług reguluje umowa z uwzględnieniem bezwzględnie obowiązujących przepisów."],
      ["Konsumenci i zmiany","Warunki nie ograniczają ustawowych praw konsumenta, w tym przysługującego prawa odstąpienia od umowy zawartej na odległość. Zmiany publikujemy z datą wejścia w życie. Strony zewnętrzne mają własne regulaminy."],
    ],
  },
} as const;

const candidateCopy = {
  ru: [
    'Какие данные нужны для отклика',
    'Укажите имя, электронную почту, телефон и предпочтительный тип занятости. Если вы выбрали вакансию, мы свяжем с ней отклик. Сообщение и резюме необязательны. Можно приложить один PDF до 5 МБ. Не добавляйте PESEL, копии удостоверений личности, медицинские и банковские данные.',
    'Как мы рассматриваем заявку',
    'Мы используем эти сведения, чтобы ответить вам и обсудить подходящие вакансии. Для обработки общего запроса и защиты формы от спама мы опираемся на законный интерес (ст. 6(1)(f) GDPR). Если по вашему запросу мы готовим договор с вами, применяется ст. 6(1)(b). Для будущих подборов запрашиваем отдельное согласие по ст. 6(1)(a). Сайт не принимает решений о найме автоматически.',
    'Доступ к резюме',
    'В админке резюме могут скачать только рекрутеры и администраторы с доступом к заявке. Отправка формы не публикует резюме. Для передачи сведений работодателю необходимо правовое основание. Поставщики хостинга и поддержки могут обрабатывать данные по поручению компании.',
    'Хранение и ваши права',
    'Резюме хранится вместе с заявкой и удаляется из рабочей базы при её удалении. Для исправления или отзыва отклика напишите на etecollab@gmail.com.',
  ],
  uk: [
    'Які дані потрібні для відгуку',
    'Вкажіть ім’я, електронну адресу, телефон і бажаний тип зайнятості. Якщо ви обрали вакансію, ми пов’яжемо з нею відгук. Повідомлення та резюме необов’язкові. Можна додати один PDF до 5 МБ. Не додавайте PESEL, копії посвідчень особи, медичні чи банківські дані.',
    'Як ми розглядаємо заявку',
    'Ми використовуємо ці дані, щоб відповісти вам та обговорити вакансії. Обробка загальних запитів і захист від спаму ґрунтуються на законному інтересі (ст. 6(1)(f) GDPR). Якщо на ваше прохання ми готуємо договір з вами, застосовується ст. 6(1)(b). Для майбутнього підбору просимо окремої згоди за ст. 6(1)(a). Сайт не ухвалює рішень про найм автоматично.',
    'Доступ до резюме',
    'Завантажити резюме в панелі керування можуть лише рекрутери та адміністратори з доступом до заявки. Надсилання форми не публікує резюме. Передача даних роботодавцю потребує правової підстави. Постачальники хостингу й підтримки можуть обробляти дані за дорученням компанії.',
    'Зберігання та ваші права',
    'Резюме зберігається разом із заявкою та видаляється з робочої бази разом із нею. Щоб виправити або відкликати заявку, напишіть на etecollab@gmail.com.',
  ],
  en: [
    'What to include in your application',
    'Provide your name, email, phone number and preferred type of employment. If you select a vacancy, we link your application to it. A message and a CV are optional. You can attach one PDF up to 5 MB. Please leave out national ID numbers, copies of identity documents, medical information and bank details.',
    'How we review your application',
    'We use your details to respond and discuss suitable jobs. We rely on legitimate interests to handle general enquiries and prevent spam (GDPR Article 6(1)(f)). Article 6(1)(b) applies when we take steps towards a contract with you at your request. We ask for separate consent for future recruitment under Article 6(1)(a). The site does not make automated hiring decisions.',
    'Who can access your CV',
    'Only recruiters and administrators with access to your application can download your CV from the dashboard. Submitting the form does not publish your CV. Sharing information with an employer requires a legal basis. Hosting and support providers may process data on our instructions.',
    'Retention and your rights',
    'Your CV is stored with your application and removed from the live database when the application is deleted. To correct or withdraw your application, email etecollab@gmail.com.',
  ],
  pl: [
    'Dane potrzebne do zgłoszenia',
    'Podaj imię, adres e-mail, telefon i preferowany rodzaj zatrudnienia. Jeśli wybierzesz ofertę, powiążemy z nią zgłoszenie. Wiadomość i CV są opcjonalne. Możesz dołączyć jeden PDF do 5 MB. Pomiń numer PESEL, kopie dokumentów tożsamości, dane medyczne i bankowe.',
    'Jak rozpatrujemy zgłoszenie',
    'Korzystamy z danych, aby odpowiedzieć na zgłoszenie i omówić oferty. Obsługa zapytań ogólnych i ochrona przed spamem wynikają z prawnie uzasadnionych interesów (art. 6 ust. 1 lit. f RODO). Gdy na Twoje żądanie podejmujemy działania przed zawarciem z Tobą umowy, stosujemy lit. b. Na przyszłe rekrutacje prosimy o osobną zgodę zgodnie z lit. a. Serwis nie podejmuje automatycznych decyzji o zatrudnieniu.',
    'Kto ma dostęp do CV',
    'CV mogą pobrać z panelu tylko rekruterzy i administratorzy z dostępem do zgłoszenia. Wysłanie formularza nie powoduje publikacji CV. Przekazanie danych pracodawcy wymaga podstawy prawnej. Dostawcy hostingu i wsparcia mogą przetwarzać dane na nasze polecenie.',
    'Przechowywanie i Twoje prawa',
    'CV przechowujemy wraz ze zgłoszeniem i usuwamy z bieżącej bazy razem z nim. Aby poprawić lub wycofać zgłoszenie, napisz na etecollab@gmail.com.',
  ],
} as const;

function candidateNotice(locale: Locale) {
  const [controller, , , , , transfers, retention, rights] = documents.privacy[locale];
  const [dataTitle, data, purposeTitle, purpose, accessTitle, access, rightsTitle, removal] = candidateCopy[locale];
  return [
    controller, [dataTitle, data], [purposeTitle, purpose],
    [accessTitle, access + '\n\n' + transfers[1]],
    [rightsTitle, [retention[1], removal, rights[1]].join('\n\n')],
  ] as const;
}

export function legalDraft(slug: string, locale: Locale) {
  if (slug !== 'privacy' && slug !== 'terms' && slug !== 'candidate-privacy') return;
  const sections = slug === 'candidate-privacy' ? candidateNotice(locale) : documents[slug][locale];
  return Object.fromEntries(sections.flatMap(([heading, body], i) => [
    ['item' + (i + 1), heading], ['detail' + (i + 1), body],
  ]));
}
