export type ApiMethod = 'GET' | 'POST';
export interface ApiPreset {
  readonly name: string;
  readonly query?: Readonly<Record<string, string | number>>;
  readonly body?: unknown;
}
export interface ApiEndpoint {
  readonly id: string;
  readonly group: 'Basics' | 'Validation' | 'Accounting';
  readonly title: string;
  readonly description: string;
  readonly method: ApiMethod;
  readonly path: string;
  readonly schemaPath: string;
  readonly queryKeys: readonly string[];
  readonly needsSession?: boolean;
  readonly documentId?: boolean;
  readonly presets: readonly ApiPreset[];
}

// Fixed portfolio-owned method/path pairs. User input never becomes a host or route name.
export const apiEndpoints: readonly ApiEndpoint[] = [
  {
    id: 'health',
    group: 'Basics',
    title: 'Health check',
    description: 'Process liveness without private readiness details.',
    method: 'GET',
    path: '/api/v1/health',
    schemaPath: '/api/v1/health',
    queryKeys: [],
    presets: [{ name: 'Default' }],
  },
  {
    id: 'items',
    group: 'Basics',
    title: 'Pagination',
    description: 'Browse a fixed synthetic collection with bounded page sizes.',
    method: 'GET',
    path: '/api/v1/playground/items',
    schemaPath: '/api/v1/playground/items',
    queryKeys: ['page', 'page_size', 'category'],
    presets: [
      { name: 'First page', query: { page: 1, page_size: 5 } },
      { name: 'Second page', query: { page: 2, page_size: 5 } },
      { name: 'Filter accounting', query: { page: 1, page_size: 5, category: 'accounting' } },
    ],
  },
  {
    id: 'validate',
    group: 'Validation',
    title: 'Request validation',
    description: 'Try a typed synthetic JSON payload or inspect a 422 response.',
    method: 'POST',
    path: '/api/v1/playground/validate',
    schemaPath: '/api/v1/playground/validate',
    queryKeys: [],
    presets: [
      { name: 'Valid payload', body: { code: 'DEMO-AB-123', quantity: 3, active: true } },
      { name: 'Invalid quantity', body: { code: 'DEMO-AB-123', quantity: 0, active: true } },
    ],
  },
  {
    id: 'error',
    group: 'Validation',
    title: 'Standard error',
    description: 'Inspect the shared safe error envelope and request ID.',
    method: 'GET',
    path: '/api/v1/playground/error',
    schemaPath: '/api/v1/playground/error',
    queryKeys: ['kind'],
    presets: [
      { name: '404 not found', query: { kind: 'not_found' } },
      { name: '409 conflict', query: { kind: 'conflict' } },
    ],
  },
  {
    id: 'session',
    group: 'Accounting',
    title: 'Start accounting session',
    description: 'Create an isolated temporary cookie session before accounting calls.',
    method: 'POST',
    path: '/api/v1/accounting/session',
    schemaPath: '/api/v1/accounting/session',
    queryKeys: [],
    presets: [{ name: 'Start or resume', body: {} }],
  },
  {
    id: 'invoice',
    group: 'Accounting',
    title: 'Create draft invoice',
    description: 'Add a synthetic INR invoice to your own session.',
    method: 'POST',
    path: '/api/v1/accounting/documents',
    schemaPath: '/api/v1/accounting/documents',
    queryKeys: [],
    needsSession: true,
    presets: [
      {
        name: '₹100 invoice',
        body: { kind: 'invoice', counterparty: 'Demo Customer A', amount: '100.00' },
      },
      {
        name: '₹250.50 invoice',
        body: { kind: 'invoice', counterparty: 'Demo Customer B', amount: '250.50' },
      },
    ],
  },
  {
    id: 'confirm',
    group: 'Accounting',
    title: 'Confirm invoice',
    description: 'Post a draft invoice. Enter its document ID below.',
    method: 'POST',
    path: '/api/v1/accounting/documents/:id/confirm',
    schemaPath: '/api/v1/accounting/documents/{document_id}/confirm',
    queryKeys: [],
    needsSession: true,
    documentId: true,
    presets: [{ name: 'Confirm document ID', body: {} }],
  },
  {
    id: 'payment',
    group: 'Accounting',
    title: 'Register payment',
    description: 'Allocate a partial INR receipt to a confirmed synthetic invoice.',
    method: 'POST',
    path: '/api/v1/accounting/payments',
    schemaPath: '/api/v1/accounting/payments',
    queryKeys: [],
    needsSession: true,
    presets: [
      {
        name: '₹40 partial receipt',
        body: { kind: 'invoice', allocations: [{ document_id: 1, amount: '40.00' }] },
      },
      {
        name: '₹100 full receipt',
        body: { kind: 'invoice', allocations: [{ document_id: 1, amount: '100.00' }] },
      },
    ],
  },
  {
    id: 'journal',
    group: 'Accounting',
    title: 'Inspect journal',
    description: 'Read the server-generated journal and trial balance for your session.',
    method: 'GET',
    path: '/api/v1/accounting/state',
    schemaPath: '/api/v1/accounting/state',
    queryKeys: [],
    needsSession: true,
    presets: [{ name: 'Current ledger' }],
  },
];
