const clone = (val) => JSON.parse(JSON.stringify(val));

export const INITIAL_JOURNEY_CHAPTERS = [
  {
    id: 'foundation',
    roman: 'I',
    title: 'B.E. Information Technology',
    organization: 'Prof. Ram Meghe College of Engineering & Management, Badnera',
    period: '2023 – 2027',
    location: 'Amravati, MH',
    badge: 'CGPA 7.75 / 10',
    narrative:
      'Building a strong foundation in algorithms, computer networks, and database architecture while shipping independent web and desktop tools alongside university coursework.',
    takeaways: [
      'Maintained an aggregate CGPA of 7.75 / 10 across core computer science, DBMS, and software engineering.',
      'Designed commercial client portals and developer utilities parallel to undergraduate semesters.',
    ],
    stack: ['Data Structures', 'Computer Networks', 'DBMS', 'Java', 'Python'],
    leftPageNum: '01',
    rightPageNum: '02',
  },
  {
    id: 'credentials',
    roman: 'II',
    title: 'Verified Technical Credentials',
    organization: 'Cisco, EduNet (AICTE) & Academies',
    period: '2024 – 2026',
    location: 'India',
    badge: 'Certified',
    narrative:
      'Sharpening backend craft and defensive awareness across enterprise Java architectures, network security basics, and applied artificial intelligence.',
    takeaways: [
      'Completed Introduction to Cybersecurity & Networking Basics with Cisco Networking Academy.',
      'Certified in Advanced Java (JSP, Servlets, MySQL) and EduNet / AICTE AI fundamentals.',
    ],
    stack: ['Cybersecurity', 'Networking', 'Advanced Java', 'Applied AI'],
    leftPageNum: '03',
    rightPageNum: '04',
  },
  {
    id: 'hackathon',
    roman: 'III',
    title: "Rackathon 2K26 — 'Yoo Trainee'",
    organization: 'Competitive Engineering Sprint',
    period: '2026',
    location: 'Maharashtra',
    badge: 'Hackathon',
    narrative:
      'Stepping into intense multi-hour competition to architect, build, and pitch a live working product from zero to functional jury demonstration.',
    takeaways: [
      'Turned an early concept into a complete live-pitched software demo under strict hackathon hours.',
      'Owned rapid React interface flows, backend Express routing, and technical storytelling.',
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'Rapid Prototyping'],
    leftPageNum: '05',
    rightPageNum: '06',
  },
  {
    id: 'clickinnovate',
    roman: 'IV',
    title: 'Web Developer Intern (MERN)',
    organization: 'ClickInnovate Pvt. Ltd.',
    period: 'May 2026 – Present',
    location: 'Remote / Hybrid',
    badge: 'Intern of the Month',
    narrative:
      'Translating craft into production velocity — shipping full-stack client features, JWT-secured REST contracts, and responsive interfaces inside live Git workflows.',
    takeaways: [
      'Engineered end-to-end client web applications, REST CRUD APIs, and Postman-validated contracts.',
      "Awarded 'Intern of the Month' for delivery speed, code clarity, and proactive problem solving.",
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Git'],
    leftPageNum: '07',
    rightPageNum: '08',
  },
];

export const INITIAL_SITE_CONFIG = {
  personal: {
    fullName: 'Sumit Vijay Dhande',
    firstName: 'Sumit',
    lastName: 'DHANDE',
    roleTitle: 'Full-Stack Developer',
    secondaryTitle: 'Creative Engineer',
    email: 'smithdhande@gmail.com',
    phone: '+91 9823435583',
    location: 'Amravati, Maharashtra, India',
    locationShort: 'Amravati, IN',
    timezone: 'IST / UTC+5:30',
    githubUrl: 'https://github.com/Smith-Dhande',
    linkedinUrl: 'https://linkedin.com/in/sumit-dhande',
    websiteUrl: 'https://sumitdhande.dev',
    resumeUrl: '',
    availabilityStatus: 'Available for Select Contracts',
    responseWindow: 'Replies within 24h',
    shortBio:
      'Final year B.E. Information Technology engineer building production MERN web platforms, Electron desktop tools like BS Code IDE, and 100/100 Lighthouse client builds.',
  },
  hero: {
    locationLabel: 'Amravati, IN',
    issueLabel: 'Issue 2026',
    roleTitle: 'Full-Stack Developer',
    firstName: 'Sumit',
    lastName: 'DHANDE',
    eyebrow: 'Engineer & Builder',
    deckline:
      'Shipping production MERN web platforms, Electron desktop tools like BS Code IDE, and 100/100 Lighthouse client builds.',
    primaryCta: 'Selected Work',
    secondaryCta: 'Contact',
    availabilityStatus: 'Available for Select Contracts',
    mascotAtlasUrl: null,
    mascotAtlasPublicId: null,
  },
  marquee: [
    'FULL-STACK DEVELOPMENT',
    'CREATIVE ENGINEERING',
    'WEB APPLICATIONS',
    'SOFTWARE DEVELOPMENT',
    'DIGITAL EXPERIENCES',
    'REST APIS & BACKENDS',
    'DESKTOP TOOLS (ELECTRON)',
  ],
  about: {
    day: {
      pillLabel: 'By Day · Engineer',
      watermark: 'ENGINEER',
      eyebrow: '01 // Engineering Practice',
      statement:
        'Precision software built for real workflows clean APIs, sub-second pages, and dependable architecture.',
      summary:
        'I am Sumit Vijay Dhande from Amravati, Maharashtra — currently in my Final year of B.E. Information Technology at PRMCEAM Badnera (CGPA 7.75/10), building production MERN web platforms as an intern at ClickInnovate Pvt. Ltd.',
      specs: [
        { key: 'Current Role', value: 'MERN Stack Intern · ClickInnovate' },
        { key: 'Core Stack', value: 'React · Node.js · Express · MongoDB' },
        { key: 'Benchmark', value: '100/100 Lighthouse & Clean REST' },
      ],
    },
    heart: {
      pillLabel: 'By Heart · Builder',
      watermark: 'BUILDER',
      eyebrow: '02 // Craft & Curiosity',
      statement:
        'Practical software is never about overcomplication it is about crafting calm tools that respect user attention.',
      summary:
        'Beyond daily client work, I love crafting privacy-first desktop software like BS Code IDE with embedded local LLM intelligence via Ollama & Electron, grounded in Cisco cybersecurity principles and editorial interface craft.',
      specs: [
        { key: 'Desktop Craft', value: 'BS Code IDE · Electron & Monaco' },
        { key: 'Offline AI', value: 'Local LLM Workflows via Ollama' },
        { key: 'Security', value: 'Cisco Networking Academy Certified' },
      ],
    },
    quote: 'Crafting digital tools with care, clarity, and uncompromising standards.',
    credentialTag: "PRMCEAM '27 · Amravati, India",
  },
  contact: {
    headlinePrefix: 'Have a project in mind?',
    headlineHighlight: "Let's build it right.",
    intro:
      'I am always interested in discussing new full-stack development contracts, engineering roles, freelance software design, and creative tech collaborations.',
    email: 'smithdhande@gmail.com',
    phone: '+91 9823435583',
    location: 'Amravati, Maharashtra, India',
    githubUrl: 'https://github.com/Smith-Dhande',
    linkedinUrl: 'https://linkedin.com/in/sumit-dhande',
    responseWindow: 'Replies within 24h',
  },
};

export function createInitialCrmStore() {
  return {
    version: 3,
    siteConfig: clone(INITIAL_SITE_CONFIG),
    journeyChapters: [],
    projects: [],
    clientCollaborations: [],
    skills: [],
    mails: [],
    leads: [],
  };
}
