# Native Android approval prototype

Version 0.5.0-beta.2 provides an optional standalone Android device-signature path.
It does not modify Companion or replace WebAuthn. The app requires a Class 3
strong biometric for each key use; there is no phone PIN fallback.

## Configure without changing access records

In Configure → Native Android app, set the server's canonical HTTPS origin,
public CA certificate in PEM format and the correct Yale Access Bluetooth main
lock entity. Enable native support and keep **Dry run** enabled. The public CA
is provisioned to the app's network client; nothing is installed in the Android
system certificate store. Never enter a private key.

In the administrator-only Yale Android sidebar, select a linked HA account,
name the phone and download its one-use invitation. Import the JSON file from
the standalone app within five minutes. Compare the device-key SHA-256 shown
on the phone and manually approve that exact fingerprint in the sidebar.

The file is a short-lived enrolment secret, not an ordinary configuration export.
Do not publish it, log it or add it to source control. The prototype uses a file
picker rather than requiring a QR scanner and camera permission.

## Request opens the Android app

When using the Yale Android panel in Android Companion, press **Autorizar en
este teléfono** on your approved device. The backend binds the request to the
currently authenticated account; it cannot launch another account's device.
The panel then navigates to the package-qualified intent, which Companion
handles by opening the standalone app. Its strong biometric prompt follows
automatically after the app retrieves and validates the request. This path
does not send or depend on a notification. It requires the same enrolled phone.

For remote delivery, the separate **Enviar notificación** button, or this
admin-only action, sends a notification to the Companion phone linked to that
person's account:

```yaml
action: yale_access_manager.request_native_unlock
data:
  device_id: YOUR_CONFIGURED_YALE_DEVICE_ID
  credential_id: YOUR_APPROVED_ANDROID_DEVICE_ID
```

The second ID is copied from the Yale Android sidebar, not the HA device
registry. The linked Companion mobile_app entry must be loaded and belong to
the same HA account. Owners and app-created Yale accesses can be linked too.

Notification body and button carry an explicit package-qualified Android intent
for `com.dbustosrc.yaleaccess`; they do not open a browser. A 60-second request
selects only a server-stored action and device. The link is not authorization.
The app rejects another device or injected origin and retrieves the challenge
from its already-enrolled HTTPS server. A new strong biometric signature is
required even when the phone is unlocked. No generic HA bearer token is stored
in the app. Native begin/read authorization is bounded to six calls/device/minute.

Dry run returns `verified` and emits `native_approval_verified`, without a lock
service call. Explicitly disabling dry run enables the existing Bluetooth
dispatcher, which reports confirmed/unconfirmed separately and never retries
or falls back to August cloud unlocking.

## Permissions and lifecycle

Native and passkey paths share the same eligibility policy. Current Yale state,
schedule, HA account, Person/Yale identity linkage and native HA control
permission are checked before the prompt and after proof. Changed access,
expired requests, signatures for another key, revoked devices, unavailable
Bluetooth or inconclusive Yale reads fail closed. One-use PIN leases retain
their existing separate lifecycle.

Device-key enrolment is explicitly delegated by an HA administrator; it is not
a login session started by the guest. A native signature proves possession of
the registered key. This prototype does not remotely attest Android hardware,
the APK or the biometric method. Pair only a trusted app and confirm its key
independently. Existing raw HA/voice/other integration controls remain outside
this path; it is not a global lock access-control boundary.

Revoking a phone does not delete or disable its Yale guest. Unlinking the
person, disabling the HA account or changing the Yale identity blocks future
native approvals. Reload/unload clears pending invitations and requests; saved
approved keys survive reload. App reinstall or key invalidation requires
enrolment again. Server CA replacement requires reprovisioning; it is never
accepted automatically after a TLS failure.

The phone must reach the configured server (local Wi-Fi/firewall routing).
Yale authorization remains cloud-dependent, and the Bluetooth command is sent
by Home Assistant, not by the phone. No own Android push service, background
poller, automation, helper or physical opening is installed by this prototype.

## Validation boundary

Synthetic native HA tests cover enrolment, manual approval, signatures, replay,
expiry, revocation, access changes, native API and direct-app notification data.
An app build and unit tests do not establish physical fingerprint, lockout,
background cancellation, actual notification routing or real-phone TLS behavior.
Those remain required before enabling real unlocking.
