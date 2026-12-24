import type { ComponentType } from 'react';
import {
  SiCplusplus, SiDart, SiExpress, SiFigma, SiFirebase, SiFlutter, SiGit, SiGithub, SiJavascript, SiMongodb,
  SiNextdotjs, SiNodedotjs, SiPostgresql, SiReact, SiTailwindcss, SiTypescript,
} from 'react-icons/si';
import { FaJava } from 'react-icons/fa';
import { FiCode, FiDatabase, FiUsers } from 'react-icons/fi';

export const SKILL_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  JavaScript: SiJavascript, TypeScript: SiTypescript, Java: FaJava, 'C++': SiCplusplus, Dart: SiDart,
  'React.js': SiReact, 'Next.js': SiNextdotjs, 'Tailwind CSS': SiTailwindcss,
  'Node.js': SiNodedotjs, 'Express.js': SiExpress, MongoDB: SiMongodb, MySQL: FiDatabase, PostgreSQL: SiPostgresql,
  Flutter: SiFlutter, Firebase: SiFirebase,
  Git: SiGit, GitHub: SiGithub, 'VS Code': FiCode, Figma: SiFigma, HCI: FiUsers,
};
