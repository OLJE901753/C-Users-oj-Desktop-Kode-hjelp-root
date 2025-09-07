#!/usr/bin/env python3
from pathlib import Path
import csv, random, datetime as dt

OUT = Path(__file__).resolve().parent / "out" / "events"
OUT.mkdir(parents=True, exist_ok=True)

def gen_costs():
    p = OUT / "costs.csv"
    with p.open('w', newline='') as f:
        w = csv.writer(f)
        w.writerow(["project_uid","amount","currency","description","occurred_at","source"])
        for i in range(20):
            w.writerow([f"HX-00{i%3+1}", round(random.uniform(1000, 10000),2), "NOK", "Material", (dt.datetime.utcnow()-dt.timedelta(days=i)).isoformat(), "visma"])
    print("wrote", p)

def gen_hours():
    p = OUT / "hours.csv"
    with p.open('w', newline='') as f:
        w = csv.writer(f)
        w.writerow(["project_uid","type","occurred_at","actor","payload"])
        for i in range(30):
            w.writerow([f"HX-00{i%3+1}", "work", (dt.datetime.utcnow()-dt.timedelta(days=i)).isoformat(), f"worker{i%5}", "{}"])
    print("wrote", p)

if __name__ == "__main__":
    gen_costs()
    gen_hours()


