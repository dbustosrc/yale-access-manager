"""Validate input and expose only explicitly selected access metadata."""

from datetime import datetime, time, timezone
import re
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from .const import ACCESS_TYPES, DAYS, AccessError


def utc(value: str, timezone_name: str = "UTC") -> str:
    """Native local date inputs use HA's timezone; ambiguous DST needs an offset."""
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            local = parsed.replace(tzinfo=ZoneInfo(timezone_name))
            if (local.utcoffset() != local.replace(fold=1).utcoffset()
                    or local.astimezone(timezone.utc).astimezone(local.tzinfo).replace(tzinfo=None) != parsed):
                raise ValueError
            parsed = local
        return parsed.astimezone(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    except (ValueError, TypeError, AttributeError, ZoneInfoNotFoundError):
        raise AccessError("invalid_schedule") from None


def command(data: dict, *, now: datetime | None = None, timezone_name: str = "UTC") -> dict:
    """Build a validated load command before any existing access is removed."""
    pin, name = data.get("pin", ""), data.get("name", "")
    kind = data.get("access_type", "temporary")
    if not isinstance(pin, str) or not re.fullmatch(r"[0-9]{4,8}", pin):
        raise AccessError("invalid_pin")
    if not isinstance(name, str) or not name.strip() or len(name.strip()) > 80 or any(ord(char) < 32 for char in name):
        raise AccessError("invalid_name")
    name = name.strip()
    if kind not in ACCESS_TYPES:
        raise AccessError("invalid_schedule")
    first, _, last = name.partition(" ")
    result = {"pin": pin, "firstName": first,
              "action": "load", "accessType": kind, "retry": False}
    if last:
        result["lastName"] = last
    if kind == "temporary":
        start, end = utc(data.get("starts_at", ""), timezone_name), utc(data.get("ends_at", ""), timezone_name)
        if start >= end or datetime.fromisoformat(end.replace("Z", "+00:00")) <= (now or datetime.now(timezone.utc)):
            raise AccessError("invalid_schedule")
        result["accessTimes"] = f"DTSTART={start};DTEND={end}"
    elif kind == "recurring":
        try:
            start = time.fromisoformat(data.get("start_time", ""))
            end = time.fromisoformat(data.get("end_time", ""))
            days = data.get("weekdays", [])
            if (start.tzinfo or end.tzinfo or start >= end or start.second or end.second
                    or start.microsecond or end.microsecond or not days or not isinstance(days, list)
                    or any(day not in DAYS for day in days)):
                raise ValueError
        except (ValueError, TypeError):
            raise AccessError("invalid_schedule") from None
        result["accessTimes"] = f"STARTSEC={start.hour * 3600 + start.minute * 60};ENDSEC={end.hour * 3600 + end.minute * 60}"
        result["accessRecurrence"] = "FREQ=WEEKLY;INTERVAL=1;BYDAY=" + ",".join(day for day in DAYS if day in days)
    return result


def records(groups: dict) -> list[dict]:
    """Include every lifecycle group, not just loaded entries."""
    if not isinstance(groups, dict):
        raise AccessError("invalid_response")
    result = []
    for group in ("created", "loaded", "disabled", "disabling", "enabling", "deleting", "updating"):
        values = groups.get(group, [])
        if not isinstance(values, list) or any(not isinstance(value, dict) for value in values):
            raise AccessError("invalid_response")
        result.extend(values)
    return result


def require_current_access(pin: dict, now: datetime, timezone_name: str | None) -> None:
    """Evaluate Yale's supported schedules; loaded alone does not authorize entry."""
    if pin.get("state") != "loaded":
        raise AccessError("access_inactive")
    kind = pin.get("accessType")
    if kind == "always":
        return
    try:
        fields = dict(part.split("=", 1) for part in pin["accessTimes"].split(";"))
        if kind == "temporary":
            if set(fields) != {"DTSTART", "DTEND"}:
                raise ValueError
            start, end = (datetime.fromisoformat(fields[key].replace("Z", "+00:00")) for key in ("DTSTART", "DTEND"))
            if not start.tzinfo or not end.tzinfo or start >= end:
                raise ValueError
            allowed = start <= now < end
        elif kind == "recurring":
            recurrence = dict(part.split("=", 1) for part in pin["accessRecurrence"].split(";"))
            if (set(fields) != {"STARTSEC", "ENDSEC"} or set(recurrence) != {"FREQ", "INTERVAL", "BYDAY"}
                    or recurrence["FREQ"] != "WEEKLY" or recurrence["INTERVAL"] != "1"):
                raise ValueError
            days = recurrence["BYDAY"].split(",")
            start, end = int(fields["STARTSEC"]), int(fields["ENDSEC"])
            if not days or any(day not in DAYS for day in days) or len(set(days)) != len(days) or not 0 <= start < end < 86400:
                raise ValueError
            local = now.astimezone(ZoneInfo(timezone_name))
            seconds = local.hour * 3600 + local.minute * 60 + local.second
            allowed = DAYS[local.weekday()] in days and start <= seconds < end
        else:
            raise ValueError
    except (KeyError, ValueError, TypeError, AttributeError, ZoneInfoNotFoundError):
        raise AccessError("schedule_unverifiable") from None
    if not allowed:
        raise AccessError("outside_schedule")


def metadata(pin: dict) -> dict:
    """Allowlist public response fields; no PIN, contact details or account IDs."""
    if any(value is not None and not isinstance(value, str) for value in
           (pin.get(key) for key in ("firstName", "lastName", "accessType", "state", "accessTimes", "accessRecurrence"))):
        raise AccessError("invalid_response")
    return {"name": " ".join(filter(None, (pin.get("firstName"), pin.get("lastName")))),
            "access_type": pin.get("accessType"), "state": pin.get("state"),
            "schedule": pin.get("accessTimes"), "recurrence": pin.get("accessRecurrence")}


def saved(command_data: dict) -> dict:
    """Only non-secret metadata is persisted in the operation journal."""
    return {key: command_data[key] for key in
            ("firstName", "lastName", "accessType", "accessTimes", "accessRecurrence")
            if key in command_data and command_data[key] is not None
            and (key != "lastName" or command_data[key])}


def matches(pin: dict, desired: dict, *, state: str = "loaded") -> bool:
    return (pin.get("state") == state and pin.get("pin") == desired["pin"]
            and (pin.get("lastName") or "") == (desired.get("lastName") or "")
            and all((pin.get(key) or "") == value if key in ("firstName", "lastName") else pin.get(key) == value
                    for key, value in saved(desired).items()))


def form_values(data: dict) -> dict:
    """Prefill native forms from allowlisted metadata, never from a PIN."""
    result = {"name": metadata(data)["name"], "access_type": data.get("accessType", "temporary")}
    fields = dict(part.split("=", 1) for part in data.get("accessTimes", "").split(";") if "=" in part)
    if result["access_type"] == "temporary":
        result.update(starts_at=fields.get("DTSTART", ""), ends_at=fields.get("DTEND", ""))
    elif result["access_type"] == "recurring":
        for field, source in (("start_time", "STARTSEC"), ("end_time", "ENDSEC")):
            try:
                seconds = int(fields[source])
                if not 0 <= seconds < 86400:
                    raise ValueError
                result[field] = f"{seconds // 3600:02}:{seconds % 3600 // 60:02}:00"
            except (KeyError, ValueError):
                pass
        recurrence = dict(part.split("=", 1) for part in data.get("accessRecurrence", "").split(";") if "=" in part)
        result["weekdays"] = [day for day in recurrence.get("BYDAY", "").split(",") if day in DAYS]
    return result
