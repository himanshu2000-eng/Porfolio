import { internalArchitectureDiagrams } from './internal-architecture-diagrams';
export type DiagramKind = 'system' | 'workflow';
export type DiagramClassification =
  'Conceptual' | 'Source-informed draft' | 'Approved sanitized architecture';
export type NodeKind = 'client' | 'service' | 'data' | 'boundary';

export interface ArchitectureNode {
  readonly id: string;
  readonly label: string;
  readonly kind: NodeKind;
  readonly x: number;
  readonly y: number;
  readonly responsibility: string;
  readonly technology: string;
  readonly consideration: string;
}

export interface ArchitectureFlow {
  readonly from: string;
  readonly to: string;
  readonly label: string;
}

export interface ArchitectureDiagram {
  readonly id: string;
  readonly title: string;
  readonly kind: DiagramKind;
  readonly classification?: DiagramClassification;
  readonly scope: string;
  readonly nodes: readonly ArchitectureNode[];
  readonly flows: readonly ArchitectureFlow[];
}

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

// All diagrams are editorial concepts derived from the supplied topics and the Phase 5 request.
// They do not describe verified implementation topology or claim a personal contribution.
export const architectureDiagrams: Readonly<Record<string, readonly ArchitectureDiagram[]>> = {
  ...internalArchitectureDiagrams,
  'fuel-station-erp': [
    {
      id: 'fuel-system',
      title: 'System concept',
      kind: 'system',
      scope: 'Conceptual architecture · component placement and connections require owner review.',
      nodes: [
        node(
          'clients',
          'Client applications',
          'client',
          40,
          45,
          'Possible user interfaces for operational and accounting tasks.',
          'Client technology unverified',
          'Confirm actual client types and access boundaries.',
        ),
        node(
          'api',
          'FastAPI service',
          'service',
          300,
          45,
          'Conceptual request entry point for the supplied FastAPI backend topic.',
          'FastAPI · supplied topic',
          'Confirm endpoints, deployment and service boundaries.',
        ),
        node(
          'auth',
          'Authentication',
          'boundary',
          560,
          45,
          'Identity and access checks in this proposed flow.',
          'Implementation unverified',
          'Confirm actual authentication and authorization design.',
        ),
        node(
          'accounting',
          'Accounting services',
          'service',
          40,
          210,
          'Invoice, bill, payment and journal concepts from the supplied topic list.',
          'Implementation unverified',
          'Review transaction integrity and reconciliation behavior.',
        ),
        node(
          'fuel',
          'Fuel operations',
          'service',
          300,
          210,
          'Shift and inventory concepts from the supplied topic list.',
          'Implementation unverified',
          'Review shift boundaries and inventory accounting.',
        ),
        node(
          'subscriptions',
          'Subscription services',
          'service',
          560,
          210,
          'Subscription management concept from the supplied topic list.',
          'Implementation unverified',
          'Confirm lifecycle and billing interaction.',
        ),
        node(
          'database',
          'Database',
          'data',
          300,
          375,
          'Possible persistence for operational and accounting records.',
          'Database product unverified',
          'Confirm storage, isolation and audit requirements.',
        ),
      ],
      flows: [
        flow('clients', 'api', 'Requests'),
        flow('api', 'auth', 'Identity checks'),
        flow('api', 'accounting', 'Accounting requests'),
        flow('api', 'fuel', 'Operations requests'),
        flow('api', 'subscriptions', 'Subscription requests'),
        flow('accounting', 'database', 'Records'),
        flow('fuel', 'database', 'Records'),
        flow('subscriptions', 'database', 'Records'),
      ],
    },
    {
      id: 'invoice-workflow',
      title: 'Invoice processing concept',
      kind: 'workflow',
      scope: 'Conceptual workflow · ordering, validation and posting behavior are unverified.',
      nodes: [
        node(
          'capture',
          'Invoice input',
          'client',
          40,
          150,
          'Begin a proposed invoice workflow.',
          'Interface unverified',
          'Confirm required fields and permissions.',
        ),
        node(
          'validate',
          'Validate',
          'boundary',
          250,
          150,
          'Check a proposed invoice before posting.',
          'Rules unverified',
          'Confirm business rules and failure states.',
        ),
        node(
          'journal',
          'Journal entry',
          'service',
          460,
          150,
          'Represent the supplied accounting journal topic.',
          'Posting design unverified',
          'Confirm balancing and transaction behavior.',
        ),
        node(
          'payment',
          'Payment state',
          'data',
          670,
          150,
          'Represent payment registration and partial payment topics.',
          'Persistence unverified',
          'Confirm reconciliation and credit handling.',
        ),
      ],
      flows: [
        flow('capture', 'validate', 'Submit'),
        flow('validate', 'journal', 'Approved'),
        flow('journal', 'payment', 'Track balance'),
      ],
    },
  ],
  'cloakroom-communication-platform': [
    {
      id: 'cloakroom-system',
      title: 'System concept',
      kind: 'system',
      scope: 'Conceptual architecture · actual service and media topology require owner review.',
      nodes: [
        node(
          'clients',
          'Web and mobile clients',
          'client',
          40,
          45,
          'Possible user interfaces for workspace communication.',
          'Client implementation unverified',
          'Confirm supported client platforms.',
        ),
        node(
          'auth',
          'Authentication',
          'boundary',
          300,
          45,
          'Proposed identity check before workspace access.',
          'Implementation unverified',
          'Confirm session and permission design.',
        ),
        node(
          'rest',
          'REST API',
          'service',
          560,
          45,
          'Proposed request path for non-live operations.',
          'REST · Phase 5 request',
          'Confirm actual API boundaries.',
        ),
        node(
          'workspace',
          'Workspace isolation',
          'boundary',
          40,
          210,
          'Proposed boundary for workspace data and access.',
          'Implementation unverified',
          'Confirm membership and channel controls.',
        ),
        node(
          'socket',
          'WebSocket communication',
          'service',
          300,
          210,
          'Real-time communication concept from supplied topics.',
          'WebSocket · supplied topic',
          'Confirm connection, delivery and reconnect behavior.',
        ),
        node(
          'messages',
          'Message persistence',
          'data',
          560,
          210,
          'Possible storage for message and receipt state.',
          'Storage unverified',
          'Confirm actual persistence and retention.',
        ),
        node(
          'webrtc',
          'WebRTC signaling and media',
          'service',
          300,
          375,
          'Calling concept, including signaling and peer media paths.',
          'WebRTC · supplied topic',
          'Confirm signaling path and media routing; no server media path is asserted.',
        ),
      ],
      flows: [
        flow('clients', 'auth', 'Identity'),
        flow('auth', 'rest', 'Requests'),
        flow('rest', 'workspace', 'Access scope'),
        flow('clients', 'socket', 'Live events'),
        flow('socket', 'messages', 'Message state'),
        flow('socket', 'workspace', 'Access scope'),
        flow('clients', 'webrtc', 'Call setup / media'),
      ],
    },
    {
      id: 'message-workflow',
      title: 'Message delivery concept',
      kind: 'workflow',
      scope: 'Conceptual workflow · delivery guarantees and receipt timing are unverified.',
      nodes: [
        node(
          'compose',
          'Compose',
          'client',
          40,
          150,
          'Create a proposed message.',
          'Client unverified',
          'Confirm input and attachment limits.',
        ),
        node(
          'scope',
          'Check workspace',
          'boundary',
          250,
          150,
          'Proposed membership and channel check.',
          'Rules unverified',
          'Confirm actual permission enforcement.',
        ),
        node(
          'persist',
          'Persist',
          'data',
          460,
          150,
          'Represent possible message storage.',
          'Storage unverified',
          'Confirm ordering and retry behavior.',
        ),
        node(
          'deliver',
          'Deliver / receipt',
          'service',
          670,
          150,
          'Represent supplied delivery and read receipt topics.',
          'WebSocket · supplied topic',
          'Confirm receipt semantics and offline behavior.',
        ),
      ],
      flows: [
        flow('compose', 'scope', 'Send'),
        flow('scope', 'persist', 'Allowed'),
        flow('persist', 'deliver', 'Notify'),
      ],
    },
  ],
  'cloakroom-flutter-mobile': [
    {
      id: 'mobile-system',
      title: 'Mobile client concept',
      kind: 'system',
      scope: 'Conceptual client architecture · state package and module boundaries are unverified.',
      nodes: [
        node(
          'presentation',
          'Presentation',
          'client',
          40,
          45,
          'Cross-platform interface concept.',
          'Flutter · supplied topic',
          'Confirm screens and accessibility behavior.',
        ),
        node(
          'state',
          'State management',
          'service',
          300,
          45,
          'Proposed coordination of view state.',
          'Package unverified',
          'Confirm actual pattern and lifecycle.',
        ),
        node(
          'local',
          'Local state',
          'data',
          560,
          45,
          'Possible device-held state.',
          'Storage unverified',
          'Confirm retention and sensitive-data handling.',
        ),
        node(
          'api',
          'API integration',
          'service',
          40,
          230,
          'REST integration from supplied topics.',
          'REST API · supplied topic',
          'Confirm endpoints and error handling.',
        ),
        node(
          'socket',
          'Socket communication',
          'service',
          300,
          230,
          'Real-time lifecycle from supplied topics.',
          'WebSocket · supplied topic',
          'Confirm reconnect and background behavior.',
        ),
        node(
          'calling',
          'Calling services',
          'service',
          560,
          230,
          'Mobile calling integration concept.',
          'WebRTC · supplied topic',
          'Confirm permissions and media lifecycle.',
        ),
        node(
          'notifications',
          'Notification services',
          'service',
          300,
          395,
          'Push notification integration concept.',
          'Provider unverified',
          'Confirm payload privacy and delivery behavior.',
        ),
      ],
      flows: [
        flow('presentation', 'state', 'User action'),
        flow('state', 'local', 'Read / write'),
        flow('state', 'api', 'Requests'),
        flow('state', 'socket', 'Live events'),
        flow('state', 'calling', 'Call controls'),
        flow('socket', 'notifications', 'Event context'),
      ],
    },
    {
      id: 'calling-workflow',
      title: 'Calling lifecycle concept',
      kind: 'workflow',
      scope:
        'Conceptual workflow · signaling, permissions and teardown order require owner review.',
      nodes: [
        node(
          'start',
          'Call request',
          'client',
          40,
          150,
          'Start a proposed call from the mobile interface.',
          'Flutter · supplied topic',
          'Confirm call entry and permission prompts.',
        ),
        node(
          'signal',
          'Signal peers',
          'service',
          250,
          150,
          'Represent call setup signaling.',
          'WebRTC · supplied topic',
          'Confirm actual signaling transport.',
        ),
        node(
          'media',
          'Media session',
          'service',
          460,
          150,
          'Represent a connected media session.',
          'WebRTC · supplied topic',
          'Confirm device and network handling.',
        ),
        node(
          'end',
          'End / cleanup',
          'boundary',
          670,
          150,
          'Release proposed call resources.',
          'Lifecycle unverified',
          'Confirm teardown, retries and background behavior.',
        ),
      ],
      flows: [
        flow('start', 'signal', 'Initiate'),
        flow('signal', 'media', 'Connect'),
        flow('media', 'end', 'Finish'),
      ],
    },
  ],
};
