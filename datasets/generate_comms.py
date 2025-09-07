#!/usr/bin/env python3
from pathlib import Path

OUT = Path(__file__).resolve().parent / "out" / "comms"
OUT.mkdir(parents=True, exist_ok=True)

if __name__ == "__main__":
    msgs = [
        {"subject": "[PROJ:HX-001] Field update", "body": "All good on HCP."},
        {"subject": "[PROJ:HX-002] Leak detected", "body": "Investigate valve."},
    ]
    import json
    p = OUT / "outlook.json"
    p.write_text(json.dumps(msgs, indent=2))
    print("wrote", p)


