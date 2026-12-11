# Mobile engineering analysis

## Cloakroom Flutter

The Flutter source groups workspace, chat, call, feed and authentication controllers, models and screens. Services cover REST access, sockets, notifications, WebRTC, screen recording, cache and offline message queue. Tests exist for socket lifecycle, receipts, offline queue, calls, notification handling, channel permissions and integration/lifecycle cases. These are source and test-presence findings; tests were not run in Phase 13 and real Android/iOS device synchronization was not verified.

The engineering discussion should focus on reconnect state, duplicate message prevention, permission transitions, notification-to-conversation navigation, foreground/background handling and call resource cleanup. Source paths suggest solutions, but their exact guarantees and the portfolio owner's contribution require confirmation. Recording and screen sharing also require an explicit consent/privacy review before public narrative detail.

## Fuel Station mobile

The separate Flutter client has controllers, models and screens for shifts, station operations, customers, vendors, products and dashboard views, with API services. It supports a cross-platform operational client case, but the available evidence is less distinctive for the requested Python Backend and Product Engineer positioning than the Cloakroom mobile communication work. Do not claim that either mobile client was released to stores, used by a stated number of people or personally led by the owner without evidence.

## Publication boundary

Describe client architecture only at a broad level until the owner approves details. Do not include application identifiers, private API addresses, configuration, notification credentials, media captures or screenshots.
