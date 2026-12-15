import type {
  ArchitectureDiagram,
  ArchitectureNode,
  ArchitectureFlow,
  NodeKind,
} from './architecture-diagrams';

const node = (
  id: string,
  label: string,
  kind: NodeKind,
  x: number,
  y: number,
  responsibility: string,
  technology: string,
  consideration: string,
): ArchitectureNode => ({ id, label, kind, x, y, responsibility, technology, consideration });
const flow = (from: string, to: string, label: string): ArchitectureFlow => ({ from, to, label });

const reviewFlow = (id: string, title: string, labels: readonly string[]): ArchitectureDiagram => ({
  id,
  title,
  kind: 'workflow',
  classification: 'Conceptual',
  scope:
    'Repository-informed component inventory arranged as a conceptual flow. Ordering, deployment and guarantees require owner review.',
  nodes: labels.map((label, index) =>
    node(
      `step-${index}`,
      label,
      index === 0 ? 'client' : index === labels.length - 1 ? 'data' : 'service',
      40 + index * (760 / Math.max(1, labels.length - 1)),
      150,
      `${label} appears as a module or concern in the reviewed source; this placement is illustrative.`,
      'Repository-informed concept',
      'Confirm the real sequence and access boundary before publication.',
    ),
  ),
  flows: labels.slice(1).map((_, index) => flow(`step-${index}`, `step-${index + 1}`, 'Proposed')),
});

export const internalArchitectureDiagrams: Readonly<
  Record<string, readonly ArchitectureDiagram[]>
> = {
  'nordic-bank-api': [
    reviewFlow('nordic-backend', 'Backend architecture concept', [
      'API client',
      'FastAPI handlers',
      'Service adapters',
      'Relational data',
    ]),
    reviewFlow('nordic-transaction', 'Transaction lifecycle concept', [
      'Request',
      'Validation',
      'Status handler',
      'Partner adapter',
      'Status record',
    ]),
    reviewFlow('nordic-auth', 'Authentication and authorization concept', [
      'Client request',
      'Authentication',
      'Access check',
      'Protected handler',
    ]),
    reviewFlow('nordic-integrations', 'External integration concept', [
      'Transaction handler',
      'Partner adapter',
      'External response',
      'Webhook handler',
    ]),
  ],
  'fuel-station-mobile-app': [
    reviewFlow('fuel-mobile-architecture', 'Flutter application concept', [
      'Screen',
      'Controller',
      'API service',
      'Response model',
    ]),
    reviewFlow('fuel-mobile-backend', 'Mobile and backend concept', [
      'Mobile form',
      'HTTP client',
      'ERP API',
      'Operational record',
    ]),
    reviewFlow('fuel-mobile-roles', 'Role-based experience concept', [
      'Sign in',
      'Role context',
      'Dashboard',
      'Permitted workflow',
    ]),
    reviewFlow('fuel-mobile-shift', 'Shift lifecycle concept', [
      'Shift view',
      'Reading form',
      'Cash handover',
      'Shift record',
    ]),
    reviewFlow('fuel-mobile-operations', 'Station operations concept', [
      'Station selection',
      'Nozzle reading',
      'Tank operation',
      'ERP API',
    ]),
  ],
};
