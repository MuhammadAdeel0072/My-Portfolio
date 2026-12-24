/**
 * Single source of truth for portfolio content.
 *
 * Nothing here is invented: no metrics, testimonials, roles or dates beyond
 * what the owner or the project repositories state.
 * - A project with no live demo has `live: null`.
 * - Hunar and FoodLink facts come from their READMEs and docs, and their
 *   screens in /public/projects are captures of the deployed web builds
 *   (foodlink-requests is the screenshot published in the FoodLink repo).
 * - Status wording follows each repository's own description of itself.
 */

export interface Identity {
  name: string;
  role: string;
  tagline: string;
  availability: string;
  email: string;
  phone: string;
  whatsappUrl: string;
  linkedinUrl: string;
  linkedinLabel: string;
  githubUrl: string;
  githubUsername: string;
}

export interface AboutHighlight {
  title: string;
  description: string;
}

export interface ExperienceEntry {
  title: string;
  company: string;
  period: string;
  duration: string;
  description: string;
  technologies: string[];
  /** Path of the internship certificate image shown next to the entry. */
  certificateImage: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  score: string;
  year: string;
}

export interface Project {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
  github: string;
  /** Live demo URL, or null where the old site had '#' (no live demo). */
  live: string | null;
  category: string;
  features: string[];
  /** Status in the repository's own terms. */
  status: 'Completed' | 'In progress' | 'Pilot' | 'University project';
  /** Featured projects are shown first and highlighted. */
  featured: boolean;
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface LearningItem {
  name: string;
  note: string;
  status: 'learning';
}

export interface AchievementGroup {
  title: string;
  items: string[];
}

export interface Certificate {
  id: number;
  title: string;
  issuer: string;
  category: string;
  /** Exact file path under /public/certificates (typos preserved). */
  file: string;
  brand: string;
  description: string;
}

export const identity: Identity = {
  name: 'Muhammad Adeel',
  role: 'Full Stack Developer | MERN & Java | Flutter',
  tagline:
    'Building modern, scalable, and user-focused applications. Transforming complex problems into elegant, highly usable software products.',
  availability: 'Available for opportunities',
  email: 'madeelkhan072@gmail.com',
  phone: '+92 318 0552193',
  whatsappUrl: 'https://wa.me/923180552193',
  linkedinUrl: 'https://linkedin.com/in/muhammad-adeel',
  linkedinLabel: 'Muhammad Adeel',
  githubUrl: 'https://github.com/MuhammadAdeel0072',
  githubUsername: 'MuhammadAdeel0072',
};

export const aboutStatement =
  'I am a Software Engineer focused on building impactful digital products.';

export const aboutParagraphs: string[] = [
  'With a strong foundation in both web and desktop application development, I bridge the gap between design and engineering. My passion lies in architecting systems that are not only scalable and efficient under the hood, but also incredibly intuitive and engaging for the end user.',
  'Mobile is the newest layer: I now build cross-platform apps with Flutter and Firebase as part of a team. My goal is to build software products that solve genuine problems at a global scale.',
];

export const aboutHighlights: AboutHighlight[] = [
  {
    title: 'MERN Stack',
    description:
      'Building responsive, full-featured web applications with modern React patterns and scalable backends.',
  },
  {
    title: 'Java Desktop',
    description:
      'Developing robust desktop systems with clean OOP architecture and efficient file handling.',
  },
  {
    title: 'Flutter Mobile',
    description:
      'Building cross-platform apps with Flutter and Firebase, including two team projects: Hunar and FoodLink.',
  },
];

export interface Discipline {
  /** Matches the title of an entry in `aboutHighlights`, which supplies the text. */
  highlight: string;
  heading: string;
  skills: string[];
  projectId: number;
  /** What the avatar's screen is showing at this point. */
  onScreen: string;
}

/** The three chapters at the avatar's desk, in order. */
export const disciplines: Discipline[] = [
  {
    highlight: 'MERN Stack',
    heading: 'Web platforms',
    skills: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'MongoDB'],
    projectId: 1,
    onScreen: 'On the monitor: the job routes of InternLink',
  },
  {
    highlight: 'Java Desktop',
    heading: 'Desktop software',
    skills: ['Java', 'MySQL'],
    projectId: 8,
    onScreen: 'On the monitor: a Swing helper from Cartsy',
  },
  {
    highlight: 'Flutter Mobile',
    heading: 'Mobile apps',
    skills: ['Flutter', 'Dart', 'Firebase'],
    projectId: 16,
    onScreen: 'On the phone: Hunar, a team project',
  },
];

export const experience: ExperienceEntry[] = [
  {
    title: 'Full Stack Development Intern',
    company: 'Think & Code Pvt. Ltd.',
    period: '2026',
    duration: '2 Months',
    description:
      'Worked as Full Stack Development Intern using MERN stack. Developed responsive web applications with modern React patterns, implemented RESTful APIs, and collaborated with the team on scalable backend solutions.',
    technologies: [
      'React',
      'JavaScript',
      'Node.js',
      'Express.js',
      'MongoDB',
      'REST APIs',
      'Git',
      'GitHub',
      'Postman',
    ],
    certificateImage: '/Internship Certificate.png',
  },
];

export const education: EducationEntry[] = [
  {
    degree: 'FSc (Pre-Engineering)',
    institution: 'Kallar Kahar Science College',
    score: '82%',
    year: 'Completed',
  },
  {
    degree: 'Matriculation',
    institution: 'Kallar Kahar Science College',
    score: '88.36%',
    year: 'Completed',
  },
];

export const projects: Project[] = [
  {
    id: 16,
    title: 'Hunar',
    subtitle: 'Skilled-Worker Marketplace',
    description:
      'A local marketplace for Islamabad and Rawalpindi. Customers post a job, approved professionals bid, and one is booked. They chat, complete the work, and leave a review.',
    tech: ['Flutter', 'Dart', 'Riverpod', 'Firebase', 'Cloud Firestore', 'OpenStreetMap'],
    github: 'https://github.com/MuhammadAdeel0072/Hunar',
    live: 'https://muhammadadeel0072.github.io/Hunar/',
    category: 'Mobile · Marketplace',
    status: 'Pilot',
    featured: true,
    features: [
      'Job posting, bidding and booking',
      'Customer and professional chat',
      'Reviews after completed jobs',
      'Separate public and admin builds from one codebase',
    ],
  },
  {
    id: 17,
    title: 'FoodLink',
    subtitle: 'Food Donation and Rescue App',
    description:
      'A coordination app for surplus food. Donors list what they have, verified NGOs request and collect it, and administrators review organisations and moderate listings.',
    tech: ['Flutter', 'Dart', 'Firebase', 'Cloud Firestore', 'Firestore Security Rules'],
    github: 'https://github.com/Iqtedar-Hassan/FoodLink---Smart-Food-Donation-Rescue-App',
    live: 'https://iqtedar-hassan.github.io/FoodLink---Smart-Food-Donation-Rescue-App/',
    category: 'Mobile · Social Impact',
    status: 'University project',
    featured: true,
    features: [
      'Donation listings with quantity and safe-use deadline',
      'Pickup requests, approval and scheduling',
      'One-time pickup codes at handover',
      'NGO verification, moderation and audit history',
    ],
  },
  {
    id: 1,
    title: 'InternLink',
    subtitle: 'Internship Management Platform',
    description:
      'A comprehensive platform for managing internship applications, tracking progress, and connecting students with opportunities.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io'],
    github: 'https://github.com/MuhammadAdeel0072/InternLink',
    live: 'https://internlink.adeelkhan.online/login',
    category: 'MERN · Full Stack',
    status: 'Completed',
    featured: true,
    features: [
      'Application tracking and status management',
      'Real-time notifications with Socket.io',
      'Role-based access control',
      'Analytics dashboard for progress tracking',
    ],
  },
  {
    id: 2,
    title: 'DineXis',
    subtitle: 'Restaurant Ecosystem',
    description:
      'A premium, full-stack dining experience crafted for the digital age. Luxury restaurant management ecosystem built on the MERN stack.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Stripe'],
    github: 'https://github.com/MuhammadAdeel0072/DineXis-MERN',
    live: null,
    category: 'MERN · Full Stack',
    status: 'Completed',
    featured: true,
    features: [
      'Real-time order tracking',
      'Mood-based food recommendations',
      'Product variations and customizations',
      'Secure payment integration with Stripe',
    ],
  },
  {
    id: 3,
    title: 'BISTRO Landing Page',
    subtitle: 'Restaurant Website',
    description:
      'A modern, animated landing page for a fine dining restaurant built with React, Vite, and Tailwind CSS.',
    tech: ['React', 'Vite', 'Tailwind CSS'],
    github: 'https://github.com/MuhammadAdeel0072/BISTRO-Landing-Page',
    live: null,
    category: 'React · Tailwind',
    status: 'Completed',
    featured: false,
    features: [
      'Responsive design for all devices',
      'Interactive menu showcase',
      'Smooth animations and transitions',
      'Reservation form integration',
    ],
  },
  {
    id: 4,
    title: 'SmileCare',
    subtitle: 'Modern Dental Clinic Website',
    description:
      'A modern, responsive dental clinic website built with React.js and CSS Modules.',
    tech: ['React', 'CSS Modules'],
    github: 'https://github.com/MuhammadAdeel0072/SmileCare',
    live: 'https://smile-care-ashy.vercel.app',
    category: 'React · CSS',
    status: 'Completed',
    featured: false,
    features: [
      'Appointment booking system',
      'Service showcase with details',
      'Patient testimonials',
      'Contact and location integration',
    ],
  },
  {
    id: 5,
    title: 'ESCAPE',
    subtitle: 'Zombie Escape Simulator',
    description:
      'An immersive algorithm-based simulation game built for the Analysis of Algorithms project.',
    tech: ['Algorithms', 'Game Development'],
    github: 'https://github.com/MuhammadAdeel0072/ESCAPE-Zombie-Escape-Simulator',
    live: null,
    category: 'Algorithms',
    status: 'Completed',
    featured: false,
    features: [
      'Pathfinding algorithms',
      'Game simulation logic',
      'Interactive UI',
      'Algorithm analysis',
    ],
  },
  {
    id: 6,
    title: 'Smart Delivery Route Optimization',
    subtitle: 'Delivery Management System',
    description:
      'A professional-grade Java Swing desktop application for solving complex multi-objective delivery routing problems.',
    tech: ['Java', 'Swing', 'Algorithms'],
    github:
      'https://github.com/MuhammadAdeel0072/Smart-Delivery-Route-Optimization-System',
    live: null,
    category: 'Java · Algorithms',
    status: 'Completed',
    featured: false,
    features: [
      'Package tracking system',
      'Route optimization',
      'Delivery status management',
      'Reporting and analytics',
    ],
  },
  {
    id: 7,
    title: 'Bank Management System',
    subtitle: 'Core Banking Engine',
    description:
      'A professional C++ console application simulating a complete banking system with secure authentication.',
    tech: ['C++', 'Data Structures'],
    github: 'https://github.com/MuhammadAdeel0072/Bank-Management-System-DSA',
    live: null,
    category: 'C++ · DSA',
    status: 'Completed',
    featured: false,
    features: [
      'Account management',
      'Transaction processing',
      'Secure data handling',
      'Advanced data structures implementation',
    ],
  },
  {
    id: 8,
    title: 'Cartsy',
    subtitle: 'Store Management System',
    description:
      'A sleek, professional Java Swing desktop application for managing a single large store with products, sales, and analytics.',
    tech: ['Java', 'Swing', 'MySQL'],
    github: 'https://github.com/MuhammadAdeel0072/CARTSY',
    live: null,
    category: 'Java · Swing',
    status: 'Completed',
    featured: false,
    features: [
      'Inventory management',
      'User authentication',
      'Shopping cart functionality',
      'Secure checkout process',
    ],
  },
  {
    id: 9,
    title: 'Khareedo',
    subtitle: 'E-Commerce Platform for Pakistan',
    description:
      'E-commerce platform for Pakistan with a customer storefront and admin dashboard — product catalog, cart and checkout, coupons, orders, inventory, and admin controls. Cash on Delivery first; online payments stay disabled until a provider is fully verified.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Prisma', 'Supabase', 'Safepay'],
    github: 'https://github.com/MuhammadAdeel0072/Khareedo',
    live: null,
    category: 'E-Commerce · Full Stack',
    status: 'In progress',
    featured: true,
    features: [
      'Product catalog, cart and checkout',
      'Coupons, orders and inventory',
      'Admin dashboard and controls',
      'Cash on Delivery first',
    ],
  },
  {
    id: 10,
    title: 'DiceUp',
    subtitle: 'Multiplayer Ludo Gaming Platform',
    description:
      'Cross-platform multiplayer Ludo gaming platform with offline gameplay, AI opponents, local multiplayer, real-time online matches, friends, leaderboards, and player profiles.',
    tech: ['Flutter', 'Dart', 'NestJS', 'PostgreSQL', 'Redis'],
    github: 'https://github.com/MuhammadAdeel0072/DiceUp',
    live: null,
    category: 'Mobile · Game',
    status: 'In progress',
    featured: true,
    features: [
      'Offline gameplay and AI opponents',
      'Local multiplayer',
      'Real-time online matches',
      'Friends, leaderboards and player profiles',
    ],
  },
  {
    id: 11,
    title: 'FileFlow',
    subtitle: 'Document Conversion Platform',
    description:
      'All-in-one document conversion platform for PDF, Word, Excel, PowerPoint, and images — 17 converters, upload-to-download queue with Redis and Celery workers, auth, quotas, and Free/Pro plans.',
    tech: ['Next.js', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Celery', 'Docker'],
    github: 'https://github.com/MuhammadAdeel0072/FileFlow',
    live: null,
    category: 'SaaS · Full Stack',
    status: 'In progress',
    featured: true,
    features: [
      '17 document converters',
      'Upload-to-download queue with Redis and Celery',
      'Authentication and quotas',
      'Free and Pro plans',
    ],
  },
  {
    id: 12,
    title: 'VoiceFlow',
    subtitle: 'Text-to-Speech & Speech-to-Text Web App',
    description:
      'Two-way voice web app that runs entirely in the browser: text-to-speech with voice, rate, pitch, and volume controls, and speech-to-text with live transcription. No accounts, no backend, no paid APIs.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Web Speech API'],
    github: 'https://github.com/MuhammadAdeel0072/VoiceFlow',
    live: null,
    category: 'Web App · AI Tools',
    status: 'Completed',
    featured: false,
    features: [
      'Text-to-speech with voice, rate, pitch and volume controls',
      'Speech-to-text with live transcription',
      'Runs entirely in the browser',
      'Settings and history stored locally',
    ],
  },
  {
    id: 13,
    title: 'StayEase',
    subtitle: 'Hotel Booking Platform',
    description:
      'Full-stack hotel booking and guest experience platform with secure authentication, real-time room availability, booking management, reviews, inquiries, offers, and a complete admin dashboard.',
    tech: ['Next.js', 'React', 'TypeScript', 'Prisma', 'PostgreSQL'],
    github: 'https://github.com/MuhammadAdeel0072/StayEase',
    live: null,
    category: 'Full-Stack Web App',
    status: 'In progress',
    featured: false,
    features: [
      'Secure authentication',
      'Real-time room availability',
      'Booking management',
      'Reviews, inquiries, offers and admin dashboard',
    ],
  },
  {
    id: 14,
    title: 'ForgeFit',
    subtitle: 'Gym Website',
    description:
      'Modern, responsive gym website with fitness programs, trainers, memberships, schedules, testimonials, and contact sections, including a light/dark theme system.',
    tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    github: 'https://github.com/MuhammadAdeel0072/Gym-Site',
    live: null,
    category: 'Frontend · Website',
    status: 'Completed',
    featured: false,
    features: [
      'Fitness programs and trainers',
      'Memberships and schedules',
      'Testimonials and contact sections',
      'Light/dark theme system',
    ],
  },
  {
    id: 15,
    title: 'TileDesk',
    subtitle: 'Tile Factory Operations System',
    description:
      'Java Swing desktop application for managing tile factory operations — products, employees, customers, sales, and reports. Database integration is still in progress.',
    tech: ['Java', 'Java Swing'],
    github: 'https://github.com/MuhammadAdeel0072/TileDesk-Factory-Operations-System',
    live: null,
    category: 'Desktop Application',
    status: 'In progress',
    featured: false,
    features: [
      'Product management',
      'Employee and customer management',
      'Sales and reports',
      'Database integration in progress',
    ],
  },
];

export const skillCategories: SkillCategory[] = [
  {
    title: 'Languages',
    skills: ['JavaScript', 'TypeScript', 'Java', 'C++', 'Dart'],
  },
  {
    title: 'Web interfaces',
    skills: ['React.js', 'Next.js', 'Tailwind CSS'],
  },
  {
    title: 'Servers and data',
    skills: ['Node.js', 'Express.js', 'MongoDB', 'MySQL', 'PostgreSQL'],
  },
  {
    title: 'Mobile',
    skills: ['Flutter', 'Firebase'],
  },
  {
    title: 'Tools and design',
    skills: ['Git', 'GitHub', 'VS Code', 'Figma', 'HCI'],
  },
];

/** Flat list of every listed skill, in category order. */
export const allSkills: string[] = skillCategories.flatMap(
  (category) => category.skills,
);

/** Being learned now — never presented as professional experience. */
export const learning: LearningItem[] = [
  { name: 'DevOps', note: 'Currently learning', status: 'learning' },
];

/** Skill labels that projects or the internship spell differently. */
const skillAliases: Record<string, string[]> = {
  'React.js': ['React'],
  'Express.js': ['Express'],
  Java: ['Java Swing'],
};

const spellings = (skill: string): string[] => [skill, ...(skillAliases[skill] ?? [])];

/** Projects on this page that list the given skill in their tech. */
export function projectsUsing(skill: string): Project[] {
  const names = spellings(skill);
  return projects.filter((project) => project.tech.some((tech) => names.includes(tech)));
}

/** Whether the internship lists the given skill. */
export function usedInInternship(skill: string): boolean {
  const names = spellings(skill);
  return experience.some((entry) => entry.technologies.some((tech) => names.includes(tech)));
}

export interface ShowcaseStep {
  name: string;
  detail: string;
}

export interface Showcase {
  projectId: number;
  headline: string;
  statusNote: string;
  /** Front screen first. */
  screens: { src: string; alt: string }[];
  flowLabel: string;
  steps: ShowcaseStep[];
  decisions: { title: string; detail: string }[];
}

export const showcases: Showcase[] = [
  {
    projectId: 16,
    headline: 'Find a skilled worker nearby, and agree the price first',
    statusNote: 'Pilot build on Firebase’s free plan. Not production-ready yet.',
    screens: [
      {
        src: '/projects/hunar-welcome.webp',
        alt: 'Hunar welcome screen with buttons to register as a customer or as a worker',
      },
      {
        src: '/projects/hunar-services.webp',
        alt: 'Hunar service picker showing electrician, plumber, AC repair, mechanic, painter, carpenter, cleaning, tailor, cook and gardener',
      },
    ],
    flowLabel: 'How a job moves through Hunar',
    steps: [
      { name: 'Post', detail: 'A customer describes the job they need done.' },
      { name: 'Bid', detail: 'Approved professionals send their offers.' },
      { name: 'Book', detail: 'The customer picks one. The commission is reserved from that professional’s wallet.' },
      { name: 'Chat', detail: 'Both sides sort out the details inside the app.' },
      { name: 'Complete', detail: 'The job is marked done and the reserved commission is deducted.' },
      { name: 'Pay', detail: 'The customer pays the professional directly. Hunar records it and never holds the money.' },
      { name: 'Review', detail: 'The customer leaves a review of the work.' },
    ],
    decisions: [
      {
        title: 'One codebase, two builds',
        detail: 'The public app ships without admin code. The admin flag is off by default, so forgetting it can never release an admin build.',
      },
      {
        title: 'Designed around a free plan',
        detail: 'File storage needs a paid Firebase plan, so photos and chat media are size-capped and kept in Firestore.',
      },
      {
        title: 'Maps without an API key',
        detail: 'Location screens use OpenStreetMap and CARTO tiles.',
      },
    ],
  },
  {
    projectId: 17,
    headline: 'Get surplus food to an NGO before its deadline',
    statusNote: 'University semester project, built with Iqtedar Hassan.',
    screens: [
      {
        src: '/projects/foodlink-requests.webp',
        alt: 'FoodLink donor view of pickup requests from two NGOs, one pending with approve and reject buttons',
      },
      {
        src: '/projects/foodlink-welcome.webp',
        alt: 'FoodLink welcome screen explaining how surplus food is listed, requested and collected',
      },
    ],
    flowLabel: 'How a donation moves through FoodLink',
    steps: [
      { name: 'List', detail: 'A donor publishes the food, its quantity, a pickup window and a safe-use deadline.' },
      { name: 'Request', detail: 'A verified NGO asks for a quantity and proposes a pickup time.' },
      { name: 'Approve', detail: 'The donor approves or rejects. Only approval reserves the quantity.' },
      { name: 'Schedule', detail: 'Both sides confirm the time. Either can reschedule.' },
      { name: 'Collect', detail: 'The NGO confirms collection with a one-time code, or the donor confirms it in the app.' },
      { name: 'Distribute', detail: 'The NGO records how much was handed out and how many people it reached.' },
    ],
    decisions: [
      {
        title: 'The database enforces the rules',
        detail: 'Firestore security rules check role, ownership, NGO verification, quantities and each status change.',
      },
      {
        title: 'Private details stay private',
        detail: 'Exact addresses and pickup codes live in separate restricted documents, not in the public listing.',
      },
      {
        title: 'Every role sees its own app',
        detail: 'Donors, NGOs, administrators and signed-out guests each get their own screens and access.',
      },
    ],
  },
];

export const achievements: AchievementGroup[] = [
  {
    title: 'Cisco Certificates',
    items: ['C++ Essentials', 'C++ Advanced', 'Entrepreneurship'],
  },
  {
    title: 'Competitions',
    items: ['Participated in Speed Programming Competition at NUST EME College'],
  },
  {
    title: 'Open Source',
    items: ['Active GitHub collaboration and version control experience'],
  },
];

export const certificates: Certificate[] = [
  {
    id: 1,
    title: 'Introduction to IoT',
    issuer: 'Cisco Networking Academy',
    category: 'Programming',
    file: '/certificates/IOT Certifcate.pdf',
    brand: 'Cisco',
    description: 'Foundation in Internet of Things concepts and technologies.',
  },
  {
    id: 2,
    title: 'C++ Essential 2 (OOP)',
    issuer: 'Cisco Networking Academy',
    category: 'Programming',
    file: '/certificates/C++ Essential 2.pdf',
    brand: 'Cisco',
    description: 'Advanced Object-Oriented Programming principles in C++.',
  },
  {
    id: 3,
    title: 'C++ Advanced (Data Structures)',
    issuer: 'Cisco Networking Academy',
    category: 'Programming',
    file: '/certificates/C++ Advance.pdf',
    brand: 'Cisco',
    description: 'Implementation of complex data structures and algorithms.',
  },
  {
    id: 4,
    title: 'IT Essentials',
    issuer: 'Cisco Networking Academy',
    category: 'Programming',
    file: '/certificates/IT Essential.pdf',
    brand: 'Cisco',
    description: 'Fundamental computer hardware and software skills.',
  },
  {
    id: 5,
    title: 'SQL and Relational Databases',
    issuer: 'CognitiveClass.ai',
    category: 'Databases',
    file: '/certificates/DB.Certificate.pdf',
    brand: 'IBM / CognitiveClass',
    description: 'Database management, SQL queries, and relational data modeling.',
  },
  {
    id: 6,
    title: 'Engaging Stakeholders',
    issuer: 'Business Professional',
    category: 'Business',
    file: '/certificates/Engagging StakeHolders.pdf',
    brand: 'Business',
    description: 'Professional communication and stakeholder management.',
  },
  {
    id: 7,
    title: 'Discovering Entrepreneurship',
    issuer: 'Business Professional',
    category: 'Business',
    file: '/certificates/Enterpreneurships.pdf',
    brand: 'Business',
    description: 'Fundamentals of business innovation and startup growth.',
  },
];
