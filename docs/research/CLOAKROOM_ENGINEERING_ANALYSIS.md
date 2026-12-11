# Cloakroom communication engineering analysis

The available backend checkout is named `cloakroom-api-staging`; `cloakroom-api` itself was not found. The backend has FastAPI models/handlers for workspaces, members, roles, channels, conversations, messages, receipts and calls, plus a Socket.IO service and Redis-backed connection state. Angular contains workspace, channel, message, presence and call components/services. This is source-level evidence only.

## Feature findings

See [the evidence matrix](ENGINEERING_EVIDENCE_MATRIX.md) for every requested capability. Source and tests support workspace access, member and channel permissions, direct/channel messaging, persistence, receipts, presence and call signaling. WebRTC media behavior is mainly client-side; the server handles signaling and session state. Screen sharing and recording have source paths and tests, but live media, device permissions, upload reliability and deployment behavior were not exercised.

## Engineering challenges for owner interview

| Requirement and technical problem | Source-level approach and concepts | Trade-off, security, failure and test evidence | Owner discussion prompt |
| --- | --- | --- | --- |
| Deliver workspace-scoped messages over transient connections | Relational message/receipt records and Socket.IO rooms provide persisted history plus live fanout | Socket disconnects and authorization boundaries require reconnect and fetch paths. Tests cover receipts, access checks and socket handling; delivery guarantees at scale are unverified. | Which consistency or ordering problems did you personally solve? |
| Keep presence accurate across multiple connections | Socket service tracks connections and presence with Redis-backed state and expiry | Cache state can diverge from database/session state. Presence, expiration and fanout tests exist; multi-node operation was not tested here. | What happened during reconnects or abrupt disconnects? |
| Coordinate calls, screen sharing and recording | Call/session models and socket signaling pair with Angular/Flutter media controls | Server signaling is distinct from peer media transport. Access controls and recording consent/storage policy require review. Call, recording and socket tests exist. | Which call path or failure recovery did you implement? |

No private route, message, user identity, infrastructure detail, media asset or customer-specific workflow is included. The checked-out repository does not establish individual authorship or owner permission to publish.
