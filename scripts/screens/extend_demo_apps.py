"""More website-screenshot demo data, for the apps extend_demo.py does not cover: Skills,
Tool Life, Traceability, Label & Dispatch and Line Performance. Runs against a seeded demo
plant (tools/demo/seed_demo_plant.py, then scripts/screens/extend_demo.py), through the real
API, with the demo seed's own accounts. Every name here is invented demo data.

Usage: GORAD_DEMO_ADMIN_PASSWORD=… GORAD_DEMO_USER_PASSWORD=… python extend_demo_apps.py [section ...]
Sections: skills line tools trace dispatch line_finish (default: all, in that order)."""
import os
import random
import sys
from datetime import UTC, datetime, timedelta

import httpx

API = os.environ.get("GORAD_API", "http://127.0.0.1:8010")
ADMIN_PW = os.environ["GORAD_DEMO_ADMIN_PASSWORD"]
USER_PW = os.environ["GORAD_DEMO_USER_PASSWORD"]
REAUTH = "X-Gorad-Reauth"
c = httpx.Client(base_url=API, timeout=30)
now = datetime.now(UTC)
random.seed(11)


def login(user, pw):
    r = c.post("/api/v1/auth/login", json={"username": user, "password": pw})
    r.raise_for_status()
    return {"Authorization": f"Bearer {r.json()['data']['token']}"}


def call(method, path, h, ok=(200, 201), **kw):
    r = c.request(method, path, headers=h, **kw)
    if r.status_code not in ok:
        print(f"!! {method} {path} -> {r.status_code} {r.text[:300]}")
        return None
    body = r.json()
    return body.get("data", body) if isinstance(body, dict) else body


admin = login("admin", ADMIN_PW)
quality = login("demo_quality", USER_PW)
sections = sys.argv[1:] or ["skills", "line", "tools", "trace", "dispatch", "line_finish"]


def users_by_name():
    return {u["username"]: u["id"] for u in call("GET", "/api/v1/users", admin)}


def skills():
    # Operators with invented names, the skills a press-and-inspect cell needs, and a
    # matrix with every level, one expiry coming up and one gap.
    people = [("r.iyer", "R. Iyer"), ("s.khan", "S. Khan"), ("m.das", "M. Das"),
              ("p.nair", "P. Nair"), ("k.rao", "K. Rao")]
    for username, name in people:
        call("POST", "/api/v1/users", {**admin, REAUTH: ADMIN_PW}, ok=(200, 201, 409),
             json={"username": username, "password": USER_PW, "role": "operator", "display_name": name})
    ids = users_by_name()
    have = {s["code"]: s["id"] for s in call("GET", "/api/v1/skills/skills", admin) or []}
    for code, name in (("CR-INSP", "Conrod visual inspection"), ("GAUGE-B", "Bore gauging"),
                       ("FORK", "Forklift"), ("CHG-OVR", "Die changeover")):
        if code not in have:
            s = call("POST", "/api/v1/skills/skills", quality, json={"code": code, "name": name, "default_validity_days": 365})
            if s:
                have[code] = s["id"]
    levels = ["in_training", "supervised", "qualified", "trainer"]
    matrix = {
        "r.iyer": {"VIS-OP": 3, "CR-INSP": 3, "GAUGE-B": 2, "PRESS-SET": 2},
        "s.khan": {"VIS-OP": 2, "CR-INSP": 2, "CHG-OVR": 2, "PRESS-SET": 2},
        "m.das": {"VIS-OP": 1, "CR-INSP": 0, "GAUGE-B": 2},
        "p.nair": {"PRESS-SET": 3, "CHG-OVR": 3, "FORK": 2},
        "k.rao": {"VIS-OP": 2, "GAUGE-B": 1, "FORK": 2},
    }
    for user, grants in matrix.items():
        for code, lvl in grants.items():
            since = (now - timedelta(days=random.randint(60, 300))).date()
            expires = since + timedelta(days=365)
            if (user, code) == ("k.rao", "VIS-OP"):
                expires = (now + timedelta(days=12)).date()  # coming up for renewal
            call("POST", "/api/v1/skills/grants", quality, json={
                "user_id": ids[user], "skill_id": have[code], "level": levels[lvl],
                "since": since.isoformat(), "expires_at": expires.isoformat(),
            })
    print("skills ok")


def md(path):
    return call("GET", f"/api/v1/masterdata/{path}", admin)


def gateway_key():
    # The seed prints the Connect gateway key; pass it in, never commit it.
    return {"X-Api-Key": os.environ["GORAD_GW_KEY"]}


def ingest(events):
    for i in range(0, len(events), 200):
        r = call("POST", "/api/v1/connect/ingest", gateway_key(), json={"events": events[i:i + 200]})
        if r and r.get("rejected"):
            print("!! rejected", r["rejected"][:2])


def evt(kind, ts, tag, **fields):
    # A fixed id per reading, so running the script twice never counts anything twice.
    # (the state is part of it: a shift's last "stopped" and the next shift's "running" share a time)
    base = {"schema_version": "1", "event_id": f"demo-{kind}-{tag}-{ts.timestamp():.0f}-{fields.get('state', '')}",
            "timestamp": ts.isoformat(), "source": "connect", "site_id": SITE, "line_id": LINE,
            "station_id": GATEWAY, "tag_name": tag, "quality": "good"}
    return {"event_type": kind, "payload": {**base, **fields}}


SITE = LINE = GATEWAY = MACHINE = None


def last_full_day(tz):
    local = datetime.now(tz)
    return (local - timedelta(days=1)).date() if local.hour < 22 else local.date()


def wire():
    global SITE, LINE, GATEWAY, MACHINE
    SITE = md("sites")[0]["id"]
    LINE = md("lines")[0]["id"]
    MACHINE = md("machines")[0]["id"]
    GATEWAY = call("GET", "/api/v1/connect/gateways", admin)[0]["id"]


def history(day_start, day_end, stops, cycle_s=9.2, reject_every=70):
    """Machine events for one stretch: state changes at each stop, a count delta every
    minute while running, and the odd reject."""
    events, t = [], day_start
    events.append(evt("machine.state", t, "Running", state="running"))
    for start, minutes, _ in stops:
        while t + timedelta(minutes=1) <= start:
            t += timedelta(minutes=1)
            n = int(60 / cycle_s + random.choice([0, 0, 1, -1]))
            events.append(evt("production.count", t, "count", count=n, unit="parts"))
            if random.randrange(reject_every) == 0:
                events.append(evt("production.count", t, "rejects", count=1, unit="parts"))
        events.append(evt("machine.state", start, "Running", state="stopped"))
        t = start + timedelta(minutes=minutes)
        events.append(evt("machine.state", t, "Running", state="running"))
    while t + timedelta(minutes=1) <= day_end:
        t += timedelta(minutes=1)
        events.append(evt("production.count", t, "count", count=int(60 / cycle_s), unit="parts"))
    events.append(evt("machine.state", day_end, "Running", state="stopped"))
    return events


def line(ingest_events=True):
    from zoneinfo import ZoneInfo
    wire()
    tz = ZoneInfo(md("sites")[0]["timezone"])
    sup = login("demo_supervisor", USER_PW)
    shifts = {s["name"]: s["id"] for s in md("shifts") or []}
    for name, a, b in (("Day", 360, 840), ("Evening", 840, 1320)):
        if name not in shifts:
            s = call("POST", "/api/v1/masterdata/shifts", admin, json={"site_id": SITE, "name": name, "start_minute": a, "end_minute": b})
            shifts[name] = s["id"]
    call("PUT", f"/api/v1/line/lines/{LINE}/config", admin, json={"quality_source": "connect", "output_machine_id": MACHINE})
    for role, tag in (("state", "Running"), ("total", "count"), ("reject", "rejects")):
        call("POST", "/api/v1/line/signals", admin, ok=(200, 201, 409),
             json={"machine_id": MACHINE, "role": role, "station_id": GATEWAY, "tag_name": tag})
    call("POST", "/api/v1/line/ideal-cycles", admin, ok=(200, 201, 409), json={"machine_id": MACHINE, "part_number": None, "seconds": 8.0})

    # The last full day in the plant's time zone, both shifts.
    day = last_full_day(tz)
    at = lambda h, m=0: datetime(day.year, day.month, day.day, h, m, tzinfo=tz).astimezone(UTC)  # noqa: E731
    plan = {
        "Day": (at(6), at(14), [(at(7, 40), 26, "breakdown"), (at(10, 5), 18, "changeover"), (at(12, 0), 30, "break"), (at(13, 10), 7, "material_shortage")]),
        "Evening": (at(14), at(22), [(at(15, 30), 12, "quality_issue"), (at(18, 0), 30, "break"), (at(20, 15), 41, "breakdown")]),
    }
    if ingest_events:
        for name, (a, b, stops) in plan.items():
            ingest(history(a, b, stops))
    return day, at, plan, shifts, sup


def line_finish(day=None, at=None, plan=None, shifts=None, sup=None):
    """Reasons for the stops, then the shift OEE, computed by the app itself."""
    if day is None:
        day, at, plan, shifts, sup = line(ingest_events=False)
    reasons = {}
    for _, _, stops in plan.values():
        for start, _, code in stops:
            reasons[start.replace(microsecond=0)] = code
    downs = call("GET", "/api/v1/line/downtime", sup, params={"line_id": LINE, "from": (at(0) - timedelta(days=2)).isoformat(), "to": at(23, 59).isoformat()}) or []
    for iv in downs if isinstance(downs, list) else downs.get("items", []):
        st = datetime.fromisoformat(iv["start"].replace("Z", "+00:00"))
        st = st if st.tzinfo else st.replace(tzinfo=UTC)
        code = reasons.get(st.replace(microsecond=0))
        if code and not iv.get("reason_code"):
            call("POST", f"/api/v1/line/downtime/{iv['id']}/reason", sup, json={"reason_code": code})
    for back in (2, 1, 0):  # the two earlier days come from tools()
        for name in plan:
            body = {"line_id": LINE, "shift_id": shifts[name], "business_date": (day - timedelta(days=back)).isoformat()}
            if not call("POST", "/api/v1/line/oee/compute", sup, ok=(200, 201), json=body):
                call("POST", "/api/v1/line/oee/compute", {**login("demo_engineer", USER_PW), REAUTH: USER_PW},
                     json={**body, "recompute": True, "reason": "Demo data: events re-sent"})
    print("line ok", day)


def tools():
    """Three presses, each with a die or mould counted from its own stroke counter, and two
    earlier days of strokes, so one die is near its warning limit. The Demo Press days also
    feed Line Performance (run line_finish afterwards to compute their OEE)."""
    from zoneinfo import ZoneInfo
    wire()
    tz = ZoneInfo(md("sites")[0]["timezone"])
    machines = {m["name"]: m["id"] for m in md("machines")}
    for name in ("Press 2", "Press 3"):
        if name not in machines:
            machines[name] = call("POST", "/api/v1/masterdata/machines", admin,
                                  json={"line_id": LINE, "name": name, "machine_type": "press", "ideal_cycle_s": 6.0})["id"]
    counters = {"Demo Press": "count", "Press 2": "count_p2", "Press 3": "count_p3"}
    for name, tag in counters.items():
        call("POST", "/api/v1/tool_life/config/count-signals", admin, ok=(200, 201, 409),
             json={"machine_id": machines[name], "gateway_station_id": GATEWAY, "tag_name": tag})
    eng = login("demo_engineer", USER_PW)
    eng_re = {**eng, REAUTH: USER_PW}
    have = {t["code"]: t for t in call("GET", "/api/v1/tool_life/tools", admin) or []}
    specs = [
        ("DIE-PN220", "Bracket die PN-220", "die", 1, 60000, 380000, "PN-220", "Press 2"),
        ("MLD-CP31", "Cap mould CP-31, 2 cavities", "mould", 2, 50000, 620000, "CP-31", "Press 3"),
    ]
    for code, name, kind, cav, life, cost, pn, _ in specs:
        if code not in have:
            have[code] = call("POST", "/api/v1/tool_life/tools", eng, json={
                "code": code, "name": name, "tool_type": kind, "cavities": cav, "rated_life": life, "cost": cost, "part_number": pn})
    die = have["DIE-PN100-A"]
    call("PATCH", f"/api/v1/tool_life/tools/{die['id']}", eng_re, json={"rated_life": 12500, "reason": "Demo: life from the die maker's sheet"})
    start = (datetime.now(tz) - timedelta(days=3)).replace(hour=5, minute=0, second=0, microsecond=0).astimezone(UTC)
    mounted = {m["machine_id"]: m for m in call("GET", "/api/v1/tool_life/mounted-now", admin) or [] if m.get("tool")}
    for code, *_, machine in specs:
        if machines[machine] not in mounted:
            call("POST", "/api/v1/tool_life/mounts", login("demo_supervisor", USER_PW), json={"tool_code": code, "machine_id": machines[machine], "at": start.isoformat()})
    m = (mounted.get(machines["Demo Press"]) or {}).get("tool") or {}
    if m.get("mount_id"):
        call("PATCH", f"/api/v1/tool_life/mounts/{m['mount_id']}", eng_re,
             json={"started_at": start.isoformat(), "reason": "Demo: die was mounted before the counter was connected"})
    # Two earlier days, both shifts, on all three presses.
    events = []
    for back in (2, 1):  # the two days before the one line() fills
        d = last_full_day(tz) - timedelta(days=back)
        at = lambda h, mi=0: datetime(d.year, d.month, d.day, h, mi, tzinfo=tz).astimezone(UTC)  # noqa: E731,B023
        events += history(at(6), at(14), [(at(8, 15), 14, None), (at(12, 0), 30, None)])
        events += history(at(14), at(22), [(at(16, 40), 22, None), (at(18, 0), 30, None)])
        for tag, cycle in (("count_p2", 7.0), ("count_p3", 11.0)):
            t = at(6)
            while t < at(22):
                t += timedelta(minutes=1)
                if not (at(12) <= t < at(12, 30) or at(18) <= t < at(18, 30)):
                    events.append(evt("production.count", t, tag, count=int(60 / cycle), unit="parts"))
    ingest(events)
    print("tools ok")


def trace():
    """A small genealogy like the one drawn on the website: two material lots, four
    connecting rods, three assemblies, two shipments; one lot is then flagged."""
    op = login("demo_operator", USER_PW)
    sup = login("demo_supervisor", USER_PW)
    m = "manual"
    for code, pn, supplier, qty, unit in (("LOT-STEEL-0417", "RM-42CRMO4", "Demo Steels", 800, "kg"),
                                          ("LOT-BRG-0207", "BRG-6204", "Demo Bearings", 400, "pcs")):
        call("POST", "/api/v1/trace/capture/receive", op, ok=(200, 201, 409),
             json={"code": code, "part_number": pn, "supplier": supplier, "quantity": qty, "unit": unit, "capture_source": "scan"})
    rods = [f"CR-4471-{n:05d}" for n in range(2101, 2105)]
    for sn in rods:
        call("POST", "/api/v1/trace/capture/produce", op, ok=(200, 201, 409), json={
            "kind": "serial", "code": sn, "part_number": "CR-4471", "capture_source": "scan",
            "inputs": [{"code": "LOT-STEEL-0417", "kind": "lot"}]})
    assemblies = {"ASM-7720-0031": [rods[0], rods[1]], "ASM-7720-0032": [rods[2]], "ASM-7720-0033": [rods[3]]}
    for asm, parts in assemblies.items():
        call("POST", "/api/v1/trace/capture/produce", op, ok=(200, 201, 409), json={
            "kind": "serial", "code": asm, "part_number": "ASM-7720", "capture_source": "scan",
            "inputs": [{"code": p, "kind": "serial"} for p in parts] + [{"code": "LOT-BRG-0207", "kind": "lot"}]})
    for ship, items in (("SHP-2026-0118", ["ASM-7720-0031"]), ("SHP-2026-0119", ["ASM-7720-0032", "ASM-7720-0033"])):
        call("POST", "/api/v1/trace/capture/ship", op, ok=(200, 201, 409), json={
            "shipment_code": ship, "customer": "Demo Motors", "capture_source": "scan",
            "items": [{"code": i, "kind": "serial"} for i in items]})
    print("trace ok")


def dispatch():
    """A box label template and two open shipments with one line per box. Pack checks
    need a running Vision station, which the demo does not have, so none are faked."""
    eng = login("demo_engineer", USER_PW)
    sup = login("demo_supervisor", USER_PW)
    tpl = None
    for t in call("GET", "/api/v1/dispatch/templates", admin) or []:
        if t.get("name") == "Box label 100 × 60":
            tpl = t
    if not tpl:
        fields = [
            {"name": "customer", "code_type": "text", "x": 30, "y": 30, "size": 34},
            {"name": "part_number", "code_type": "text", "x": 30, "y": 80, "size": 56},
            {"name": "description", "code_type": "text", "x": 30, "y": 150, "size": 28},
            {"name": "quantity", "code_type": "text", "x": 30, "y": 200, "size": 34},
            {"name": "lot", "code_type": "text", "x": 30, "y": 250, "size": 34},
            {"name": "part_barcode", "code_type": "code128", "x": 30, "y": 320, "size": 90},
            {"name": "serial", "code_type": "datamatrix", "x": 600, "y": 60, "size": 160},
        ]
        tpl = call("POST", "/api/v1/dispatch/templates", eng, json={
            "name": "Box label 100 × 60", "description": "Customer box label with part barcode and serial code",
            "width_dots": 800, "height_dots": 480, "fields": fields})
    if not tpl:
        return
    for code, lines in (("DSP-2026-0057", [("CR-4471", 48, "B-1031", 1), ("CR-4471", 48, "B-1031", 2), ("CR-4471", 24, "B-1032", 3)]),
                        ("DSP-2026-0058", [("ASM-7720", 20, "A-0412", 1), ("ASM-7720", 20, "A-0412", 2)])):
        call("POST", "/api/v1/dispatch/shipments", sup, ok=(200, 201, 409), json={
            "code": code, "customer": "Demo Motors",
            "lines": [{"box_no": box, "part_number": pn, "quantity": q, "template_id": tpl["id"],
                       "label_data": {"customer": "Demo Motors", "part_number": pn, "description": "Connecting rod" if pn == "CR-4471" else "Rod assembly",
                                      "quantity": f"QTY {q}", "lot": f"LOT {lot}", "part_barcode": pn, "serial": f"{code}-{box:03d}"}}
                      for pn, q, lot, box in lines]})
    print("dispatch ok")


state = None
for name in sections:
    if name == "line":
        state = line()
    elif name == "line_finish" and state:
        line_finish(*state)
    else:
        globals()[name]()
