# Changelog

## 0.6.4

- Refine the panel visual architecture on a strict 8-point spacing scale and 7-step `rem` typographic scale, with Yale Access teal identity accents, a single subtle top ambient wash, and frosted glass reserved for floating menus, toasts, and modal dialogs.
- Unify state-driven border hierarchy across access cards (`active`, `disabled`, `pending`, and `expired`) and uniform perimeter framing on active navigation tabs.
- Add a native SVG biometric ridge-trace animation to the `My access` emblem with initial entry draw, resting static form, green checkmark on approval, and red shake with cross on rejection (zero external dependencies, respecting `prefers-reduced-motion`).
- Fix the brief overlap glitch when switching between `Temporary`, `Permanent`, and `Weekly` access types inside the access editor modal by using entry-only transitions.
- Enforce `44px` minimum tap targets on mobile/touch viewports, `cursor: not-allowed` on disabled controls, visible `:focus-visible` outlines on inputs, and explicit avatar image dimensions.

## 0.6.3

- Hide the permanently disabled `Verify and unlock` and `Add passkey` buttons in `My access` when passkeys cannot be used in the current browser or WebView (or before any passkey is registered for the active origin), leaving a single clear primary action.
- Route `Open secure address` to `/yale-access?view=my-access` when a passkey already exists for the configured origin and to `/yale-access?view=my-access&add=1` when none is registered yet.
- Guard `customElements.define()` in both frontend modules so already-open tabs reconnecting after an upgrade do not log duplicate custom element registration errors.

## 0.6.2

- Link the secure-browser button directly to `/yale-access?view=my-access&add=1` so opening from the Companion app lands directly in `My access` with the passkey registration form ready (even for administrators).
- Prioritize the passkey registration card at the top of `My access` in DOM order when no passkey exists for the current origin or when arriving to register, and keep the access summary compact (`2x2`) so registration and passkeys remain visible above the fold on mobile without scrolling.
- Suggest a meaningful default device name when registering a passkey using `navigator.userAgentData.getHighEntropyValues(["model"])` when available, falling back to browser and OS (such as `Firefox Android` or `Safari iPhone`) when hardware models are hidden.
- Append the integration version query parameter (`?v=`) to the registered panel module URLs so browsers and Companion apps automatically load updated frontend assets on upgrades without requiring a manual cache clear.

## 0.6.1

- Redesign the unified Yale Access panel with a 6-layer elevation system adapted to Home Assistant light and dark themes, official integration branding, single-row top navigation (`Accesses`, `My access`, `Settings`) for administrators, and a direct personal view for non-administrators.
- Normalize access card heights with CSS subgrid, add a confirmation-gated header switch for enabling/disabling managed accesses, unify footer button widths, clarify person-link labels (`Link person` vs `Change person` / `Unlink person`), and replace inline banners with a floating top-layer toast that causes zero layout shift.
- Add client-side form validation with shake feedback, a visual PIN keypad with physical keyboard sync, an editable person combobox with Home Assistant profile avatars, and custom calendar/wheel pickers for temporary and weekly schedules.
- Persist optional backward-compatible passkey `device_type` icons (phone, tablet, computer, security key), expose read-only passkey device metadata per linked access in administrator views and details, and show linked access schedule metadata (without PIN digits) in `My access`.
- Replace deprecated `DeviceEntry.config_entries` lookups with `DeviceEntry.config_entry_id` to resolve Home Assistant startup deprecation warnings.

## 0.6.0

- Provide one integration management page for access lists, creation, replacement/renewal, identity links, activation, deletion and pending-operation recovery, alongside self-service passkeys.
- Keep administration strictly administrator-only on the server. Existing Yale ownership, schedule and person-link checks remain authoritative; external accesses remain read-only except for local links.
- Hide the sidebar entry by default and offer an explicit visibility setting on the page. Configure on the integration still opens the page, even when passkey unlocking is disabled.
- Make the trusted HTTPS origin and Bluetooth target editable on the page for any installation; no DNS or certificate provider is built into the integration.
- Share application commands and transport schemas across service and WebSocket adapters, share settings validation with native options, and separate administration from the passkey component. Preserve credentials, entities and automation actions.

## 0.5.0

- Keep trusted-HTTPS passkeys as the phone authorization method and retire the experimental standalone Android bridge, its public proof endpoints, panel, notification action and configuration forms.
- Automatically remove retired Android options and device enrolment when upgrading, preserving passkeys, person links, access schedules and PIN management.
- Simplify authorization to one WebAuthn path while preserving current-access checks and Bluetooth-only unlock confirmation. Document dedicated trusted origins with automated DNS-01 certificates and internal DNS.

## 0.5.0-beta.2

- Add direct authorization from the Yale Android panel: create a one-use request and open the standalone app in Companion without waiting for a notification.
- Restrict direct launch to the authenticated account's approved device and validate the package-qualified launch URI before navigation. Strong biometric verification and current access checks remain mandatory.
- Keep remote notification delivery as a separate action, with explicit instructions to tap its notification. Preserve the configured dry-run mode and existing enrolment.

## 0.5.0-beta.1

- Add an optional standalone Android strong-biometric approval prototype with administrator-confirmed device enrolment, revocation and app-private HTTPS trust.
- Open approval requests in the Android app through explicit package-qualified notification intents; no browser ceremony or Companion source changes are required.
- Share the existing person, account, Yale state/schedule and Bluetooth authorization policy with passkeys. Preserve PIN management and default native approvals to dry run without unlocking.
- Add bounded, one-use native proof endpoints and synthetic coverage for enrolment, expiry, replay, revocation and permission changes. Real-phone biometric, notification and TLS acceptance remains pending.

## 0.4.0

- Add optional passkey registration, self-service revocation and verified unlocking in the Yale Access sidebar panel, with English and Spanish messages.
- Require an authenticated account linked through a person to a current Yale access; validate identity, active state, native permissions and schedule before and after verification, including owner/app-created accesses.
- Dispatch one unlock only to the configured physical Yale Access Bluetooth lock, rejecting cloud targets and secure-mode controls; distinguish confirmed unlocking from an unconfirmed result without retries or cloud fallback.
- Bind one-use, expiring WebAuthn approvals to the user, access and target, using private public-key storage and a compatible browser over a configured trusted HTTPS origin.
- Preserve access-management options and PIN workflows; passkey setup is disabled by default and authorization requires fresh Yale cloud reads.
- Add synthetic native HA coverage using real WebAuthn registration/assertion fixtures and a disposable-container test mode. Physical passkey/browser/Bluetooth acceptance remains pending.

## 0.3.1

- Allow renewing a managed temporary access after its schedule expires and Yale stops listing its PIN, through the existing replacement form and action.
- Preserve the managed ID and person/phone links, require a new temporary schedule, and confirm the saved Yale user identity before reporting success.
- Keep absent accesses unavailable for direct activation; retain uncertain renewals for inspection without repeating writes, and leave definitively rejected renewals retryable.
- Clarify renewal in English and Spanish forms and add regression coverage for eligibility, identity checks, rejection and restart recovery.

## 0.3.0

- Preserve the final disabled state when replacing a suspended guest and validate the saved Yale identity consistently across management and reconciliation.
- Run expiry cleanup independently of activity-history failures and entity subscriptions; retain ambiguous writes without replaying them.
- Add one administrator-controlled switch and state/expiry sensors per managed guest, plus lock-level problem and last-successful-sync diagnostics.
- Add native Repairs alerts and downloadable allowlisted diagnostics without PINs, guest names or account identifiers.
- Record operation phases, start times, transaction identifiers and sanitized errors; honor API rate-limit backoff and avoid redundant refreshes and unchanged journal writes.
- Add unlinking and phone removal, prefilled editing forms, eligible-action filtering and manual visit reset.
- Distinguish consumed and expired codes; recover up to 100 recent activities and report unconfirmed history continuity.
- Add explicit code-receipt confirmation, configurable 5–30 minute validity and 5–120 minute question cooldowns, and English/Spanish notifications.
- Make the blueprint detection entity selectable, recover unanswered questions without extra helpers and validate the blueprint against Home Assistant's automation schema.
- Test against the minimum supported Home Assistant version and the current stable container.

## 0.2.5

- Allow linking app-created and owner accesses to a Home Assistant person without granting PIN-management permissions or writing to Yale.
- Make the Companion phone optional for identity linkage; validate account ownership whenever a phone is selected.
- Retain external credential and Yale user identifiers separately from managed accesses, rejecting ambiguous or changed identities.
- Report linked keypad activity for external and persistent managed guests even outside a temporary code lease.

## 0.2.4

- Add an explicit pending-access cancellation action and native form that use the original PIN and managed partner ID, including when Yale no longer lists the attempted load.
- Remove a pending journal entry only after Yale accepts its deletion request and a fresh read confirms absence; preserve it on rejection or uncertainty.
- Show the pending access ID in blocked-operation errors and log confirmation timeouts with the last observed Yale state.
- Log accepted write transaction IDs without logging PINs or request bodies.
- Preserve failure/conflict response bodies even when the HTTP request itself succeeds; never treat them as an accepted cancellation.

## 0.2.3

- Fix Yale rejecting guests with a single-word name: omit the optional surname instead of sending an empty field.
- Apply the same handling to replacement and rollback, while verifying that the loaded guest has the expected name.

## 0.2.2

- Display Yale's original HTTP error response in management forms and action errors instead of replacing it with a generic rejection message.
- Log the complete error response and HTTP status while redacting PINs and authentication material; successful access responses remain unlogged.
- Preserve Yale error details through replacement rollback, activation and temporary issuance failures without retrying writes.

## 0.2.1

- Add a reusable Home Assistant blueprint for on-demand guest access with explicit face, phone, lock and door checks.
- Keep per-guest visit and 30-minute question cooldown state in the private access journal, avoiding separate helpers for each guest.
- Route the question to the Companion phone already linked to the managed guest.
- Require a disabled managed access before asking; keep code issuance conditional on a fresh detection and confirmed notification response.

## 0.2.0

- Link each managed guest to a Home Assistant person and a Companion phone using stable account and Yale user identifiers.
- Add disable and enable actions that keep the managed guest and its Yale identity.
- Add a ten-minute code issuance action that renews a managed guest PIN and sends it to the linked phone without returning the PIN to callers.
- Revoke issued access when its Yale activity is attributed to the managed guest, or when its Yale schedule expires; reconcile unconfirmed revocations after restarts without repeating writes blindly.
- Expose PIN-free activity through a native event entity on the lock device.

Yale API state transitions and user-ID persistence were checked on a temporary
managed guest. Physical keypad rejection while disabled remains unverified.

## 0.1.1

- Fix all access-management actions rejecting a correctly selected lock when Home Assistant assigns separate device IDs to August and Yale Access Manager.
- Validate the selected device's Yale lock identity and configuration account; unrelated devices and unloaded entries remain rejected.

## 0.1.0

- Add direct Yale/August cloud access management using an existing August OAuth account.
- Provide native configuration and management forms in English and Spanish.
- List existing access metadata without exposing PIN values; app-created entries are read-only.
- Create, replace and delete managed entries, with permanent, temporary and weekly schedule validation.
- Keep managed identifiers and interrupted-operation metadata across restarts without persisting PIN values.
- Require administrator permissions for access-management actions and validate the selected lock device.
- Confirm server-reported loading/removal and preserve uncertain operations instead of retrying writes blindly.
- Expose only access counts as diagnostic sensors on the existing lock device.
- Package the integration for installation as a HACS custom repository.

Temporary entry creation, replacement and removal have been verified through the
Yale API. Permanent and weekly schedule construction is covered by automated
checks; physical keypad verification and broader hardware coverage remain open.
