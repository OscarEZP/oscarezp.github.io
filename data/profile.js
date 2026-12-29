// =============================================================================
// OSCAR ZAMBRANO — 3D Interactive Portfolio Game Data (ES / EN)
// Edit hobbies, projects, or links here anytime!
// =============================================================================

export const PROFILE = {
  name: 'Oscar Zambrano',
  handle: '@OscarEZP',
  location: {
    es: 'Málaga, Andalucía, España',
    en: 'Málaga, Andalusia, Spain',
  },
  availability: {
    es: 'Disponible · Remoto / Híbrido (Málaga)',
    en: 'Available · Remote / Hybrid (Málaga)',
  },
  yearsExperience: 11,
  remoteYears: 7,
  email: 'oskr96.oz@gmail.com',
  phone: '+34 652 414 918',
  github: 'https://github.com/OscarEZP',
  linkedin: 'https://www.linkedin.com/in/oscarezp',
  website: 'https://oscarezp.github.io/',
  // Replace with your Google Analytics 4 Measurement ID (e.g. 'G-XXXXXXXXXX')
  gaMeasurementId: 'G-58WLVJ3D5B',
  cvPdfPath: './assets/Oscar_Zambrano_CV.pdf',
  cvFileName: 'Oscar_Zambrano_CV.pdf',
  photoPath: './assets/oscar-photo.jpg',
  facePath: './assets/oscar-face.jpg',
  avatarPath: './assets/oscar-avatar.png',

  headline: {
    es: 'Ingeniero de Software Senior · Backend, Cloud, IA & Robótica',
    en: 'Senior Software Engineer · Backend, Cloud, AI & Robotics',
  },

  summary: {
    es: 'Ingeniero de software senior con más de 11 años construyendo y operando sistemas backend escalables, arquitecturas orientadas a eventos, soluciones Cloud (GCP/AWS) y sistemas de IA/RAG en producción. Versátil y con fuerte visión de negocio: desde liderar decisiones técnicas en banca y construir plataformas fintech orientadas a eventos, hasta procesar eventos de robots en tiempo real con Kubernetes y RabbitMQ.',
    en: 'Senior software engineer with 11+ years building and operating scalable backend systems, event-driven architectures, Cloud solutions (GCP/AWS), and production AI/RAG systems. Versatile with strong business vision: from technical leadership in banking and event-driven fintech platforms, to real-time robotics event processing on Kubernetes and RabbitMQ.',
  },

  languages: [
    { name: { es: 'Español', en: 'Spanish' }, level: { es: 'Nativo / Bilingüe', en: 'Native / Bilingual' }, pct: 100 },
    { name: { es: 'Inglés', en: 'English' }, level: { es: 'B2 · Profesional', en: 'B2 · Professional Working' }, pct: 80 },
  ],

  stats: [
    { value: '11+', label: { es: 'Años Exp.', en: 'Years Exp.' } },
    { value: '9+', label: { es: 'Años TS/Node', en: 'Years TS/Node' } },
    { value: '7+', label: { es: 'Años Remoto', en: 'Years Remote' } },
    { value: '3', label: { es: 'Países (VE·CL·ES)', en: 'Countries (VE·CL·ES)' } },
  ],

  career: [
    {
      id: 'alisys',
      year: '2026',
      flag: '🇪🇸',
      company: 'Alisys',
      role: { es: 'Ingeniero de Software (Robótica & IA)', en: 'Software Engineer (Robotics & AI)' },
      period: { es: 'Ene 2026 – Presente', en: 'Jan 2026 – Present' },
      location: { es: 'Málaga, España', en: 'Málaga, Spain' },
      badge: 'CURRENT QUEST',
      xp: 980,
      color: '#38bdf8',
      highlights: {
        es: [
          'Desarrollo y mantenimiento de backend en TypeScript y Node.js con arquitectura hexagonal que procesa eventos de robots en tiempo real sobre OpenShift, Kubernetes, RabbitMQ, MySQL y CouchDB.',
          'Diseño e implementación end-to-end de un asistente RAG en producción (ingesta, chunking, retrieval, prompt y API) con LangChain, Claude Haiku en Amazon Bedrock y PostgreSQL + pgvector.',
          'Implementación de un agent harness sobre Claude Code para revisar estándares de código, patrones de diseño y permisos antes del code review humano.',
        ],
        en: [
          'Develop and maintain TypeScript & Node.js backend software with hexagonal architecture receiving real-time robot events on OpenShift and Kubernetes with RabbitMQ, MySQL, and CouchDB.',
          'Built an end-to-end production RAG assistant (ingestion, chunking, retrieval, prompt, and API) powered by LangChain, Claude Haiku on Amazon Bedrock, and PostgreSQL + pgvector.',
          'Implementing a Claude Code agent harness that validates coding standards, design patterns, and permissions prior to human review.',
        ],
      },
      tech: ['TypeScript', 'Node.js', 'Kubernetes', 'OpenShift', 'RabbitMQ', 'MySQL', 'CouchDB', 'LangChain', 'Amazon Bedrock', 'pgvector', 'Claude Code'],
    },
    {
      id: 'krell',
      year: '2024',
      flag: '🇪🇸',
      company: 'Krell',
      role: { es: 'Cloud Operations Engineer', en: 'Cloud Operations Engineer' },
      period: { es: 'Nov 2024 – Ene 2026', en: 'Nov 2024 – Jan 2026' },
      location: { es: 'Málaga, España', en: 'Málaga, Spain' },
      badge: 'CLOUD OPS',
      xp: 890,
      color: '#818cf8',
      highlights: {
        es: [
          'Diseño, implementación y mantenimiento de soluciones escalables y seguras en Google Cloud Platform para un gran cliente bancario (BBVA).',
          'Despliegues diarios en Google App Engine, Cloud Run, Cloud Functions, Pub/Sub y Cloud Storage, combinados con automatización en Python y Bash.',
          'Operación cloud con arquitectura hexagonal, GitLab CI/CD y monitorización con Prometheus, Grafana y Datadog.',
        ],
        en: [
          'Designed, implemented, and maintained scalable, secure Google Cloud Platform solutions for a major banking client (BBVA).',
          'Daily deployments on Google App Engine, Cloud Run, Cloud Functions, Pub/Sub, and Cloud Storage alongside Python and Bash cloud operations.',
          'Cloud platform operations using hexagonal architecture, GitLab CI/CD, and observability with Prometheus, Grafana, and Datadog.',
        ],
      },
      tech: ['Google Cloud Platform', 'App Engine', 'Cloud Run', 'Cloud Functions', 'Pub/Sub', 'Cloud Storage', 'Python', 'Bash', 'GitLab CI/CD'],
    },
    {
      id: 'talan',
      year: '2023',
      flag: '🇪🇸',
      company: 'Talan',
      role: { es: 'Software Engineer & Technical Lead', en: 'Software Engineer & Technical Lead' },
      period: { es: 'Ene 2023 – Nov 2024', en: 'Jan 2023 – Nov 2024' },
      location: { es: 'Málaga, España', en: 'Málaga, Spain' },
      badge: 'TECH LEAD',
      xp: 920,
      color: '#f472b6',
      highlights: {
        es: [
          'Referente técnico (Technical Lead) en la cuenta de Banco Santander, guiando decisiones técnicas y definiendo arquitectura hexagonal con GraphQL, TypeScript, Node.js y MongoDB.',
          'Creación de extensiones de Visual Studio Code usando el Language Server Protocol (LSP) para asistir a equipos en el cumplimiento de reglas, patrones y estructuras internas.',
          'Desarrollo en Java junto con Apache Kafka y Docker en ecosistemas bancarios de alta exigencia.',
        ],
        en: [
          'Served as Technical Lead on the Banco Santander account, driving technical and architecture decisions with hexagonal architecture, GraphQL, TypeScript, Node.js, and MongoDB.',
          'Built Visual Studio Code extensions using the Language Server Protocol (LSP) to help development teams comply with internal patterns, rules, and code structures.',
          'Java backend development integrated with Apache Kafka and Docker.',
        ],
      },
      tech: ['VS Code Extensions', 'LSP', 'TypeScript', 'Node.js', 'GraphQL', 'MongoDB', 'Java', 'Apache Kafka', 'Docker', 'Hexagonal Arch'],
    },
    {
      id: 'chek',
      year: '2020',
      flag: '🇨🇱',
      company: 'Chek Chile',
      role: { es: 'Senior Software Developer', en: 'Senior Software Developer' },
      period: { es: 'Ene 2020 – Abr 2023', en: 'Jan 2020 – Apr 2023' },
      location: { es: 'Santiago, Chile', en: 'Santiago, Chile' },
      badge: 'FINTECH · GCP',
      xp: 960,
      color: '#34d399',
      highlights: {
        es: [
          'Planificación y construcción de arquitectura orientada a eventos y backend en NestJS sobre GCP (Node.js, NestJS, Go, MySQL, PostgreSQL, MongoDB, Pub/Sub) para una app de pagos que superó los 2 millones de usuarios.',
          'Desarrollo del portal de administración (backoffice) con Node.js, Angular y Firestore sincronizado en tiempo real con MySQL mediante Cloud Functions y Pub/Sub.',
          'Desarrollo móvil híbrido con Ionic 4, trabajo intensivo en pasarela de pagos y levantamiento técnico para transformación digital bancaria.',
        ],
        en: [
          'Planned and built the event-driven architecture and NestJS backend on GCP (Node.js, NestJS, Go, MySQL, PostgreSQL, MongoDB, Pub/Sub) for a payments app that surpassed 2M+ users.',
          'Built the admin backoffice portal (Node.js, Angular, Firestore) synchronized with MySQL via Cloud Functions and Pub/Sub; deployed microservices daily on App Engine.',
          'Hybrid mobile development with Ionic 4, payment gateway frontend work, and technical analysis for banking digital transformation.',
        ],
      },
      tech: ['NestJS', 'Node.js', 'Go', 'GCP', 'Pub/Sub', 'Cloud Functions', 'Firestore', 'MySQL', 'PostgreSQL', 'MongoDB', 'Angular', 'Ionic 4'],
    },
    {
      id: 'everis',
      year: '2018',
      flag: '🇨🇱',
      company: 'everis',
      role: { es: 'Software Developer', en: 'Software Developer' },
      period: { es: 'Jul 2018 – Ene 2020', en: 'Jul 2018 – Jan 2020' },
      location: { es: 'Santiago, Chile', en: 'Santiago, Chile' },
      badge: 'DATA & AGILE',
      xp: 780,
      color: '#fbbf24',
      highlights: {
        es: [
          'Integrante de una célula ágil desarrollando una aplicación para LATAM con Angular 7, Spring Boot, Google Cloud Platform, Apache Beam, Airflow y BigQuery.',
          'Evolución desde desarrollo frontend hacia análisis de datos y diseño de arquitectura del proyecto.',
        ],
        en: [
          'Built an enterprise application for LATAM in an Agile cell with Angular 7, Spring Boot, Google Cloud Platform, Apache Beam, Airflow, and BigQuery.',
          'Started as frontend developer and progressively expanded into data analysis and project architecture.',
        ],
      },
      tech: ['Angular 7', 'Spring Boot', 'GCP', 'Apache Beam', 'Airflow', 'BigQuery'],
    },
    {
      id: 'kastor',
      year: '2017',
      flag: '🇨🇱',
      company: 'KASTOR',
      role: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' },
      period: { es: 'Ago 2017 – Jul 2018', en: 'Aug 2017 – Jul 2018' },
      location: { es: 'Santiago, Chile', en: 'Santiago, Chile' },
      badge: 'STARTUP',
      xp: 650,
      color: '#fb923c',
      highlights: {
        es: [
          'Desarrollo completo de plataforma de gestión y control de inmuebles con Node.js y Angular 4 en entorno startup.',
        ],
        en: [
          'Built a real-estate property management platform end-to-end using Node.js and Angular 4 in a startup environment.',
        ],
      },
      tech: ['Node.js', 'Angular 4', 'TypeScript', 'REST APIs'],
    },
    {
      id: 'earlier',
      year: '2014',
      flag: '🇻🇪',
      company: 'PI · 4Geeks · Soporte S.P.I.',
      role: { es: 'Web Developer & Analista de Sistemas', en: 'Web Developer & Systems Analyst' },
      period: { es: 'Mar 2014 – Ago 2017', en: 'Mar 2014 – Aug 2017' },
      location: { es: 'Chile & Venezuela', en: 'Chile & Venezuela' },
      badge: 'ORIGIN STORY',
      xp: 540,
      color: '#a78bfa',
      highlights: {
        es: [
          'PI / Proyección de Ideas (Nov 2016 – Ago 2017, Santiago): Desarrollo web full-stack.',
          '4Geeks Developers Community (Jul 2015 – Oct 2016, Caracas): Sistemas web completos abarcando análisis, diseño, backend, frontend y bases de datos.',
          'Soporte S.P.I., C.A. (Mar 2014 – Mar 2015, Caracas): Analista de sistemas, atención y resolución de incidencias tecnológicas en oficina principal y sucursales.',
        ],
        en: [
          'PI / Proyección de Ideas (Nov 2016 – Aug 2017, Santiago): Full-stack web development.',
          '4Geeks Developers Community (Jul 2015 – Oct 2016, Caracas): End-to-end web systems across analysis, design, backend, frontend, and databases.',
          'Soporte S.P.I., C.A. (Mar 2014 – Mar 2015, Caracas): Systems analyst delivering technical support and incident resolution across HQ and branches.',
        ],
      },
      tech: ['JavaScript', 'HTML/CSS', 'Backend', 'Databases', 'Systems Analysis'],
    },
  ],

  education: [
    {
      title: { es: 'Diplomado en Big Data', en: 'Postgraduate Diploma in Big Data' },
      institution: 'Pontificia Universidad Católica de Chile',
      period: '2018',
      location: { es: 'Santiago, Chile', en: 'Santiago, Chile' },
    },
    {
      title: { es: 'Ingeniería en Informática', en: 'B.Sc. in Computer Engineering' },
      institution: 'Colegio Universitario de Caracas',
      period: '2011 – 2016',
      location: { es: 'Caracas, Venezuela', en: 'Caracas, Venezuela' },
    },
  ],

  certifications: [
    {
      name: 'Google Cloud Associate Cloud Engineer',
      issuer: 'Google Cloud',
      status: { es: 'Certificado (2022)', en: 'Certified (2022)' },
      done: true,
    },
    {
      name: 'AWS Generative AI Developer – Professional (Amazon Bedrock)',
      issuer: 'Amazon Web Services',
      status: { es: 'En preparación', en: 'In Preparation' },
      done: false,
    },
  ],

  skills: [
    {
      category: { es: 'Backend & Lenguajes', en: 'Backend & Languages' },
      icon: '⚡',
      items: ['TypeScript (9y)', 'Node.js', 'NestJS (3y+)', 'Python', 'Django (3y+)', 'FastAPI', 'Go', 'Java / Spring Boot', 'Express.js', 'GraphQL', 'REST APIs', 'Hexagonal Architecture'],
    },
    {
      category: { es: 'IA & Ingeniería Agéntica', en: 'AI & Agentic Engineering' },
      icon: '🧠',
      items: ['RAG Systems', 'LangChain', 'Claude (Amazon Bedrock)', 'PostgreSQL + pgvector', 'Claude Code', 'Agent Harnesses', 'LLM Workflows'],
    },
    {
      category: { es: 'Cloud, Eventos & DevOps', en: 'Cloud, Events & DevOps' },
      icon: '☁️',
      items: ['GCP (App Engine, Cloud Run, Functions, Pub/Sub, BigQuery)', 'AWS Bedrock', 'Kubernetes', 'OpenShift', 'Docker', 'RabbitMQ', 'Apache Kafka', 'Helm', 'ArgoCD', 'Terraform', 'GitLab CI/CD', 'Prometheus / Grafana / Datadog'],
    },
    {
      category: { es: 'Datos, Frontend & Tooling', en: 'Data, Frontend & Tooling' },
      icon: '🛠️',
      items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Firestore', 'CouchDB', 'Redis', 'Apache Beam', 'Airflow', 'React / Vite', 'Angular', 'Ionic', 'VS Code LSP Extensions', 'OAuth 2.0 / OIDC / JWT'],
    },
  ],

  products: [
    {
      name: 'CGT Gestiones',
      url: 'https://cgtgestiones.es/',
      domain: 'cgtgestiones.es',
      badge: { es: 'PRODUCTO EN PRODUCCIÓN', en: 'LIVE PRODUCT' },
      description: {
        es: 'Plataforma web para la gestión integral de alumnos, horarios, eventos y notificaciones en tiempo real.',
        en: 'Web platform for end-to-end management of students, schedules, events, and notifications.',
      },
      tech: ['Full Stack', 'TypeScript', 'Node.js', 'Schedules', 'Events', 'Notifications'],
    },
    {
      name: 'LeadyFlow',
      url: 'https://leadyflow.com/',
      domain: 'leadyflow.com',
      badge: { es: 'PRODUCTO IA · RAG', en: 'AI PRODUCT · RAG' },
      description: {
        es: 'Plataforma que implementa una arquitectura RAG (Retrieval-Augmented Generation) utilizando Amazon Bedrock y PostgreSQL con pgvector.',
        en: 'Platform implementing a Retrieval-Augmented Generation (RAG) architecture powered by Amazon Bedrock and PostgreSQL with pgvector.',
      },
      tech: ['RAG', 'Amazon Bedrock', 'PostgreSQL', 'pgvector', 'AI / LLM', 'TypeScript'],
    },
  ],

  githubProjects: [
    {
      name: 'poketest',
      url: 'https://github.com/OscarEZP/poketest',
      type: { es: 'Monorepo Público · GitHub', en: 'Public Monorepo · GitHub' },
      year: '2025',
      description: {
        es: 'API REST en NestJS (Node.js 20) con caché en Redis desplegada en Google App Engine + Cloud Build; frontend React + Vite + TypeScript con arquitectura hexagonal ligera (React Query, Zustand), Terraform para GCP y tests con Jest.',
        en: 'NestJS REST API (Node.js 20) with Redis cache deployed on Google App Engine + Cloud Build; React + Vite + TypeScript frontend using hexagonal ports/adapters (React Query, Zustand), Terraform IaC for GCP, and Jest tests.',
      },
      tech: ['NestJS', 'Redis', 'React', 'Vite', 'TypeScript', 'GCP', 'Terraform', 'Jest'],
      featured: true,
    },
    {
      name: 'Production RAG & Agent Harness',
      url: 'https://github.com/OscarEZP',
      type: { es: 'IA en Producción · Alisys', en: 'Production AI · Alisys' },
      year: '2026',
      description: {
        es: 'Asistente RAG completo (ingesta, chunking, retrieval y API) con LangChain, Claude Haiku en Amazon Bedrock y PostgreSQL + pgvector, además de un agent harness en Claude Code para validación automatizada de estándares y arquitectura.',
        en: 'End-to-end RAG assistant (ingestion, chunking, retrieval, API) built with LangChain, Claude Haiku on Amazon Bedrock, and PostgreSQL + pgvector, plus a Claude Code agent harness automating code & architecture reviews.',
      },
      tech: ['LangChain', 'Amazon Bedrock', 'Claude Code', 'PostgreSQL', 'pgvector'],
      featured: true,
    },
    {
      name: 'VS Code LSP Architecture Extensions',
      url: 'https://github.com/OscarEZP',
      type: { es: 'Developer Tooling · Talan / Santander', en: 'Developer Tooling · Talan / Santander' },
      year: '2023–2024',
      description: {
        es: 'Extensiones de Visual Studio Code basadas en Language Server Protocol (LSP) que validan en tiempo real patrones, reglas y arquitectura hexagonal en equipos de desarrollo bancarios.',
        en: 'Visual Studio Code extensions powered by the Language Server Protocol (LSP) validating internal engineering rules, patterns, and hexagonal architecture in real time.',
      },
      tech: ['TypeScript', 'VS Code API', 'LSP', 'Node.js', 'GraphQL'],
      featured: false,
    },
    {
      name: 'Chek Event-Driven Payments Core',
      url: 'https://github.com/OscarEZP',
      type: { es: 'Arquitectura Fintech · GCP', en: 'Fintech Architecture · GCP' },
      year: '2020–2023',
      description: {
        es: 'Microservicios orientados a eventos sobre Google Cloud Pub/Sub, NestJS, Go y Cloud Functions sincronizando Firestore con MySQL en tiempo real para una plataforma digital de pagos.',
        en: 'Event-driven microservices on Google Cloud Pub/Sub, NestJS, Go, and Cloud Functions syncing Firestore with MySQL in real time for a digital payments platform.',
      },
      tech: ['NestJS', 'Go', 'Pub/Sub', 'Cloud Functions', 'Firestore', 'MySQL'],
      featured: false,
    },
  ],

  // ---------------------------------------------------------------------------
  // EDITABLE SECTION: Personal Hobbies (CrossFit 6+ yrs, Coffee & More!)
  // ---------------------------------------------------------------------------
  hobbies: [
    {
      icon: '🏋️‍♂️',
      badge: { es: '6 AÑOS ENTRENANDO', en: '6 YEARS STRONG' },
      title: { es: 'CrossFit — 6 Años de Disciplina', en: 'CrossFit — 6 Years of Training' },
      description: {
        es: 'Llevo 6 años practicando CrossFit de forma constante. Me enseña exactamente lo mismo que aplico en ingeniería de software: constancia diaria, técnica bajo presión, trabajo en comunidad y superarme un 1% en cada WOD.',
        en: '6 years of consistent CrossFit training. It builds the same habits I bring to software engineering: daily consistency, crisp technique under pressure, community spirit, and pushing 1% further on every WOD.',
      },
    },
    {
      icon: '☕',
      badge: { es: 'COMBUSTIBLE DIARIO', en: 'DAILY FUEL' },
      title: { es: 'Café & Cultura Cafetera', en: 'Coffee & Café Culture' },
      description: {
        es: 'Apasionado del buen café: desde preparar una buena taza antes de abrir el editor hasta descubrir cafeterías de especialidad por Málaga. Un buen café y una arquitectura limpia siempre van de la mano.',
        en: 'A true coffee enthusiast — from dialing in a great cup before opening the editor to discovering specialty coffee spots around Málaga. Great coffee and clean architecture always go hand in hand.',
      },
    },
    {
      icon: '🤖',
      badge: { es: 'IA & CÓDIGO', en: 'AI & CODE' },
      title: { es: 'Experimentación con IA & Agentes', en: 'AI & Agentic Coding' },
      description: {
        es: 'Explorar flujos con Claude Code, construir asistentes RAG y crear experiencias interactivas en 3D como este portfolio jugable.',
        en: 'Exploring Claude Code workflows, building RAG assistants, and crafting interactive 3D experiences like this playable portfolio.',
      },
    },
    {
      icon: '🌍',
      badge: { es: 'VE → CL → ES', en: 'VE → CL → ES' },
      title: { es: 'Viajes, Cultura & Vida en Málaga', en: 'Travel, Culture & Málaga Life' },
      description: {
        es: 'Mi camino desde Venezuela pasando por Chile hasta Málaga, España, me ha dado una perspectiva internacional que disfruto tanto viajando como colaborando en equipos remotos.',
        en: 'My journey from Venezuela through Chile to Málaga, Spain has shaped an international outlook I enjoy both while traveling and collaborating across remote teams.',
      },
    },
  ],

  // Fun facts Oscar says when you click on him in 3D!
  funFacts: {
    es: [
      '¡Hola! Llevo más de 11 años programando y unos 7 trabajando en remoto. ¡Haz clic en cualquier objeto de mi escritorio para explorar!',
      'Llevo 6 años haciendo CrossFit 🏋️‍♂️ y no perdono mi buen café ☕ antes de empezar a programar — disciplina y energía para cada deploy.',
      'En Talan lideré decisiones técnicas y creé extensiones de VS Code con LSP para ayudar a equipos bancarios a mantener arquitectura hexagonal.',
      'Hoy en día proceso eventos de robots en tiempo real con Node.js, RabbitMQ y Kubernetes... ¡sí, robots de verdad! 🤖',
      'He vivido y programado en 3 países: Venezuela 🇻🇪, Chile 🇨🇱 y ahora bajo el sol de Málaga, España 🇪🇸.',
      '¡Puedes descargar mi CV real en PDF haciendo clic en la carpeta brillante sobre el escritorio o en el botón superior!',
    ],
    en: [
      'Hey there! I have been coding for 11+ years and working remotely for ~7 years. Click any glowing object around my desk to explore!',
      'I have been doing CrossFit for 6 years 🏋️‍♂️ and never skip a great cup of coffee ☕ before coding — discipline and fuel for every deploy!',
      'At Talan I led technical decisions and built VS Code LSP extensions helping banking teams stick to clean hexagonal architecture.',
      'These days I build backend software receiving real-time events from robots on Kubernetes & RabbitMQ... actual robots! 🤖',
      'My engineering journey spans 3 countries: Venezuela 🇻🇪, Chile 🇨🇱, and now sunny Málaga, Spain 🇪🇸.',
      'You can download my real PDF resume anytime by clicking the glowing CV folder on my desk or the button in the top HUD!',
    ],
  },
};

export const UI_STRINGS = {
  es: {
    startBadge: 'PORTFOLIO INTERACTIVO 3D · EDICIÓN VIDEOJUEGO',
    startSubtitle: 'Explora mi estudio en 3D, habla con mi personaje y descubre más de 11 años de ingeniería de software, proyectos y hobbies.',
    chooseLang: '¿En qué idioma quieres comenzar la aventura?',
    startBtnEs: '🇪🇸 Español — Comenzar',
    startBtnEn: '🇬🇧 English — Start',
    controlsHint: 'Arrastra para rotar · Rueda para zoom · Clic en objetos 3D · Teclas 1-6 o WASD',
    hudTitle: 'ESTUDIO DE OSCAR',
    discovered: 'Descubiertos',
    downloadCv: 'Descargar CV',
    facePhoto: 'Rostro: Foto',
    faceAvatar: 'Rostro: 3D',
    dayMode: 'Atardecer',
    nightMode: 'Noche',
    soundOn: 'Audio ON',
    soundOff: 'Audio OFF',
    overviewBtn: 'Vista General',
    closeModal: 'Volver al Estudio [ESC]',
    dialogueSpeaker: 'Oscar Zambrano',
    dialogueRole: 'Ingeniero de Software Senior · Málaga',
    dialogueWelcome: '¡Bienvenido a mi estudio 3D! Soy Oscar. Estoy aquí en mi ordenador trabajando entre backends, cloud, IA y robots. ¿Qué te gustaría explorar primero?',
    stations: {
      career: { label: 'Mi Carrera', short: 'Carrera', icon: '🖥️', key: '1', tip: 'Monitor Principal · Trayectoria 2014–2026' },
      skills: { label: 'Skills & Tech', short: 'Skills', icon: '⚡', key: '2', tip: 'Árbol de Habilidades RPG & Certificaciones' },
      github: { label: 'Productos & GitHub', short: 'Productos', icon: '🚀', key: '3', tip: 'Productos en producción (CGT Gestiones, LeadyFlow) y GitHub' },
      cv: { label: 'Descargar CV', short: 'CV PDF', icon: '📄', key: '4', tip: 'Ver y descargar mi currículum oficial en PDF' },
      hobbies: { label: 'Hobbies', short: 'Hobbies', icon: '🏋️', key: '5', tip: '6 años de CrossFit, café y vida personal' },
      contact: { label: 'Contacto', short: 'Contacto', icon: '📬', key: '6', tip: 'Email, LinkedIn, GitHub y disponibilidad' },
    },
    modalHeaders: {
      career: { title: 'Línea de Tiempo · Mi Carrera', subtitle: 'De 2014 a 2026: Venezuela 🇻🇪 → Chile 🇨🇱 → Málaga, España 🇪🇸' },
      skills: { title: 'Árbol de Habilidades & Certificaciones', subtitle: 'Stack técnico, idiomas y formación académica' },
      github: { title: 'Productos en Producción & GitHub', subtitle: 'Productos reales desplegados, arquitectura IA/RAG y repositorios' },
      cv: { title: 'Currículum Vitae Oficial (PDF)', subtitle: 'Descarga instantánea del CV actualizado de Oscar Zambrano' },
      hobbies: { title: 'Hobbies & Fuera del Código', subtitle: 'Lo que me inspira cuando no estoy desplegando en producción' },
      contact: { title: 'Terminal de Contacto', subtitle: '¿Construimos algo grande juntos? Hablemos.' },
    },
    actions: {
      openGithub: 'Abrir GitHub (@OscarEZP)',
      openRepo: 'Ver repositorio',
      visitProduct: 'Visitar producto',
      productsHeading: '🚀 Productos en Producción',
      projectsHeading: '💻 GitHub & Proyectos Destacados',
      openLinkedin: 'Ver perfil en LinkedIn',
      downloadPdf: 'Descargar CV en PDF',
      openPdfTab: 'Abrir PDF en nueva pestaña',
      copyEmail: 'Copiar Email',
      copied: '¡Email copiado!',
      sendEmail: 'Enviar correo',
      educationTitle: 'Formación Académica',
      certsTitle: 'Certificaciones',
      languagesTitle: 'Idiomas',
      achievementUnlocked: '¡Logro Desbloqueado!',
      clickOscarHint: '💡 Tip: Haz clic en Oscar o en el robot del escritorio para interactuar',
      recNote: 'Puedes ver más recomendaciones y detalles verificados directamente en mi perfil de LinkedIn.',
    },
  },
  en: {
    startBadge: 'INTERACTIVE 3D PORTFOLIO · VIDEO GAME EDITION',
    startSubtitle: 'Explore my 3D studio, talk to my character, and discover 11+ years of software engineering, projects, and hobbies.',
    chooseLang: 'Which language would you like to start in?',
    startBtnEs: '🇪🇸 Español — Comenzar',
    startBtnEn: '🇬🇧 English — Start',
    controlsHint: 'Drag to orbit · Scroll to zoom · Click 3D objects · Keys 1-6 or WASD',
    hudTitle: "OSCAR'S STUDIO",
    discovered: 'Discovered',
    downloadCv: 'Download CV',
    facePhoto: 'Face: Photo',
    faceAvatar: 'Face: 3D',
    dayMode: 'Sunset',
    nightMode: 'Night',
    soundOn: 'Audio ON',
    soundOff: 'Audio OFF',
    overviewBtn: 'Room View',
    closeModal: 'Back to Studio [ESC]',
    dialogueSpeaker: 'Oscar Zambrano',
    dialogueRole: 'Senior Software Engineer · Málaga',
    dialogueWelcome: "Welcome to my 3D studio! I'm Oscar. I'm right here at my desk building backends, cloud platforms, AI systems, and robotics software. Where shall we start?",
    stations: {
      career: { label: 'My Career', short: 'Career', icon: '🖥️', key: '1', tip: 'Main Monitor · 2014–2026 Timeline' },
      skills: { label: 'Skills & Tech', short: 'Skills', icon: '⚡', key: '2', tip: 'RPG Skill Tree & Certifications' },
      github: { label: 'Products & GitHub', short: 'Products', icon: '🚀', key: '3', tip: 'Live products (CGT Gestiones, LeadyFlow) & GitHub' },
      cv: { label: 'Download CV', short: 'CV PDF', icon: '📄', key: '4', tip: 'Preview & download official PDF resume' },
      hobbies: { label: 'Hobbies', short: 'Hobbies', icon: '🏋️', key: '5', tip: '6 years of CrossFit, coffee & lifestyle' },
      contact: { label: 'Contact', short: 'Contact', icon: '📬', key: '6', tip: 'Email, LinkedIn, GitHub & availability' },
    },
    modalHeaders: {
      career: { title: 'Career Timeline · 2014 – 2026', subtitle: '11+ years across Venezuela 🇻🇪 → Chile 🇨🇱 → Málaga, Spain 🇪🇸' },
      skills: { title: 'Skill Tree & Certifications', subtitle: 'Tech stack, spoken languages, and education' },
      github: { title: 'Live Products & GitHub Lab', subtitle: 'Shipped products, AI/RAG architectures, and repositories' },
      cv: { title: 'Official Resume / CV (PDF)', subtitle: "Instant download of Oscar Zambrano's latest CV" },
      hobbies: { title: 'Hobbies & Beyond the Code', subtitle: 'What keeps me inspired away from production deploys' },
      contact: { title: 'Comm Terminal · Contact', subtitle: "Let's build something remarkable together." },
    },
    actions: {
      openGithub: 'Open GitHub (@OscarEZP)',
      openRepo: 'View repository',
      visitProduct: 'Visit product',
      productsHeading: '🚀 Live Products',
      projectsHeading: '💻 GitHub & Featured Projects',
      openLinkedin: 'View LinkedIn Profile',
      downloadPdf: 'Download PDF Resume',
      openPdfTab: 'Open PDF in new tab',
      copyEmail: 'Copy Email',
      copied: 'Email copied!',
      sendEmail: 'Send Email',
      educationTitle: 'Education',
      certsTitle: 'Certifications',
      languagesTitle: 'Languages',
      achievementUnlocked: 'Achievement Unlocked!',
      clickOscarHint: '💡 Tip: Click on Oscar or the desk robot to interact!',
      recNote: 'View full verified profile and recommendations directly on LinkedIn.',
    },
  },
};
