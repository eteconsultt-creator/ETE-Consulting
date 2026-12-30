type Copy = readonly [string, string, string];
type Section = Record<string, Copy>;
const same = (value: string): Copy => [value, value, value];
export const eteContent: Record<string, Record<string, Section>> = {
  site: {
    identity: {
      brand: same('ETE Consulting'),
      descriptor: ['Міжнародний консалтинг','Международный консалтинг','International consultancy'],
      logo: same(''), logoAlt: same('ETE Consulting'),
    },
    navigation: {
      education: ['Освіта','Образование','Education'],
      events: ['Події та MICE','События и MICE','Events & MICE'],
      media: ['Медіа','Медиа','Media'],
    },
    contact: {
      title: ['Контакти','Контакты','Contact'],
      text: ['Напишіть нам або завітайте на консультацію у Лодзі.','Напишите нам или приходите на консультацию в Лодзи.','Email us or visit us for a consultation in Łódź.'],
      email: same('etecollab@gmail.com'), phone: same('+48 575 377 844'),
      phoneLabel: ['Працевлаштування','Трудоустройство','Employment'],
      address: same('Aleja T. Kościuszki 80/82 / 301, 90-437 Łódź, Polska'),
      socialUrl: same('https://www.facebook.com/ETEConsultingOfficial/'),
      socialLabel: same('ETE Consulting · Facebook'),
      philippinesUrl: same('https://www.facebook.com/ETEConsultingPH/'),
      philippinesLabel: same('ETE Consulting PH · Facebook'),
      footer: ['Працевлаштування, освіта та консультації в Європі.','Трудоустройство, образование и консультации в Европе.','Employment, education and consultancy in Europe.'],
    },
  },
  home: {
    hero: {
      title: ['Робота, освіта та бізнес у Європі','Работа, образование и бизнес в Европе','Work, study and do business in Europe'],
      text: ['Допомагаємо кандидатам, студентам і компаніям знайти можливості в Польщі та інших країнах ЄС.','Помогаем кандидатам, студентам и компаниям найти возможности в Польше и других странах ЕС.','Support for candidates, students and companies in Poland and across the EU.'],
    },
    introduction: {
      title: ['Про ETE Consulting','Об ETE Consulting','About ETE Consulting'],
      text: ['Консультуємо щодо працевлаштування, вступу, переїзду та розвитку бізнесу в Польщі.','Консультируем по трудоустройству, поступлению, переезду и развитию бизнеса в Польше.','We advise on employment, admissions, relocation and developing a business in Poland.'],
    },
    programs: {
      title: ['Напрями роботи','Направления работы','Explore our services'],
    },
  },
  about: {
    hero: {
      title: ['Про ETE Consulting','Об ETE Consulting','About ETE Consulting'],
      text: ['Міжнародна команда з консультаційним офісом у Лодзі.','Международная команда с консультационным офисом в Лодзи.','An international consultancy with a consultation office in Łódź.'],
    },
  },
  education: {
    hero: {
      title: ['Навчання в Європі','Учёба в Европе','Study in Europe'],
      text: ['Допомагаємо вибрати країну, заклад і програму та підготуватися до вступу.','Помогаем выбрать страну, учебное заведение и программу и подготовиться к поступлению.','Get help choosing a destination, institution and programme, and preparing your application.'],
    },
    services: {
      title: ['Підтримка вступників','Поддержка абитуриентов','Admissions support'],
      item1: ['Вибір програми','Выбор программы','Choose a programme'],
      detail1: ['Польща, Литва, Латвія, Угорщина, Хорватія та Іспанія. Обговоримо мову навчання і ваші цілі.','Польша, Литва, Латвия, Венгрия, Хорватия и Испания. Обсудим язык обучения и ваши цели.','Explore Poland, Lithuania, Latvia, Hungary, Croatia and Spain. Discuss the language of instruction and your goals.'],
      item2: ['Документи й переїзд','Документы и переезд','Documents and relocation'],
      detail2: ['Підкажемо, що підготувати для вступу та візової процедури, і допоможемо зорієнтуватися з житлом.','Подскажем, что подготовить для поступления и визовой процедуры, и поможем сориентироваться с жильём.','Get guidance on admissions and visa documents and help navigating accommodation options.'],
    },
    faq: {
      title: ['Запитання про навчання','Вопросы об обучении','Study FAQ'],
      item1: ['З чого почати?','С чего начать?','Where do I start?'],
      detail1: ['Оберіть країну та бажаний напрям і запишіться на консультацію.','Выберите страну и желаемое направление и запишитесь на консультацию.','Choose a country and subject area, then request a consultation.'],
      item2: ['Які документи потрібні?','Какие документы нужны?','Which documents do I need?'],
      detail2: ['Перелік залежить від країни, закладу та програми. Уточніть його перед поданням.','Список зависит от страны, учебного заведения и программы. Уточните его перед подачей.','The list varies by country, institution and programme. Confirm it before applying.'],
    },
    resources: {
      title: ['Довідники для вступників','Справочники для абитуриентов','Admissions resources'],
      item1: ['Каталог університетів','Каталог университетов','University directory'],
      item2: ['Необхідні документи','Необходимые документы','Required documents'],
      url1: same('https://www.eieu.pl/universities'), url2: same('https://www.eieu.pl/required-documents'),
      item3: ['Форма освітньої консультації EiEU','Форма консультации по обучению EiEU','EiEU education consultation form'],
      url3: same('https://www.eieu.pl/education'),
    },
    destinations: {
      title: ['Країни для навчання','Страны для учёбы','Study destinations'],
      item1: ['Польща','Польша','Poland'], url1: same('https://www.eieu.pl/universities?country=Poland'),
      item2: ['Литва','Литва','Lithuania'], url2: same('https://www.eieu.pl/universities?country=Lithuania'),
      item3: ['Латвія','Латвия','Latvia'], url3: same('https://www.eieu.pl/universities?country=Latvia'),
      item4: ['Угорщина','Венгрия','Hungary'], url4: same('https://www.eieu.pl/universities?country=Hungary'),
      item5: ['Хорватія','Хорватия','Croatia'], url5: same('https://www.eieu.pl/universities?country=Croatia'),
      item6: ['Іспанія','Испания','Spain'], url6: same('https://www.eieu.pl/universities?country=Spain'),
    },
  },
  events: {
    hero: {
      title: ['Події та MICE','События и MICE','Events & MICE'],
      text: ['Планування ділових зустрічей, конференцій, корпоративних і приватних подій.','Планирование деловых встреч, конференций, корпоративных и частных мероприятий.','Planning for meetings, conferences, corporate events and private occasions.'],
    },
    services: {
      title: ['Організація подій','Организация мероприятий','Event services'],
      item1: ['Формат і майданчик','Формат и площадка','Format and venue'],
      detail1: ['Підбір місця та програми під формат заходу й кількість гостей.','Подбор места и программы под формат мероприятия и число гостей.','Venue and programme selection for the event format and number of guests.'],
      item2: ['Технічна підтримка','Техническая поддержка','Production and logistics'],
      detail2: ['Координація логістики, звуку, освітлення, фото та відео.','Координация логистики, звука, света, фото и видео.','Coordination of logistics, sound, lighting, photography and video.'],
    },
    resources: {
      title: ['Роботи команди','Работы команды','Our work'],
      item1: ['Приклад заходу у Польщі','Пример мероприятия в Польше','An event in Poland'],
      url1: same('https://www.eieu.pl/mice-portfolio/ete-consulting-and-eieu-consultancy-celebrate-the-new-year-with-employees-from-the-philippines'),
      item2: ['Форма запиту щодо події EiEU','Форма заявки на мероприятие EiEU','EiEU event inquiry form'],
      url2: same('https://www.eieu.pl/events'),
    },
  },
  media: {
    hero: {
      title: ['Новини та матеріали','Новости и материалы','News and resources'],
      text: ['Матеріали про навчання в Європі та новини команди.','Материалы об учёбе в Европе и новости команды.','Resources on studying in Europe and news from the team.'],
    },
    resources: {
      title: ['Джерела','Источники','Explore the channels'],
      item1: ['Матеріали EiEU','Материалы EiEU','EiEU articles'],
      item2: same('ETE Consulting · Facebook'),
      item3: same('ETE Consulting PH · Facebook'),
      url1: same('https://www.eieu.pl/media'), url2: same('https://www.facebook.com/ETEConsultingOfficial/'),
      url3: same('https://www.facebook.com/ETEConsultingPH/'),
    },
  },
  services: {
    relocation: {
      title: ['Переїзд і бізнес у Польщі','Переезд и бизнес в Польше','Relocation and business in Poland'],
      item1: ['Побутові питання','Бытовые вопросы','Practical support'],
      detail1: ['Пошук житла, реєстрація місця проживання та відкриття банківського рахунку.','Поиск жилья, регистрация места жительства и открытие банковского счёта.','Help navigating housing, address registration and opening a bank account.'],
      item2: ['Підтримка компаній','Поддержка компаний','Business support'],
      detail2: ['Консультації щодо реєстрації компанії, адміністративних і кадрових питань.','Консультации по регистрации компании, административным и кадровым вопросам.','Guidance on company registration, administration and HR.'],
    },
  },
  employers: {
    partnerships: {
      title: ['Міжнародна співпраця','Международное сотрудничество','International partnerships'],
      item1: ['Рекрутинг і адаптація','Рекрутинг и адаптация','Recruitment and onboarding'],
      detail1: ['Підбір працівників, підготовка до виходу на роботу та координація документів.','Подбор работников, подготовка к выходу на работу и координация документов.','Staff sourcing, onboarding preparation and document coordination.'],
      item2: ['Освітні партнери','Образовательные партнёры','Education partners'],
      detail2: ['Співпраця з агентствами, які допомагають студентам вступати до європейських закладів.','Сотрудничество с агентствами, которые помогают студентам поступать в европейские учебные заведения.','Cooperation with agencies that help students apply to European institutions.'],
    },
  },
  'job-seekers': {
    employmentSupport: {
      title: ['Працевлаштування в Польщі та ЄС','Трудоустройство в Польше и ЕС','Employment in Poland and the EU'],
      item1: ['Пошук вакансій','Поиск вакансий','Find openings'],
      detail1: ['Перегляньте відкриті вакансії або надішліть запит з інформацією про досвід і бажаний графік.','Посмотрите открытые вакансии или отправьте заявку с информацией об опыте и удобном графике.','Browse open roles or tell us about your experience and preferred schedule.'],
      item2: ['Консультація щодо працевлаштування','Консультация по трудоустройству','Employment guidance'],
      detail2: ['Обговоріть вимоги роботодавця, умови праці та документи, потрібні для наступного кроку.','Обсудите требования работодателя, условия труда и документы для следующего шага.','Discuss employer requirements, working conditions and documents for the next step.'],
    },
  },
  vacancies: {
    resources: {
      title: ['Пропозиції EiEU','Предложения EiEU','Openings on EiEU'],
      item1: ['Переглянути пропозиції на EiEU','Посмотреть предложения на EiEU','Browse openings on EiEU'],
      url1: same('https://www.eieu.pl/employment'),
    },
  },
};
