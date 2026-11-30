/**
 * Single source of truth for portfolio content.
 *
 * Every value here is copied verbatim from the existing components
 * (Hero, About, Experience, Education, Projects, Skills, Achievements,
 * Certificates, Contact). Nothing is invented: no degree, no metrics,
 * no testimonials, no experience beyond the one internship, and no
 * project beyond the eight listed in `Projects.jsx`.
 *
 * Rules enforced by this file:
 * - A project with no live demo has `live: null` (the old site used '#').
 * - Flutter / Dart are "learning" only; DevOps is "currently learning" only.
 * - Project images in the old site are generic Unsplash stock photos, not
 *   screenshots, so no image is described as a screenshot anywhere.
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
  number: string;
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

export interface StackLayer {
  id: string;
  label: string;
  role: string;
  blurb: string;
}

export interface DevOpsTrack {
  id: string;
  label: string;
  role: string;
  steps: string[];
}

export const identity: Identity = {
  name: 'Muhammad Adeel',
  role: 'Full Stack MERN & Java Developer',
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
  'Currently expanding my horizons into Android App Development to deliver seamless cross-platform experiences. My ultimate goal is to build software products that solve genuine problems at a global scale.',
];

export const aboutHighlights: AboutHighlight[] = [
  {
    number: '01',
    title: 'MERN Stack',
    description:
      'Building responsive, full-featured web applications with modern React patterns and scalable backends.',
  },
  {
    number: '02',
    title: 'Java Desktop',
    description:
      'Developing robust desktop systems with clean OOP architecture and efficient file handling.',
  },
  {
    number: '03',
    title: 'Continuous Learning',
    description:
      'Currently expanding into Android App Development to deliver seamless cross-platform experiences.',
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
    id: 1,
    title: 'InternLink',
    subtitle: 'Internship Management Platform',
    description:
      'A comprehensive platform for managing internship applications, tracking progress, and connecting students with opportunities.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io'],
    github: 'https://github.com/MuhammadAdeel0072/InternLink',
    live: 'https://internlink.adeelkhan.online/login',
    category: 'MERN · Full Stack',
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
    features: [
      'Inventory management',
      'User authentication',
      'Shopping cart functionality',
      'Secure checkout process',
    ],
  },
];

export const skillCategories: SkillCategory[] = [
  {
    title: 'Programming Languages',
    skills: ['C++', 'Java', 'JavaScript'],
  },
  {
    title: 'Web Development',
    skills: ['React.js', 'Next.js', 'Express.js', 'MongoDB', 'MySQL', 'Tailwind CSS'],
  },
  {
    title: 'Tools & Design',
    skills: ['VS Code', 'Git', 'GitHub', 'Figma', 'HCI'],
  },
];

/** Flat list of the 14 core skills, in category order. */
export const allSkills: string[] = skillCategories.flatMap(
  (category) => category.skills,
);

/**
 * Skills being learned — never presented as professional expertise.
 * Flutter / Dart: expanding into cross-platform app development.
 * DevOps: currently learning.
 */
export const learning: LearningItem[] = [
  {
    name: 'Flutter',
    note: 'Expanding into — cross-platform app development',
    status: 'learning',
  },
  {
    name: 'Dart',
    note: 'Expanding into — the language behind Flutter cross-platform apps',
    status: 'learning',
  },
  {
    name: 'DevOps',
    note: 'Currently learning — this site ships through a build → test → deploy pipeline',
    status: 'learning',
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

/**
 * Layers of the MERN stack for the 3D scene. Blurbs are generic, factual
 * descriptions of what each layer does in a MERN application — not claims
 * about Adeel's work.
 */
export const stackLayers: StackLayer[] = [
  {
    id: 'mongodb',
    label: 'MongoDB',
    role: 'Data layer',
    blurb:
      'A document database that stores the application’s data as flexible, JSON-like records.',
  },
  {
    id: 'express',
    label: 'Express',
    role: 'API layer',
    blurb:
      'A minimal web framework that receives HTTP requests and defines the application’s API routes.',
  },
  {
    id: 'react',
    label: 'React',
    role: 'Interface layer',
    blurb:
      'A JavaScript library for building the interactive user interface from reusable components.',
  },
  {
    id: 'node',
    label: 'Node.js',
    role: 'Runtime layer',
    blurb:
      'A JavaScript runtime that executes the application’s server-side code outside the browser.',
  },
];

/** Flutter companion layer for the 3D scene — learning, not expertise. */
export const flutterLayer: StackLayer = {
  id: 'flutter',
  label: 'Flutter',
  role: 'Mobile layer — learning',
  blurb:
    'A UI toolkit for building cross-platform apps for mobile from a single codebase.',
};

/** DevOps pipeline track — currently learning. */
export const devopsTrack: DevOpsTrack = {
  id: 'devops',
  label: 'DevOps',
  role: 'Currently learning',
  steps: ['Build', 'Test', 'Deploy'],
};
