export interface SkillCategory {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly skills: readonly string[];
  readonly context: 'professional' | 'portfolio-demo' | 'review';
}

export interface PortfolioContent {
  readonly name: string;
  readonly title: string;
  readonly location: string;
  readonly experienceYears: number;
  readonly currentRole: string;
  readonly currentCompany: string;
  readonly statement: string;
  readonly summary: readonly string[];
  readonly capabilities: {
    readonly backend: string;
    readonly realtime: string;
    readonly frontend: string;
    readonly delivery: string;
    readonly currentRole: string;
  };
  readonly resumeUrl: string | null;
  readonly resumeVersion: string | null;
  readonly skills: readonly SkillCategory[];
}

// Professional facts are limited to the user-supplied items in docs/CONTENT_SOURCE.md.
// Null values deliberately prevent publishing unapproved files or destinations.
export const portfolioContent: PortfolioContent = {
  name: 'Himanshu Gondaliya',
  title: 'Python Backend & Product Engineer',
  location: 'Rajkot, Gujarat, India',
  experienceYears: 4,
  currentRole: 'Python Developer',
  currentCompany: 'Keypress IT Service',
  statement:
    'Building scalable backend systems, accounting platforms and real-time communication experiences.',
  summary: [
    'I work across Python backend services and product interfaces, connecting API design, real-time communication and practical delivery.',
    'My professional focus includes accounting systems, FastAPI, Angular and Flutter. I also work with production deployment, CI/CD and monitoring.',
  ],
  capabilities: {
    backend:
      'Python, FastAPI and REST APIs are at the center of my engineering work, including accounting systems and production services.',
    realtime:
      'WebSocket and real-time communication experience for products where timely feedback matters.',
    frontend: 'Angular and Flutter across web and mobile product surfaces.',
    delivery: 'Production deployment, CI/CD and monitoring as part of the engineering workflow.',
    currentRole: 'Python Developer at Keypress IT Service, based in Rajkot, Gujarat.',
  },
  resumeUrl: null,
  resumeVersion: null,
  skills: [
    {
      id: 'backend',
      title: 'Backend Engineering',
      description: 'Python services and API design are central to my professional work.',
      skills: ['Python', 'FastAPI', 'REST APIs'],
      context: 'professional',
    },
    {
      id: 'frontend',
      title: 'Frontend Engineering',
      description: 'Building web product interfaces with Angular.',
      skills: ['Angular'],
      context: 'professional',
    },
    {
      id: 'mobile',
      title: 'Mobile Development',
      description: 'Building mobile product interfaces with Flutter.',
      skills: ['Flutter'],
      context: 'professional',
    },
    {
      id: 'database',
      title: 'Database Engineering',
      description:
        'This portfolio uses PostgreSQL as a foundation. Professional database scope needs owner review.',
      skills: ['PostgreSQL · portfolio foundation'],
      context: 'review',
    },
    {
      id: 'realtime',
      title: 'Real-time Systems',
      description: 'WebSocket and real-time communication are part of my professional expertise.',
      skills: ['WebSocket', 'Real-time communication'],
      context: 'professional',
    },
    {
      id: 'accounting',
      title: 'Accounting and ERP Systems',
      description:
        'Accounting systems are part of my professional focus. Specific ERP responsibilities need owner review.',
      skills: ['Accounting systems'],
      context: 'review',
    },
    {
      id: 'devops',
      title: 'DevOps and Deployment',
      description: 'Production deployment, CI/CD and monitoring are part of my engineering work.',
      skills: ['Production deployment', 'CI/CD', 'Monitoring'],
      context: 'professional',
    },
    {
      id: 'ai',
      title: 'AI Engineering Demonstrations',
      description:
        'Provider-independent AI demonstrations are planned for this portfolio; no professional AI project claim is made.',
      skills: ['Portfolio demo · planned'],
      context: 'portfolio-demo',
    },
  ],
};
