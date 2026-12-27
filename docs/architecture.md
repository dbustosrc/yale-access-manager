# Integration boundaries and design

The integration follows Home Assistant's lifecycle and extension points. It uses
small application/adaptor boundaries rather than a standalone application
framework inside Home Assistant.

## Responsibilities

- `models.py`: access metadata, schedule parsing/validation and comparisons.
- `commands.py`: application command facade. Receives an operation manager;
  has no HA, HTTP, frontend or WebSocket import. Never selects a caller's identity
  or repeats an uncertain operation.
- `schemas.py`: shared allowlisted inputs for HA services and the administrative
  WebSocket adapter. Secrets are not echoed in schema errors.
- `manager.py`: the per-lock transactional operation manager and HA coordinator.
  Owns the durable journal, identity validation, serialized Yale operations,
  maintenance and integration events. Receives its API and store dependencies.
  This is intentionally still a Home Assistant application service, not a pure
  domain object. Splitting each operation into a class would obscure its shared
  transaction lock and recovery journal without an independent responsibility.
- `api.py`: OAuth/Yale transport adapter; preserves sanitized server errors and
  never silently retries writes.
- `settings.py`: HA configuration validation reused by the native options flow
  and the page. DNS/certificate provisioning is outside the integration.
- `__init__.py`: composition root, lifecycle, and HA service adapter.
- `management_api.py`: live administrator authorization and management DTOs.
  The backend always checks permissions even if a user forges the UI request.
- `passkey_api.py`: caller-bound self-service proof API and panel registration.
  Administrators receive no bypass in the passkey access policy.
- `unlock.py`: one-use WebAuthn transaction, current Yale access policy and
  Bluetooth dispatch/confirmation. Proofs cannot supply an alternate account,
  target or action. Existing isolated policy/proof/dispatch tests remain required.
- `passkey-panel.js` and `management-panel.js`: separate self-service and
  administrative views on the same page. No duplicate Yale write logic exists
  in JavaScript. PINs are cleared before server waits, never cached or persisted.

## SOLID and patterns in practice

The command facade and transport adapters separate UI concerns from operations
(single responsibility). Both transports share a command contract instead of
duplicating state machines. API/store injection allows synthetic validation
without production services (dependency inversion). Read-only external access
is a domain constraint, not a subclass that pretends to support every write
(substitutability). Self-service and administrator endpoints have separate
permission contracts (interface segregation). Settings and UI can evolve without
changing Yale operation algorithms (open/closed at the adapter boundary).

This is a pragmatic layered HA integration; it does not claim that every object
is independent of the HA framework or that adding more design patterns improves
it. The transaction manager remains framework-aware. New abstractions should
represent a separately testable responsibility, not just move methods around.

## Compatibility

The existing service names, device identities, access journal, person links and
passkey store remain unchanged. The native options forms remain a fallback for
the Options Flow API, while Configure opens the integration-owned page. The page
is registered even if passkeys are disabled. Only the sidebar title is optional.
For multiple locks the single sidebar entry is visible when any loaded lock
explicitly enables it; removing/reloading entries recomputes that visibility.

Any trusted HTTPS hostname can be configured per lock, including a local name
with client-trusted TLS. No customer domain, DuckDNS token, reverse-proxy address
or certificate client is part of the integration. Credentials are bound to their
registered origin, so changing origin requires new registration.
