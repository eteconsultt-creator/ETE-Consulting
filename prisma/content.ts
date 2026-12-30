type Triplet = readonly [string, string, string];
type Section = Record<string, Triplet>;
export const content: Record<string, Record<string, Section>> = {
  site: {
    identity: {
      brand: ['Taran','Taran','Taran'],
      descriptor: ['Агенція працевлаштування','Агентство по трудоустройству','Employment agency'],
      logo: ['', '', ''], logoAlt: ['Логотип Taran','Логотип Taran','Taran logo'],
    },
    navigation: {
      home: ['Головна','Главная','Home'],
      employers: ['Роботодавцям','Работодателям','Employers'],
      candidates: ['Шукачам роботи','Соискателям','Job seekers'],
      about: ['Про нас','О нас','About us'],
      services: ['Послуги','Услуги','Services'],
      contact: ['Контакти','Контакты','Contact'],
      privacy: ['Політика конфіденційності','Политика конфиденциальности','Privacy policy'],
      cookies: ['Політика щодо файлів cookie','Политика использования файлов cookie','Cookie policy'],
    },
    contact: {
      title: ['Поговорімо про ваші плани','Давайте обсудим ваши планы','Let’s talk about your plans'],
      text: ['Напишіть нам через форму для роботодавців або шукачів роботи.','Напишите нам через форму для работодателей или соискателей.','Use the employer or job seeker form to get in touch.'],
      email: ['', '', ''], phone: ['', '', ''], socialUrl: ['', '', ''],
      socialLabel: ['Ми в соцмережах','Мы в соцсетях','Find us on social media'],
      footer: ['Підбір персоналу та допомога з працевлаштуванням.','Подбор персонала и помощь с трудоустройством.','Recruitment and employment support.'],
    },
  },
  home: {
    hero: {
      title: ['Добра робота починається з правильних людей.','Хорошая работа начинается с подходящих людей.','Good work starts with the right people.'],
      text: ['Допомагаємо компаніям знаходити працівників, а людям — роботу, що їм підходить.','Помогаем компаниям находить сотрудников, а людям — работу, которая им подходит.','We help companies find the people they need and people find work that suits them.'],
      image: ['/images/recruitment.webp', '/images/recruitment.webp', '/images/recruitment.webp'],
      imageAlt: ['Розмова під час співбесіди','Разговор на собеседовании','A conversation during a job interview'],
    },
    paths: {
      employer: ['Я роботодавець','Я работодатель','I am an employer'],
      employerText: ['Знайдіть кваліфікованих працівників для свого бізнесу.','Найдите квалифицированных сотрудников для вашего бизнеса.','Find qualified employees for your business.'],
      candidate: ['Я шукаю роботу','Я ищу работу','I am looking for a job'],
      candidateText: ['Знайдіть нові кар’єрні можливості з нашою підтримкою.','Найдите новые карьерные возможности с нашей поддержкой.','Find new career opportunities with our support.'],
    },
    introduction: {
      title: ['Знайомимо людей і компанії','Знакомим людей и компании','Bringing people and companies together'],
      text: ['Taran — агенція працевлаштування. Ми уточнюємо потреби обох сторін і супроводжуємо їх від першого звернення до співбесіди.','Taran — агентство по трудоустройству. Мы выясняем потребности обеих сторон и сопровождаем их от первого обращения до собеседования.','Taran is an employment agency. We clarify what each side needs and guide both through the process from first contact to interview.'],
    },
    services: {
      title: ['Чим ми допомагаємо','Чем мы помогаем','How we help'],
      item1: ['Підбір персоналу','Подбор персонала','Recruitment'],
      detail1: ['Уточнюємо вимоги до вакансій та шукаємо відповідних кандидатів.','Уточняем требования к вакансиям и ищем подходящих кандидатов.','We clarify role requirements and look for suitable candidates.'],
      item2: ['Пошук роботи','Поиск работы','Job search support'],
      detail2: ['З’ясовуємо ваші побажання та обговорюємо доступні можливості.','Уточняем ваши пожелания и обсуждаем доступные возможности.','We discuss your preferences and available opportunities.'],
    },
    advantages: {
      title: ['Чого очікувати від співпраці','Чего ожидать от сотрудничества','What to expect'],
      item1: ['Зрозумілі етапи','Понятные этапы','Clear next steps'],
      detail1: ['На початку обговорюємо умови та погоджуємо подальші дії.','В начале обсуждаем условия и согласовываем дальнейшие действия.','We discuss the terms and agree on next steps at the start.'],
      item2: ['Прямий зв’язок','Прямая связь','Direct communication'],
      detail2: ['Підтримуємо зв’язок під час підбору та підготовки до співбесіди.','Поддерживаем связь во время подбора и подготовки к собеседованию.','We stay in touch during recruitment and interview preparation.'],
    },
  },
  employers: {
    hero: {
      title: ['Знайдіть людей для своєї команди','Найдите людей для своей команды','Find the right people for your team'],
      text: ['Розкажіть, кого ви шукаєте. Ми допоможемо уточнити вимоги та організувати підбір.','Расскажите, кого вы ищете. Мы поможем уточнить требования и организовать подбор.','Tell us who you need. We’ll help clarify the requirements and organise recruitment.'],
      cta: ['Обговорити підбір','Обсудить подбор','Discuss your hiring needs'],
      image: ['', '', ''], imageAlt: ['Зустріч команди','Встреча команды','Team meeting'],
    },
    services: {
      title: ['Послуги з підбору','Услуги по подбору','Recruitment services'],
      item1: ['Пошук кандидатів','Поиск кандидатов','Candidate sourcing'],
      detail1: ['Шукаємо кандидатів за погодженими вимогами до досвіду та графіка.','Ищем кандидатов по согласованным требованиям к опыту и графику.','We look for candidates who meet your requirements for experience and availability.'],
      item2: ['Організація співбесід','Организация собеседований','Interview coordination'],
      detail2: ['Знайомимо вас із кандидатами та узгоджуємо час зустрічей.','Знакомим вас с кандидатами и согласовываем время встреч.','We introduce candidates and coordinate interview times.'],
    },
    process: {
      title: ['Як відбувається підбір','Как проходит подбор','How recruitment works'],
      item1: ['Звернення','Заявка','Send an inquiry'],
      detail1: ['Повідомте нам про вакансії, графік і кількість працівників.','Сообщите нам о вакансиях, графике и количестве сотрудников.','Tell us about the roles, schedules and headcount.'],
      item2: ['Погодження','Согласование','Agree on the search'],
      detail2: ['Обговоримо критерії відбору та формат співпраці.','Обсудим критерии отбора и формат сотрудничества.','We discuss selection criteria and how we’ll work together.'],
      item3: ['Співбесіди','Собеседования','Meet candidates'],
      detail3: ['Перегляньте кандидатури й оберіть, з ким зустрітися.','Рассмотрите кандидатуры и выберите, с кем встретиться.','Review candidates and choose whom to interview.'],
    },
    advantages: {
      title: ['Умови співпраці','Условия сотрудничества','Working together'],
      item1: ['Підбір під ваші потреби','Подбор под ваши потребности','Recruitment around your needs'],
      detail1: ['Можемо обговорити окрему вакансію або потребу в цілій команді.','Можем обсудить отдельную вакансию или потребность в целой команде.','We can discuss one vacancy or hiring for an entire team.'],
      item2: ['Погоджені критерії','Согласованные критерии','Agreed criteria'],
      detail2: ['Разом визначаємо вимоги, за якими оцінюємо кандидатури.','Вместе определяем требования, по которым оцениваем кандидатуры.','We agree together on the requirements used to assess candidates.'],
    },
    form: {
      title: ['Запит на підбір працівників','Запрос на подбор сотрудников','Employer inquiry'],
      text: ['Заповніть форму, щоб розпочати розмову про підбір.','Заполните форму, чтобы начать обсуждение подбора.','Complete the form to start discussing your hiring needs.'],
      submit: ['Надіслати запит','Отправить запрос','Send inquiry'],
    },
  },
  'job-seekers': {
    hero: {
      title: ['Знайдіть роботу, що вам підходить','Найдите работу, которая вам подходит','Find work that suits you'],
      text: ['Розкажіть про свій досвід і бажаний графік. Ми допоможемо зорієнтуватися в можливостях.','Расскажите о своём опыте и желаемом графике. Мы поможем разобраться в возможностях.','Tell us about your experience and preferred schedule. We’ll help you explore your options.'],
      cta: ['Залишити заявку','Оставить заявку','Send a job inquiry'],
      image: ['/images/job-seeker.webp', '/images/job-seeker.webp', '/images/job-seeker.webp'],
      imageAlt: ['Шукач роботи біля вікна офісу','Соискатель рядом с окном офиса','A job seeker sitting beside an office window'],
    },
    services: {
      title: ['Формати працевлаштування','Виды занятости','Types of employment'],
      item1: ['Повна зайнятість','Полная занятость','Full-time work'],
      detail1: ['Обговоримо постійні вакансії та графіки.','Обсудим постоянные вакансии и графики.','We can discuss permanent roles and schedules.'],
      item2: ['Часткова та тимчасова зайнятість','Частичная и временная занятость','Part-time and temporary work'],
      detail2: ['Розкажіть, скільки годин і в які дні ви можете працювати.','Расскажите, сколько часов и в какие дни вы можете работать.','Tell us how many hours and which days you can work.'],
    },
    process: {
      title: ['Від заявки до співбесіди','От заявки до собеседования','From inquiry to interview'],
      item1: ['Залиште контакти','Оставьте контакты','Share your contact details'],
      detail1: ['Вкажіть, яку роботу шукаєте.','Укажите, какую работу ищете.','Tell us what kind of work you’re looking for.'],
      item2: ['Обговоріть можливості','Обсудите возможности','Discuss your options'],
      detail2: ['Уточнимо ваш досвід, графік і місце роботи.','Уточним ваш опыт, график и место работы.','We clarify your experience, schedule and preferred location.'],
      item3: ['Підготуйтеся до зустрічі','Подготовьтесь к встрече','Prepare for an interview'],
      detail3: ['Якщо є відповідна вакансія, погодимо наступні кроки.','Если есть подходящая вакансия, согласуем следующие шаги.','If there’s a suitable opening, we agree on the next steps.'],
    },
    advantages: {
      title: ['Підтримка під час пошуку','Поддержка при поиске','Support during your search'],
      item1: ['Зрозумілі умови','Понятные условия','Clear role information'],
      detail1: ['Обговорюємо вимоги та графік перед співбесідою.','Обсуждаем требования и график до собеседования.','We discuss requirements and schedules before the interview.'],
      item2: ['Допомога з підготовкою','Помощь с подготовкой','Interview preparation'],
      detail2: ['Пояснюємо, чого очікувати на наступному етапі.','Объясняем, чего ожидать на следующем этапе.','We explain what to expect at the next stage.'],
    },
    faq: {
      title: ['Поширені запитання','Частые вопросы','Frequently asked questions'],
      item1: ['Чи потрібне резюме для першого звернення?','Нужно ли резюме для первого обращения?','Do I need a CV to make an inquiry?'],
      detail1: ['Для першого звернення достатньо заповнити форму.','Для первого обращения достаточно заполнить форму.','You can make an initial inquiry using the form.'],
      item2: ['Чи можна шукати роботу на неповний день?','Можно ли искать работу на неполный день?','Can I look for part-time work?'],
      detail2: ['Так. Оберіть часткову зайнятість і вкажіть бажаний графік.','Да. Выберите частичную занятость и укажите желаемый график.','Yes. Select part-time work and tell us your preferred schedule.'],
    },
    form: {
      title: ['Заявка на пошук роботи','Заявка на поиск работы','Job seeker inquiry'],
      text: ['Залиште контакти та вкажіть бажаний формат роботи.','Оставьте контакты и укажите желаемый формат работы.','Share your contact details and preferred type of employment.'],
      submit: ['Надіслати заявку','Отправить заявку','Send job inquiry'],
    },
  },
  about: {
    hero: {
      title: ['Про агенцію Taran','Об агентстве Taran','About Taran'],
      text: ['Допомагаємо роботодавцям і шукачам роботи знайти одне одного та підготуватися до першої зустрічі.','Помогаем работодателям и соискателям найти друг друга и подготовиться к первой встрече.','We help employers and job seekers find each other and prepare for their first meeting.'],
      cta: ['Переглянути послуги','Посмотреть услуги','Explore our services'],
    },
    introduction: {
      title: ['З ким ми працюємо','С кем мы работаем','Who we work with'],
      text: ['Працюємо з компаніями, які шукають працівників, і з людьми, які розглядають нову роботу. На початку уточнюємо вимоги вакансії, досвід і бажаний графік.','Работаем с компаниями, которые ищут сотрудников, и с людьми, которые рассматривают новую работу. Вначале уточняем требования вакансии, опыт и удобный график.','We work with businesses looking to hire and people considering a new job. We start by clarifying role requirements, experience and preferred schedules.'],
    },
    advantages: {
      title: ['Як ми працюємо','Как мы работаем','How we work'],
      item1: ['Узгоджуємо очікування','Согласовываем ожидания','Agree on expectations'],
      detail1: ['З’ясовуємо потреби обох сторін і обговорюємо наступні кроки.','Уточняем потребности обеих сторон и обсуждаем следующие шаги.','We clarify what both sides need and discuss the next steps.'],
      item2: ['Підтримуємо зв’язок','Поддерживаем связь','Stay in touch'],
      detail2: ['Допомагаємо обмінятися інформацією та узгодити співбесіду.','Помогаем обменяться информацией и согласовать собеседование.','We help both sides share information and arrange an interview.'],
    },
  },
  services: {
    hero: {
      title: ['Наші послуги','Наши услуги','Our services'],
      text: ['Підбір працівників для компаній і допомога з пошуком роботи для кандидатів.','Подбор сотрудников для компаний и помощь в поиске работы для соискателей.','Recruitment for employers and job search support for candidates.'],
    },
    services: {
      title: ['Для роботодавців','Для работодателей','For employers'],
      item1: ['Уточнення потреби в наймі','Уточнение потребности в найме','Define hiring needs'],
      detail1: ['Обговорюємо вимоги до вакансії, графік та кількість працівників.','Обсуждаем требования к вакансии, график и количество сотрудников.','We discuss the role requirements, schedule and headcount.'],
      item2: ['Пошук кандидатів і співбесіди','Поиск кандидатов и собеседования','Find and interview candidates'],
      detail2: ['Шукаємо кандидатів за узгодженими критеріями та допомагаємо організувати зустрічі.','Ищем кандидатов по согласованным критериям и помогаем организовать встречи.','We look for candidates who meet the agreed criteria and help arrange interviews.'],
    },
    candidateServices: {
      title: ['Для шукачів роботи','Для соискателей','For job seekers'],
      item1: ['Пошук відповідного формату роботи','Поиск подходящего формата работы','Explore suitable work'],
      detail1: ['Обговорюємо ваш досвід, місце роботи і варіанти повної, часткової або тимчасової зайнятості.','Обсуждаем ваш опыт, место работы и варианты полной, частичной или временной занятости.','We discuss your experience, location, and options for full-time, part-time or temporary work.'],
      item2: ['Підготовка до співбесіди','Подготовка к собеседованию','Prepare for an interview'],
      detail2: ['Якщо є відповідна вакансія, пояснюємо її умови та погоджуємо наступні кроки.','Если есть подходящая вакансия, объясняем её условия и согласовываем следующие шаги.','When there is a suitable opening, we explain the role and agree on the next steps.'],
    },
  },
  privacy: { hero: {
    title: ['Політика конфіденційності','Политика конфиденциальности','Privacy policy'],
    text: ['Шаблон політики для редактора. Перед публічним запуском додайте інформацію про відповідальну організацію, мету обробки даних, строки зберігання та ваші права.','Шаблон политики для редактора. Перед публичным запуском добавьте сведения об ответственной организации, целях обработки, сроках хранения и ваших правах.','Editorial template. Before public launch, add the responsible organisation, processing purposes, retention periods and your rights.'],
  }},
  cookies: { hero: {
    title: ['Політика щодо файлів cookie','Политика использования файлов cookie','Cookie policy'],
    text: ['Сайт використовує файли cookie для збереження мови та входу до панелі керування. Перед запуском доповніть цей шаблон переліком файлів cookie та строками їх дії.','Сайт использует файлы cookie для сохранения языка и входа в панель управления. Перед запуском дополните этот шаблон списком файлов cookie и сроками их действия.','This site uses cookies to remember your language and support admin sign-in. Before launch, complete this template with the cookie inventory and lifetimes.'],
  }},
};
