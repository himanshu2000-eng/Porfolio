import type { CaseStudy } from './case-studies';

export const internalCaseStudies: readonly CaseStudy[] = [
  {
    slug: 'nordic-bank-api',
    index: '04',
    title: 'Nordic Bank API',
    publicDisplayTitle: 'Nordic Bank API',
    publicationStatus: 'internal-review',
    evidenceClassification: 'repository-observed draft',
    category: 'Financial Engineering',
    categories: ['Financial Engineering', 'Backend Engineering'],
    ecosystem: 'Financial Engineering',
    capabilities: ['Transaction status paths', 'Partner adapters', 'Webhook handling'],
    relatedProjects: [],
    introduction:
      'A financial API repository with transaction, partner and webhook modules. This is a source-level draft; individual contribution, deployed behavior and publication clearance remain unconfirmed.',
    suppliedTopics: [
      'Transaction status and pay-in/payout handlers',
      'Partner and payment provider adapters',
      'Webhook and retry paths',
      'Authentication and two-factor service modules',
      'Relational models, migrations and scheduled jobs',
    ],
    reviewSections: [
      {
        id: 'engineering-context',
        title: 'Engineering context',
        pending:
          'The repository contains FastAPI request schemas, route/model modules, service adapters and database procedures. Runtime topology needs review.',
        evidence: 'repository-observed',
      },
      {
        id: 'business-problem',
        title: 'Business problem',
        pending:
          'The client problem, operational constraints and intended users need an approved owner account.',
      },
      {
        id: 'system-capabilities',
        title: 'System capabilities',
        pending:
          'Transaction, pay-in/payout, partner verification and webhook paths were observed in source. End-to-end settlement is unverified.',
        evidence: 'repository-observed',
      },
      {
        id: 'backend-architecture',
        title: 'Backend architecture',
        pending:
          'FastAPI handlers, service adapters and PostgreSQL procedures are present. Exact deployed boundaries require sanitized owner review.',
        evidence: 'repository-observed',
      },
      {
        id: 'financial-workflow',
        title: 'Financial workflow architecture',
        pending:
          'Confirm/reject/retry and duplicate-final-state paths exist. Their production guarantees and reconciliation behavior are unverified.',
        evidence: 'repository-observed',
      },
      {
        id: 'database-architecture',
        title: 'Database architecture',
        pending:
          'Relational transaction, status, partner and account models plus migrations exist. Cardinality and production schema need review.',
        evidence: 'repository-observed',
      },
      {
        id: 'security-considerations',
        title: 'Authentication and security',
        pending:
          'Authentication, two-factor and partner access modules exist. Security adequacy and complete authorization coverage have not been audited.',
        evidence: 'repository-observed',
      },
      {
        id: 'external-integrations',
        title: 'External integrations',
        pending:
          'Partner, identity and payment service adapters are present. No live provider operation was exercised.',
        evidence: 'repository-observed',
      },
      {
        id: 'technical-challenges',
        title: 'Technical challenges',
        pending:
          'Confirm the actual engineering challenges encountered with delayed, duplicate or failed external events.',
      },
      {
        id: 'engineering-decisions',
        title: 'Engineering solutions',
        pending:
          'The owner must identify decisions and tradeoffs personally made before a solution narrative can be attributed.',
      },
      {
        id: 'my-contribution',
        title: 'Personal contribution',
        pending: 'Confirm the precise components Himanshu designed, built, reviewed or maintained.',
      },
      {
        id: 'lessons-learned',
        title: 'Engineering learnings',
        pending: 'Firsthand lessons and outcomes require owner review.',
      },
    ],
    stack: [
      'Python · repository',
      'FastAPI · repository',
      'PostgreSQL · repository',
      'Redis · repository',
    ],
    relatedDemo: 'API playground · portfolio demo with synthetic data',
  },
  {
    slug: 'fuel-station-mobile-app',
    index: '05',
    title: 'Fuel Station Mobile App',
    publicDisplayTitle: 'Fuel Station Mobile App',
    publicationStatus: 'internal-review',
    evidenceClassification: 'repository-observed draft',
    category: 'Mobile Applications',
    categories: ['Mobile Applications'],
    ecosystem: 'Fuel Station',
    capabilities: ['Shift management', 'Tank and nozzle readings', 'API integration'],
    relatedProjects: ['fuel-station-erp'],
    introduction:
      'A Flutter client in the Fuel Station ecosystem with operational screens and API services. This source-level draft does not establish the owner’s precise contribution or a production release.',
    suppliedTopics: [
      'Shift and cash handover screens',
      'Nozzle, dip and density reading forms',
      'Incoming fuel truck workflows',
      'Customer, payment and product modules',
      'Station switching and role-specific dashboards',
    ],
    reviewSections: [
      {
        id: 'business-problem',
        title: 'Operational business problem',
        pending:
          'The mobile users, worksite conditions and business constraints need owner confirmation.',
      },
      {
        id: 'mobile-capabilities',
        title: 'Mobile capabilities',
        pending:
          'Screens/controllers exist for shifts, readings, trucks, cash handover, customers, payments and products. Runtime completion was not verified.',
        evidence: 'repository-observed',
      },
      {
        id: 'user-roles',
        title: 'User roles',
        pending:
          'Admin/manager and filler dashboard modules are present. Exact permission enforcement requires review.',
        evidence: 'repository-observed',
      },
      {
        id: 'mobile-architecture',
        title: 'Mobile architecture',
        pending:
          'Flutter screens, controllers, models and service helpers organize the client. Design rationale needs owner confirmation.',
        evidence: 'repository-observed',
      },
      {
        id: 'backend-integration',
        title: 'Backend integration',
        pending:
          'An HTTP API service and endpoint catalog connect the client to ERP operations. Live integration was not run.',
        evidence: 'repository-observed',
      },
      {
        id: 'operational-workflows',
        title: 'Operational workflows',
        pending:
          'Shift, nozzle, tank and cash modules are present. The full operational lifecycle needs runtime and owner verification.',
        evidence: 'repository-observed',
      },
      {
        id: 'state-management',
        title: 'State management',
        pending:
          'Controllers and service helpers manage screen state. Offline and real-time synchronization are not established.',
        evidence: 'repository-observed',
      },
      {
        id: 'security-considerations',
        title: 'Authentication and permissions',
        pending:
          'Authentication and role-dependent UI paths need a scoped security review; interface visibility alone does not prove backend authorization.',
      },
      {
        id: 'technical-challenges',
        title: 'Technical challenges',
        pending:
          'Confirm actual device, data-entry and workflow challenges from firsthand experience.',
      },
      {
        id: 'engineering-decisions',
        title: 'Engineering solutions',
        pending: 'Confirm personally chosen approaches and tradeoffs before attribution.',
      },
      {
        id: 'my-contribution',
        title: 'Personal contribution',
        pending: 'Confirm which mobile features Himanshu personally implemented or maintained.',
      },
      {
        id: 'lessons-learned',
        title: 'Engineering learnings',
        pending: 'Firsthand lessons and release outcomes need owner review.',
      },
    ],
    stack: ['Flutter · repository', 'Dart · repository', 'HTTP client · repository'],
    relatedDemo: 'Accounting engine · portfolio demo with synthetic data',
  },
];
