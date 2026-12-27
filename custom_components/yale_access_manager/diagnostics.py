"""Allowlisted diagnostics without account identities, guest names or secrets."""

from .const import DOMAIN


async def async_get_config_entry_diagnostics(hass, entry):
    manager = entry.runtime_data
    unlock = getattr(manager, "unlock", None)
    native = getattr(manager, "native", None)
    return {"integration": DOMAIN, "version": "0.5.0-beta.2", "cloud_polling": True,
            "last_sync": manager.last_sync.isoformat() if manager.last_sync else None,
            "last_error_code": manager.last_error, "history_error_code": manager.history_error,
            "history_gap": manager.history_gap, "supports_schedules": manager.supports_schedules,
            "external_link_count": len(manager.external_links),
            "passkey_enabled": unlock is not None, "passkey_error_code": manager.passkey_error,
            "passkey_credential_count": len(unlock.credentials) if unlock else 0,
            "native_enabled": native is not None, "native_error_code": manager.native_error,
            "native_device_count": len(native.devices) if native else 0,
            "native_dry_run": native.dry_run if native else None,
            "managed_accesses": [{"operation": record["operation"], "linked": bool(record.get("person_unique_id")),
                                  "temporary_lease": bool(record.get("lease")), "notification_status": record.get("notification_status"),
                                  "phase": record.get("operation_info", {}).get("phase"),
                                  "started_at": record.get("operation_info", {}).get("started_at"),
                                  "error_code": record.get("operation_info", {}).get("error_code")}
                                 for record in manager.accesses.values()]}
