(() => {
  "use strict";

  const UI_COPY = {
    ru: {
      programSearchLabel: "Поиск по дисциплинам",
      programSearchPlaceholder: "Название, тема, навык или преподаватель…",
      programFilterAll: "Все дисциплины",
      programFilterCore: "Базовые (5)",
      programFilterCs124: "3 курс · CS-1-24 (6)",
      programTeacherLabel: "Преподаватель",
      programTeacherAll: "Все преподаватели",
      programEmpty: "По вашему запросу дисциплины не найдены.",
      facultySearchLabel: "Поиск преподавателя",
      facultySearchPlaceholder: "Имя, предмет или опыт…",
      facultySubjectLabel: "Дисциплина",
      facultySubjectAll: "Все дисциплины",
      facultyEmpty: "По вашему запросу преподаватели не найдены.",
      countLabel: "Показано:",
      ofLabel: "из",
      instructorPrefix: "Преподаватель:",
      instructorUnknown: "Не указан",
      openSubject: "Подробнее о дисциплине →",
      openProfile: "Открыть профиль →",
      modalClose: "Закрыть",
      modalSubjectEyebrow: "Дисциплина",
      modalTeacherEyebrow: "Профиль преподавателя",
      modalTopicsTitle: "Основные изучаемые темы",
      modalSkillsTitle: "Практические навыки",
      modalTaughtSubjects: "Преподаваемые дисциплины",
      modalInstructorTitle: "Преподаватель дисциплины",
      modalOpenTeacherProfile: "Открыть профиль преподавателя →",
      modalNoBio: "Подробная биография не подтверждена; указаны подтверждённые имя и дисциплина.",
      modalExternalProfile: "Публичный профиль LinkedIn ↗",
      modalGoProgram: "Перейти в раздел «Программа»",
      modalGoFaculty: "Перейти в раздел «Преподаватели»"
    },
    en: {
      programSearchLabel: "Search subjects",
      programSearchPlaceholder: "Title, topic, skill, or instructor…",
      programFilterAll: "All subjects",
      programFilterCore: "Core (5)",
      programFilterCs124: "Year 3 · CS-1-24 (6)",
      programTeacherLabel: "Instructor",
      programTeacherAll: "All instructors",
      programEmpty: "No subjects match your search.",
      facultySearchLabel: "Search instructors",
      facultySearchPlaceholder: "Name, subject, or experience…",
      facultySubjectLabel: "Subject",
      facultySubjectAll: "All subjects",
      facultyEmpty: "No instructors match your search.",
      countLabel: "Showing:",
      ofLabel: "of",
      instructorPrefix: "Instructor:",
      instructorUnknown: "Not specified",
      openSubject: "Subject details →",
      openProfile: "Open profile →",
      modalClose: "Close",
      modalSubjectEyebrow: "Subject",
      modalTeacherEyebrow: "Instructor profile",
      modalTopicsTitle: "Core topics",
      modalSkillsTitle: "Practical skills",
      modalTaughtSubjects: "Subjects taught",
      modalInstructorTitle: "Course instructor",
      modalOpenTeacherProfile: "Open instructor profile →",
      modalNoBio: "Detailed biography is unconfirmed; verified name and subject are listed.",
      modalExternalProfile: "Public LinkedIn profile ↗",
      modalGoProgram: "Go to Program section",
      modalGoFaculty: "Go to Instructors section"
    }
  };

  const TEACHERS = [
    {
      id: "dastanbek-mazhitov",
      existing: true,
      name: { ru: "Дастанбек Мажитов", en: "Dastanbek Mazhitov" },
      photo: "assets/dastanbek-mazhitov.jpg",
      photoAlt: { ru: "Дастанбек Мажитов", en: "Dastanbek Mazhitov" },
      role: {
        ru: "Инженер по безопасности, EPAM Systems",
        en: "Security Engineer, EPAM Systems"
      },
      bio: {
        ru: "Эксперт по кибербезопасности и сооснователь сообщества Kyrgyz Cybersec. Ранее занимал должности менеджера и главного специалиста по информационной безопасности; работал в VEON, Hayot Bank / Birja и CQR.",
        en: "Cybersecurity expert and co-founder of the Kyrgyz Cybersec community. Previously held Information Security Manager and Chief Information Security Specialist roles; worked with VEON, Hayot Bank / Birja, and CQR."
      },
      highlights: {
        ru: [
          "Security Engineer в EPAM Systems.",
          "Сооснователь сообщества Kyrgyz Cybersec.",
          "Опыт на позициях Information Security Manager и Chief Information Security Specialist.",
          "Опыт работы с VEON, Hayot Bank / Birja и CQR."
        ],
        en: [
          "Security Engineer at EPAM Systems.",
          "Co-founder of the Kyrgyz Cybersec community.",
          "Previously served as Information Security Manager and Chief Information Security Specialist.",
          "Industry background with VEON, Hayot Bank / Birja, and CQR."
        ]
      },
      subjectIds: ["intro-cyber-security"]
    },
    {
      id: "aizada-berdibekova",
      existing: true,
      name: { ru: "Бердибекова Айзада Бердибековна", en: "Aizada Berdibekova" },
      role: { ru: "Преподаватель Python", en: "Python Instructor" },
      bio: {
        ru: "Выпускница программы FLEX; работала в стартапе в Лондоне, проходила стажировку и работала в посольстве США.",
        en: "FLEX program finalist; worked at a London startup and completed an internship and work experience at the U.S. Embassy."
      },
      highlights: {
        ru: [
          "Выпускница (финалистка) программы FLEX.",
          "Опыт работы в стартапе в Лондоне.",
          "Стажировка и опыт работы в посольстве США."
        ],
        en: [
          "FLEX program finalist.",
          "Work experience at a London startup.",
          "Internship and work experience at the U.S. Embassy."
        ]
      },
      subjectIds: ["python"]
    },
    {
      id: "doolos-aibek-uulu",
      existing: true,
      name: { ru: "Доолос Айбек уулу", en: "Doolos Aibek uulu" },
      role: {
        ru: "Заместитель директора по учебной части, Engineering College Light Academy",
        en: "Deputy Director for Academic Affairs, Engineering College Light Academy"
      },
      bio: {
        ru: "PhD в области электротехники и компьютерной инженерии, KAUST; магистр материаловедения и нанотехнологий, Bilkent University; бакалавр физики, METU. Преподавал и проводил исследования в UCA, преподавал физику, математику и астрономию, готовил студентов к SAT Math.",
        en: "PhD in Electrical Engineering and Computer Engineering from KAUST; master’s in Materials Science and Nanotechnology from Bilkent University; bachelor’s in Physics from METU. Taught and conducted research at UCA in physics, mathematics, and astronomy, and prepared students for SAT Math."
      },
      highlights: {
        ru: [
          "PhD по электротехнике и компьютерной инженерии (KAUST, Саудовская Аравия).",
          "Магистратура по материаловедению и нанотехнологиям (Bilkent University), бакалавриат по физике (METU).",
          "Преподавал и проводил исследования в UCA; заместитель директора по учебной части Engineering College Light Academy."
        ],
        en: [
          "PhD in Electrical and Computer Engineering (KAUST).",
          "MSc in Materials Science and Nanotechnology (Bilkent University); BSc in Physics (METU).",
          "Taught and conducted research at UCA; Deputy Director for Academic Affairs at Engineering College Light Academy."
        ]
      },
      subjectIds: ["computer-network", "operating-system"]
    },
    {
      id: "anton-kopeikin",
      existing: false,
      name: { ru: "Антон Копейкин", en: "Anton Kopeikin" },
      role: {
        ru: "Специалист по информационной безопасности",
        en: "Information Security Specialist"
      },
      bio: {
        ru: "Более 13 лет опыта в сфере информационной безопасности: 7 лет в банковском секторе и 5 лет в телекоммуникациях. Специализация — информационная безопасность.",
        en: "Over 13 years of experience in information security, including 7 years in the banking sector and 5 years in telecommunications. Specialization: information security."
      },
      highlights: {
        ru: [
          "Более 13 лет опыта в сфере информационной безопасности.",
          "7 лет опыта в банковском секторе.",
          "5 лет опыта в телекоммуникациях.",
          "Специализация — информационная безопасность."
        ],
        en: [
          "Over 13 years of experience in information security.",
          "7 years of experience in the banking sector.",
          "5 years of experience in telecommunications.",
          "Specialization: information security."
        ]
      },
      subjectIds: ["legal-organisational-framework"]
    },
    {
      id: "baykal-torgeldi-uulu",
      existing: false,
      name: { ru: "Байкал Торогелди уулу", en: "Baykal Torgeldi Uulu" },
      role: {
        ru: "Специалист по кибербезопасности · Beeline Kyrgyzstan",
        en: "Cybersecurity Specialist · Beeline Kyrgyzstan"
      },
      bio: {
        ru: "Специалист по кибербезопасности; работал ведущим инженером и экспертом по информационной безопасности в Beeline Kyrgyzstan. Опыт работы с SOC, SIEM/SOAR, Anti-DDoS, WAF, DLP и NGFW, аудитов безопасности, ISO/IEC 27001 и организации CTF-соревнований.",
        en: "Cybersecurity specialist; worked as lead engineer and information security expert at Beeline Kyrgyzstan. Experienced with SOC, SIEM/SOAR, Anti-DDoS, WAF, DLP, NGFW, security audits, ISO/IEC 27001, and organizing CTF competitions."
      },
      highlights: {
        ru: [
          "Специалист по кибербезопасности; ведущий инженер и эксперт по ИБ в Beeline Kyrgyzstan.",
          "Опыт работы с SOC и SIEM/SOAR.",
          "Знаком с Anti-DDoS, WAF, DLP и NGFW.",
          "Опыт аудитов безопасности и ISO/IEC 27001.",
          "Участвовал в организации CTF-соревнований."
        ],
        en: [
          "Cybersecurity specialist; lead engineer and information security expert at Beeline Kyrgyzstan.",
          "Experience with SOC and SIEM/SOAR.",
          "Familiar with Anti-DDoS, WAF, DLP, and NGFW.",
          "Experience with security audits and ISO/IEC 27001.",
          "Participated in organizing CTF competitions."
        ]
      },
      subjectIds: ["info-transmission-networks", "computer-network-operation"]
    },
    {
      id: "nurlan-shaidullaev",
      existing: false,
      name: { ru: "Нурлан Шайдуллаев", en: "Nurlan Shaidullaev" },
      role: {
        ru: "Преподаватель компьютерных наук · Engineering College Light Academy",
        en: "Computer Science Instructor · Engineering College Light Academy"
      },
      bio: {
        ru: "Связан с преподаванием компьютерных наук в University of Central Asia; ранее был связан с Международным университетом Ала-Тоо. Связан с Engineering College Light Academy.",
        en: "Associated with teaching computer science at the University of Central Asia; previously associated with Ala-Too International University. Affiliated with Engineering College Light Academy."
      },
      highlights: {
        ru: [
          "Связан с преподаванием компьютерных наук в University of Central Asia.",
          "Ранее был связан с Международным университетом Ала-Тоо.",
          "Связан с Engineering College Light Academy."
        ],
        en: [
          "Associated with teaching computer science at the University of Central Asia.",
          "Previously associated with Ala-Too International University.",
          "Affiliated with Engineering College Light Academy."
        ]
      },
      subjectIds: ["computing-systems-architecture"]
    },
    {
      id: "dastan-kozhomuratov",
      existing: false,
      name: { ru: "Дастан Кожомуратов", en: "Dastan Kozhomuratov" },
      role: {
        ru: "Преподаватель дисциплины «Introduction to DevSecOps»",
        en: "Instructor, Introduction to DevSecOps"
      },
      bio: {
        ru: "Преподаёт дисциплину «Introduction to DevSecOps». В открытом профиле LinkedIn представлен как SQL Programmer в Optima Bank Kyrgyzstan.",
        en: "Teaches Introduction to DevSecOps. Listed on a public LinkedIn profile as an SQL Programmer at Optima Bank Kyrgyzstan."
      },
      highlights: {
        ru: [
          "Преподаёт дисциплину «Introduction to DevSecOps» (расписание группы CS-1-24).",
          "В публичном профиле LinkedIn представлен как SQL Programmer в Optima Bank Kyrgyzstan."
        ],
        en: [
          "Teaches Introduction to DevSecOps (CS-1-24 schedule).",
          "Publicly listed on LinkedIn as an SQL Programmer at Optima Bank Kyrgyzstan."
        ]
      },
      linkedinUrl: "https://kg.linkedin.com/in/dastankozhomuratov",
      subjectIds: ["intro-devsecops"]
    },
    {
      id: "dastan-mazhitov",
      existing: false,
      name: { ru: "Дастан Мажитов", en: "Dastan Mazhitov" },
      role: null,
      bio: null,
      highlights: null,
      subjectIds: ["ethical-hacking-1"]
    }
  ];

  const SUBJECTS = [
    {
      id: "intro-cyber-security",
      existing: true,
      track: "core",
      titleEn: "Introduction to Cyber Security",
      titleRu: "Введение в кибербезопасность",
      description: {
        ru: "Базовые принципы защиты информации (CIA), виды киберугроз и атак, управление доступом и паролями, основы шифрования и разбор инцидентов.",
        en: "Core information security principles (CIA triad), cyber threats and attack vectors, access and password management, encryption basics, and incident analysis."
      },
      topics: {
        ru: [
          "Триада CIA: конфиденциальность, целостность и доступность",
          "Классификация киберугроз, социальной инженерии и вредоносного ПО",
          "Аутентификация, парольная гигиена и управление доступом",
          "Базовые концепции шифрования и хеширования",
          "Этапы выявления и первичного разбора инцидентов"
        ],
        en: [
          "CIA triad: confidentiality, integrity, and availability",
          "Classification of cyber threats, social engineering, and malware",
          "Authentication, password hygiene, and access control",
          "Foundational encryption and hashing concepts",
          "Stages of incident detection and initial response"
        ]
      },
      skills: {
        ru: [
          "Оценка рисков для учётных записей и систем",
          "Распознавание фишинговых и типовых атак",
          "Применение базовых мер защиты и многофакторной аутентификации"
        ],
        en: [
          "Evaluating risks to user accounts and systems",
          "Identifying phishing attempts and common attack vectors",
          "Applying baseline safeguards and multi-factor authentication"
        ]
      },
      teacherId: "dastanbek-mazhitov"
    },
    {
      id: "computer-network",
      existing: true,
      track: "core",
      titleEn: "Computer Network",
      titleRu: "Компьютерные сети",
      description: {
        ru: "Модели OSI и TCP/IP, IP-адресация и подсети, настройка коммутаторов и маршрутизаторов, анализ трафика в Wireshark и правила межсетевых экранов.",
        en: "OSI and TCP/IP models, IP addressing and subnetting, switch and router configuration, traffic analysis in Wireshark, and firewall rules."
      },
      topics: {
        ru: [
          "Уровни моделей OSI и TCP/IP",
          "IPv4/IPv6-адресация и разбиение на подсети",
          "Коммутация, маршрутизация и базовые протоколы (ARP, DNS, HTTP, TLS)",
          "Захват и инспекция пакетов в Wireshark",
          "Принципы фильтрации трафика и правила межсетевых экранов"
        ],
        en: [
          "OSI and TCP/IP model layers",
          "IPv4/IPv6 addressing and subnetting",
          "Switching, routing, and core protocols (ARP, DNS, HTTP, TLS)",
          "Packet capture and inspection in Wireshark",
          "Traffic filtering principles and firewall rules"
        ]
      },
      skills: {
        ru: [
          "Расчёт масок подсетей и адресации",
          "Анализ сетевых потоков и диагностика в Wireshark",
          "Базовая настройка коммутаторов, маршрутизаторов и правил фильтрации"
        ],
        en: [
          "Calculating subnet masks and IP addressing",
          "Analyzing network flows and troubleshooting in Wireshark",
          "Basic switch, router, and firewall rule configuration"
        ]
      },
      teacherId: "doolos-aibek-uulu"
    },
    {
      id: "operating-system",
      existing: true,
      track: "core",
      titleEn: "Operating System",
      titleRu: "Операционные системы",
      description: {
        ru: "Администрирование Linux (Ubuntu) и Windows, работа в терминале, права доступа, системные политики безопасности, шифрование дисков и работа в виртуальных машинах.",
        en: "Linux (Ubuntu) and Windows administration, terminal workflows, access permissions, system security policies, disk encryption, and virtual machine labs."
      },
      topics: {
        ru: [
          "Архитектура ОС: процессы, память, файловые системы",
          "Командная строка Linux (Ubuntu) и администрирование Windows",
          "Модели прав доступа, учётные записи и привилегии",
          "Системные политики безопасности и шифрование дисков",
          "Развёртывание учебных виртуальных машин"
        ],
        en: [
          "OS architecture: processes, memory, and file systems",
          "Linux (Ubuntu) command line and Windows administration",
          "Access permission models, accounts, and privileges",
          "System security policies and disk encryption",
          "Deploying virtual machines for lab practice"
        ]
      },
      skills: {
        ru: [
          "Уверенная работа в терминале Linux и управление службами",
          "Разграничение прав пользователей и контроль доступа к файлам",
          "Настройка изолированных лабораторных сред на базе ВМ"
        ],
        en: [
          "Working effectively in the Linux terminal and managing services",
          "Configuring user permissions and file access controls",
          "Setting up isolated VM-based lab environments"
        ]
      },
      teacherId: "doolos-aibek-uulu"
    },
    {
      id: "python",
      existing: true,
      track: "core",
      titleEn: "Python",
      titleRu: "Программирование на Python",
      description: {
        ru: "Синтаксис и структуры данных, скрипты для автоматизации задач, работа с файлами и сетью, разработка серверной логики веб-приложений на Flask.",
        en: "Syntax and data structures, automation scripting, file and network handling, and backend web application development with Flask."
      },
      topics: {
        ru: [
          "Базовый синтаксис, функции и структуры данных Python",
          "Обработка файлов, логов и текстовых форматов (JSON/CSV)",
          "Скрипты для автоматизации рутинных проверок и работы с сетью",
          "Основы серверной веб-разработки на Flask"
        ],
        en: [
          "Core syntax, functions, and Python data structures",
          "Handling files, logs, and structured data (JSON/CSV)",
          "Automation scripting and basic network programming",
          "Backend web application fundamentals with Flask"
        ]
      },
      skills: {
        ru: [
          "Написание скриптов автоматизации задач на Python",
          "Разбор файлов и сетевых ответов",
          "Создание простых серверных маршрутов и обработчиков на Flask"
        ],
        en: [
          "Writing task automation scripts in Python",
          "Parsing files and network responses",
          "Building simple server routes and handlers with Flask"
        ]
      },
      teacherId: "aizada-berdibekova"
    },
    {
      id: "java",
      existing: true,
      track: "core",
      titleEn: "Java",
      titleRu: "Программирование на Java",
      description: {
        ru: "Принципы ООП (инкапсуляция, наследование, полиморфизм), коллекции и обработка исключений, проектирование модульных и надёжных приложений.",
        en: "OOP principles (encapsulation, inheritance, polymorphism), collections and exception handling, and modular, reliable application design."
      },
      topics: {
        ru: [
          "Классы, объекты, инкапсуляция, наследование и полиморфизм",
          "Интерфейсы, коллекции и обобщённые типы",
          "Обработка исключений и предсказуемое поведение кода",
          "Модульная структура и базовые паттерны надёжности"
        ],
        en: [
          "Classes, objects, encapsulation, inheritance, and polymorphism",
          "Interfaces, collections, and generics",
          "Exception handling and predictable code behavior",
          "Modular architecture and reliability patterns"
        ]
      },
      skills: {
        ru: [
          "Проектирование объектно-ориентированной архитектуры программ",
          "Безопасная обработка ошибок и исключительных ситуаций",
          "Работа со стандартными коллекциями Java"
        ],
        en: [
          "Designing object-oriented software modules",
          "Handling errors and exceptions cleanly",
          "Using Java standard collections effectively"
        ]
      },
      teacherId: null
    },
    {
      id: "legal-organisational-framework",
      existing: false,
      track: "cs-1-24",
      titleEn: "Legal and Organisational Framework of Information Security",
      titleRu: "Правовые и организационные основы информационной безопасности",
      description: {
        ru: "Изучение нормативно-правовой базы, стандартов и организационных мер защиты информации: политики безопасности, распределение ответственности, управление рисками и аудит соответствия требованиям.",
        en: "Study of legal regulations, standards, and organizational controls for information protection, including security policies, accountability, risk management, and compliance audits."
      },
      topics: {
        ru: [
          "Правовое регулирование защиты информации и персональных данных",
          "Корпоративные политики, регламенты и инструкции ИБ",
          "Стандарты управления информационной безопасностью (включая ISO/IEC 27001)",
          "Классификация информационных активов, оценка рисков и управление инцидентами",
          "Внутренний аудит и контроль выполнения организационных мер"
        ],
        en: [
          "Legal and regulatory framework for information and personal data protection",
          "Corporate security policies, procedures, and governance rules",
          "Information security management standards (including ISO/IEC 27001)",
          "Asset classification, risk assessment, and incident governance",
          "Internal compliance reviews and organizational control audits"
        ]
      },
      skills: {
        ru: [
          "Составление базовых политик и организационных регламентов ИБ",
          "Выявление организационных рисков и определение владельцев активов",
          "Сопоставление процессов организации с требованиями стандартов",
          "Подготовка чек-листов для первичного аудита соответствия"
        ],
        en: [
          "Drafting baseline information security policies and guidelines",
          "Identifying organizational risks and assigning asset ownership",
          "Mapping internal processes against security standard controls",
          "Preparing baseline compliance audit checklists"
        ]
      },
      teacherId: "anton-kopeikin"
    },
    {
      id: "info-transmission-networks",
      existing: false,
      track: "cs-1-24",
      titleEn: "Information Transmission Networks and Systems",
      titleRu: "Сети и системы передачи информации",
      description: {
        ru: "Принципы построения и функционирования сетей и систем передачи данных: физические и канальные среды, протоколы обмена, маршрутизация, показатели качества канала и защита передаваемых данных.",
        en: "Principles of data transmission networks and systems: physical and link media, communication protocols, routing, channel quality metrics, and protection of data in transit."
      },
      topics: {
        ru: [
          "Архитектура систем передачи информации и стек протоколов",
          "Проводные, оптические и беспроводные каналы связи",
          "Кодирование сигналов, помехоустойчивость и контроль ошибок",
          "Коммутация пакетов, маршрутизация и пропускная способность каналов",
          "Механизмы защиты данных при передаче по сетям связи"
        ],
        en: [
          "Architecture of information transmission systems and protocol stacks",
          "Wired, optical, and wireless communication media",
          "Signal encoding, noise resilience, and error detection",
          "Packet switching, routing, and channel throughput",
          "Safeguards for protecting data in transit across networks"
        ]
      },
      skills: {
        ru: [
          "Чтение и анализ схем систем передачи информации",
          "Оценка пропускной способности, задержек и потерь в канале",
          "Выбор базовых мер защиты каналов передачи данных",
          "Анализ типовых проблем на канальном и сетевом уровнях"
        ],
        en: [
          "Reading and analyzing data transmission network topologies",
          "Evaluating channel bandwidth, latency, and packet loss",
          "Selecting baseline controls to protect data links",
          "Diagnosing common link- and network-layer transmission issues"
        ]
      },
      teacherId: "baykal-torgeldi-uulu"
    },
    {
      id: "computing-systems-architecture",
      existing: false,
      track: "cs-1-24",
      titleEn: "Computer and Computing Systems Architecture",
      titleRu: "Архитектура компьютеров и вычислительных систем",
      description: {
        ru: "Внутреннее устройство компьютеров и вычислительных комплексов: от логических схем и процессора до иерархии памяти, системных шин и взаимодействия аппаратного обеспечения с операционной системой.",
        en: "Internal structure of computers and computing systems: from logic gates and CPU pipelines to memory hierarchy, system buses, and hardware-OS interaction."
      },
      topics: {
        ru: [
          "Системы счисления, представление данных и булева логика",
          "Архитектура процессора: АЛУ, регистры, конвейер и система команд",
          "Иерархия памяти: кэш, оперативная и виртуальная память",
          "Шины данных, контроллеры ввода-вывода и механизм прерываний",
          "Связь аппаратной архитектуры с производительностью и изоляцией памяти"
        ],
        en: [
          "Number systems, data representation, and Boolean logic",
          "Processor architecture: ALU, registers, pipelining, and instruction sets",
          "Memory hierarchy: cache, main memory, and virtual memory",
          "System buses, I/O controllers, and interrupt handling",
          "How hardware design affects performance and memory isolation"
        ]
      },
      skills: {
        ru: [
          "Понимание этапов выполнения машинных инструкций",
          "Анализ влияния кэша и памяти на скорость и надёжность работы",
          "Сопоставление аппаратных ресурсов с требованиями ОС и сервисов",
          "Базовое понимание аппаратных механизмов разграничения памяти"
        ],
        en: [
          "Tracing how machine instructions execute on the CPU",
          "Analyzing how cache and memory behavior affect performance",
          "Mapping hardware resources to OS and workload requirements",
          "Understanding hardware-level memory protection basics"
        ]
      },
      teacherId: "nurlan-shaidullaev"
    },
    {
      id: "intro-devsecops",
      existing: false,
      track: "cs-1-24",
      titleEn: "Introduction to DevSecOps",
      titleRu: "Введение в DevSecOps",
      description: {
        ru: "Интеграция практик безопасности в процессы разработки и доставки программного обеспечения (CI/CD): автоматические проверки кода и зависимостей, защита секретов и базовая безопасность контейнеров.",
        en: "Integrating security practices into software development and delivery pipelines (CI/CD): automated code and dependency checks, secret management, and container security basics."
      },
      topics: {
        ru: [
          "Жизненный цикл безопасной разработки (SSDLC) и подход DevSecOps",
          "Автоматизация этапов сборки, тестирования и развёртывания в CI/CD",
          "Статический и динамический анализ (SAST / DAST) и проверка зависимостей (SCA)",
          "Безопасное хранение секретов, ключей и переменных окружения",
          "Базовая защита образов контейнеров и конфигураций окружения"
        ],
        en: [
          "Secure Software Development Lifecycle (SSDLC) and DevSecOps culture",
          "Automated build, test, and deployment stages in CI/CD pipelines",
          "Static/dynamic analysis (SAST / DAST) and dependency auditing (SCA)",
          "Secrets, API key, and environment configuration hygiene",
          "Foundational container image and configuration hardening"
        ]
      },
      skills: {
        ru: [
          "Встраивание базовых проверок безопасности в CI/CD-пайплайн",
          "Поиск случайных секретов и уязвимых пакетов в репозитории",
          "Чтение и приоритизация отчётов сканеров кода и зависимостей",
          "Применение безопасных настроек окружения для учебных сервисов"
        ],
        en: [
          "Adding baseline security checks into a CI/CD pipeline",
          "Detecting leaked secrets and vulnerable dependencies in repositories",
          "Interpreting and prioritizing code and dependency scanner findings",
          "Applying secure configuration defaults for learning services"
        ]
      },
      teacherId: "dastan-kozhomuratov"
    },
    {
      id: "ethical-hacking-1",
      existing: false,
      track: "cs-1-24",
      titleEn: "Ethical Hacking 1",
      titleRu: "Этичный хакинг 1",
      description: {
        ru: "Вводный практический курс по методологии тестирования на проникновение в строго авторизованных лабораторных средах: правовые рамки, сбор сведений, сканирование сервисов, анализ уязвимостей и отчётность.",
        en: "Introductory hands-on course on penetration testing methodology in strictly authorized lab environments: scope rules, reconnaissance, service scanning, vulnerability assessment, and reporting."
      },
      topics: {
        ru: [
          "Этика, правила авторизации и правовые границы пентеста",
          "Этапы тестирования на проникновение и моделирование поверхности атаки",
          "Пассивная и активная разведка в изолированной учебной сети",
          "Сканирование портов, сервисов и анализ известных уязвимостей",
          "Документирование результатов и формулировка рекомендаций по защите"
        ],
        en: [
          "Ethics, authorization scope, and legal boundaries of penetration testing",
          "Penetration testing phases and attack surface modeling",
          "Passive and active reconnaissance in isolated lab networks",
          "Port and service enumeration and known vulnerability analysis",
          "Writing structured findings and remediation recommendations"
        ]
      },
      skills: {
        ru: [
          "Проведение инвентаризации хостов и открытых сервисов в лаборатории",
          "Проверка типовых слабых конфигураций в авторизованной среде",
          "Воспроизведение и корректная фиксация шагов проверки",
          "Составление понятного отчёта для команды разработки и защиты"
        ],
        en: [
          "Running host and service enumeration inside an isolated lab",
          "Identifying common misconfigurations in authorized test targets",
          "Reproducing and documenting verification steps accurately",
          "Writing clear findings reports for defense and engineering teams"
        ]
      },
      teacherId: "dastan-mazhitov"
    },
    {
      id: "computer-network-operation",
      existing: false,
      track: "cs-1-24",
      titleEn: "Computer Network Operation",
      titleRu: "Эксплуатация компьютерных сетей",
      description: {
        ru: "Практическое сопровождение, администрирование и диагностика компьютерных сетей: настройка сетевых служб, сегментация, мониторинг производительности и поддержание отказоустойчивости инфраструктуры.",
        en: "Hands-on operation, administration, and troubleshooting of computer networks: configuring network services, segmentation, performance monitoring, and maintaining infrastructure resilience."
      },
      topics: {
        ru: [
          "Эксплуатация коммутаторов, маршрутизаторов и сегментация VLAN",
          "Поддержка базовых сетевых служб: DHCP, DNS, NAT и VPN",
          "Мониторинг доступности узлов, нагрузки и журналов сетевых событий",
          "Локализация неисправностей и устранение сетевых сбоев",
          "Регламенты резервного копирования конфигураций и обновлений"
        ],
        en: [
          "Operating switches, routers, and VLAN network segmentation",
          "Maintaining core network services: DHCP, DNS, NAT, and VPN",
          "Monitoring node availability, throughput, and network event logs",
          "Troubleshooting outages and isolating network faults",
          "Configuration backup and change-control routines"
        ]
      },
      skills: {
        ru: [
          "Настройка и проверка работоспособности VLAN и сетевых служб",
          "Поиск причин потери связности и деградации трафика",
          "Чтение журналов и метрик сетевого оборудования",
          "Поддержка резервирования и базовой сетевой безопасности"
        ],
        en: [
          "Configuring and verifying VLANs and core network services",
          "Diagnosing connectivity loss and traffic bottlenecks",
          "Reading network device logs and operational metrics",
          "Maintaining configuration backups and baseline network safeguards"
        ]
      },
      teacherId: "baykal-torgeldi-uulu"
    }
  ];

  const teacherById = new Map(TEACHERS.map((teacher) => [teacher.id, teacher]));
  const subjectById = new Map(SUBJECTS.map((subject) => [subject.id, subject]));

  const currentLang = () => {
    const lang = window.CyberI18n?.getLanguage?.() || document.documentElement?.lang || "ru";
    return lang === "en" ? "en" : "ru";
  };

  const tUi = (key, lang = currentLang()) => UI_COPY[lang]?.[key] ?? UI_COPY.ru[key] ?? key;

  const localized = (entry, lang = currentLang()) => {
    if (!entry) return "";
    if (typeof entry === "string") return entry;
    return entry[lang] ?? entry.ru ?? entry.en ?? "";
  };

  const createEl = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  };

  const getTeacherSubjects = (teacher) =>
    (teacher.subjectIds || []).map((id) => subjectById.get(id)).filter(Boolean);

  function renderTeacherSubjectChips(container, teacher) {
    container.textContent = "";
    getTeacherSubjects(teacher).forEach((subject) => {
      const chip = createEl("span", "cs-faculty-subject-chip", subject.titleEn);
      container.append(chip);
    });
  }

  function TeacherCard(teacher, options = {}) {
    const lang = options.lang || currentLang();
    const article = createEl("article", "cs-faculty-card cs-faculty-card-interactive");
    article.dataset.teacherId = teacher.id;

    if (teacher.photo) {
      const img = document.createElement("img");
      img.src = teacher.photo;
      img.alt = localized(teacher.photoAlt, lang) || localized(teacher.name, lang);
      img.loading = "lazy";
      article.append(img);
    }

    const subjectsWrap = createEl("div", "cs-faculty-subjects");
    renderTeacherSubjectChips(subjectsWrap, teacher);
    article.append(subjectsWrap);

    const heading = createEl("h3", "", localized(teacher.name, lang));
    article.append(heading);

    if (teacher.role) {
      article.append(createEl("p", "cs-faculty-role", localized(teacher.role, lang)));
    }
    if (teacher.bio) {
      article.append(createEl("p", "cs-faculty-bio", localized(teacher.bio, lang)));
    }

    const actions = createEl("div", "cs-card-actions");
    const openBtn = createEl("button", "cs-card-link", tUi("openProfile", lang));
    openBtn.type = "button";
    openBtn.dataset.openTeacher = teacher.id;
    openBtn.setAttribute("aria-label", `${tUi("openProfile", lang).replace(" →", "")}: ${localized(teacher.name, lang)}`);
    actions.append(openBtn);
    article.append(actions);

    return article;
  }

  function SubjectCard(subject, options = {}) {
    const lang = options.lang || currentLang();
    const indexLabel = String(options.index ?? 1).padStart(2, "0");
    const teacher = subject.teacherId ? teacherById.get(subject.teacherId) : null;

    const li = createEl("li", "cs-subject-card");
    li.dataset.subjectId = subject.id;
    li.dataset.subjectTrack = subject.track;

    const numSpan = createEl("span", "cs-subject-index", indexLabel);
    numSpan.setAttribute("aria-hidden", "true");

    const body = createEl("div", "cs-subject-body");

    const titleBtn = createEl("button", "cs-subject-title-button", subject.titleEn);
    titleBtn.type = "button";
    titleBtn.dataset.openSubject = subject.id;
    body.append(titleBtn);

    if (lang === "ru" && subject.titleRu) {
      body.append(createEl("p", "cs-subject-subtitle", subject.titleRu));
    }

    body.append(createEl("p", "cs-subject-desc", localized(subject.description, lang)));

    const meta = createEl("div", "cs-subject-meta");
    if (teacher) {
      const teacherBtn = createEl(
        "button",
        "cs-subject-teacher-link",
        `${tUi("instructorPrefix", lang)} ${localized(teacher.name, lang)}`
      );
      teacherBtn.type = "button";
      teacherBtn.dataset.openTeacher = teacher.id;
      meta.append(teacherBtn);
    } else {
      meta.append(
        createEl("span", "cs-subject-teacher-muted", `${tUi("instructorPrefix", lang)} ${tUi("instructorUnknown", lang)}`)
      );
    }

    const detailsBtn = createEl("button", "cs-card-link", tUi("openSubject", lang));
    detailsBtn.type = "button";
    detailsBtn.dataset.openSubject = subject.id;
    meta.append(detailsBtn);

    body.append(meta);
    li.append(numSpan, body);
    return li;
  }

  function enhanceExistingTeacherCard(card, teacher, lang) {
    if (!card || !teacher) return;
    card.dataset.teacherId = teacher.id;
    card.classList.add("cs-faculty-card-interactive");
    if (!card.querySelector(".cs-card-actions")) {
      const actions = createEl("div", "cs-card-actions");
      const openBtn = createEl("button", "cs-card-link", tUi("openProfile", lang));
      openBtn.type = "button";
      openBtn.dataset.openTeacher = teacher.id;
      actions.append(openBtn);
      card.append(actions);
    }
  }

  function enhanceExistingSubjectCard(li, subject, lang) {
    if (!li || !subject) return;
    li.dataset.subjectId = subject.id;
    li.dataset.subjectTrack = subject.track;
    li.classList.add("cs-subject-card");
    const body = li.querySelector(":scope > div");
    if (!body || body.querySelector(".cs-subject-meta")) return;

    const strong = body.querySelector("strong");
    if (strong) {
      strong.classList.add("cs-subject-heading-clickable");
      strong.tabIndex = 0;
      strong.setAttribute("role", "button");
      strong.dataset.openSubject = subject.id;
    }

    const teacher = subject.teacherId ? teacherById.get(subject.teacherId) : null;
    const meta = createEl("div", "cs-subject-meta");
    if (teacher) {
      const teacherBtn = createEl(
        "button",
        "cs-subject-teacher-link",
        `${tUi("instructorPrefix", lang)} ${localized(teacher.name, lang)}`
      );
      teacherBtn.type = "button";
      teacherBtn.dataset.openTeacher = teacher.id;
      meta.append(teacherBtn);
    } else {
      meta.append(
        createEl("span", "cs-subject-teacher-muted", `${tUi("instructorPrefix", lang)} ${tUi("instructorUnknown", lang)}`)
      );
    }

    const detailsBtn = createEl("button", "cs-card-link", tUi("openSubject", lang));
    detailsBtn.type = "button";
    detailsBtn.dataset.openSubject = subject.id;
    meta.append(detailsBtn);
    body.append(meta);
  }

  function initCatalog() {
    const subjectsList = document.querySelector("#program .cs-subjects");
    const facultyGrid = document.querySelector("#faculty .cs-faculty-grid");
    if (!subjectsList && !facultyGrid) return;

    let lastOpener = null;
    let modalState = null;

    // Build shared accessible <dialog> modal if missing
    let dialog = document.getElementById("catalog-modal");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = "catalog-modal";
      dialog.className = "cs-modal";
      dialog.setAttribute("aria-labelledby", "catalog-modal-title");
      dialog.innerHTML = `
        <div class="cs-modal-card">
          <div class="cs-modal-top">
            <p class="cs-eyebrow" id="catalog-modal-eyebrow"></p>
            <button type="button" class="cs-modal-close" data-modal-close aria-label="Закрыть">✕</button>
          </div>
          <div class="cs-modal-body" id="catalog-modal-body"></div>
        </div>
      `;
      document.body.append(dialog);
    }

    const modalEyebrow = dialog.querySelector("#catalog-modal-eyebrow");
    const modalBody = dialog.querySelector("#catalog-modal-body");
    const modalCloseBtn = dialog.querySelector("[data-modal-close]");

    const closeModal = () => {
      modalState = null;
      if (typeof dialog.close === "function" && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
      if (lastOpener && typeof lastOpener.focus === "function" && lastOpener.isConnected) {
        lastOpener.focus();
      }
    };

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener("click", closeModal);
    }
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeModal();
    });
    dialog.addEventListener("close", () => {
      modalState = null;
    });

    const showModal = () => {
      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      modalCloseBtn?.focus();
    };

    const openTeacherModal = (teacherId, opener) => {
      const teacher = teacherById.get(teacherId);
      if (!teacher || !modalEyebrow || !modalBody) return;
      if (opener instanceof HTMLElement) lastOpener = opener;
      modalState = { type: "teacher", id: teacherId };
      const lang = currentLang();

      if (modalCloseBtn) modalCloseBtn.setAttribute("aria-label", tUi("modalClose", lang));
      modalEyebrow.textContent = tUi("modalTeacherEyebrow", lang);
      modalBody.textContent = "";

      const headerWrap = createEl("div", "cs-modal-header");
      if (teacher.photo) {
        const img = document.createElement("img");
        img.className = "cs-modal-photo";
        img.src = teacher.photo;
        img.alt = localized(teacher.photoAlt, lang) || localized(teacher.name, lang);
        headerWrap.append(img);
      }
      const titleGroup = createEl("div", "cs-modal-title-group");
      const title = createEl("h2", "", localized(teacher.name, lang));
      title.id = "catalog-modal-title";
      titleGroup.append(title);
      if (teacher.role) {
        titleGroup.append(createEl("p", "cs-modal-role", localized(teacher.role, lang)));
      }
      headerWrap.append(titleGroup);
      modalBody.append(headerWrap);

      const points = localized(teacher.highlights, lang);
      if (Array.isArray(points) && points.length) {
        const list = createEl("ul", "cs-modal-list");
        points.forEach((line) => list.append(createEl("li", "", line)));
        modalBody.append(list);
      } else if (teacher.bio) {
        modalBody.append(createEl("p", "cs-modal-copy", localized(teacher.bio, lang)));
      } else {
        modalBody.append(createEl("p", "cs-modal-note", tUi("modalNoBio", lang)));
      }

      if (teacher.linkedinUrl) {
        const ext = createEl("a", "cs-modal-external", tUi("modalExternalProfile", lang));
        ext.href = teacher.linkedinUrl;
        ext.target = "_blank";
        ext.rel = "noopener noreferrer";
        modalBody.append(ext);
      }

      const subjects = getTeacherSubjects(teacher);
      if (subjects.length) {
        const subHeading = createEl("h3", "cs-modal-subheading", tUi("modalTaughtSubjects", lang));
        const subList = createEl("div", "cs-modal-links");
        subjects.forEach((subject) => {
          const btn = createEl(
            "button",
            "cs-modal-chip-btn",
            lang === "ru" && subject.titleRu ? `${subject.titleEn} — ${subject.titleRu}` : subject.titleEn
          );
          btn.type = "button";
          btn.dataset.openSubject = subject.id;
          subList.append(btn);
        });
        modalBody.append(subHeading, subList);
      }

      const footerActions = createEl("div", "cs-modal-footer");
      const jumpFaculty = createEl("a", "cs-button cs-button-secondary", tUi("modalGoFaculty", lang));
      jumpFaculty.href = "#faculty";
      jumpFaculty.addEventListener("click", () => {
        closeModal();
      });
      footerActions.append(jumpFaculty);
      modalBody.append(footerActions);

      showModal();
    };

    const openSubjectModal = (subjectId, opener) => {
      const subject = subjectById.get(subjectId);
      if (!subject || !modalEyebrow || !modalBody) return;
      if (opener instanceof HTMLElement) lastOpener = opener;
      modalState = { type: "subject", id: subjectId };
      const lang = currentLang();

      if (modalCloseBtn) modalCloseBtn.setAttribute("aria-label", tUi("modalClose", lang));
      modalEyebrow.textContent = tUi("modalSubjectEyebrow", lang);
      modalBody.textContent = "";

      const title = createEl("h2", "", subject.titleEn);
      title.id = "catalog-modal-title";
      modalBody.append(title);

      if (subject.titleRu) {
        modalBody.append(createEl("p", "cs-modal-subtitle", subject.titleRu));
      }

      modalBody.append(createEl("p", "cs-modal-copy", localized(subject.description, lang)));

      const topics = localized(subject.topics, lang);
      if (Array.isArray(topics) && topics.length) {
        modalBody.append(createEl("h3", "cs-modal-subheading", tUi("modalTopicsTitle", lang)));
        const ul = createEl("ul", "cs-modal-list");
        topics.forEach((topic) => ul.append(createEl("li", "", topic)));
        modalBody.append(ul);
      }

      const skills = localized(subject.skills, lang);
      if (Array.isArray(skills) && skills.length) {
        modalBody.append(createEl("h3", "cs-modal-subheading", tUi("modalSkillsTitle", lang)));
        const ul = createEl("ul", "cs-modal-list");
        skills.forEach((skill) => ul.append(createEl("li", "", skill)));
        modalBody.append(ul);
      }

      const teacher = subject.teacherId ? teacherById.get(subject.teacherId) : null;
      modalBody.append(createEl("h3", "cs-modal-subheading", tUi("modalInstructorTitle", lang)));
      if (teacher) {
        const teacherBox = createEl("div", "cs-modal-instructor");
        const teacherName = createEl("strong", "", localized(teacher.name, lang));
        const profileBtn = createEl("button", "cs-button", tUi("modalOpenTeacherProfile", lang));
        profileBtn.type = "button";
        profileBtn.dataset.openTeacher = teacher.id;
        teacherBox.append(teacherName, profileBtn);
        modalBody.append(teacherBox);
      } else {
        modalBody.append(createEl("p", "cs-modal-note", tUi("instructorUnknown", lang)));
      }

      const footerActions = createEl("div", "cs-modal-footer");
      const jumpProgram = createEl("a", "cs-button cs-button-secondary", tUi("modalGoProgram", lang));
      jumpProgram.href = "#program";
      jumpProgram.addEventListener("click", () => {
        closeModal();
      });
      footerActions.append(jumpProgram);
      modalBody.append(footerActions);

      showModal();
    };

    // 1. Preserve & enhance existing 5 subjects, then append only the 6 missing CS-1-24 subjects
    const existingSubjectCards = new Map();
    if (subjectsList) {
      const existingItems = Array.from(subjectsList.querySelectorAll(":scope > li"));
      const existingTitles = new Set();
      existingItems.forEach((li) => {
        const titleText = li.querySelector("strong")?.textContent?.trim();
        if (titleText) existingTitles.add(titleText);
        const match = SUBJECTS.find((s) => s.titleEn === titleText);
        if (match) {
          existingSubjectCards.set(match.id, li);
          enhanceExistingSubjectCard(li, match, currentLang());
        }
      });

      let nextIndex = existingItems.length + 1;
      SUBJECTS.forEach((subject) => {
        if (!subject.existing && !existingTitles.has(subject.titleEn)) {
          const card = SubjectCard(subject, { index: nextIndex, lang: currentLang() });
          nextIndex += 1;
          subjectsList.append(card);
        }
      });
    }

    // 2. Preserve & enhance existing 3 teacher cards, then append only the 5 missing teachers
    const existingTeacherCards = new Map();
    if (facultyGrid) {
      const existingCards = Array.from(facultyGrid.querySelectorAll(":scope > .cs-faculty-card"));
      const existingNames = new Set();
      existingCards.forEach((card) => {
        const nameText = card.querySelector("h3")?.textContent?.trim();
        if (nameText) existingNames.add(nameText);
        const match = TEACHERS.find(
          (teacher) => teacher.name.ru === nameText || teacher.name.en === nameText
        );
        if (match) {
          existingTeacherCards.set(match.id, card);
          enhanceExistingTeacherCard(card, match, currentLang());
        }
      });

      TEACHERS.forEach((teacher) => {
        if (
          !teacher.existing &&
          !existingNames.has(teacher.name.ru) &&
          !existingNames.has(teacher.name.en)
        ) {
          facultyGrid.append(TeacherCard(teacher, { lang: currentLang() }));
        }
      });
    }

    // 3. Inject search & filter toolbars cleanly above .cs-subjects and .cs-faculty-grid
    let programControls = null;
    let programEmpty = null;
    if (subjectsList && subjectsList.parentElement) {
      programControls = createEl("div", "cs-catalog-controls");
      programControls.setAttribute("data-program-controls", "");
      programControls.innerHTML = `
        <div class="cs-catalog-field cs-catalog-search">
          <label for="program-search"></label>
          <input id="program-search" type="search" autocomplete="off" />
        </div>
        <div class="cs-catalog-field">
          <label for="program-teacher-filter"></label>
          <select id="program-teacher-filter"></select>
        </div>
        <div class="cs-catalog-pills" role="group">
          <button type="button" data-track-filter="all" aria-pressed="true"></button>
          <button type="button" data-track-filter="core" aria-pressed="false"></button>
          <button type="button" data-track-filter="cs-1-24" aria-pressed="false"></button>
        </div>
        <p class="cs-catalog-count" data-program-count aria-live="polite"></p>
      `;
      programEmpty = createEl("p", "cs-catalog-empty");
      programEmpty.hidden = true;
      subjectsList.before(programControls);
      subjectsList.after(programEmpty);
    }

    let facultyControls = null;
    let facultyEmpty = null;
    if (facultyGrid && facultyGrid.parentElement) {
      facultyControls = createEl("div", "cs-catalog-controls");
      facultyControls.setAttribute("data-faculty-controls", "");
      facultyControls.innerHTML = `
        <div class="cs-catalog-field cs-catalog-search">
          <label for="faculty-search"></label>
          <input id="faculty-search" type="search" autocomplete="off" />
        </div>
        <div class="cs-catalog-field">
          <label for="faculty-subject-filter"></label>
          <select id="faculty-subject-filter"></select>
        </div>
        <p class="cs-catalog-count" data-faculty-count aria-live="polite"></p>
      `;
      facultyEmpty = createEl("p", "cs-catalog-empty");
      facultyEmpty.hidden = true;
      facultyGrid.before(facultyControls);
      facultyGrid.after(facultyEmpty);
    }

    // Filter state (preserved across RU/EN switches)
    let activeTrackFilter = "all";

    const applyProgramFilters = () => {
      if (!subjectsList || !programControls) return;
      const lang = currentLang();
      const searchInput = programControls.querySelector("#program-search");
      const teacherSelect = programControls.querySelector("#program-teacher-filter");
      const countEl = programControls.querySelector("[data-program-count]");
      const query = (searchInput?.value || "").trim().toLowerCase();
      const selectedTeacher = teacherSelect?.value || "all";

      const items = Array.from(subjectsList.querySelectorAll(":scope > li[data-subject-id]"));
      let visible = 0;

      items.forEach((li) => {
        const subject = subjectById.get(li.dataset.subjectId);
        if (!subject) return;
        const teacher = subject.teacherId ? teacherById.get(subject.teacherId) : null;
        const matchesTrack = activeTrackFilter === "all" || subject.track === activeTrackFilter;
        const matchesTeacher = selectedTeacher === "all" || subject.teacherId === selectedTeacher;
        const haystack = [
          subject.titleEn,
          subject.titleRu,
          localized(subject.description, "ru"),
          localized(subject.description, "en"),
          ...(subject.topics?.ru || []),
          ...(subject.topics?.en || []),
          ...(subject.skills?.ru || []),
          ...(subject.skills?.en || []),
          teacher?.name.ru || "",
          teacher?.name.en || ""
        ]
          .join(" ")
          .toLowerCase();
        const matchesQuery = !query || haystack.includes(query);
        const show = matchesTrack && matchesTeacher && matchesQuery;
        li.hidden = !show;
        if (show) visible += 1;
      });

      if (countEl) {
        countEl.textContent = `${tUi("countLabel", lang)} ${visible} ${tUi("ofLabel", lang)} ${items.length}`;
      }
      if (programEmpty) {
        programEmpty.textContent = tUi("programEmpty", lang);
        programEmpty.hidden = visible !== 0;
      }
    };

    const applyFacultyFilters = () => {
      if (!facultyGrid || !facultyControls) return;
      const lang = currentLang();
      const searchInput = facultyControls.querySelector("#faculty-search");
      const subjectSelect = facultyControls.querySelector("#faculty-subject-filter");
      const countEl = facultyControls.querySelector("[data-faculty-count]");
      const query = (searchInput?.value || "").trim().toLowerCase();
      const selectedSubject = subjectSelect?.value || "all";

      const cards = Array.from(facultyGrid.querySelectorAll(":scope > .cs-faculty-card[data-teacher-id]"));
      let visible = 0;

      cards.forEach((card) => {
        const teacher = teacherById.get(card.dataset.teacherId);
        if (!teacher) return;
        const subjects = getTeacherSubjects(teacher);
        const matchesSubject =
          selectedSubject === "all" || (teacher.subjectIds || []).includes(selectedSubject);
        const haystack = [
          teacher.name.ru,
          teacher.name.en,
          teacher.role?.ru || "",
          teacher.role?.en || "",
          teacher.bio?.ru || "",
          teacher.bio?.en || "",
          ...subjects.map((s) => `${s.titleEn} ${s.titleRu}`)
        ]
          .join(" ")
          .toLowerCase();
        const matchesQuery = !query || haystack.includes(query);
        const show = matchesSubject && matchesQuery;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (countEl) {
        countEl.textContent = `${tUi("countLabel", lang)} ${visible} ${tUi("ofLabel", lang)} ${cards.length}`;
      }
      if (facultyEmpty) {
        facultyEmpty.textContent = tUi("facultyEmpty", lang);
        facultyEmpty.hidden = visible !== 0;
      }
    };

    const syncLanguage = (lang = currentLang()) => {
      // Update dynamic & enhanced subject cards without touching existing static data-i18n nodes
      if (subjectsList) {
        Array.from(subjectsList.querySelectorAll(":scope > li[data-subject-id]")).forEach((li) => {
          const subject = subjectById.get(li.dataset.subjectId);
          if (!subject) return;
          const teacher = subject.teacherId ? teacherById.get(subject.teacherId) : null;

          if (!subject.existing) {
            const subtitle = li.querySelector(".cs-subject-subtitle");
            if (lang === "ru" && subject.titleRu) {
              if (subtitle) subtitle.textContent = subject.titleRu;
            } else if (subtitle) {
              subtitle.textContent = "";
            }
            const desc = li.querySelector(".cs-subject-desc");
            if (desc) desc.textContent = localized(subject.description, lang);
          }

          const teacherBtn = li.querySelector(".cs-subject-teacher-link");
          if (teacherBtn && teacher) {
            teacherBtn.textContent = `${tUi("instructorPrefix", lang)} ${localized(teacher.name, lang)}`;
          }
          const teacherMuted = li.querySelector(".cs-subject-teacher-muted");
          if (teacherMuted) {
            teacherMuted.textContent = `${tUi("instructorPrefix", lang)} ${tUi("instructorUnknown", lang)}`;
          }
          const detailsBtn = li.querySelector(".cs-subject-meta .cs-card-link");
          if (detailsBtn) detailsBtn.textContent = tUi("openSubject", lang);
        });
      }

      // Update dynamic & enhanced teacher cards without overwriting existing static bio/role text
      if (facultyGrid) {
        Array.from(facultyGrid.querySelectorAll(":scope > .cs-faculty-card[data-teacher-id]")).forEach((card) => {
          const teacher = teacherById.get(card.dataset.teacherId);
          if (!teacher) return;
          if (!teacher.existing) {
            const h3 = card.querySelector("h3");
            if (h3) h3.textContent = localized(teacher.name, lang);
            const roleEl = card.querySelector(".cs-faculty-role");
            if (roleEl && teacher.role) roleEl.textContent = localized(teacher.role, lang);
            const bioEl = card.querySelector(".cs-faculty-bio");
            if (bioEl && teacher.bio) bioEl.textContent = localized(teacher.bio, lang);
          }
          const openBtn = card.querySelector(".cs-card-actions .cs-card-link");
          if (openBtn) {
            openBtn.textContent = tUi("openProfile", lang);
            openBtn.setAttribute(
              "aria-label",
              `${tUi("openProfile", lang).replace(" →", "")}: ${localized(teacher.name, lang)}`
            );
          }
        });
      }

      // Update program controls preserving current input and select values
      if (programControls) {
        const searchLabel = programControls.querySelector('label[for="program-search"]');
        const searchInput = programControls.querySelector("#program-search");
        const teacherLabel = programControls.querySelector('label[for="program-teacher-filter"]');
        const teacherSelect = programControls.querySelector("#program-teacher-filter");
        const pillsGroup = programControls.querySelector(".cs-catalog-pills");

        if (searchLabel) searchLabel.textContent = tUi("programSearchLabel", lang);
        if (searchInput) searchInput.placeholder = tUi("programSearchPlaceholder", lang);
        if (teacherLabel) teacherLabel.textContent = tUi("programTeacherLabel", lang);

        if (teacherSelect) {
          const prevVal = teacherSelect.value || "all";
          teacherSelect.textContent = "";
          const allOpt = createEl("option", "", tUi("programTeacherAll", lang));
          allOpt.value = "all";
          teacherSelect.append(allOpt);
          TEACHERS.forEach((teacher) => {
            if (!getTeacherSubjects(teacher).length) return;
            const opt = createEl("option", "", localized(teacher.name, lang));
            opt.value = teacher.id;
            teacherSelect.append(opt);
          });
          teacherSelect.value = prevVal;
        }

        if (pillsGroup) {
          pillsGroup.setAttribute("aria-label", tUi("programFilterAll", lang));
          const btnAll = pillsGroup.querySelector('[data-track-filter="all"]');
          const btnCore = pillsGroup.querySelector('[data-track-filter="core"]');
          const btnCs = pillsGroup.querySelector('[data-track-filter="cs-1-24"]');
          if (btnAll) btnAll.textContent = tUi("programFilterAll", lang);
          if (btnCore) btnCore.textContent = tUi("programFilterCore", lang);
          if (btnCs) btnCs.textContent = tUi("programFilterCs124", lang);
        }
      }

      // Update faculty controls preserving current input and select values
      if (facultyControls) {
        const searchLabel = facultyControls.querySelector('label[for="faculty-search"]');
        const searchInput = facultyControls.querySelector("#faculty-search");
        const subjectLabel = facultyControls.querySelector('label[for="faculty-subject-filter"]');
        const subjectSelect = facultyControls.querySelector("#faculty-subject-filter");

        if (searchLabel) searchLabel.textContent = tUi("facultySearchLabel", lang);
        if (searchInput) searchInput.placeholder = tUi("facultySearchPlaceholder", lang);
        if (subjectLabel) subjectLabel.textContent = tUi("facultySubjectLabel", lang);

        if (subjectSelect) {
          const prevVal = subjectSelect.value || "all";
          subjectSelect.textContent = "";
          const allOpt = createEl("option", "", tUi("facultySubjectAll", lang));
          allOpt.value = "all";
          subjectSelect.append(allOpt);
          SUBJECTS.forEach((subject) => {
            const label =
              lang === "ru" && subject.titleRu
                ? `${subject.titleEn} — ${subject.titleRu}`
                : subject.titleEn;
            const opt = createEl("option", "", label);
            opt.value = subject.id;
            subjectSelect.append(opt);
          });
          subjectSelect.value = prevVal;
        }
      }

      applyProgramFilters();
      applyFacultyFilters();

      if (modalState && dialog.open) {
        if (modalState.type === "teacher") openTeacherModal(modalState.id);
        if (modalState.type === "subject") openSubjectModal(modalState.id);
      }
    };

    // Event bindings
    if (programControls) {
      programControls.querySelector("#program-search")?.addEventListener("input", applyProgramFilters);
      programControls.querySelector("#program-teacher-filter")?.addEventListener("change", applyProgramFilters);
      programControls.querySelectorAll("[data-track-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTrackFilter = btn.dataset.trackFilter || "all";
          programControls.querySelectorAll("[data-track-filter]").forEach((other) => {
            other.setAttribute("aria-pressed", String(other === btn));
          });
          applyProgramFilters();
        });
      });
    }

    if (facultyControls) {
      facultyControls.querySelector("#faculty-search")?.addEventListener("input", applyFacultyFilters);
      facultyControls.querySelector("#faculty-subject-filter")?.addEventListener("change", applyFacultyFilters);
    }

    // Delegated clicks for opening teacher profiles & subject details from cards or modals
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const teacherTrigger = event.target.closest("[data-open-teacher]");
      if (teacherTrigger) {
        const id = teacherTrigger.getAttribute("data-open-teacher");
        if (id) openTeacherModal(id, teacherTrigger);
        return;
      }
      const subjectTrigger = event.target.closest("[data-open-subject]");
      if (subjectTrigger) {
        const id = subjectTrigger.getAttribute("data-open-subject");
        if (id) openSubjectModal(id, subjectTrigger);
        return;
      }
      const facultyCard = event.target.closest(".cs-faculty-card[data-teacher-id]");
      if (facultyCard && !event.target.closest("a, button")) {
        const id = facultyCard.getAttribute("data-teacher-id");
        if (id) openTeacherModal(id, facultyCard.querySelector("[data-open-teacher]") || facultyCard);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (
        (event.key === "Enter" || event.key === " ") &&
        event.target instanceof Element &&
        event.target.matches("strong[data-open-subject]")
      ) {
        event.preventDefault();
        const id = event.target.getAttribute("data-open-subject");
        if (id) openSubjectModal(id, event.target);
      }
    });

    window.CyberCatalog = {
      TEACHERS,
      SUBJECTS,
      TeacherCard,
      SubjectCard,
      openTeacherProfile: openTeacherModal,
      openSubjectDetails: openSubjectModal,
      setLanguage: syncLanguage
    };

    syncLanguage(currentLang());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCatalog);
  } else {
    initCatalog();
  }
})();
