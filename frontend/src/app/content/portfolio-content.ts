export interface SkillCategory {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly skills: readonly string[];
  readonly context: 'professional' | 'portfolio-demo' | 'review';
  readonly relatedProjectSlugs?: readonly string[];
}

export interface CapabilitySection {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly context: 'professional' | 'portfolio-demo';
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
  readonly resumeUrl: string | null;
  readonly resumeVersion: string | null;
  readonly skills: readonly SkillCategory[];
  readonly capabilitySections: readonly CapabilitySection[];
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
    'Building backend systems that connect complex business workflows, financial transactions and real-time user experiences.',
  summary: [
    'I work across Python backend services and product interfaces, connecting API design, real-time communication and practical delivery.',
    'My professional focus includes accounting systems, FastAPI, Angular and Flutter. I also work with production deployment, CI/CD and monitoring.',
  ],
  capabilitySections: [
    {
      id: 'backend',
      title: 'Backend Systems',
      description:
        'Python and FastAPI services for business workflows, validation and REST integration.',
      context: 'professional',
    },
    {
      id: 'erp',
      title: 'Accounting & ERP Engineering',
      description:
        'Accounting, payments, reporting and operational workflows are areas of professional focus; project responsibilities remain under owner review.',
      context: 'professional',
    },
    {
      id: 'realtime',
      title: 'Real-time Communication',
      description:
        'WebSocket communication, message state and connection lifecycle across product interfaces.',
      context: 'professional',
    },
    {
      id: 'financial',
      title: 'Financial API Integrations',
      description:
        'Payment and financial API integration are part of the proposed professional positioning; specific personal contributions await confirmation.',
      context: 'professional',
    },
    {
      id: 'product',
      title: 'Web & Mobile Product Engineering',
      description:
        'Angular and Flutter interfaces connected to backend services and user workflows.',
      context: 'professional',
    },
    {
      id: 'reliability',
      title: 'Deployment & Reliability',
      description:
        'Production deployment, CI/CD and monitoring are part of the owner-supplied expertise profile.',
      context: 'professional',
    },
    {
      id: 'ai-lab',
      title: 'AI Engineering Lab',
      description:
        'Separate portfolio demonstrations explore retrieval, grounded answers and bounded tool use with synthetic or approved public data.',
      context: 'portfolio-demo',
    },
  ],
  resumeUrl: null,
  resumeVersion: null,
  skills: [
    {
      id: 'backend',
      title: 'Backend Engineering',
      description: 'Python services and API design are central to my professional work.',
      skills: ['Python', 'FastAPI', 'REST APIs'],
      context: 'professional',
      relatedProjectSlugs: ['fuel-station-erp', 'nordic-bank-api'],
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
      relatedProjectSlugs: ['cloakroom-flutter-mobile', 'fuel-station-mobile-app'],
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
