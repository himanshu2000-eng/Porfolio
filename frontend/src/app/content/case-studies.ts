import { environment } from '../../environments/environment';
import { internalCaseStudies } from './internal-case-studies';

export type CaseStudyCategory =
  | 'Backend Engineering'
  | 'ERP & Accounting'
  | 'Financial Engineering'
  | 'Web Applications'
  | 'Mobile Applications';
export type ProjectEcosystem = 'Fuel Station' | 'Cloakroom' | 'Financial Engineering';

export type ReviewSectionId =
  | 'business-problem'
  | 'my-contribution'
  | 'technical-challenges'
  | 'engineering-decisions'
  | 'architecture-overview'
  | 'security-considerations'
  | 'testing-approach'
  | 'lessons-learned';

export interface ReviewSection {
  readonly id: ReviewSectionId | string;
  readonly title: string;
  readonly pending: string;
  readonly evidence?: 'repository-observed' | 'owner-review';
}

export interface CaseStudy {
  readonly slug: string;
  readonly index: string;
  readonly title: string;
  readonly publicDisplayTitle: string;
  readonly publicationStatus: 'owner-review' | 'internal-review';
  readonly evidenceClassification: 'owner-supplied scope' | 'repository-observed draft';
  readonly category: CaseStudyCategory;
  readonly categories: readonly CaseStudyCategory[];
  readonly ecosystem: ProjectEcosystem;
  readonly capabilities: readonly string[];
  readonly relatedProjects: readonly string[];
  readonly introduction: string;
  readonly suppliedTopics: readonly string[];
  readonly reviewSections: readonly ReviewSection[];
  readonly stack: readonly string[];
  readonly relatedDemo: string;
}

// The project names and topic lists below come from the owner's Phase 4 request.
// Topics are an editorial scope, not proof of implementation, personal contribution,
// technology selection, production behavior, ownership or publication rights.
export const existingCaseStudies: readonly CaseStudy[] = [
  {
    slug: 'fuel-station-erp',
    index: '01',
    title: 'Fuel Station ERP',
    publicDisplayTitle: 'Fuel Station ERP',
    publicationStatus: 'owner-review',
    evidenceClassification: 'owner-supplied scope',
    category: 'ERP & Accounting',
    categories: ['ERP & Accounting', 'Backend Engineering', 'Web Applications'],
    ecosystem: 'Fuel Station',
    capabilities: ['Accounting workflows', 'Inventory', 'Fuel operations'],
    relatedProjects: ['fuel-station-mobile-app'],
    introduction:
      'An owner-named professional project with a supplied scope spanning fuel operations, accounting workflows and reporting. Implementation and contribution details await owner-approved source material.',
    suppliedTopics: [
      'FastAPI backend architecture',
      'Invoice and vendor bill workflows',
      'Payment registration',
      'Partial payments and reconciliation',
      'Accounting journal entries',
      'Customer credit management',
      'Subscription management',
      'Shift-based fuel operations',
      'Financial reporting',
      'Inventory accounting',
    ],
    reviewSections: [
      {
        id: 'business-problem',
        title: 'Business problem',
        pending:
          'The operating context, users, constraints and business problem have not been described in approved source material.',
      },
      {
        id: 'my-contribution',
        title: 'My contribution',
        pending:
          'Confirm which backend, accounting, reporting and operations workflows Himanshu personally designed, built, reviewed or maintained.',
      },
      {
        id: 'technical-challenges',
        title: 'Technical challenges',
        pending:
          'Confirm the actual challenges encountered in payment reconciliation, journal integrity, shift operations or inventory accounting.',
      },
      {
        id: 'engineering-decisions',
        title: 'Engineering decisions',
        pending:
          'Provide approved decisions and tradeoffs, including data boundaries, transaction handling and workflow design, before describing an implementation.',
      },
      {
        id: 'architecture-overview',
        title: 'Architecture overview',
        pending:
          'FastAPI backend architecture is a supplied topic. Service boundaries, data flow, storage and deployment details need a sanitized, approved summary.',
      },
      {
        id: 'security-considerations',
        title: 'Security considerations',
        pending:
          'Authorization, financial-data handling, auditability and access controls need an approved project-specific account.',
      },
      {
        id: 'testing-approach',
        title: 'Testing approach',
        pending:
          'Confirm the tests and release checks actually used for payment, accounting and fuel-operation workflows.',
      },
      {
        id: 'lessons-learned',
        title: 'Lessons learned',
        pending:
          'Add a firsthand reflection after Himanshu reviews the technical decisions and their outcomes.',
      },
    ],
    stack: ['FastAPI · supplied topic'],
    relatedDemo: 'Accounting engine · portfolio demo with synthetic data',
  },
  {
    slug: 'cloakroom-communication-platform',
    index: '02',
    title: 'Cloakroom Communication Platform',
    publicDisplayTitle: 'Cloakroom Communication Platform',
    publicationStatus: 'owner-review',
    evidenceClassification: 'owner-supplied scope',
    category: 'Web Applications',
    categories: ['Web Applications', 'Backend Engineering'],
    ecosystem: 'Cloakroom',
    capabilities: ['Messaging', 'Workspace permissions', 'Real-time communication'],
    relatedProjects: ['cloakroom-flutter-mobile'],
    introduction:
      'An owner-named professional project with a supplied scope covering workspace communication and real-time collaboration. Implementation and contribution details await owner-approved source material.',
    suppliedTopics: [
      'Workspace-based architecture',
      'Direct and group messaging',
      'Channel permissions',
      'WebSocket communication',
      'Message delivery and read receipts',
      'Active and away presence',
      'WebRTC calling',
      'Screen sharing and recording',
      'Real-time synchronization',
    ],
    reviewSections: [
      {
        id: 'business-problem',
        title: 'Business problem',
        pending:
          'The target users, communication needs, product constraints and business problem need an approved summary.',
      },
      {
        id: 'my-contribution',
        title: 'My contribution',
        pending:
          'Confirm Himanshu’s specific work across messaging, permissions, presence, calls and synchronization.',
      },
      {
        id: 'technical-challenges',
        title: 'Technical challenges',
        pending:
          'Confirm real challenges encountered in message state, connection lifecycle, permission enforcement or media sessions.',
      },
      {
        id: 'engineering-decisions',
        title: 'Engineering decisions',
        pending:
          'Provide approved decisions and tradeoffs for workspace boundaries, event delivery, read state and calling flows.',
      },
      {
        id: 'architecture-overview',
        title: 'Architecture overview',
        pending:
          'Workspace, WebSocket and WebRTC concepts are supplied topics. Actual components, data flow and deployment topology require a sanitized review.',
      },
      {
        id: 'security-considerations',
        title: 'Security considerations',
        pending:
          'Document approved project-specific authorization, channel membership, media access and recording controls.',
      },
      {
        id: 'testing-approach',
        title: 'Testing approach',
        pending:
          'Confirm the tests used for messaging, permissions, presence, reconnect behavior and calls.',
      },
      {
        id: 'lessons-learned',
        title: 'Lessons learned',
        pending:
          'Add a firsthand reflection after the owner reviews real engineering outcomes and tradeoffs.',
      },
    ],
    stack: ['WebSocket · supplied topic', 'WebRTC · supplied topic'],
    relatedDemo: 'Real-time channel · portfolio demo with synthetic data',
  },
  {
    slug: 'cloakroom-flutter-mobile',
    index: '03',
    title: 'Cloakroom Flutter Mobile',
    publicDisplayTitle: 'Cloakroom Flutter Mobile',
    publicationStatus: 'owner-review',
    evidenceClassification: 'owner-supplied scope',
    category: 'Mobile Applications',
    categories: ['Mobile Applications'],
    ecosystem: 'Cloakroom',
    capabilities: ['Flutter client', 'API integration', 'Communication workflows'],
    relatedProjects: ['cloakroom-communication-platform'],
    introduction:
      'An owner-named professional project with a supplied scope for a cross-platform communication client. Implementation and contribution details await owner-approved source material.',
    suppliedTopics: [
      'Flutter architecture',
      'REST API integration',
      'WebSocket lifecycle',
      'Cross-platform interface',
      'WebRTC integration',
      'Push notifications',
      'Mobile resource management',
      'Automated testing and release hardening',
    ],
    reviewSections: [
      {
        id: 'business-problem',
        title: 'Business problem',
        pending:
          'The mobile user needs, supported platforms, constraints and business problem need an approved summary.',
      },
      {
        id: 'my-contribution',
        title: 'My contribution',
        pending:
          'Confirm Himanshu’s specific work on Flutter architecture, API integration, real-time lifecycle, calling and release quality.',
      },
      {
        id: 'technical-challenges',
        title: 'Technical challenges',
        pending:
          'Confirm actual challenges involving reconnect behavior, notifications, media integration or mobile resource limits.',
      },
      {
        id: 'engineering-decisions',
        title: 'Engineering decisions',
        pending:
          'Provide approved tradeoffs for state management, API boundaries, connection lifecycle and platform behavior.',
      },
      {
        id: 'architecture-overview',
        title: 'Architecture overview',
        pending:
          'Flutter, REST, WebSocket and WebRTC are supplied topics. Actual module structure, data flow and platform integration need a sanitized review.',
      },
      {
        id: 'security-considerations',
        title: 'Security considerations',
        pending:
          'Document approved handling of authentication, local data, notification payloads and media permissions.',
      },
      {
        id: 'testing-approach',
        title: 'Testing approach',
        pending:
          'Automated testing and release hardening are supplied topics. Confirm exact tests, devices and release checks before claiming them.',
      },
      {
        id: 'lessons-learned',
        title: 'Lessons learned',
        pending:
          'Add a firsthand reflection after the owner reviews real mobile engineering decisions and outcomes.',
      },
    ],
    stack: [
      'Flutter · supplied topic',
      'REST API · supplied topic',
      'WebSocket · supplied topic',
      'WebRTC · supplied topic',
    ],
    relatedDemo: 'Real-time channel · portfolio demo with synthetic data',
  },
];

export const caseStudies: readonly CaseStudy[] = [...existingCaseStudies, ...internalCaseStudies];

export const caseStudyCategories: readonly CaseStudyCategory[] = [
  'Backend Engineering',
  'ERP & Accounting',
  'Financial Engineering',
  'Web Applications',
  'Mobile Applications',
];
export const projectEcosystems: readonly ProjectEcosystem[] = [
  'Fuel Station',
  'Cloakroom',
  'Financial Engineering',
];

// The two source-informed drafts are available in the local development review only.
// Production continues to expose the pre-existing owner-review routes under noindex.
export const visibleCaseStudies: readonly CaseStudy[] = environment.production
  ? caseStudies.filter((study) => study.publicationStatus !== 'internal-review')
  : caseStudies;
