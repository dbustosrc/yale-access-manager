"""Application commands shared by HA services and the management interface.

Transport adapters own authentication and target resolution. The existing
manager owns durable operations and Yale identity checks; commands never bypass
those checks or retry an uncertain write. Only explicitly listed inputs pass.
"""
async def execute(manager, action, data):
    """Execute adapter-validated input through the injected operation manager.

    This application layer has no HA, WebSocket, HTTP or frontend dependency.
    It returns PIN-free results and propagates sanitized domain errors unchanged.
    """
    values = dict(data)
    if action == "list_accesses":
        return await manager.list_accesses()
    if action == "create_access":
        return {"access_id": await manager.create(values), "state": "loaded"}
    if action in ("update_access", "reconcile_access"):
        method = manager.update if action == "update_access" else manager.reconcile
        await method(values["access_id"], values)
    elif action == "bind_person":
        await manager.bind_person(values["access_id"], values["person_entity_id"],
            values.get("notification_entry_id"), clear_notification=values.get("clear_notification", False))
    elif action == "unbind_person":
        await manager.unbind_person(values["access_id"])
    elif action in ("disable_access", "enable_access"):
        await manager.set_enabled(values["access_id"], action == "enable_access")
    elif action == "issue_access":
        return await manager.issue_access(values["person_entity_id"],
            validity_minutes=values.get("validity_minutes", 10), language=values.get("language"))
    elif action == "begin_visit":
        return await manager.begin_visit(values["person_entity_id"], cooldown_minutes=values.get("cooldown_minutes", 30))
    elif action == "confirm_delivery":
        return await manager.confirm_delivery(values["access_id"], values["receipt_action"])
    elif action == "end_visit":
        await manager.end_visit(values["person_entity_id"])
    elif action == "delete_access":
        await manager.delete(values["access_id"])
    elif action == "cancel_pending_access":
        await manager.delete(values["access_id"], cancellation_pin=values["pin"])
    else:
        raise ValueError("Unknown application command")
    return {"status": "completed"}
