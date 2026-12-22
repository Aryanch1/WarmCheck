"""WarmCheck coach endpoint (Vercel Python serverless function).

POST /api/coach with the heating setup as JSON returns
{"message": str, "tips": [str], "source": "live" | "demo"}.
GET /api/coach returns a health payload.

Live answers come from Google Gemini (gemini-3.5-flash-lite) called
server side only, with the key in the GEMINI_API_KEY environment
variable. Without a key, or if the call fails, the endpoint answers
with the labelled on-device style demo coach (source "demo"). The key
never reaches app code or the repo.

General guidance only: not a substitute for manufacturer instructions
or local fire guidance. Alarm sounding or symptoms means leave and
call emergency services.
"""

import json
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler

GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"

HEATER_POINTS = {"electric": 8, "oil": 5, "ceramic": 8, "gas": 24, "kerosene": 30, "wood": 20}
HEATER_LABEL = {
    "electric": "electric space heater", "oil": "oil filled radiator",
    "ceramic": "ceramic fan heater", "gas": "unvented gas heater",
    "kerosene": "kerosene heater", "wood": "wood stove",
}
COMBUSTION = {"gas", "kerosene", "wood"}
ALARM_POINTS = {"working": -6, "untested": 6, "none": 16}
OCCUPANT_POINTS = {"adults": 0, "children": 10, "pets": 8, "both": 16}
OVERNIGHT_POINTS = {"never": 0, "sometimes": 10, "nightly": 20}
VENT_POINTS = {"good": -4, "some": 2, "sealed": 12}

DISCLAIMER = (
    "General guidance only, not a substitute for the manufacturer instructions "
    "or local fire guidance. If an alarm is sounding, or anyone has headache, "
    "dizziness, nausea or confusion, leave the building at once and call "
    "emergency services from outside."
)


def _choice(payload, key, allowed, default):
    value = payload.get(key)
    return value if value in allowed else default


def _number(payload, key, default, low, high):
    try:
        value = float(payload.get(key, default))
    except (TypeError, ValueError):
        return default
    return max(low, min(high, value))


def normalize(payload):
    """Coerce untrusted JSON into a safe setup dict."""
    if not isinstance(payload, dict):
        payload = {}
    return {
        "kind": _choice(payload, "kind", {"plan", "message", "checklist"}, "plan"),
        "roomName": str(payload.get("roomName") or "Heating setup")[:80],
        "heaterType": _choice(payload, "heaterType", set(HEATER_POINTS), "electric"),
        "roomSqFt": _number(payload, "roomSqFt", 180, 40, 800),
        "distanceFeet": _number(payload, "distanceFeet", 4, 0, 12),
        "smokeAlarm": _choice(payload, "smokeAlarm", set(ALARM_POINTS), "untested"),
        "coAlarm": _choice(payload, "coAlarm", set(ALARM_POINTS), "untested"),
        "occupants": _choice(payload, "occupants", set(OCCUPANT_POINTS), "adults"),
        "overnight": _choice(payload, "overnight", set(OVERNIGHT_POINTS), "never"),
        "ventilation": _choice(payload, "ventilation", set(VENT_POINTS), "some"),
        "note": str(payload.get("note") or "")[:500],
    }


def assess(setup):
    """Mirror of the on-device engine in lib/warm.ts."""
    combustion = setup["heaterType"] in COMBUSTION
    factors = []

    def add(label, points):
        if points:
            factors.append((label, points))

    add("heater type", HEATER_POINTS[setup["heaterType"]])
    feet = setup["distanceFeet"]
    if feet < 1:
        add("fabric or furniture under 1 foot away", 34)
    elif feet < 3:
        add("fabric or furniture inside the 3 foot clearance zone", 24)
    elif feet < 5:
        add("clearance past 3 feet", 6)
    else:
        add("generous clearance zone", -4)
    sqft = setup["roomSqFt"]
    if sqft < 100:
        add("small room, heat and fumes build up fast", 12)
    elif sqft < 180:
        add("modest room", 6)
    elif sqft > 350:
        add("large room, heat disperses", -2)
    add("smoke alarm", ALARM_POINTS[setup["smokeAlarm"]])
    co = ALARM_POINTS[setup["coAlarm"]] + (8 if combustion and setup["coAlarm"] == "none" else 0)
    add("carbon monoxide alarm", co)
    add("children and pets", OCCUPANT_POINTS[setup["occupants"]])
    add("overnight use", OVERNIGHT_POINTS[setup["overnight"]])
    vent = VENT_POINTS[setup["ventilation"]] + (8 if combustion and setup["ventilation"] == "sealed" else 0)
    add("ventilation", vent)
    score = max(0, min(100, sum(points for _, points in factors)))
    if score >= 75:
        band = "severe"
        headline = "Do not run this setup as it stands. Move the heater, fix the alarms, or switch it off until the big items are done."
    elif score >= 50:
        band = "high"
        headline = "High risk setup. Work through the fix first list before the next cold night, and do not leave it running unattended."
    elif score >= 25:
        band = "guarded"
        headline = "Usable with care. Keep the clearance zone empty, test the alarms, and use the checklist every time."
    else:
        band = "low"
        headline = "A calmer setup. Keep the clearance, keep alarms tested, and recheck whenever furniture moves."
    if feet < 3:
        safer = "Safer setup: move the heater or the furniture so nothing that can burn sits within 3 feet in any direction, on a flat hard floor, away from doorways and walkways."
    elif combustion and setup["coAlarm"] != "working":
        safer = "Safer setup: fit and test a carbon monoxide alarm where the manual and local fire guidance say, keep a window cracked while this heater runs, and never run it overnight."
    elif setup["overnight"] != "never":
        safer = "Safer setup: warm the room before bed, then switch portable heaters off for sleep and add blankets instead."
    elif setup["smokeAlarm"] != "working":
        safer = "Safer setup: fit or test the smoke alarm today, keep the 3 foot zone empty, and plug electric heaters straight into the wall, never an extension cord."
    else:
        safer = "Safer setup: keep this arrangement, photograph it so the room resets the same way, and retest both alarms monthly."
    return {"score": score, "band": band, "headline": headline, "saferSetup": safer, "factors": factors}


def demo_coach(setup):
    report = assess(setup)
    room = setup["roomName"]
    if setup["kind"] == "message":
        message = (
            f"Hi everyone, I checked our heating setup ({room}) with WarmCheck. Heater: "
            f"{HEATER_LABEL[setup['heaterType']]}, nearest fabric or furniture "
            f"{setup['distanceFeet']:g} feet away. Risk came out {report['score']} of 100 "
            f"({report['band']}). {report['headline']} {report['saferSetup']} "
            "Please keep the 3 foot zone empty and switch it off before sleep."
        )
    elif setup["kind"] == "checklist":
        message = (
            f"Heating checklist for {room} ({report['score']} of 100, {report['band']} risk). "
            "Before: clear the 3 foot zone, flat hard floor, test smoke and carbon monoxide alarms. "
            "While it runs: stay in the room, no drying clothes on it, watch children and pets. "
            "At night: portable heaters off before sleep, blankets instead, alarms showing ready."
        )
    else:
        top = "; ".join(label for label, _ in sorted(report["factors"], key=lambda f: -f[1])[:3])
        message = (
            f"For {room}, heating risk is {report['score']} of 100 ({report['band']}). "
            f"{report['headline']} {report['saferSetup']} Biggest factors: {top}."
        )
    if setup["note"].strip():
        message += " You added: " + setup["note"].strip()
    return {
        "message": message,
        "tips": [
            "Three feet clear in every direction, on a flat hard floor, plugged straight into the wall.",
            "Test smoke and carbon monoxide alarms monthly. An alarm sounding means leave and call emergency services.",
            DISCLAIMER,
        ],
        "source": "demo",
    }


def live_coach(setup, api_key):
    report = assess(setup)
    prompt = (
        "You are the WarmCheck plain words coach for home heating safety. "
        f"Setup: {json.dumps(setup)}. On-device score {report['score']} of 100 "
        f"({report['band']}). Write a short, warm, plain words "
        f"{setup['kind']} for this household. Keep the 3 foot clearance rule, "
        "tested smoke and carbon monoxide alarms, ventilation for fuel burning "
        "heaters, and heaters off before sleep. Never contradict the score. "
        "End by reminding them this is general guidance, not a substitute for "
        "the manufacturer instructions or local fire guidance, and that an "
        "alarm sounding or symptoms means leave and call emergency services."
    )
    body = json.dumps({
        "model": GEMINI_MODEL,
        "messages": [{"role": "user", "content": prompt}],
    }).encode("utf-8")
    request = urllib.request.Request(
        GEMINI_URL,
        data=body,
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + api_key},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        data = json.loads(response.read().decode("utf-8"))
    text = data["choices"][0]["message"]["content"].strip()
    if not text:
        raise ValueError("empty coach response")
    return {"message": text, "tips": [DISCLAIMER], "source": "live"}


def coach(payload):
    setup = normalize(payload)
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if api_key:
        try:
            return live_coach(setup, api_key)
        except (urllib.error.URLError, ValueError, KeyError, IndexError, TimeoutError):
            pass
    return demo_coach(setup)


class handler(BaseHTTPRequestHandler):
    def _send(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self._send(200, {"ok": True, "app": "WarmCheck", "coach": "demo" if not os.environ.get("GEMINI_API_KEY") else "live"})

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(max(0, min(length, 65536)))
            payload = json.loads(raw.decode("utf-8")) if raw else {}
        except (ValueError, UnicodeDecodeError):
            self._send(400, {"error": "invalid JSON body"})
            return
        self._send(200, coach(payload))
