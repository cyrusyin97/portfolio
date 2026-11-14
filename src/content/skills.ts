import type { L } from '../i18n';

export interface SkillGroup {
  id: string;
  title: L;
  skills: string[];
}

/** Exactly the "Technology & Tools" section of the CV. Nothing is added from the side projects. */
export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: 'languages',
    title: { en: 'Programming languages', zh: '程式語言', zhHans: '编程语言' },
    skills: ['TypeScript', 'JavaScript', 'Node.js'],
  },
  {
    id: 'frontend',
    title: { en: 'Frontend ecosystem', zh: '前端生態', zhHans: '前端生态' },
    skills: ['React', 'React Native', 'Redux', 'Webpack', 'Next.js'],
  },
  {
    id: 'tooling',
    title: { en: 'System integration & tooling', zh: '系統整合與工具', zhHans: '系统集成与工具' },
    skills: ['GitLab CI/CD', 'Jest', 'Git', 'NPM', 'Yarn'],
  },
];

export const SKILLS_UI = {
  note: { en: 'What I work with', zh: '我使用的技術', zhHans: '我使用的技术' },
  intro: {
    en: 'The languages, frameworks and tools I work with.',
    zh: '我在工作中使用的語言、框架與工具。',
    zhHans: '我在工作中使用的语言、框架与工具。',
  },
} as const;
